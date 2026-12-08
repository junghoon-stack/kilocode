import { describe, filesOf, intercept, type DetectedError } from "./errors"

export type Recorder = (type: string, data?: Record<string, string | number | boolean>) => unknown

export type FixReport = {
  errors: DetectedError[]
  files: string[]
  summary: string
}

// `cat error.log | kilo+ fix` — analyze a piped error log, map it to files,
// and record PIPE_ERROR so paired quests (First Blood, Zero Warning, ...)
// can trigger on the next successful build.
export async function fix(input: { log: string; record?: Recorder }): Promise<FixReport> {
  const errors = intercept(input.log)
  const files = filesOf(errors)
  const summary = errors.length > 0 ? describe(errors) : "no recognizable errors in the piped log"
  if (errors.length > 0) await input.record?.("PIPE_ERROR", { count: errors.length, files: files.length })
  return { errors, files, summary }
}

export type Finding = {
  level: "block" | "warn" | "info"
  rule: string
  detail: string
  file?: string
}

export type ReviewReport = {
  verdict: "approve" | "block"
  findings: Finding[]
  files: string[]
  addedLines: number
}

const SECRET_RULES: { rule: string; re: RegExp; detail: string }[] = [
  { rule: "secret-aws-key", re: /AKIA[0-9A-Z]{16}/, detail: "AWS access key id in added lines" },
  { rule: "secret-openai-key", re: /sk-[A-Za-z0-9_-]{20,}/, detail: "OpenAI-style secret key in added lines" },
  { rule: "secret-github-token", re: /gh[pousr]_[A-Za-z0-9]{20,}/, detail: "GitHub token in added lines" },
  { rule: "secret-private-key", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, detail: "private key material in added lines" },
]

const DESTRUCTIVE_RE = /^\+\s*(?:DROP\s+TABLE|TRUNCATE\s+TABLE|DELETE\s+FROM)/i
const DEBUG_RE = /^\+.*\b(?:debugger\b|console\.log\()/

function addedFiles(diff: string): { files: string[]; lines: string[] } {
  const files: string[] = []
  const lines: string[] = []
  for (const line of diff.split("\n")) {
    const header = /^\+\+\+ b\/(.+)$/.exec(line)
    if (header) {
      files.push(header[1])
      continue
    }
    if (line.startsWith("+") && !line.startsWith("+++")) lines.push(line)
  }
  return { files, lines }
}

function findingsFor(files: string[], added: string[]): Finding[] {
  const findings: Finding[] = []
  for (const line of added) {
    for (const secret of SECRET_RULES) {
      if (!secret.re.test(line)) continue
      findings.push({ level: "block", rule: secret.rule, detail: secret.detail })
    }
    if (DESTRUCTIVE_RE.test(line)) {
      findings.push({ level: "block", rule: "sql-destructive", detail: line.trim().slice(0, 120) })
    }
    if (DEBUG_RE.test(line)) {
      findings.push({
        level: "info",
        rule: "debug-leftover",
        detail: line.trim().slice(0, 120),
        ...(files[0] ? { file: files[0] } : {}),
      })
    }
  }
  if (added.length > 1000) {
    findings.push({ level: "warn", rule: "large-diff", detail: `${added.length} added lines (>1000)` })
  }
  const tests = files.some((file) => /\.(test|spec)\.[a-z]+$/.test(file) || file.includes("test"))
  const source = files.some((file) => /^src\//.test(file))
  if (source && !tests) {
    findings.push({ level: "info", rule: "no-tests", detail: "diff touches src/ without a test file" })
  }
  return findings
}

// `git diff | kilo+ review` — convention/security review of a piped diff.
// Blocks on secrets and destructive SQL, records CLI_PIPE_REVIEW so the
// Pipe Master quest progresses.
export async function review(input: { diff: string; record?: Recorder }): Promise<ReviewReport> {
  const { files, lines } = addedFiles(input.diff)
  const findings = findingsFor(files, lines)
  const verdict = findings.some((item) => item.level == "block") ? "block" : "approve"
  await input.record?.("CLI_PIPE_REVIEW", { verdict: verdict, files: files.length, findings: findings.length })
  return { verdict, findings, files, addedLines: lines.length }
}
