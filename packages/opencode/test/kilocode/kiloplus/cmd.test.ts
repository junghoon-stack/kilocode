import { describe, expect, test } from "bun:test"
import { mkdtemp, writeFile } from "fs/promises"
import { tmpdir } from "os"
import path from "path"
import { handleAuto, handleFix, handleInline, handleReview, handleTeam } from "@/kilocode/cli/cmd/kiloplus"
import { inlinePayload, localRunner } from "@/kilocode/kiloplus/runner"
import { run } from "@/kilocode/kiloplus/fanout"

async function scratch() {
  return mkdtemp(path.join(tmpdir(), "kilo-plus-"))
}

function capture() {
  const lines: string[] = []
  return {
    out: (line: string) => lines.push(line.replace(/\x1b\[[0-9;]*m/g, "")),
    lines,
  }
}

describe("kilo+ local runner", () => {
  test("team flow with a real verify command approves and feeds the quest engine", async () => {
    const dir = await scratch()
    const { out, lines } = capture()
    await handleTeam({ goal: "prepare the release checklist", verify: "echo verify-ok", dir, out })
    const text = lines.join("\n")
    expect(text).toContain("Kilo+ Team Fan-out")
    expect(text).toContain("approved after 1 loop(s)")
    expect(text).toContain("free focus session")
    expect(text).toContain("File-Picker")
    expect(text).toContain("Thinker (simulated)")
    // quest events landed in the local quest store
    const state = await Bun.file(path.join(dir, "quest_local.json")).json()
    expect(state.done["public-api-pioneer|"]).toBeUndefined()
  })

  test("fanout with local runner picks files by keyword", async () => {
    const dir = await scratch()
    await writeFile(path.join(dir, "parser.ts"), "export const parser = 1\n")
    const result = await run({ goal: "fix the parser bug", runner: localRunner({ root: dir, verify: "echo ok" }), root: dir })
    expect(result.files).toContain("parser.ts")
    expect(result.approved).toBe(true)
  })
})

describe("kilo+ auto command", () => {
  test("runs the loop end to end and reports attempts", async () => {
    const dir = await scratch()
    const marker = path.join(dir, ".kloop-done")
    const { out, lines } = capture()
    await handleAuto({
      goal: "make the build green",
      cmd: `if [ -f ${marker} ]; then exit 0; else touch ${marker}; echo "Error: boom"; exit 1; fi`,
      attempts: 5,
      dir,
      out,
    })
    const text = lines.join("\n")
    expect(text).toContain("Kilo+ Auto Loop")
    expect(text).toContain("attempt 1 ✗")
    expect(text).toContain("attempt 2 ✓")
    expect(text).toContain("verify loop clean")
    expect(process.exitCode).toBeUndefined()
  })

  test("failing loop sets exit code", async () => {
    const { out, lines } = capture()
    await handleAuto({ goal: "hopeless", cmd: "echo 'Error: stuck'; exit 1", attempts: 2, dir: await scratch(), out })
    expect(lines.join("\n")).toContain("still failing")
    expect(process.exitCode).toBe(1)
    process.exitCode = 0
  })
})

describe("kilo+ pipes", () => {
  test("fix analyzes a piped log file", async () => {
    const dir = await scratch()
    const logFile = path.join(dir, "error.log")
    await writeFile(logFile, "src/util.ts(4,1): error TS2304: Cannot find name 'beta'.\n")
    const { out, lines } = capture()
    await handleFix({ file: logFile, dir, out })
    const text = lines.join("\n")
    expect(text).toContain("Kilo+ Fix Analysis")
    expect(text).toContain("TS2304")
    expect(text).toContain("src/util.ts:4")
  })

  test("review blocks a secret and sets the exit code", async () => {
    const dir = await scratch()
    const diffFile = path.join(dir, "diff.patch")
    await writeFile(diffFile, `+++ b/src/config.ts\n+const key = "ghp_aaaaaaaaaaaaaaaaaaaa1234"\n`)
    const { out, lines } = capture()
    await handleReview({ file: diffFile, dir, out })
    expect(lines.join("\n")).toContain("BLOCK")
    expect(lines.join("\n")).toContain("secret-github-token")
    expect(process.exitCode).toBe(1)
    process.exitCode = 0
  })

  test("review approves a clean diff", async () => {
    const dir = await scratch()
    const diffFile = path.join(dir, "diff.patch")
    await writeFile(diffFile, `+++ b/src/a.ts\n+const a = 2\n`)
    const { out, lines } = capture()
    await handleReview({ file: diffFile, dir, out })
    expect(lines.join("\n")).toContain("APPROVE")
  })
})

describe("kilo+ inline", () => {
  test("builds the inline edit payload with imports and enclosing declaration", async () => {
    const dir = await scratch()
    const file = path.join(dir, "demo.ts")
    await writeFile(
      file,
      [
        "import { x } from \"./x\"",
        "",
        "export function demo() {",
        "  const a = 1",
        "  const b = 2",
        "  return a + b",
        "}",
        "",
      ].join("\n"),
    )
    const payload = await inlinePayload({ root: dir, file: "demo.ts", start: 5, end: 6, instruction: "rename b to c" })
    expect(payload.selection).toBe("  const b = 2\n  return a + b")
    expect(payload.enclosing).toContain("export function demo()")
    expect(payload.imports).toContain(`import { x }`)
    expect(payload.instruction).toBe("rename b to c")
  })

  test("rejects paths that escape the project root", async () => {
    const dir = await scratch()
    expect(inlinePayload({ root: dir, file: "../outside.ts", start: 1, end: 2 })).rejects.toThrow("escapes project root")
  })

  test("inline command requires file and range", async () => {
    const { out, lines } = capture()
    await handleInline({ out })
    expect(lines.join("\n")).toContain("usage: kilo+ inline")
    expect(process.exitCode).toBe(1)
    process.exitCode = 0
  })
})
