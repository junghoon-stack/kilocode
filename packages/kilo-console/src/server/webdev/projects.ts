import { mkdir, readFile, writeFile, readdir, rm, stat } from "node:fs/promises"
import path from "path"
import { inside, safeId, type ProjectInfo, type ProjectMeta, type TreeEntry } from "./types"

export const STARTER_FILES: Record<string, string> = {
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kilo WebDev App</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main>
      <h1>Built with <span class="accent">Kilo WebDev Studio</span></h1>
      <p>Edit files in the Code tab — the Preview re-renders instantly.</p>
      <button id="pulse">Pulse</button>
      <div id="box"></div>
    </main>
    <script src="app.js"></script>
  </body>
</html>
`,
  "styles.css": `:root { color-scheme: dark; }
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #0b0e14;
  color: #e6edf3;
  font-family: ui-sans-serif, system-ui, sans-serif;
}
main { text-align: center; padding: 2rem; }
.accent { color: #b8ff29; }
button {
  background: #b8ff29;
  border: 0;
  border-radius: 8px;
  padding: 0.5rem 1.2rem;
  font-weight: 600;
  cursor: pointer;
}
#box {
  margin-top: 1.5rem;
  height: 60px;
  border-radius: 10px;
  background: #1b2230;
  transition: transform 0.25s ease, background 0.25s ease;
}
#box.live { transform: scale(1.15); background: #b8ff29; }
`,
  "app.js": `const box = document.getElementById("box")
document.getElementById("pulse").addEventListener("click", () => {
  box.classList.toggle("live")
})
`,
}

export function projectDir(root: string, id: string): string {
  const dir = path.join(root, "projects", id)
  if (!inside(path.join(root, "projects"), dir)) throw new Error("invalid project id")
  return dir
}

export function filesDir(root: string, id: string): string {
  return path.join(projectDir(root, id), "files")
}

async function exists(target: string): Promise<boolean> {
  try {
    await stat(target)
    return true
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code == "ENOENT") return false
    throw err
  }
}

async function createId(root: string, name: string): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = safeId(name)
    if (!(await exists(projectDir(root, id)))) return id
  }
  return `${safeId(name)}-${randomSuffix()}`
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 8)
}

export async function create(root: string, name: string): Promise<ProjectMeta> {
  const id = await createId(root, name)
  const dir = projectDir(root, id)
  const files = path.join(dir, "files")
  for (const [file, content] of Object.entries(STARTER_FILES)) {
    await mkdir(path.dirname(path.join(files, file)), { recursive: true })
    await writeFile(path.join(files, file), content)
  }
  const meta: ProjectMeta = { id, name, createdAt: Date.now(), starter: true }
  await writeFile(path.join(dir, "meta.json"), JSON.stringify(meta, null, 2))
  return meta
}

export async function meta(root: string, id: string): Promise<ProjectMeta | undefined> {
  try {
    return JSON.parse(await readFile(path.join(projectDir(root, id), "meta.json"), "utf8")) as ProjectMeta
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code == "ENOENT") return undefined
    throw err
  }
}

export async function list(root: string): Promise<ProjectInfo[]> {
  const dir = path.join(root, "projects")
  let ids: string[] = []
  try {
    ids = await readdir(dir)
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code == "ENOENT") return []
    throw err
  }
  const out: ProjectInfo[] = []
  for (const id of ids) {
    const meta = await readFile(path.join(dir, id, "meta.json"), "utf8")
      .then((raw) => JSON.parse(raw) as ProjectMeta)
      .catch(() => undefined)
    if (!meta) continue
    const tree = await scan(filesDir(root, id))
    out.push({
      ...meta,
      files: tree.length,
      bytes: tree.reduce((sum, item) => sum + item.size, 0),
    })
  }
  return out.sort((a, b) => b.createdAt - a.createdAt)
}

export async function remove(root: string, id: string): Promise<boolean> {
  if (!(await exists(projectDir(root, id)))) return false
  await rm(projectDir(root, id), { recursive: true })
  return true
}

export async function scan(dir: string, prefix = ""): Promise<TreeEntry[]> {
  let items: import("node:fs").Dirent[]
  try {
    items = await readdir(dir, { withFileTypes: true })
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code == "ENOENT") return []
    throw err
  }
  const out: TreeEntry[] = []
  for (const item of items) {
    if (item.name.startsWith(".")) continue
    const rel = prefix ? `${prefix}/${item.name}` : item.name
    if (item.isDirectory()) {
      out.push(...(await scan(path.join(dir, item.name), rel)))
      continue
    }
    const info = await stat(path.join(dir, item.name))
    out.push({ path: rel, size: info.size, mtime: info.mtimeMs })
  }
  return out.sort((a, b) => a.path.localeCompare(b.path))
}

export async function read(root: string, id: string, file: string): Promise<string | undefined> {
  const base = filesDir(root, id)
  if (!inside(base, file)) throw new Error("path escapes project root")
  try {
    return await readFile(path.join(base, file), "utf8")
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code == "ENOENT") return undefined
    throw err
  }
}

export async function write(root: string, id: string, file: string, content: string): Promise<TreeEntry> {
  const base = filesDir(root, id)
  if (!inside(base, file)) throw new Error("path escapes project root")
  const target = path.join(base, file)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, content)
  const info = await stat(target)
  return { path: file, size: info.size, mtime: info.mtimeMs }
}
