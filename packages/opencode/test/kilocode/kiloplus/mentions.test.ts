import { describe, expect, test } from "bun:test"
import { execFile } from "child_process"
import { mkdir, mkdtemp, writeFile } from "fs/promises"
import { tmpdir } from "os"
import path from "path"
import { promisify } from "util"
import { parse, resolve } from "@/kilocode/kiloplus/mentions"

const run = promisify(execFile)

async function project(): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "kilo-mentions-"))
  await mkdir(path.join(dir, "src"), { recursive: true })
  await writeFile(
    path.join(dir, "src", "util.ts"),
    ["export function alpha() {", "  return 1", "}", "", "export const beta = 2", ""].join("\n"),
  )
  await writeFile(path.join(dir, "README.md"), "# Demo project\n\nBuild things.\n")
  return dir
}

describe("mention parsing", () => {
  test("parses the five context kinds with optional tokens", () => {
    const mentions = parse("check @Files then @Symbols:alpha @Git @Docs and @Web")
    expect(mentions.map((m) => m.kind)).toEqual(["files", "symbols", "git", "docs", "web"])
    expect(mentions[1].token).toBe("alpha")
  })

  test("bare path mentions resolve to files", () => {
    const mentions = parse("look at @src/util.ts first")
    expect(mentions).toEqual([{ kind: "files", token: "src/util.ts" }])
  })

  test("emails are not file mentions", () => {
    expect(parse("ping me at dev@example.com")).toEqual([])
  })

  test("deduplicates repeated mentions", () => {
    expect(parse("@Git @Git @Files")).toEqual([
      { kind: "files" },
      { kind: "git" },
    ])
  })
})

describe("mention resolution", () => {
  test("resolves @Files to file content with root confinement", async () => {
    const dir = await project()
    const blocks = await resolve({ root: dir, text: "@src/util.ts" })
    expect(blocks).toHaveLength(1)
    expect(blocks[0].content).toContain("export function alpha")
    const escape = await resolve({ root: dir, text: "@../outside.ts" })
    expect(escape[0].content).toContain("escapes project root")
  })

  test("resolves @Symbols via the lightweight indexer", async () => {
    const dir = await project()
    const blocks = await resolve({ root: dir, text: "@Symbols:alpha" })
    expect(blocks[0].content).toContain("alpha — src/util.ts:1")
    const miss = await resolve({ root: dir, text: "@Symbols:zzz" })
    expect(miss[0].content).toBe("no symbols indexed")
  })

  test("resolves @Git from the project log", async () => {
    const dir = await project()
    await run("git", ["-C", dir, "init"], { timeout: 30_000 })
    await run("git", ["-C", dir, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "--allow-empty", "-m", "init"], { timeout: 30_000 })
    const blocks = await resolve({ root: dir, text: "@Git" })
    expect(blocks[0].content).toContain("init")
  })

  test("resolves @Docs from README", async () => {
    const dir = await project()
    const blocks = await resolve({ root: dir, text: "@Docs" })
    expect(blocks[0].content).toContain("# Demo project")
  })

  test("@Web honestly reports the offline boundary", async () => {
    const blocks = await resolve({ root: await project(), text: "@Web" })
    expect(blocks[0].content).toContain("unavailable offline")
  })
})
