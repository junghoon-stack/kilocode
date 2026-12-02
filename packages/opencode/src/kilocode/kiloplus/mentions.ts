import path from "path"

export type MentionKind = "files" | "symbols" | "git" | "docs" | "web"

export type Mention = { kind: MentionKind; token?: string }

const KINDS = ["files", "symbols", "git", "docs", "web"] as const

// `@Files`, `@Symbols:pattern`, `@Git`, `@Docs`, `@Web`, plus bare file
// mentions like `@src/index.ts` which resolve to the files kind.
export function parse(text: string): Mention[] {
  const out: Mention[] = []
  const seen = new Set<string>()
  const push = (mention: Mention) => {
    const key = `${mention.kind}:${mention.token ?? ""}`
    if (seen.has(key)) return
    seen.add(key)
    out.push(mention)
  }
  for (const kind of KINDS) {
    const re = new RegExp(`@${kind}(?::(\\S+))?`, "gi")
    for (const m of text.matchAll(re)) push({ kind, ...(m[1] ? { token: m[1] } : {}) })
  }
  for (const m of text.matchAll(/(?<![\w.@])@([\w/@.-]+\.[A-Za-z]{1,8})\b/g)) {
    push({ kind: "files", token: m[1] })
  }
  return out
}

export type Block = {
  kind: MentionKind
  ref: string
  content: string
  truncated?: boolean
}

const BYTE_CAP = 32_000

function cap(text: string): { content: string; truncated?: boolean } {
  if (text.length <= BYTE_CAP) return { content: text }
  return { content: text.slice(0, BYTE_CAP), truncated: true }
}

// Lightweight local indexer: top-level declarations via regex instead of a
// full tree-sitter graph — fast, dependency-free, good enough for @Symbols.
const SYMBOL_RE = /^(?:export\s+)?(?:async\s+)?(?:function|class)\s+(\w+)|(?:export\s+)?const\s+(\w+)\s*=/

async function symbols(root: string, filter?: string): Promise<Block> {
  const entries: string[] = []
  const glob = new Bun.Glob("src/**/*.{ts,tsx,js,jsx}")
  let scanned = 0
  for await (const rel of glob.scan({ cwd: root })) {
    if (scanned >= 300) break
    scanned++
    const file = Bun.file(path.join(root, rel))
    const text = await file.text().catch(() => "")
    const lines = text.split("\n")
    for (let i = 0; i < lines.length; i++) {
      const m = SYMBOL_RE.exec(lines[i])
      const name = m?.[1] ?? m?.[2]
      if (!name) continue
      if (filter && !name.toLowerCase().includes(filter.toLowerCase())) continue
      entries.push(`${name} — ${rel}:${i + 1}`)
      if (entries.length >= 50) break
    }
    if (entries.length >= 50) break
  }
  return {
    kind: "symbols",
    ref: filter ?? "*",
    content: entries.length > 0 ? entries.join("\n") : "no symbols indexed",
  }
}

async function git(root: string): Promise<Block> {
  const proc = Bun.spawn(["git", "-C", root, "log", "--oneline", "-n", "10"], {
    stdout: "pipe",
    stderr: "pipe",
  })
  const [log, exit] = await Promise.all([new Response(proc.stdout).text(), proc.exited])
  if (exit != 0) return { kind: "git", ref: "log", content: "not a git repository" }
  return { kind: "git", ref: "log", content: log.trim() }
}

async function docs(root: string): Promise<Block> {
  const readme = Bun.file(`${root}/README.md`)
  if (await readme.exists()) {
    const text = await readme.text()
    return { kind: "docs", ref: "README.md", ...cap(text) }
  }
  return { kind: "docs", ref: "docs", content: "no README.md found" }
}

async function file(root: string, token: string): Promise<Block> {
  const target = path.resolve(root, token)
  if (!target.startsWith(path.resolve(root))) {
    return { kind: "files", ref: token, content: "blocked: path escapes project root" }
  }
  const file = Bun.file(target)
  if (!(await file.exists())) return { kind: "files", ref: token, content: `file not found: ${token}` }
  return { kind: "files", ref: token, ...cap(await file.text()) }
}

export async function resolve(opts: { root: string; text: string }): Promise<Block[]> {
  const mentions = parse(opts.text)
  const blocks: Block[] = []
  for (const mention of mentions) {
    switch (mention.kind) {
      case "files":
        blocks.push(await file(opts.root, mention.token ?? "."))
        break
      case "symbols":
        blocks.push(await symbols(opts.root, mention.token))
        break
      case "git":
        blocks.push(await git(opts.root))
        break
      case "docs":
        blocks.push(await docs(opts.root))
        break
      case "web":
        blocks.push({
          kind: "web",
          ref: mention.token ?? "search",
          content: "web context needs the @Web gateway route (unavailable offline)",
        })
        break
    }
  }
  return blocks
}
