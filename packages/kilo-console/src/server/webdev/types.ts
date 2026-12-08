import path from "path"

export type TreeEntry = { path: string; size: number; mtime: number }

export type ProjectMeta = {
  id: string
  name: string
  createdAt: number
  starter: boolean
}

export type ProjectInfo = ProjectMeta & {
  files: number
  bytes: number
}

export type SecretMasked = { name: string; masked: string; updatedAt: number }

export type DbProvider = "postgres" | "supabase" | "neon" | "d1"

export type Snapshot = { id: string; at: number; note: string; bytes: number }

export type DbState = {
  provider: DbProvider
  connected: boolean
  connSecret?: string
  schemaFile: string
  snapshots: Snapshot[]
  lastError?: string
}

export type DeployEntry = {
  id: string
  target: "static" | "netlify"
  at: number
  status: "success" | "failed"
  url?: string
  log: string[]
}

export type DeployState = { entries: DeployEntry[] }

export type EventRow = { type: string; at: number; data?: Record<string, string | number | boolean> }

export type Recorder = (type: string, data?: Record<string, string | number | boolean>) => unknown

export function safeId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24)
  return `${slug || "app"}-${Date.now().toString(36).slice(-6)}`
}

export function inside(root: string, target: string): boolean {
  const resolved = path.resolve(root, target)
  return resolved == path.resolve(root) || resolved.startsWith(path.resolve(root) + path.sep)
}
