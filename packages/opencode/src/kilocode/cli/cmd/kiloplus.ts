import path from "path"
import type { Argv } from "yargs"
import { cmd } from "../../../cli/cmd/cmd"
import { UI } from "../../../cli/ui"
import { loop } from "@/kilocode/kiloplus/auto"
import { formatMeter, run as fanout, type Recorder, type RoleOutput } from "@/kilocode/kiloplus/fanout"
import { fix as pipeFix, review as pipeReview } from "@/kilocode/kiloplus/pipes"
import { inlinePayload, localRunner } from "@/kilocode/kiloplus/runner"

type Deps = {
  dir?: string
  out?: (line: string) => void
}

async function recorder(dir?: string): Promise<Recorder> {
  const data = dir ?? path.join((await import("@opencode-ai/core/global")).Global.Path.data, "quest")
  const { open } = await import("@/kilocode/quest/center")
  const center = await open({ dir: data })
  return (type, payload) => center.record({ type, at: center.now(), data: payload })
}

async function pipeInput(file: string | undefined): Promise<string> {
  if (file) return await Bun.file(file).text()
  if (process.stdin.isTTY) throw new Error("no input — pipe it (cat error.log | kilo+ fix) or pass --file")
  return await Bun.stdin.text()
}

const LABEL: Record<string, string> = {
  "file-picker": "File-Picker",
  thinker: "Thinker",
  editor: "Editor",
  basher: "Basher",
  reviewer: "Reviewer",
}

function transcriptText(items: RoleOutput[]): string {
  return items
    .map((item) => {
      const tag = item.simulated ? " (simulated)" : ""
      return `  ${UI.Style.TEXT_DIM}·${UI.Style.TEXT_NORMAL} ${LABEL[item.role]}${tag}: ${item.text}`
    })
    .join("\n")
}

export async function handleTeam(args: {
  goal?: string
  verify?: string
  loops?: number
  json?: boolean
} & Deps) {
  const out = args.out ?? ((line: string) => process.stdout.write(line + "\n"))
  const goal = args.goal ?? ""
  if (goal.length == 0) {
    out(`${UI.Style.TEXT_DANGER}goal required: kilo+ team "<goal>"${UI.Style.TEXT_NORMAL}`)
    process.exitCode = 1
    return
  }
  const root = process.cwd()
  const record = await recorder(args.dir)
  const result = await fanout({
    goal,
    runner: localRunner({ root, verify: args.verify }),
    root,
    record,
    maxLoops: args.loops ?? 2,
  })
  if (args.json) {
    out(
      JSON.stringify(
        {
          goal,
          approved: result.approved,
          loops: result.loops,
          files: result.files,
          plan: result.plan,
          meter: result.meter,
          transcript: result.transcript.map((item) => ({ role: item.role, text: item.text, simulated: item.simulated })),
        },
        null,
        2,
      ),
    )
    return
  }
  out(`${UI.Style.TEXT_HIGHLIGHT_BOLD}Kilo+ Team Fan-out${UI.Style.TEXT_NORMAL}  ${goal}`)
  out(`files: ${result.files.length > 0 ? result.files.join(", ") : "(none matched)"}`)
  out(`plan:`)
  for (const step of result.plan) out(`  • ${step}`)
  out(transcriptText(result.transcript))
  out(
    result.approved
      ? `${UI.Style.TEXT_SUCCESS_BOLD}✓ approved after ${result.loops} loop(s)${UI.Style.TEXT_NORMAL}`
      : `${UI.Style.TEXT_WARNING}not approved after ${result.loops} loop(s)${UI.Style.TEXT_NORMAL}`,
  )
  out(`${UI.Style.TEXT_DIM}${formatMeter(result.meter)}${UI.Style.TEXT_NORMAL}`)
}

export async function handleAuto(args: {
  goal?: string
  cmd?: string
  attempts?: number
  json?: boolean
} & Deps) {
  const out = args.out ?? ((line: string) => process.stdout.write(line + "\n"))
  const root = process.cwd()
  const record = await recorder(args.dir)
  const result = await loop({
    root,
    cmd: args.cmd,
    attempts: args.attempts ?? 5,
    record,
  })
  if (args.json) {
    out(
      JSON.stringify(
        { ok: result.ok, cmd: result.cmd, attempts: result.attempts.map((item) => ({ n: item.n, ok: item.ok, exit: item.exit, errors: item.errors.length })) },
        null,
        2,
      ),
    )
    if (!result.ok) process.exitCode = 1
    return
  }
  out(`${UI.Style.TEXT_HIGHLIGHT_BOLD}Kilo+ Auto Loop${UI.Style.TEXT_NORMAL}  ${result.cmd}`)
  for (const attempt of result.attempts) {
    const mark = attempt.ok
      ? `${UI.Style.TEXT_SUCCESS_BOLD}✓${UI.Style.TEXT_NORMAL}`
      : `${UI.Style.TEXT_DANGER}✗${UI.Style.TEXT_NORMAL}`
    out(`attempt ${attempt.n} ${mark} exit ${attempt.exit}  ${attempt.errors.length} error line(s)`)
    if (!attempt.ok && attempt.errors.length > 0) {
      out(`${UI.Style.TEXT_DIM}${attempt.errors.slice(0, 3).map((err) => `  ${err.message}`).join("\n")}${UI.Style.TEXT_NORMAL}`)
    }
  }
  if (result.ok) {
    out(`${UI.Style.TEXT_SUCCESS_BOLD}✓ verify loop clean${UI.Style.TEXT_NORMAL}`)
    return
  }
  out(`${UI.Style.TEXT_DANGER}✗ still failing after ${result.attempts.length} attempt(s)${UI.Style.TEXT_NORMAL}`)
  process.exitCode = 1
}

export async function handleFix(args: { file?: string; json?: boolean } & Deps) {
  const out = args.out ?? ((line: string) => process.stdout.write(line + "\n"))
  const log = await pipeInput(args.file)
  const record = await recorder(args.dir)
  const report = await pipeFix({ log, record })
  if (args.json) {
    out(JSON.stringify({ errors: report.errors, files: report.files }, null, 2))
    return
  }
  out(`${UI.Style.TEXT_HIGHLIGHT_BOLD}Kilo+ Fix Analysis${UI.Style.TEXT_NORMAL}  ${report.errors.length} error(s), ${report.files.length} file(s)`)
  if (report.errors.length > 0) {
    out(report.summary)
    out(`${UI.Style.TEXT_DIM}next: fix these, then re-run the build — paired quests arm on the next green build${UI.Style.TEXT_NORMAL}`)
  } else {
    out(`${UI.Style.TEXT_DIM}${report.summary}${UI.Style.TEXT_NORMAL}`)
  }
}

export async function handleReview(args: { file?: string; json?: boolean } & Deps) {
  const out = args.out ?? ((line: string) => process.stdout.write(line + "\n"))
  const diff = await pipeInput(args.file)
  const record = await recorder(args.dir)
  const report = await pipeReview({ diff, record })
  if (args.json) {
    out(JSON.stringify(report, null, 2))
    if (report.verdict == "block") process.exitCode = 1
    return
  }
  out(
    `${UI.Style.TEXT_HIGHLIGHT_BOLD}Kilo+ Review${UI.Style.TEXT_NORMAL}  ${report.files.length} file(s), ${report.addedLines} added line(s)` +
      `  ${report.verdict == "block" ? UI.Style.TEXT_DANGER + "BLOCK" + UI.Style.TEXT_NORMAL : UI.Style.TEXT_SUCCESS + "APPROVE" + UI.Style.TEXT_NORMAL}`,
  )
  for (const finding of report.findings) {
    const color = finding.level == "block" ? UI.Style.TEXT_DANGER : finding.level == "warn" ? UI.Style.TEXT_WARNING : UI.Style.TEXT_DIM
    out(`  ${color}[${finding.level}] ${finding.rule}: ${finding.detail}${UI.Style.TEXT_NORMAL}`)
  }
  if (report.verdict == "block") process.exitCode = 1
}

export async function handleInline(args: {
  file?: string
  start?: number
  end?: number
  instruction?: string
  json?: boolean
} & Deps) {
  const out = args.out ?? ((line: string) => process.stdout.write(line + "\n"))
  const file = args.file
  if (!file || args.start == null || args.end == null) {
    out(`${UI.Style.TEXT_DANGER}usage: kilo+ inline --file src/a.ts --start 10 --end 20 [--instruction "..."]${UI.Style.TEXT_NORMAL}`)
    process.exitCode = 1
    return
  }
  const payload = await inlinePayload({ root: process.cwd(), file, start: args.start, end: args.end, instruction: args.instruction })
  if (args.json) {
    out(JSON.stringify(payload, null, 2))
    return
  }
  out(`${UI.Style.TEXT_HIGHLIGHT_BOLD}Kilo+ Inline Edit Request${UI.Style.TEXT_NORMAL}  ${payload.file}:${payload.start}-${payload.end}`)
  out(`${UI.Style.TEXT_DIM}enclosing:${UI.Style.TEXT_NORMAL} ${payload.enclosing.split("\n")[0] ?? "(top level)"}`)
  out(payload.selection)
  out(`${UI.Style.TEXT_DIM}instruction: ${payload.instruction || "(none)"} — attach a model runner in the editor extension to render the inline diff${UI.Style.TEXT_NORMAL}`)
}

export const KiloplusCommand = cmd({
  command: "+",
  aliases: ["kiloplus"],
  describe: "Kilo+ unified agentic terminal: team fan-out, self-correction loop, pipes, inline edits",
  builder: (yargs: Argv) =>
    yargs
      .command(
        cmd({
          command: "team <goal>",
          describe: "Freebuff-style 5-role parallel fan-out (File-Picker, Thinker, Editor, Basher, Reviewer)",
          builder: (y2: Argv) =>
            y2
              .positional("goal", { describe: "what the team should do", type: "string" })
              .option("verify", { describe: "shell command the Basher runs to verify", type: "string" })
              .option("loops", { describe: "max reviewer bounces", type: "number", default: 2 })
              .option("json", { describe: "output as JSON", type: "boolean", default: false }),
          handler: async (args) => {
            await handleTeam({ goal: args.goal, verify: args.verify, loops: args.loops, json: args.json })
          },
        }),
      )
      .command(
        cmd({
          command: "auto <goal>",
          describe: "Claude Code-style unattended self-correction loop until the verify command is clean",
          builder: (y2: Argv) =>
            y2
              .positional("goal", { describe: "what should end up true", type: "string" })
              .option("cmd", { describe: "verify command (defaults to package.json check/build/test script)", type: "string" })
              .option("attempts", { describe: "max attempts", type: "number", default: 5 })
              .option("json", { describe: "output as JSON", type: "boolean", default: false }),
          handler: async (args) => {
            await handleAuto({ goal: args.goal, cmd: args.cmd, attempts: args.attempts, json: args.json })
          },
        }),
      )
      .command(
        cmd({
          command: "fix",
          describe: "analyze a piped error log (cat error.log | kilo+ fix)",
          builder: (y2: Argv) =>
            y2
              .option("file", { describe: "read the log from a file instead of stdin", type: "string" })
              .option("json", { describe: "output as JSON", type: "boolean", default: false }),
          handler: async (args) => {
            await handleFix({ file: args.file, json: args.json })
          },
        }),
      )
      .command(
        cmd({
          command: "review",
          describe: "review a piped diff (git diff | kilo+ review)",
          builder: (y2: Argv) =>
            y2
              .option("file", { describe: "read the diff from a file instead of stdin", type: "string" })
              .option("json", { describe: "output as JSON", type: "boolean", default: false }),
          handler: async (args) => {
            await handleReview({ file: args.file, json: args.json })
          },
        }),
      )
      .command(
        cmd({
          command: "inline",
          describe: "build the inline-edit request payload for the current selection (Ctrl+K)",
          builder: (y2: Argv) =>
            y2
              .option("file", { describe: "file under the cursor", type: "string" })
              .option("start", { describe: "selection start line (1-based)", type: "number" })
              .option("end", { describe: "selection end line (1-based)", type: "number" })
              .option("instruction", { describe: "what to change", type: "string" })
              .option("json", { describe: "output as JSON", type: "boolean", default: false }),
          handler: async (args) => {
            await handleInline({ file: args.file, start: args.start, end: args.end, instruction: args.instruction, json: args.json })
          },
        }),
      )
      .demandCommand(),
  handler: async () => {},
})
