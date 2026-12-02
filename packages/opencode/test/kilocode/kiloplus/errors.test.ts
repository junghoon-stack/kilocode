import { describe, expect, test } from "bun:test"
import { describe as format, filesOf, intercept } from "@/kilocode/kiloplus/errors"

const NODE_STACK = `TypeError: cannot read properties of undefined
    at parse (src/quest/engine.ts:42:19)
    at Object.<anonymous> (src/quest/center.ts:12:3)`

const TS_DIAG = `src/kiloplus/pipes.ts(18,7): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`

describe("error intercept", () => {
  test("parses node stacks with frames attached", () => {
    const errors = intercept(NODE_STACK)
    expect(errors).toHaveLength(1)
    expect(errors[0].kind).toBe("stack")
    expect(errors[0].message).toContain("cannot read properties")
    expect(errors[0].file).toBe("src/quest/engine.ts")
    expect(errors[0].line).toBe(42)
    expect(errors[0].frames).toHaveLength(2)
    expect(errors[0].frames[0].fn).toBe("parse")
  })

  test("parses TypeScript diagnostics", () => {
    const errors = intercept(TS_DIAG)
    expect(errors).toHaveLength(1)
    expect(errors[0].kind).toBe("ts")
    expect(errors[0].file).toBe("src/kiloplus/pipes.ts")
    expect(errors[0].line).toBe(18)
    expect(errors[0].message).toContain("TS2345")
  })

  test("parses test failures", () => {
    const errors = intercept("FAIL src/a.test.ts > suite > case\n✗ second case")
    expect(errors.map((err) => err.kind)).toEqual(["test", "test"])
    expect(errors[0].message).toContain("src/a.test.ts")
  })

  test("keeps consecutive error messages as separate entries", () => {
    const errors = intercept("Error: first\nError: second")
    expect(errors).toHaveLength(2)
    expect(errors.map((err) => err.message)).toEqual(["Error: first", "Error: second"])
  })

  test("does not attach frames to ts diagnostics", () => {
    const text = `${TS_DIAG}\n    at parse (src/a.ts:3:1)`
    const errors = intercept(text)
    expect(errors[0].kind).toBe("ts")
    expect(errors[0].frames).toHaveLength(0)
    expect(errors).toHaveLength(1) // the stray `at` line belongs to no stack
  })

  test("filesOf collects unique files across errors and frames", () => {
    const errors = intercept(`${NODE_STACK}\n${TS_DIAG}`)
    expect(filesOf(errors)).toEqual(["src/quest/engine.ts", "src/quest/center.ts", "src/kiloplus/pipes.ts"])
  })

  test("describe renders [kind] message @ file:line", () => {
    const text = format(intercept(`${TS_DIAG}\n${NODE_STACK}`), 10)
    expect(text).toContain("[ts]")
    expect(text).toContain("@ src/quest/engine.ts:42")
  })

  test("clean log yields no errors", () => {
    expect(intercept("all systems nominal\nbuild finished in 2s")).toEqual([])
  })
})
