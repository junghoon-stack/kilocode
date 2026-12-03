import { Buffer } from "node:buffer"
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "path"
import { filesDir, projectDir, scan } from "./projects"
import { zipStore } from "./zip"
import { inside, type DeployEntry, type DeployState } from "./types"

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>
type Persisted = { netlifySiteId?: string; netlifySiteUrl?: string; entries: DeployEntry[] }

const empty = (): Persisted => ({ entries: [] })

function statePath(dir: string): string {
  return path.join(dir, "deploy.json")
}

async function load(dir: string): Promise<Persisted> {
  try {
    return JSON.parse(await readFile(statePath(dir), "utf8")) as Persisted
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code == "ENOENT") return empty()
    throw err
  }
}

async function save(dir: string, state: Persisted) {
  await mkdir(dir, { recursive: true })
  await writeFile(statePath(dir), JSON.stringify(state, null, 2))
}

export type DeployResult = { entry: DeployEntry; state: Persisted }

export function openDeploy(opts: {
  root: string
  projectId: string
  secret: (name: string) => Promise<string | undefined>
  fetch?: FetchLike
  record?: (type: string, data?: Record<string, string | number | boolean>) => unknown
}) {
  const dir = projectDir(opts.root, opts.projectId)
  const deploysDir = path.join(dir, "deploys")
  const fetch = opts.fetch ?? ((input, init) => fetch2(input, init))

  async function collectFiles(): Promise<{ path: string; content: Buffer }[]> {
    const base = filesDir(opts.root, opts.projectId)
    const tree = await scan(base)
    const out: { path: string; content: Buffer }[] = []
    for (const item of tree) {
      out.push({ path: item.path, content: await readFile(path.join(base, item.path)) })
    }
    return out
  }

  async function deployStatic(id: string): Promise<DeployEntry> {
    const log: string[] = []
    const tree = await scan(filesDir(opts.root, opts.projectId))
    log.push(`collecting ${tree.length} file(s)`)
    const target = path.join(deploysDir, id)
    if (!inside(deploysDir, target)) throw new Error("invalid deploy id")
    await cp(filesDir(opts.root, opts.projectId), target, { recursive: true })
    const served = await scan(target)
    log.push(`frozen at /preview/${opts.projectId}/?deploy=${id} (${served.length} file(s))`)
    return {
      id,
      target: "static",
      at: Date.now(),
      status: "success",
      log,
      url: `/preview/${opts.projectId}/?deploy=${id}`,
    }
  }

  async function deployNetlify(id: string): Promise<DeployEntry> {
    const log: string[] = []
    const token = await opts.secret("netlify_token")
    if (!token) throw new Error('missing "netlify_token" secret — add it in the Secrets tab (your own token only)')
    log.push("token found in vault")
    const state = await load(dir)

    let siteId = state.netlifySiteId
    if (!siteId) {
      const site = await fetch("https://api.netlify.com/api/v1/sites", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ name: `kilo-webdev-${opts.projectId}` }),
      })
      if (!site.ok) {
        log.push(`site create failed: ${site.status}`)
        throw new Error(`netlify site create failed: ${site.status}`)
      }
      const info = (await site.json()) as { id: string; ssl_url?: string; admin_url?: string }
      siteId = info.id
      state.netlifySiteId = info.id
      state.netlifySiteUrl = info.ssl_url
      log.push(`site created: ${info.ssl_url ?? info.id}`)
    }

    const files = await collectFiles()
    log.push(`zipping ${files.length} file(s)`)
    const zip = zipStore(files)
    const res = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/zip" },
      body: new Uint8Array(zip),
    })
    if (!res.ok) {
      log.push(`deploy failed: ${res.status}`)
      throw new Error(`netlify deploy failed: ${res.status}`)
    }
    const info = (await res.json()) as { id: string; state?: string; ssl_url?: string }
    log.push(`deploy ${info.id} accepted (${info.state ?? "processing"})`)
    return {
      id,
      target: "netlify",
      at: Date.now(),
      status: "success",
      log,
      url: state.netlifySiteUrl ?? info.ssl_url,
    }
  }

  return {
    async state(): Promise<DeployState> {
      return load(dir)
    },

    async run(target: DeployEntry["target"]): Promise<DeployResult> {
      const id = `deploy-${Date.now().toString(36)}`
      let entry: DeployEntry
      try {
        entry = target == "static" ? await deployStatic(id) : await deployNetlify(id)
        entry.status = "success"
        opts.record?.("DEPLOY_SUCCESS", { target: entry.target, firstForProject: (await load(dir)).entries.length == 0 ? 1 : 0 })
      } catch (err) {
        entry = { id, target, at: Date.now(), status: "failed", log: [String(err)] }
      }
      const state = await load(dir)
      state.entries = [...state.entries, entry]
      await save(dir, state)
      return { entry, state }
    },

    async resetSite(): Promise<void> {
      const state = await load(dir)
      delete state.netlifySiteId
      delete state.netlifySiteUrl
      await save(dir, state)
    },

    async clearDeploys(): Promise<void> {
      const state = await load(dir)
      state.entries = []
      await save(dir, state)
      await rm(deploysDir, { recursive: true, force: true })
    },
  }
}

// Node 18+/Bun both expose global fetch; indirection keeps tests injectable.
function fetch2(input: string, init?: RequestInit): Promise<Response> {
  return fetch(input, init)
}
