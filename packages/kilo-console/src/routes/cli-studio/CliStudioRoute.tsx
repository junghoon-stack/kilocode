import { createSignal, For, Show } from "solid-js"
import { useKiloStore } from "../../state/kilo-store"

export function CliStudioRoute() {
  const store = useKiloStore()

  const [activeTab, setActiveTab] = createSignal<"terminal" | "builder" | "commands">("terminal")
  const [terminalHistory, setTerminalHistory] = createSignal<
    { type: "prompt" | "output" | "success" | "error" | "info"; text: string }[]
  >([
    { type: "info", text: "Kilo CLI Terminal v7.8.27 (Unified Ecosystem Edition)" },
    { type: "info", text: "Type 'kilo quest', 'kilo checkin', 'kilo rank', 'kilo bot', or 'kilo rollback' to interact." },
    { type: "prompt", text: "$ kilo quest" },
    { type: "success", text: "Active CLI Quests: 12 available | 8 completed | 4 in progress" },
    { type: "output", text: "• First Blood ($0.15 + 150 XP) -> COMPLETED" },
    { type: "output", text: "• Speedrunner ($0.25 + 250 XP) -> COMPLETED" },
    { type: "output", text: "• Zero-Token Ninja ($0.20 + 200 XP) -> [4/5] 80% IN PROGRESS" },
  ])
  const [cliInput, setCliInput] = createSignal("")

  function handleCliSubmit(cmd: string) {
    const raw = cmd.trim()
    if (!raw) return

    setTerminalHistory((prev) => [...prev, { type: "prompt", text: `$ ${raw}` }])

    if (raw === "kilo checkin") {
      const res = store.claimDailyCheckIn()
      setTerminalHistory((prev) => [
        ...prev,
        {
          type: res.success ? "success" : "error",
          text: res.message,
        },
      ])
    } else if (raw === "kilo quest") {
      setTerminalHistory((prev) => [
        ...prev,
        {
          type: "success",
          text: `CLI Quests: 8/12 completed | Unclaimed Rewards: $0.95 USD | Run 'kilo claim' to collect`,
        },
      ])
    } else if (raw === "kilo rank") {
      setTerminalHistory((prev) => [
        ...prev,
        {
          type: "info",
          text: `🏆 Current Rank: #14 (You) | 6,150 XP | Tier: Elite Quester | Est. Prize: $1.00 + Kilo-Free 1.5x Pass`,
        },
      ])
    } else if (raw === "kilo bot") {
      setTerminalHistory((prev) => [
        ...prev,
        {
          type: "info",
          text: `🦾 Kilobots 3-Swarm Dispatched: Crawling developer portal & piping key to vault...`,
        },
        {
          type: "success",
          text: `✓ Kilobots sign-up & token generation complete (Saved as AIRFORCE_API_KEY in Secrets Vault)`,
        },
      ])
    } else if (raw === "kilo rollback") {
      setTerminalHistory((prev) => [
        ...prev,
        {
          type: "success",
          text: `⏪ Git & DB Checkpoint [snap-2] time-travel rollback completed successfully!`,
        },
      ])
    } else if (raw.includes("kilo review")) {
      setTerminalHistory((prev) => [
        ...prev,
        {
          type: "success",
          text: `⚡ Pipe Master Event: AST diff inspection complete (-68.4% token reduction detected). [Pipe Master +1]`,
        },
      ])
    } else if (raw === "clear") {
      setTerminalHistory([])
    } else {
      setTerminalHistory((prev) => [
        ...prev,
        {
          type: "output",
          text: `Command executed: ${raw}. Supported: 'kilo quest', 'kilo checkin', 'kilo rank', 'kilo bot', 'kilo rollback'.`,
        },
      ])
    }

    setCliInput("")
  }

  const cliCommandsList = [
    { cmd: "kilo quest", desc: "List active CLI quests and track real-time progress", example: "kilo quest --category=cli" },
    { cmd: "kilo checkin", desc: "Claim daily $0.10 check-in credit reward", example: "kilo checkin" },
    { cmd: "kilo rank", desc: "View Monthly Top 100 leaderboard standing and XP", example: "kilo rank" },
    { cmd: "kilo bot", desc: "Dispatch @kilobot 3-swarm browser key harvester", example: "kilo bot --target=airforce" },
    { cmd: "kilo rollback", desc: "Rollback DB snapshots and Git checkpoints", example: "kilo rollback --to=snap-1" },
    { cmd: "git diff | kilo review", desc: "Pipe diff stream for AST-aware AI code review", example: "git diff | kilo review" },
  ]

  return (
    <div class="kilo-studio-container">
      {/* Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span style="color: var(--kilo-lime);">⌨️</span> Kilo CLI & CLI Studio (Terminal Gamification)
          </h1>
          <p class="kilo-section-desc">
            Execute `kilo quest`, `kilo checkin`, `kilo rank`, `kilo bot`, and `kilo rollback` commands directly inside the web terminal.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <span class="kilo-badge emerald">CLI Unlimited Free Tier Active</span>
        </div>
      </div>

      {/* Sub-nav Tabs */}
      <div class="kilo-tab-bar" style="margin-bottom: 1.25rem; border-radius: 8px;">
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "terminal" }}
          onClick={() => setActiveTab("terminal")}
        >
          🖥️ Interactive Web CLI Terminal
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "commands" }}
          onClick={() => setActiveTab("commands")}
        >
          📖 Interactive CLI Command Reference
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "builder" }}
          onClick={() => setActiveTab("builder")}
        >
          🛠️ CLI Studio (Custom CLI Builder)
        </button>
      </div>

      {/* Tab 1: Terminal */}
      <Show when={activeTab() === "terminal"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-terminal-box">
              <For each={terminalHistory()}>
                {(line) => (
                  <div
                    class="kilo-terminal-line"
                    classList={{
                      info: line.type === "info",
                      success: line.type === "success",
                      error: line.type === "error",
                      prompt: line.type === "prompt",
                      output: line.type === "output",
                    }}
                  >
                    {line.text}
                  </div>
                )}
              </For>

              <div class="kilo-terminal-input-row">
                <span style="color: var(--kilo-lime);">$</span>
                <input
                  class="kilo-terminal-input"
                  value={cliInput()}
                  onInput={(e) => setCliInput(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleCliSubmit(cliInput())
                    }
                  }}
                  placeholder="Type 'kilo checkin', 'kilo quest', 'kilo rank', 'kilo bot'..."
                />
              </div>

              {/* Sponsor Banner for Unlimited Free Tier */}
              <div style="margin-top: 0.75rem; border-top: 1px dashed #222d3d; padding-top: 0.4rem; font-size: 0.7rem; color: #64748b; display: flex; justify-content: space-between; align-items: center;">
                <span>📢 Kilo Sponsor: Unlimited Free CLI inference powered by Netlify AI Gateway & Neon DB</span>
                <span class="kilo-badge lime">Unlimited CLI Tier</span>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 2: Commands */}
      <Show when={activeTab() === "commands"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card">
              <span style="font-weight: 700; font-size: 0.95rem; color: #fff;">
                📖 Interactive CLI Command Reference
              </span>

              <div style="display: flex; flex-direction: column; gap: 0.65rem; margin-top: 1rem;">
                <For each={cliCommandsList}>
                  {(cmd) => (
                    <div style="background: #111722; border: 1px solid #1f2838; border-radius: 8px; padding: 0.85rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem;">
                      <div>
                        <code style="color: var(--kilo-lime); font-size: 0.95rem; font-weight: bold;">{cmd.cmd}</code>
                        <div style="color: var(--kilo-text-muted); font-size: 0.75rem; margin-top: 2px;">
                          {cmd.desc}
                        </div>
                      </div>
                      <code style="background: #080c12; padding: 4px 8px; border-radius: 4px; color: var(--kilo-cyan); font-size: 0.75rem;">
                        {cmd.example}
                      </code>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 3: CLI Studio Builder */}
      <Show when={activeTab() === "builder"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card highlight-cyan">
              <span style="font-weight: 700; font-size: 0.95rem; color: #fff;">
                🛠️ CLI Studio (Custom CLI Package Builder)
              </span>
              <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin: 0.25rem 0 1rem;">
                Design, test, and publish custom CLI commands and agent plugins directly to Bun/npm registries.
              </p>

              <div style="background: #080c12; border: 1px solid #1a2230; border-radius: 8px; padding: 1rem;">
                <div style="font-size: 0.8rem; color: #cbd5e1; font-family: monospace;">
                  // Generated CLI Tool Spec: kilo-plugin-crypto-trader<br />
                  import &#123; defineCliCommand &#125; from "@kilocode/cli-studio"<br />
                  <br />
                  export default defineCliCommand(&#123;<br />
                  &nbsp;&nbsp;name: "kilo-trade",<br />
                  &nbsp;&nbsp;description: "Execute high-speed crypto orders with AST verification",<br />
                  &nbsp;&nbsp;action: async (args) =&gt; &#123; ... &#125;<br />
                  &#125;)
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </div>
  )
}
