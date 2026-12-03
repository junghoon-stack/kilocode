import { describe, expect, test } from "bun:test"
import { mkdtemp } from "fs/promises"
import { tmpdir } from "os"
import path from "path"
import { loop, pickScript, runShell } from "@/kilocode/kiloplus/auto"

async function root(): Promise<string> {
  return mkdtemp(path.join(tmpdir(), "kilo-auto-"))
}

const FAIL_ONCE = `if [ -f .kloop-done ]; then echo "verify ok"; exit 0; else touch .kloop-done; echo "Error: boom in src/index.ts:7"; exit 1; fi`

describe("self-correction loop", () => {
  test("re-runs until the verify command is clean and records the paired events", async () => {
    const dir = await root()
    const events: { type: string; data?: Record<string, string | number | boolean> }[] = []
    const result = await loop({
      root: dir,
      cmd: FAIL_ONCE,
      attempts: 5,
      record: async (type, data) => events.push({ type, data }),
    })
    expect(result.ok).toBe(true)
    expect(result.attempts).toHaveLength(2)
    expect(result.attempts[0].ok).toBe(false)
    expect(result.attempts[0].errors).toHaveLength(1)
    expect(result.attempts[1].ok).toBe(true)
    expect(events.map((item) => item.type)).toEqual(["BUILD_FAILED", "BUILD_PASSED"])
    expect(events[0].data?.failures).toBe(1)
    expect(events[1].data?.attempts).toBe(2)
  })

  test("exhausts the attempt budget and fails loudly", async () => {
    const dir = await root()
    const result = await loop({ root: dir, cmd: "echo 'Error: permanent'; exit 1", attempts: 3 })
    expect(result.ok).toBe(false)
    expect(result.attempts).toHaveLength(3)
    expect(result.summary).toContain("permanent")
  })

  test("test commands record TESTS_* events", async () => {
    const dir = await root()
    const events: string[] = []
    await loop({ root: dir, cmd: "echo 'FAIL src/a.test.ts > case'; exit 1", attempts: 1, record: async (type) => events.push(type) })
    expect(events).toEqual(["TESTS_FAILED"])
  })

  test("throws when no verify command is discoverable or provided", async () => {
    const dir = await root()
    expect(loop({ root: dir })).rejects.toThrow("no build/test script found")
  })

  test("pickScript prefers check → verify → build → test", () => {
    expect(pickScript({ check: "a" })).toBe("a")
    expect(pickScript({ build: "b", test: "t" })).toBe("b")
    expect(pickScript({ test: "t" })).toBe("t")
    expect(pickScript({ lint: "x" })).toBeUndefined()
  })

  test("runShell captures stdout and stderr with exit code", async () => {
    const dir = await root()
    const out = await runShell("echo to-out; echo to-err 1>&2; exit 3", dir)
    expect(out.exit).toBe(3)
    expect(out.output).toContain("to-out")
    expect(out.output).toContain("to-err")
  })
})
