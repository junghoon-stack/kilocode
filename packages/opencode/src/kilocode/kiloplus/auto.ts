import { describe, intercept, type DetectedError } from "./errors"
import type { Recorder } from "./pipes"

export type Attempt = {
  n: number
  cmd: string
  ok: boolean
  exit: number
  errors: DetectedError[]
}

export type LoopResult = {
  ok: boolean
  cmd: string
  attempts: Attempt[]
  summary: string
}

const OUTPUT_CAP = 200_000

export async function runShell(cmd: string, root: string, cap = OUTPUT_CAP): Promise<{ exit: number; output: string }> {
  const proc = Bun.spawn(["bash", "-lc", cmd], {
    cwd: root,
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env },
  })
  const [out, err, exit] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ])
  const merged = `${out}\n${err}`
  return { exit, output: merged.length > cap ? merged.slice(-cap) : merged }
}

export function pickScript(scripts: Record<string, unknown>): string | undefined {
  for (const name of ["check", "verify", "build", "test"]) {
    const value = scripts[name]
    if (typeof value == "string") return value
  }
  return undefined
}

function kindOf(cmd: string): "test" | "build" {
  return /\btest|vitest|jest|pytest\b/.test(cmd) ? "test" : "build"
}

// Claude Code-style unattended verification loop: run the build/test command,
// intercept the error log, and re-run until the log is clean or the attempt
// budget is spent. `patch` is the pluggable fixer (the agent runtime supplies
// the model-driven repair step; the loop itself is fully real).
export async function loop(opts: {
  root: string
  cmd?: string
  attempts?: number
  patch?: (attempt: Attempt) => Promise<void>
  record?: Recorder
}): Promise<LoopResult> {
  const cmd = opts.cmd ?? (await resolveScript(opts.root))
  if (cmd == null) throw new Error("no build/test script found — pass one explicitly")
  const kind = kindOf(cmd)
  const max = opts.attempts ?? 5
  const attempts: Attempt[] = []

  for (let n = 1; n <= max; n++) {
    const { exit, output } = await runShell(cmd, opts.root)
    const errors = intercept(output)
    const attempt: Attempt = { n, cmd, ok: exit == 0, exit, errors }
    attempts.push(attempt)

    if (attempt.ok) {
      await opts.record?.(kind == "test" ? "TESTS_PASSED" : "BUILD_PASSED", {
        attempts: n,
        warnings: 0,
        failures: 0,
      })
      return { ok: true, cmd, attempts, summary: "clean" }
    }
    await opts.record?.(kind == "test" ? "TESTS_FAILED" : "BUILD_FAILED", {
      attempts: n,
      failures: errors.length,
    })
    await opts.patch?.(attempt)
  }
  const last = attempts.at(-1)
  return {
    ok: false,
    cmd,
    attempts,
    summary: last ? describe(last.errors) : "no attempts ran",
  }
}

async function resolveScript(root: string): Promise<string | undefined> {
  try {
    const pkg = await Bun.file(`${root}/package.json`).json()
    if (pkg?.scripts && typeof pkg.scripts == "object") return pickScript(pkg.scripts)
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code == "ENOENT") return undefined
    throw err
  }
  return undefined
}
