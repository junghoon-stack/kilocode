import { runShell } from "./auto"
import type { RoleInput, RoleOutput, Runner } from "./fanout"
import { intercept } from "./errors"
import path from "path"

async function pickFiles(root: string, goal: string): Promise<string[]> {
  const words = goal
    .toLowerCase()
    .split(/\W+/)
    .filter((word) => word.length > 2)
  const scored: { path: string; score: number }[] = []
  const glob = new Bun.Glob("**/*.{ts,tsx,js,jsx,json,md}")
  for await (const rel of glob.scan({ cwd: root })) {
    if (rel.startsWith("node_modules/") || rel.startsWith(".git/")) continue
    if (scored.length > 2000) break
    const lower = rel.toLowerCase()
    let score = 0
    for (const word of words) {
      if (lower.includes(word)) score++
    }
    if (score > 0) scored.push({ path: rel, score })
  }
  scored.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
  return scored.slice(0, 10).map((item) => item.path)
}

function planOf(goal: string): string[] {
  const parts = goal
    .split(/[,;.]\s*|\s+and\s+/i)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .slice(0, 5)
  return [`investigate the relevant files for: ${goal}`, ...parts.map((part) => `${part} (patch)`), "run verify and review the diff"]
}

// Rule-based stand-ins for the five specialist agents. File picking and
// verification are real (keyword-scored scan + shell verify); the roles that
// need a model are marked `simulated` so callers never mistake heuristics
// for inference. Attach a model-backed Runner in the agent runtime for full
// flagship-grade behavior.
export function localRunner(opts: { root: string; verify?: string }): Runner {
  return async (role, input: RoleInput): Promise<RoleOutput> => {
    switch (role) {
      case "file-picker": {
        const files = await pickFiles(opts.root, input.goal)
        return {
          role,
          text: `keyword scan picked ${files.length} file(s)`,
          data: { files: files.join("\n") },
        }
      }
      case "thinker":
        return { role, text: "heuristic DAG plan", data: { plan: planOf(input.goal).join("\n") }, simulated: true }
      case "editor":
        return {
          role,
          text: "editor idle — no model runner attached for AST patching",
          simulated: true,
        }
      case "basher": {
        if (!opts.verify) {
          return { role, text: "no verify command configured (pass --verify)", data: { ok: false, ran: false } }
        }
        const { exit, output } = await runShell(opts.verify, opts.root)
        return {
          role,
          text: exit == 0 ? `verify passed (exit 0)` : `verify failed (exit ${exit})`,
          data: { ok: exit == 0, ran: true, exit, log: output.slice(-4000) },
        }
      }
      case "reviewer": {
        const log = input.log ?? ""
        const problems = intercept(log)
        const approved = input.plan.length > 0 && log.length > 0 && problems.length == 0
        return {
          role,
          text: approved
            ? "rule-based review: verify log clean, plan present → approve"
            : `rule-based review: ${problems.length} problem(s) in verify log → bounce`,
          data: { approved: approved ? 1 : 0, problems: problems.length },
          simulated: true,
        }
      }
      default:
        return { role, text: "unknown role", simulated: true }
    }
  }
}

// Inline edit (Ctrl+K) request payload: selection + imports + enclosing
// declaration, exactly what an inline diff model call consumes.
export async function inlinePayload(opts: { root: string; file: string; start: number; end: number; instruction?: string }) {
  const target = path.resolve(opts.root, opts.file)
  if (!target.startsWith(path.resolve(opts.root))) throw new Error("path escapes project root")
  const lines = (await Bun.file(target).text()).split("\n")
  const start = Math.max(1, opts.start)
  const end = Math.min(lines.length, opts.end)
  const selection = lines.slice(start - 1, end)

  const imports = lines.filter((line) => /^import\b/.test(line)).slice(0, 20)

  let anchor = start - 1
  while (anchor > 0 && !/^(export\s+)?(async\s+)?(function|class|const|interface|type)\b/.test(lines[anchor - 1])) anchor--
  const enclosing = anchor > 0 ? lines.slice(anchor - 1, start - 1) : []

  return {
    file: opts.file,
    start,
    end,
    selection: selection.join("\n"),
    enclosing: enclosing.join("\n"),
    imports: imports.join("\n"),
    instruction: opts.instruction ?? "",
  }
}
