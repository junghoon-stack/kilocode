import { readFile } from "node:fs/promises"
import { homedir } from "node:os"
import path from "path"
import { list as listProjects, create as createProject, remove as removeProject, meta, read as readFileIn, write as writeFileIn, scan, filesDir } from "./webdev/projects"
import { openVault } from "./webdev/vault"
import { openDb, PROVIDERS } from "./webdev/db"
import { openDeploy } from "./webdev/deploy"
import { openEvents, questRecorder, teeRecorder } from "./webdev/events"
import { inside, type Recorder } from "./webdev/types"

export type ServerCtx = { root: string; questDir?: string }

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".sql": "text/plain; charset=utf-8",
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } })
}

function fail(status: number, message: string): Response {
  return json({ error: message }, status)
}

function cors(res: Response): Response {
  const headers = new Headers(res.headers)
  headers.set("access-control-allow-origin", "*")
  headers.set("access-control-allow-headers", "content-type")
  headers.set("access-control-allow-methods", "GET,POST,PUT,DELETE,OPTIONS")
  return new Response(res.body, { status: res.status, headers })
}

async function body<T>(req: Request): Promise<T> {
  try {
    return JSON.parse(await req.text()) as T
  } catch {
    return {} as T
  }
}

function providers(ctx: ServerCtx): { events: ReturnType<typeof openEvents>; record: Recorder; secretOf: (projectId: string) => (name: string) => Promise<string | undefined> } {
  const events = openEvents(ctx.root)
  const record = teeRecorder(events.append, questRecorder(ctx.questDir))
  const secretOf = (projectId: string) => {
    const vault = openVault(path.join(ctx.root, "projects", projectId), ctx.root)
    return (name: string) => vault.get(name)
  }
  return { events, record, secretOf }
}

export async function handle(req: Request, ctx: ServerCtx): Promise<Response> {
  const url = new URL(req.url)
  const route = url.pathname.replace(/\/+$/, "") || "/"
  const method = req.method

  if (method == "OPTIONS") return cors(new Response(null, { status: 204 }))

  // ── live preview: /preview/:id[/*path][?deploy=<deployId>] ──
  if (route.startsWith("/preview/")) {
    const rest = route.slice("/preview/".length)
    const [projectId, ...segments] = rest.split("/")
    if (!(await meta(ctx.root, projectId))) return cors(fail(404, "unknown project"))
    const deployId = url.searchParams.get("deploy")
    const base = deployId
      ? path.join(ctx.root, "projects", projectId, "deploys", deployId)
      : filesDir(ctx.root, projectId)
    if (!inside(path.join(ctx.root, "projects", projectId), base)) return cors(fail(400, "invalid deploy"))
    const rel =
      segments
        .filter((part) => part.length > 0)
        .map((part) => decodeURIComponent(part))
        .join("/") || "index.html"
    if (!inside(base, rel)) return cors(fail(400, "path escapes project root"))
    try {
      const content = await readFile(path.join(base, rel))
      const type = MIME[path.extname(rel)] ?? "application/octet-stream"
      return cors(new Response(new Uint8Array(content), { headers: { "content-type": type } }))
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code == "ENOENT") return cors(fail(404, "not found"))
      throw err
    }
  }

  if (!route.startsWith("/api/webdev")) return cors(fail(404, "not found"))

  const parts = route.slice("/api/webdev/".length).split("/").filter((part) => part.length > 0)
  const { events, record, secretOf } = providers(ctx)

  // /projects
  if (parts[0] == "projects" && parts.length == 1) {
    if (method == "GET") return cors(json(await listProjects(ctx.root)))
    if (method == "POST") {
      const input = await body<{ name?: string }>(req)
      const name = (input.name ?? "").trim()
      if (name.length == 0) return cors(fail(400, "name required"))
      const created = await createProject(ctx.root, name)
      record("PROJECT_CREATED", { projectId: created.id })
      return cors(json(created, 201))
    }
    return cors(fail(405, "method not allowed"))
  }

  const projectId = parts[1] ?? ""
  const project = await meta(ctx.root, projectId)

  // /projects/:id
  if (parts.length == 2) {
    if (method == "GET") {
      if (!project) return cors(fail(404, "unknown project"))
      return cors(json({ ...project, tree: await scan(filesDir(ctx.root, projectId)) }))
    }
    if (method == "DELETE") {
      const gone = await removeProject(ctx.root, projectId)
      return cors(json({ removed: gone }))
    }
    return cors(fail(405, "method not allowed"))
  }

  if (!project) return cors(fail(404, "unknown project"))
  const vault = openVault(path.join(ctx.root, "projects", projectId), ctx.root)

  // /projects/:id/file?path=...
  if (parts[2] == "file" && parts.length == 3) {
    const file = url.searchParams.get("path") ?? ""
    if (method == "GET") {
      const content = await readFileIn(ctx.root, projectId, file)
      if (content == null) return cors(fail(404, "file not found"))
      return cors(json({ path: file, content }))
    }
    if (method == "PUT") {
      const input = await body<{ path?: string; content?: string }>(req)
      const entry = await writeFileIn(ctx.root, projectId, input.path ?? file, input.content ?? "")
      return cors(json(entry))
    }
    return cors(fail(405, "method not allowed"))
  }

  // /projects/:id/secrets[...]
  if (parts[2] == "secrets") {
    if (parts.length == 3 && method == "GET") return cors(json(await vault.masked()))
    if (parts.length == 4 && method == "PUT") {
      const input = await body<{ value?: string }>(req)
      const value = input.value ?? ""
      if (value.length == 0) return cors(fail(400, "value required"))
      await vault.set(decodeURIComponent(parts[3]), value)
      await events.append("SECRET_SET", { name: parts[3] })
      return cors(json({ ok: true }))
    }
    if (parts.length == 4 && method == "DELETE") {
      const gone = await vault.remove(decodeURIComponent(parts[3]))
      return cors(json({ removed: gone }))
    }
    if (parts[3] == "import" && parts.length == 4 && method == "POST") {
      const input = await body<{ env?: string }>(req)
      const moved = await vault.import(input.env ?? "")
      record("SECRETS_MIGRATED", { count: moved })
      return cors(json({ moved }))
    }
    return cors(fail(404, "not found"))
  }

  // /projects/:id/db[...]
  if (parts[2] == "db") {
    const db = openDb(ctx.root, projectId)
    if (parts.length == 3 && method == "GET") {
      return cors(json({ state: await db.state(), providers: PROVIDERS, schema: (await db.schemaContent()) ?? "" }))
    }
    if (parts[3] == "schema" && method == "PUT") {
      const input = await body<{ content?: string }>(req)
      await db.writeSchema(input.content ?? "")
      return cors(json({ ok: true }))
    }
    if (parts[3] == "connect" && method == "POST") {
      const input = await body<{ provider?: string; secret?: string }>(req)
      await db.connect((input.provider ?? "postgres") as never, input.secret ?? "DATABASE_URL")
      return cors(json({ ok: true }))
    }
    if (parts[3] == "disconnect" && method == "POST") {
      await db.disconnect()
      return cors(json({ ok: true }))
    }
    if (parts[3] == "snapshots" && parts.length == 4 && method == "POST") {
      const input = await body<{ note?: string }>(req)
      const snap = await db.snapshot(input.note ?? "")
      record("DB_SNAPSHOT_CREATED", { snapshot: snap.id })
      return cors(json(snap, 201))
    }
    if (parts[3] == "snapshots" && parts[5] == "rollback" && method == "POST") {
      await db.rollback(parts[4])
      record("DB_SNAPSHOT_ROLLBACK", { snapshot: parts[4] })
      return cors(json({ ok: true }))
    }
    if (parts[3] == "rows" && method == "GET") {
      const table = url.searchParams.get("table") ?? ""
      return cors(json(await db.rows(table, { secret: secretOf(projectId) })))
    }
    return cors(fail(404, "not found"))
  }

  // /projects/:id/deploys
  if (parts[2] == "deploys" && parts.length == 3) {
    const deploy = openDeploy({ root: ctx.root, projectId, secret: secretOf(projectId), record })
    if (method == "GET") return cors(json(await deploy.state()))
    if (method == "POST") {
      const input = await body<{ target?: string }>(req)
      const target = input.target == "netlify" ? "netlify" : "static"
      const result = await deploy.run(target)
      return cors(json(result, result.entry.status == "success" ? 201 : 200))
    }
    return cors(fail(405, "method not allowed"))
  }

  // /projects/:id/events
  if (parts[2] == "events" && parts.length == 3 && method == "GET") {
    return cors(json(await events.recent()))
  }

  return cors(fail(404, "not found"))
}

export async function start(opts: { root: string; questDir?: string; port?: number }) {
  const server = Bun.serve({
    port: opts.port ?? 3019,
    hostname: "0.0.0.0",
    fetch: (req) => handle(req, { root: opts.root, questDir: opts.questDir }),
  })
  return server
}

function defaultRoot(): string {
  const data = process.env.XDG_DATA_HOME ?? path.join(homedir(), ".local", "share")
  return path.join(data, "kilo", "webdev")
}

if (import.meta.main) {
  const data = process.env.XDG_DATA_HOME ?? path.join(homedir(), ".local", "share")
  const root = process.env.KILO_WEBDEV_HOME ?? defaultRoot()
  // Same store the `kilo` CLI uses by default, so WebDev Studio actions feed
  // the Quest Center economy visible from `kilo quest` / `kilo rank`.
  const questDir = process.env.KILO_QUEST_HOME ?? path.join(data, "kilo", "quest")
  const port = process.env.KILO_WEBDEV_PORT ? Number(process.env.KILO_WEBDEV_PORT) : undefined
  void start({ root, questDir, port }).then((server) => {
    console.log(`Kilo WebDev Studio API on :${server.port} (data: ${root}, quests: ${questDir})`)
  })
}
