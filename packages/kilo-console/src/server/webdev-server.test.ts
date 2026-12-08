import { describe, expect, test } from "bun:test"
import { mkdtemp, readFile } from "fs/promises"
import { tmpdir } from "os"
import path from "path"
import { crc32, zipStore } from "./webdev/zip"
import { safeId } from "./webdev/types"
import { mask, openVault, fingerprint } from "./webdev/vault"
import { create, list, meta, read, write, scan, filesDir, STARTER_FILES } from "./webdev/projects"
import { openDb, PROVIDERS, SCHEMA_FILE } from "./webdev/db"
import { openDeploy, type FetchLike } from "./webdev/deploy"
import { openEvents, questRecorder, teeRecorder } from "./webdev/events"
import { handle } from "./webdev-server"
import { inside } from "./webdev/types"

async function root(): Promise<string> {
  return mkdtemp(path.join(tmpdir(), "kilo-webdev-"))
}

const jsonReq = (url: string, method: string, payload?: unknown): Request =>
  new Request(`http://localhost:3019${url}`, {
    method,
    headers: { "content-type": "application/json" },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  })

describe("vault", () => {
  test("mask follows the spec format sk-••••last4", () => {
    expect(mask("sk-abcdefghij0123456789")).toBe("sk-••••6789")
    expect(mask("short")).toBe("•••••")
  })

  test("encrypts, lists masked, decrypts, deletes", async () => {
    const dir = await root()
    const vault = openVault(path.join(dir, "p1"), dir)
    await vault.set("netlify_token", "nfp_secretvalue123456")
    const masked = await vault.masked()
    expect(masked[0].name).toBe("netlify_token")
    expect(masked[0].masked).toContain("••••")
    expect(masked[0].masked).not.toContain("secretvalue")
    expect(await vault.get("netlify_token")).toBe("nfp_secretvalue123456")
    expect(await vault.remove("netlify_token")).toBe(true)
    expect(await vault.get("netlify_token")).toBeUndefined()
  })

  test("imports .env content line by line", async () => {
    const dir = await root()
    const vault = openVault(path.join(dir, "p1"), dir)
    const moved = await vault.import('# comment\nDATABASE_URL="postgres://u:p@h/db"\nEMPTY=\nBROKEN\nAPI_KEY=abc123\n')
    expect(moved).toBe(2)
    expect(await vault.get("DATABASE_URL")).toBe("postgres://u:p@h/db")
    expect(await vault.get("API_KEY")).toBe("abc123")
  })

  test("fingerprint is deterministic without storing plaintext", () => {
    expect(fingerprint("abc", "s")).toBe(fingerprint("abc", "s"))
    expect(fingerprint("abc", "s")).not.toBe(fingerprint("abd", "s"))
  })
})

describe("zip", () => {
  test("crc32 matches the known value for the ASCII check string", () => {
    const data = Buffer.from("123456789")
    expect(crc32(data)).toBe(0xcbf43926)
  })

  test("zipStore round-trips through the central directory", () => {
    const files = [
      { path: "index.html", content: Buffer.from("<h1>hi</h1>") },
      { path: "app.js", content: Buffer.from("console.log(1)") },
    ]
    const zip = zipStore(files)
    // parse central directory end record
    const eocd = zip.length - 22
    expect(zip.readUInt32LE(eocd)).toBe(0x06054b50)
    expect(zip.readUInt16LE(eocd + 8)).toBe(2)
    const cdOffset = zip.readUInt32LE(eocd + 16)
    const names: string[] = []
    let at = cdOffset
    while (zip.readUInt32LE(at) == 0x02014b50) {
      const nameLen = zip.readUInt16LE(at + 28)
      names.push(zip.subarray(at + 46, at + 46 + nameLen).toString())
      const localOffset = zip.readUInt32LE(at + 42)
      // verify the local header + stored content
      expect(zip.readUInt32LE(localOffset)).toBe(0x04034b50)
      at += 46 + nameLen + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32)
    }
    expect(names.sort()).toEqual(["app.js", "index.html"])
  })
})

describe("projects", () => {
  test("create scaffolds the starter app and reads back", async () => {
    const dir = await root()
    const created = await create(dir, "Pulse App")
    expect(created.starter).toBe(true)
    const tree = await scan(filesDir(dir, created.id))
    expect(tree.map((item) => item.path).sort()).toEqual(["app.js", "index.html", "styles.css"])
    const html = await read(dir, created.id, "index.html")
    expect(html).toContain("Kilo WebDev Studio")
    const all = await list(dir)
    expect(all).toHaveLength(1)
    expect(all[0].files).toBe(3)
    expect(await meta(dir, created.id)).toEqual(created)
    expect(STARTER_FILES["index.html"]).toContain("<!doctype html>")
  })

  test("read/write confine paths to the project root", async () => {
    const dir = await root()
    const created = await create(dir, "confine")
    await expect(read(dir, created.id, "../other/secret")).rejects.toThrow("escapes project root")
    await expect(write(dir, created.id, "../../escape.txt", "nope")).rejects.toThrow("escapes project root")
    const entry = await write(dir, created.id, "db/schema.sql", "CREATE TABLE t(id int);")
    expect(entry.path).toBe("db/schema.sql")
    expect(await read(dir, created.id, "db/schema.sql")).toContain("CREATE TABLE")
  })
})

describe("database snapshots", () => {
  test("schema write, snapshot, rollback round-trip", async () => {
    const dir = await root()
    const created = await create(dir, "snapapp")
    const db = openDb(dir, created.id)
    await db.writeSchema("CREATE TABLE users (id int);")
    const snap = await db.snapshot("before change")
    await db.writeSchema("CREATE TABLE users (id int); ALTER TABLE users ADD email text;")
    const back = await db.rollback(snap.id)
    expect(back.restored).toBe(true)
    expect(await db.schemaContent()).toBe("CREATE TABLE users (id int);")
    await expect(db.rollback("snap-missing")).rejects.toThrow("unknown snapshot")
    const state = await db.state()
    expect(state.connected).toBe(false)
    expect(state.snapshots).toHaveLength(1)
  })

  test("connect validates providers and rows reports honestly without secrets", async () => {
    const dir = await root()
    const created = await create(dir, "dbapp")
    const db = openDb(dir, created.id)
    await db.connect("supabase", "SUPABASE_DB_URL")
    const rows = await db.rows("users", { secret: async () => undefined })
    expect(rows.ok).toBe(false)
    if (!rows.ok) expect(rows.why).toContain("not found in the vault")
    expect(PROVIDERS.some((item) => item.id == "d1")).toBe(true)
    await expect(db.connect("mysql" as never, "X")).rejects.toThrow("unknown provider")
    expect(SCHEMA_FILE).toBe("db/schema.sql")
  })
})

describe("deploy adapters", () => {
  test("static deploy freezes the files and serves them", async () => {
    const dir = await root()
    const created = await create(dir, "staticapp")
    const deploy = openDeploy({ root: dir, projectId: created.id, secret: async () => undefined })
    const out = await deploy.run("static")
    expect(out.entry.status).toBe("success")
    expect(out.entry.url).toBe(`/preview/${created.id}/?deploy=${out.entry.id}`)
    const frozen = await readFile(path.join(dir, "projects", created.id, "deploys", out.entry.id, "index.html"), "utf8")
    expect(frozen).toContain("Kilo WebDev Studio")
    const state = await deploy.state()
    expect(state.entries).toHaveLength(1)
  })

  test("netlify deploy hits the real API shape with an injected fetch", async () => {
    const dir = await root()
    const created = await create(dir, "netapp")
    const vault = openVault(path.join(dir, "projects", created.id), dir)
    await vault.set("netlify_token", "nfp_test")
    const calls: { url: string; init?: RequestInit }[] = []
    const fetch: FetchLike = async (input, init) => {
      const url = String(input)
      calls.push({ url, init })
      if (url.endsWith("/api/v1/sites")) {
        return new Response(JSON.stringify({ id: "site-1", ssl_url: "https://site-1.netlify.app" }), { status: 201 })
      }
      return new Response(JSON.stringify({ id: "dep-1", state: "processing" }), { status: 200 })
    }
    const deploy = openDeploy({ root: dir, projectId: created.id, secret: (name) => vault.get(name), fetch })
    const out = await deploy.run("netlify")
    expect(out.entry.status).toBe("success")
    expect(out.entry.url).toBe("https://site-1.netlify.app")
    expect(calls).toHaveLength(2)
    expect(calls[0].url).toBe("https://api.netlify.com/api/v1/sites")
    expect(String(calls[1].url)).toBe("https://api.netlify.com/api/v1/sites/site-1/deploys")
    expect(calls[1].init?.headers).toMatchObject({ authorization: "Bearer nfp_test" })
  })

  test("netlify deploy without a token fails honestly", async () => {
    const dir = await root()
    const created = await create(dir, "notok")
    const deploy = openDeploy({ root: dir, projectId: created.id, secret: async () => undefined })
    const out = await deploy.run("netlify")
    expect(out.entry.status).toBe("failed")
    expect(out.entry.log[0]).toContain("netlify_token")
  })
})

describe("events + recorders", () => {
  test("openEvents appends and reads JSONL", async () => {
    const dir = await root()
    const events = openEvents(dir)
    await events.append("DEPLOY_SUCCESS", { target: "static" })
    await events.append("SECRETS_MIGRATED", { count: 2 })
    const rows = await events.recent()
    expect(rows.map((row) => row.type)).toEqual(["SECRETS_MIGRATED", "DEPLOY_SUCCESS"])
  })

  test("questRecorder is best effort and teeRecorder fans out", async () => {
    const seen: string[] = []
    const recorder = teeRecorder(
      async (type) => {
        seen.push(`local:${type}`)
      },
      async () => {
        throw new Error("boom")
      },
    )
    recorder("DEPLOY_SUCCESS")
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(seen).toEqual(["local:DEPLOY_SUCCESS"])
    expect(questRecorder(undefined)).toBeUndefined()
  })
})

describe("http router", () => {
  test("full project lifecycle over the API", async () => {
    const dir = await root()
    const ctx = { root: dir }

    const created = (await (await handle(jsonReq("/api/webdev/projects", "POST", { name: "Http App" }), ctx)).json()) as { id: string }
    const got = await handle(jsonReq(`/api/webdev/projects/${created.id}`, "GET"), ctx)
    const info = (await got.json()) as { tree: { path: string }[] }
    expect(info.tree.map((item) => item.path).sort()).toEqual(["app.js", "index.html", "styles.css"])

    const write = await handle(jsonReq(`/api/webdev/projects/${created.id}/file`, "PUT", { path: "index.html", content: "<h1>edited</h1>" }), ctx)
    expect(write.status).toBe(200)

    const fileRes = await handle(jsonReq(`/api/webdev/projects/${created.id}/file?path=index.html`, "GET"), ctx)
    expect(((await fileRes.json()) as { content: string }).content).toBe("<h1>edited</h1>")

    // live preview serves the edited file
    const preview = await handle(new Request(`http://localhost:3019/preview/${created.id}/index.html`), ctx)
    expect(await preview.text()).toBe("<h1>edited</h1>")
    expect(preview.headers.get("content-type")).toContain("text/html")

    // preview blocks escape attempts: dot-segments in the path are already
    // neutralized by URL normalization (404), and query-param traversal hits
    // the inside() confinement check (400)
    const normalized = await handle(new Request(`http://localhost:3019/preview/${created.id}/../vault.key`), ctx)
    expect(normalized.status).toBe(404)
    const escape = await handle(new Request(`http://localhost:3019/preview/${created.id}/index.html?deploy=../../vault.key`), ctx)
    expect(escape.status).toBe(400)
  })

  test("static deploy + frozen preview + event trail", async () => {
    const dir = await root()
    const ctx = { root: dir }
    const created = (await (await handle(jsonReq("/api/webdev/projects", "POST", { name: "Frozen" }), ctx)).json()) as { id: string }
    const deployRes = await handle(jsonReq(`/api/webdev/projects/${created.id}/deploys`, "POST", { target: "static" }), ctx)
    const deployed = (await deployRes.json()) as { entry: { status: string; url: string } }
    expect(deployed.entry.status).toBe("success")
    const frozen = await handle(new Request(`http://localhost:3019${deployed.entry.url}`), ctx)
    expect((await frozen.text()).replace(/\?t=\d+/, "")).toContain("<!doctype html>")
    const events = (await (await handle(jsonReq(`/api/webdev/projects/${created.id}/events`, "GET"), ctx)).json()) as { type: string }[]
    expect(events.map((row) => row.type)).toContain("DEPLOY_SUCCESS")
  })

  test("secrets never leak plaintext over the API", async () => {
    const dir = await root()
    const ctx = { root: dir }
    const created = (await (await handle(jsonReq("/api/webdev/projects", "POST", { name: "Vaulted" }), ctx)).json()) as { id: string }
    await handle(jsonReq(`/api/webdev/projects/${created.id}/secrets/netlify_token`, "PUT", { value: "nfp_supersecret42" }), ctx)
    const list = (await (await handle(jsonReq(`/api/webdev/projects/${created.id}/secrets`, "GET"), ctx)).json()) as { masked: string }[]
    expect(list[0].masked).toContain("••••")
    expect(JSON.stringify(list)).not.toContain("supersecret")
    const moved = (await (
      await handle(jsonReq(`/api/webdev/projects/${created.id}/secrets/import`, "POST", { env: "DATABASE_URL=postgres://x" }), ctx)
    ).json()) as { moved: number }
    expect(moved.moved).toBe(1)
  })

  test("unknown routes answer 404 and cors is present", async () => {
    const dir = await root()
    const res = await handle(new Request("http://localhost:3019/api/webdev/nope"), { root: dir })
    expect(res.status).toBe(404)
    expect(res.headers.get("access-control-allow-origin")).toBe("*")
    const preflight = await handle(new Request("http://localhost:3019/api/webdev/projects", { method: "OPTIONS" }), { root: dir })
    expect(preflight.status).toBe(204)
  })
})

describe("types helpers", () => {
  test("inside and safeId", () => {
    expect(inside("/tmp/a", "/tmp/a/b")).toBe(true)
    expect(inside("/tmp/a", "/tmp/ab")).toBe(false)
    expect(safeId("!!My App!!")).toMatch(/^[a-z0-9-]+$/)
  })
})
