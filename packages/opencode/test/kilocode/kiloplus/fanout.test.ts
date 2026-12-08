import { describe, expect, test } from "bun:test"
import { formatMeter, openMeter, run, spend, type Role, type RoleOutput, type Runner } from "@/kilocode/kiloplus/fanout"

const OK_BASH: RoleOutput = { role: "basher", text: "verify passed", data: { ok: true, ran: true, exit: 0, log: "all tests green" } }
const IDLE_BASH: RoleOutput = { role: "basher", text: "no verify", data: { ok: false, ran: false } }
const APPROVE: RoleOutput = { role: "reviewer", text: "approve", data: { approved: 1 } }
const BOUNCE: RoleOutput = { role: "reviewer", text: "bounce", data: { approved: 0 } }

function scripted(basher: RoleOutput[], reviewer: RoleOutput[]): { runner: Runner; calls: Role[] } {
  const calls: Role[] = []
  const basherQueue = [...basher]
  const reviewerQueue = [...reviewer]
  const runner: Runner = async (role) => {
    calls.push(role)
    if (role == "file-picker") return { role, text: "picked", data: { files: "src/a.ts\nsrc/b.ts" } }
    if (role == "thinker") return { role, text: "plan", data: { plan: "step 1\nstep 2" } }
    if (role == "editor") return { role, text: "patched", simulated: true }
    if (role == "basher") return basherQueue.shift() ?? OK_BASH
    const next = reviewerQueue.shift()
    return next ?? BOUNCE
  }
  return { runner, calls }
}

describe("5-role fanout", () => {
  test("runs the picker → thinker → editor → basher → reviewer DAG once when approved", async () => {
    const { runner, calls } = scripted([OK_BASH], [APPROVE])
    const events: string[] = []
    const result = await run({ goal: "add a parser", runner, record: async (type) => events.push(type) })
    expect(calls).toEqual(["file-picker", "thinker", "editor", "basher", "reviewer"])
    expect(result.approved).toBe(true)
    expect(result.loops).toBe(1)
    expect(result.files).toEqual(["src/a.ts", "src/b.ts"])
    expect(result.plan).toEqual(["step 1", "step 2"])
    expect(events).toEqual(["BUILD_PASSED"])
  })

  test("reviewer bounces work back through editor → basher → reviewer", async () => {
    const basher = [OK_BASH, OK_BASH]
    const reviewer = [BOUNCE, APPROVE]
    const { runner, calls } = scripted(basher, reviewer)
    const result = await run({ goal: "fix bug", runner })
    expect(result.loops).toBe(2)
    expect(result.approved).toBe(true)
    expect(calls.filter((role) => role == "reviewer")).toHaveLength(2)
    expect(calls.filter((role) => role == "editor")).toHaveLength(2)
  })

  test("stops looping after maxLoops even when never approved", async () => {
    const basher = [OK_BASH, OK_BASH, OK_BASH]
    const reviewer = [BOUNCE, BOUNCE, BOUNCE]
    const { runner } = scripted(basher, reviewer)
    const result = await run({ goal: "fix bug", runner, maxLoops: 2 })
    expect(result.approved).toBe(false)
    expect(result.loops).toBe(3)
  })

  test("idle basher records no quest events", async () => {
    const { runner } = scripted([IDLE_BASH, IDLE_BASH, IDLE_BASH], [BOUNCE, BOUNCE, BOUNCE])
    const events: string[] = []
    const result = await run({ goal: "explore", runner, record: async (type) => events.push(type) })
    expect(events).toEqual([])
    expect(result.approved).toBe(false)
  })

  test("meter tracks budget and renders the free-session UX string", async () => {
    const meter = openMeter(15)
    spend(meter, 90_000)
    const text = formatMeter(meter)
    expect(text).toContain("13.5 of 15min")
    expect(text).toContain("0-cost")
  })
})
