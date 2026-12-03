import { Buffer } from "node:buffer"
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises"
import path from "path"
import { openVault } from "./vault"
import { filesDir, projectDir } from "./projects"
import { inside, type DbProvider, type DbState, type SecretMasked, type Snapshot } from "./types"

export const PROVIDERS: { id: DbProvider; label: string; note: string; secret: string }[] = [
  { id: "supabase", label: "Supabase", note: "Postgres — pooled connection string", secret: "SUPABASE_DB_URL" },
  { id: "neon", label: "Neon PostgreSQL", note: "serverless Postgres", secret: "NEON_DB_URL" },
  { id: "d1", label: "Cloudflare D1", note: "SQLite at the edge — rows viewer via wrangler", secret: "D1_BINDING" },
  { id: "postgres", label: "PostgreSQL", note: "any postgres:// connection", secret: "DATABASE_URL" },
]

export const SCHEMA_FILE = "db/schema.sql"

type Persisted = { provider: DbProvider; connSecret?: string; snapshots: Snapshot[] }

const empty = (provider: DbProvider = "postgres"): Persisted => ({ provider, snapshots: [] })

function statePath(projectDirPath: string): string {
  return path.join(projectDirPath, "db.json")
}

async function load(projectDirPath: string): Promise<Persisted> {
  try {
    return JSON.parse(await readFile(statePath(projectDirPath), "utf8")) as Persisted
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code == "ENOENT") return empty()
    throw err
  }
}

async function save(projectDirPath: string, state: Persisted) {
  await mkdir(projectDirPath, { recursive: true })
  await writeFile(statePath(projectDirPath), JSON.stringify(state, null, 2))
}

export function openDb(root: string, projectId: string) {
  const dir = projectDir(root, projectId)
  const schemaPath = path.join(filesDir(root, projectId), SCHEMA_FILE)
  const snapshotsDir = path.join(dir, "db")

  async function schemaContent(): Promise<string | undefined> {
    try {
      return await readFile(schemaPath, "utf8")
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code == "ENOENT") return undefined
      throw err
    }
  }

  async function writeSchema(content: string) {
    await mkdir(path.dirname(schemaPath), { recursive: true })
    await writeFile(schemaPath, content)
  }

  return {
    async state(): Promise<DbState> {
      const persisted = await load(dir)
      return {
        provider: persisted.provider,
        connected: persisted.connSecret != null,
        connSecret: persisted.connSecret,
        schemaFile: SCHEMA_FILE,
        snapshots: persisted.snapshots,
      }
    },

    async connect(provider: DbProvider, connSecret: string) {
      if (!PROVIDERS.some((item) => item.id == provider)) throw new Error(`unknown provider: ${provider}`)
      const persisted = await load(dir)
      persisted.provider = provider
      persisted.connSecret = connSecret
      await save(dir, persisted)
    },

    async disconnect() {
      const persisted = await load(dir)
      persisted.connSecret = undefined
      await save(dir, persisted)
    },

    async writeSchema(content: string) {
      await writeSchema(content)
    },

    schemaContent,

    // 1-click snapshot: copies the schema file into the immutable snapshot dir.
    async snapshot(note: string): Promise<Snapshot> {
      const persisted = await load(dir)
      const id = `snap-${Date.now().toString(36)}`
      const content = (await schemaContent()) ?? "-- empty schema\n"
      await mkdir(snapshotsDir, { recursive: true })
      const target = path.join(snapshotsDir, `${id}.sql`)
      if (!inside(snapshotsDir, target)) throw new Error("invalid snapshot id")
      await writeFile(target, content)
      const snap: Snapshot = { id, at: Date.now(), note, bytes: Buffer.byteLength(content) }
      persisted.snapshots = [...persisted.snapshots, snap]
      await save(dir, persisted)
      return snap
    },

    async rollback(snapshotId: string): Promise<{ restored: boolean; bytes: number }> {
      const persisted = await load(dir)
      if (!persisted.snapshots.some((snap) => snap.id == snapshotId)) throw new Error("unknown snapshot")
      const source = path.join(snapshotsDir, `${snapshotId}.sql`)
      if (!inside(snapshotsDir, source)) throw new Error("invalid snapshot id")
      await mkdir(path.dirname(schemaPath), { recursive: true })
      await copyFile(source, schemaPath)
      const bytes = (await readFile(schemaPath)).byteLength
      return { restored: true, bytes }
    },

    // Live rows over a real Postgres connection when a connection secret is
    // configured; otherwise an explicit not-connected response.
    async rows(
      table: string,
      opts: { secret?: (name: string) => Promise<string | undefined> },
    ): Promise<{ ok: true; columns: string[]; rows: Record<string, unknown>[] } | { ok: false; why: string }> {
      const persisted = await load(dir)
      if (!persisted.connSecret) return { ok: false, why: "no database connected — add a connection secret first" }
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(table)) return { ok: false, why: "invalid table name" }
      const value = await opts.secret?.(persisted.connSecret)
      if (!value) return { ok: false, why: `connection secret "${persisted.connSecret}" not found in the vault` }
      let client: SqlClient
      try {
        const mod = (await import("postgres")) as unknown as { default: SqlFactory }
        client = mod.default(value, { max: 1, idle_timeout: 5, prepare: false })
      } catch (err) {
        return { ok: false, why: `postgres driver unavailable in this runtime: ${String(err)}` }
      }
      try {
        const result = await client.unsafe(`SELECT * FROM ${table} LIMIT 50`)
        const columns = result.fields.map((field) => field.name)
        return { ok: true, columns, rows: result.rows }
      } catch (err) {
        return { ok: false, why: String(err) }
      } finally {
        client.end()
      }
    },
  }
}

type SqlClient = {
  unsafe: (text: string) => Promise<{ fields: { name: string }[]; rows: Record<string, unknown>[] }>
  end: () => void
}
type SqlFactory = (url: string, opts?: Record<string, unknown>) => SqlClient

// Helper the server layer uses to expose masked connection secrets.
export async function maskedSecrets(root: string, projectId: string): Promise<SecretMasked[]> {
  const vault = openVault(projectDir(root, projectId), root)
  return vault.masked()
}
