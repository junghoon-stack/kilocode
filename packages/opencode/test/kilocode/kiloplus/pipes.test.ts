import { describe, expect, test } from "bun:test"
import { fix, review } from "@/kilocode/kiloplus/pipes"

const LOG = `Building project...
src/kiloplus/pipes.ts(18,7): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
src/runner.ts(2,1): error TS2304: Cannot find name 'alpha'.`

const CLEAN_DIFF = `diff --git a/src/a.ts b/src/a.ts
--- a/src/a.ts
+++ b/src/a.ts
@@ -1,3 +1,4 @@
 const a = 1
+const b = 2
`

const SECRET_DIFF = `diff --git a/src/config.ts b/src/config.ts
--- a/src/config.ts
+++ b/src/config.ts
@@ -1,2 +1,3 @@
+const key = "sk-abcdef1234567890abcdef12"
 export const cfg = {}
`

describe("kilo+ fix pipe", () => {
  test("maps piped errors to files and records PIPE_ERROR", async () => {
    const events: string[] = []
    const report = await fix({ log: LOG, record: async (type) => events.push(type) })
    expect(report.errors).toHaveLength(2)
    expect(report.files).toEqual(["src/kiloplus/pipes.ts", "src/runner.ts"])
    expect(report.summary).toContain("TS2345")
    expect(events).toEqual(["PIPE_ERROR"])
  })

  test("clean log records nothing", async () => {
    const events: string[] = []
    const report = await fix({ log: "nothing wrong here", record: async (type) => events.push(type) })
    expect(report.errors).toHaveLength(0)
    expect(events).toEqual([])
    expect(report.summary).toContain("no recognizable errors")
  })
})

describe("kilo+ review pipe", () => {
  test("approves a clean diff", async () => {
    const events: { type: string; data?: Record<string, string | number | boolean> }[] = []
    const report = await review({ diff: CLEAN_DIFF, record: async (type, data) => events.push({ type, data }) })
    expect(report.verdict).toBe("approve")
    expect(report.files).toEqual(["src/a.ts"])
    expect(report.addedLines).toBe(1)
    expect(report.findings.some((item) => item.rule == "no-tests")).toBe(true)
    expect(events[0].type).toBe("CLI_PIPE_REVIEW")
  })

  test("blocks on secrets and destructive SQL", async () => {
    const report = await review({ diff: SECRET_DIFF })
    expect(report.verdict).toBe("block")
    expect(report.findings[0].rule).toBe("secret-openai-key")
  })

  test("blocks on DROP TABLE in added lines", async () => {
    const diff = `+++ b/db/migrate.sql
+DROP TABLE users;`
    const report = await review({ diff })
    expect(report.verdict).toBe("block")
    expect(report.findings.some((item) => item.rule == "sql-destructive")).toBe(true)
  })

  test("context lines (---/+++) are not counted as additions", async () => {
    const report = await review({ diff: CLEAN_DIFF })
    expect(report.addedLines).toBe(1)
    expect(report.findings.some((item) => item.rule == "large-diff")).toBe(false)
  })

  test("flags debug leftovers as info", async () => {
    const report = await review({ diff: `+++ b/src/x.ts\n+console.log("hi")` })
    expect(report.verdict).toBe("approve")
    expect(report.findings.some((item) => item.rule == "debug-leftover")).toBe(true)
  })
})
