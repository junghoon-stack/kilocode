export type Frame = { file: string; line: number; fn?: string }

export type DetectedError = {
  kind: "stack" | "ts" | "test" | "fail"
  message: string
  file?: string
  line?: number
  frames: Frame[]
}

// `    at fn (file:line:col)` and `    at file:line:col`
const NODE_RE = /^\s*at\s+(?:(.+?)\s+\()?(([A-Za-z]:)?[^()\s]+):(\d+):(\d+)\)?\s*$/
// `file.ts(line,col): error TS2571: message`
const TS_RE = /^(.+?\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs))\((\d+),\d+\):\s+(?:error|warning)\s+(TS\d+):\s+(.*)$/
// `FAIL src/a.test.ts > suite > case` and bare `✗ case name`
const TEST_RE = /^\s*(?:FAIL|✗|×)\s+(.+)$/
const MESSAGE_RE = /^(?:(?:Error|TypeError|RangeError|AssertionError)\b[^\n]*|error\s+TS\d+[^\n]*)$/i

const CAP = 50

function frame(line: string): Frame | null {
  const m = NODE_RE.exec(line)
  if (!m) return null
  const fn = m[1]?.trim()
  return { file: m[2], line: Number(m[4]), ...(fn ? { fn } : {}) }
}

export function intercept(text: string): DetectedError[] {
  const lines = text.split("\n")
  const out: DetectedError[] = []
  for (const line of lines) {
    const trimmed = line.trimEnd()
    if (trimmed.length == 0) continue
    const ts = TS_RE.exec(trimmed)
    if (ts) {
      out.push({ kind: "ts", message: `${ts[3]} ${ts[4]}`, file: ts[1], line: Number(ts[2]), frames: [] })
      continue
    }

    const test = TEST_RE.exec(trimmed)
    if (test) {
      out.push({ kind: "test", message: test[1], frames: [] })
      continue
    }

    const last = out.at(-1)
    const fr = frame(trimmed)
    if (fr && last && last.kind == "stack") {
      last.frames.push(fr)
      last.file ??= fr.file
      last.line ??= fr.line
      continue
    }

    if (MESSAGE_RE.test(trimmed)) {
      out.push({ kind: "stack", message: trimmed, frames: [] })
    }
  }
  if (out.length > CAP) return out.slice(0, CAP)
  return out
}

export function filesOf(errors: DetectedError[]): string[] {
  const set = new Set<string>()
  for (const err of errors) {
    if (err.file) set.add(err.file)
    for (const fr of err.frames) set.add(fr.file)
  }
  return [...set]
}

export function describe(errors: DetectedError[], limit = 5): string {
  return errors
    .slice(0, limit)
    .map((err) => {
      const at = err.file ? ` @ ${err.file}:${err.line ?? "?"}` : ""
      return `[${err.kind}] ${err.message}${at}`
    })
    .join("\n")
}
