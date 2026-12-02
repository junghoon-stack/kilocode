import { describe, expect, test } from "bun:test"
import { mkdtemp, writeFile } from "fs/promises"
import { tmpdir } from "os"
import path from "path"
import { context, discover, kinds, merge } from "@/kilocode/kiloplus/rules"

async function root(): Promise<string> {
  return mkdtemp(path.join(tmpdir(), "kilo-rules-"))
}

describe("rules", () => {
  test("discovers all four rule files in precedence order", async () => {
    const dir = await root()
    await writeFile(path.join(dir, ".kilorules"), "always use bun")
    await writeFile(path.join(dir, "AGENTS.md"), "agents instructions")
    await writeFile(path.join(dir, "CLAUDE.md"), "claude instructions")
    await writeFile(path.join(dir, ".cursorrules"), "cursor instructions")
    const files = await discover(dir)
    expect(kinds(files)).toEqual(["kilo", "agents", "claude", "cursor"])
    expect(files[0].text).toBe("always use bun")
  })

  test("skips missing files", async () => {
    const dir = await root()
    await writeFile(path.join(dir, "AGENTS.md"), "only agents")
    const files = await discover(dir)
    expect(kinds(files)).toEqual(["agents"])
  })

  test("merge builds labeled sections", async () => {
    const dir = await root()
    await writeFile(path.join(dir, ".kilorules"), "kilo rule")
    await writeFile(path.join(dir, "AGENTS.md"), "agent rule")
    const merged = merge(await discover(dir))
    expect(merged).toContain("# .kilorules")
    expect(merged).toContain("kilo rule")
    expect(merged).toContain("# AGENTS.md")
    expect(merged).toContain("---")
  })

  test("cache refreshes when a rule file changes", async () => {
    const dir = await root()
    await writeFile(path.join(dir, ".kilorules"), "v1")
    expect(await context(dir)).toContain("v1")
    // Same-size rewrite inside one mtime tick is within the 50ms TTL window;
    // a realistic edit (agent or human) always lands after it.
    await Bun.sleep(60)
    await writeFile(path.join(dir, ".kilorules"), "v2")
    expect(await context(dir)).toContain("v2")
  })

  test("empty project yields empty context", async () => {
    const dir = await root()
    expect(await context(dir)).toBe("")
  })
})
