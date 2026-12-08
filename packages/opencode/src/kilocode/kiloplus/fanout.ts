import { context as rulesContext } from "./rules"

export const ROLES = ["file-picker", "thinker", "editor", "basher", "reviewer"] as const
export type Role = (typeof ROLES)[number]

export type RoleInput = {
  goal: string
  context: string
  rules: string
  files: string[]
  plan: string[]
  log?: string
}

export type RoleOutput = {
  role: Role
  text: string
  data?: Record<string, string | number | boolean>
  simulated?: boolean
}

export type Runner = (role: Role, input: RoleInput) => Promise<RoleOutput>

export type Recorder = (type: string, data?: Record<string, string | number | boolean>) => unknown

// Free-tier session UX: instead of token pressure, users see the remaining
// free focus-session minutes and the 0-cost experiment model pool.
export type Meter = { budgetMin: number; usedMs: number }

export function openMeter(budgetMin: number): Meter {
  return { budgetMin: budgetMin, usedMs: 0 }
}

export function spend(meter: Meter, ms: number) {
  meter.usedMs += ms
}

export function formatMeter(meter: Meter): string {
  const left = Math.max(0, meter.budgetMin * 60_000 - meter.usedMs) / 60_000
  return `free focus session: ${left.toFixed(1)} of ${meter.budgetMin}min left · experiment pool: 0-cost models`
}

export type FanoutResult = {
  approved: boolean
  loops: number
  files: string[]
  plan: string[]
  transcript: RoleOutput[]
  meter: Meter
}

async function callRole(
  runner: Runner,
  meter: Meter,
  role: Role,
  input: RoleInput,
): Promise<RoleOutput> {
  const start = Date.now()
  const out = await runner(role, input)
  spend(meter, Date.now() - start)
  return out
}

function strings(out: RoleOutput, key: string): string[] {
  const raw = out.data?.[key]
  if (typeof raw == "string") return raw.split("\n").filter((line) => line.length > 0)
  return []
}

// Orchestrator DAG: picker → thinker → (editor → basher → reviewer)+.
// The reviewer can bounce work back to the editor up to `maxLoops` times.
// A runner failing hard (throw) aborts the run with the transcript so far.
export async function run(opts: {
  goal: string
  runner: Runner
  root?: string
  record?: Recorder
  maxLoops?: number
  budgetMin?: number
}): Promise<FanoutResult> {
  const maxLoops = opts.maxLoops ?? 2
  const meter = openMeter(opts.budgetMin ?? 15)
  const rules = opts.root ? await rulesContext(opts.root) : ""
  const base: RoleInput = { goal: opts.goal, context: "", rules, files: [], plan: [] }
  const transcript: RoleOutput[] = []

  const picked = await callRole(opts.runner, meter, "file-picker", base)
  transcript.push(picked)
  const files = strings(picked, "files")

  const thought = await callRole(opts.runner, meter, "thinker", { ...base, files })
  transcript.push(thought)
  const plan = strings(thought, "plan")

  let approved = false
  let loops = 0
  let bashLog: string | undefined

  for (let i = 0; i <= maxLoops && !approved; i++) {
    loops = i + 1
    const edited = await callRole(opts.runner, meter, "editor", { ...base, files, plan, log: bashLog })
    transcript.push(edited)

    const bashed = await callRole(opts.runner, meter, "basher", { ...base, files, plan, log: bashLog })
    transcript.push(bashed)
    bashLog = bashed.data?.["log"] != null ? String(bashed.data["log"]) : undefined
    const ok = bashed.data?.["ok"] == true
    const ran = bashed.data?.["ran"] == true
    // Quest events only for real verification runs — never for idle roles.
    if (ran) await opts.record?.(ok ? "BUILD_PASSED" : "BUILD_FAILED", { attempts: loops })

    const reviewed = await callRole(opts.runner, meter, "reviewer", { ...base, files, plan, log: bashLog })
    transcript.push(reviewed)
    approved = reviewed.data?.["approved"] == true && ok
  }

  return { approved, loops, files, plan, transcript, meter }
}
