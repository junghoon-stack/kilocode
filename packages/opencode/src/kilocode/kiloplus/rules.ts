export type RuleKind = "kilo" | "agents" | "claude" | "cursor"

export type RuleFile = { kind: RuleKind; path: string; text: string; mtime: number }

const NAMES: { name: string; kind: RuleKind }[] = [
  { name: ".kilorules", kind: "kilo" },
  { name: "AGENTS.md", kind: "agents" },
  { name: "CLAUDE.md", kind: "claude" },
  { name: ".cursorrules", kind: "cursor" },
]

// Precedence for merged context: Kilo rules first, then the ecosystem files.
const ORDER: Record<RuleKind, number> = { kilo: 0, agents: 1, claude: 2, cursor: 3 }

const LABEL: Record<RuleKind, string> = {
  kilo: ".kilorules",
  agents: "AGENTS.md",
  claude: "CLAUDE.md",
  cursor: ".cursorrules",
}

import { stat } from "fs/promises"

// Same-size rewrites inside one mtime tick can collide, so a stamps match is
// only trusted for TTL_MS; after that the files are re-read unconditionally.
const TTL_MS = 50

type CacheEntry = { stamps: string; files: RuleFile[]; at: number }
const cache = new Map<string, CacheEntry>()

async function stamps(root: string): Promise<string> {
  const out: string[] = []
  for (const item of NAMES) {
    try {
      const info = await stat(`${root}/${item.name}`)
      out.push(String(info.mtimeMs))
    } catch {
      out.push("-")
    }
  }
  return out.join(":")
}

export async function discover(root: string): Promise<RuleFile[]> {
  const key = root
  const now = await stamps(root)
  const hit = cache.get(key)
  if (hit && hit.stamps == now && Date.now() - hit.at < TTL_MS) return hit.files
  const files: RuleFile[] = []
  for (const item of NAMES) {
    const path = `${root}/${item.name}`
    const file = Bun.file(path)
    if (!(await file.exists())) continue
    files.push({ kind: item.kind, path, text: await file.text(), mtime: file.lastModified })
  }
  files.sort((a, b) => ORDER[a.kind] - ORDER[b.kind])
  cache.set(key, { stamps: now, files, at: Date.now() })
  return files
}

export function merge(files: RuleFile[]): string {
  if (files.length == 0) return ""
  return files
    .map((file) => `# ${LABEL[file.kind]} (${file.path})\n\n${file.text.trim()}`)
    .join("\n\n---\n\n")
}

// Context payload handed to every agent role and pipe command. Empty rules
// resolve to "" so callers can concatenate without conditionals.
export async function context(root: string): Promise<string> {
  return merge(await discover(root))
}

export function kinds(files: RuleFile[]): RuleKind[] {
  return files.map((file) => file.kind)
}
