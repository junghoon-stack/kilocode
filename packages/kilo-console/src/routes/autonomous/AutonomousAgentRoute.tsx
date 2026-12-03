import { createSignal, For, Show } from "solid-js"
import { useKiloStore, type AutonomousDagStep } from "../../state/kilo-store"

export function AutonomousAgentRoute() {
  const store = useKiloStore()

  const [activeTab, setActiveTab] = createSignal<"pipeline" | "vision_healing" | "ab_worktree" | "nightly_patrol">("pipeline")
  const [targetGoal, setTargetGoal] = createSignal(
    "Build a high-performance Next.js 16 real-time trading dashboard with Neon PostgreSQL, Better Auth, and self-healing UI",
  )

  const dagSteps: AutonomousDagStep[] = [
    {
      id: "step-1",
      name: "Analyzing & Repo Discovery",
      status: "completed",
      description: "Analyze existing packages, tsconfig, styling tokens, and database schema dependencies",
      subtasks: [
        { id: "st-1", label: "Inspect packages/core and webview-ui contracts", done: true, file: "package.json" },
        { id: "st-2", label: "Extract AST symbol table & schema relations", done: true, file: "src/db/schema.ts" },
      ],
      timeMs: 420,
    },
    {
      id: "step-2",
      name: "Planning & DAG Decomposition",
      status: "completed",
      description: "Decompose into topological subtasks with zero-loss rollback checkpoints",
      subtasks: [
        { id: "st-3", label: "Create Git checkpoint 'checkpoint/auto-982a'", done: true },
        { id: "st-4", label: "Generate 5 DAG milestone execution nodes", done: true },
      ],
      timeMs: 310,
    },
    {
      id: "step-3",
      name: "Designing UI & Tokens",
      status: "completed",
      description: "Assemble shadcn/ui + Tailwind CSS v4 design system with Deep Slate & Lime accents",
      subtasks: [
        { id: "st-5", label: "Generate TradingHUD & Sparkline components", done: true, file: "src/components/TradingHUD.tsx" },
        { id: "st-6", label: "Setup glassmorphism cards and orderbook layout", done: true, file: "src/styles/trading.css" },
      ],
      timeMs: 890,
      astSavingsPct: 74.2,
    },
    {
      id: "step-4",
      name: "Building & AST Partial Patch",
      status: "completed",
      description: "Apply AST hash-anchor partial diffs without full file overwrites (saving 71% tokens)",
      subtasks: [
        { id: "st-7", label: "Patch WebSocket ticker subscription handler", done: true, file: "src/api/crypto.ts" },
        { id: "st-8", label: "Wire Neon DB portfolio balances and order execution", done: true, file: "src/server/orders.ts" },
      ],
      timeMs: 1420,
      astSavingsPct: 71.8,
    },
    {
      id: "step-5",
      name: "Visual & Build Testing (Self-Healing)",
      status: "healing",
      description: "Playwright headless browser rendering + Nemotron VL vision scoring (Self-Healing active)",
      subtasks: [
        { id: "st-9", label: "Capture full-page headless screenshot @ 1440x900", done: true },
        { id: "st-10", label: "Vision scoring: Layout 92, Style 88, Mobile 85 -> Passed (88.3/100)", done: true },
      ],
      timeMs: 1850,
    },
    {
      id: "step-6",
      name: "Refining & Security Audit",
      status: "running",
      description: "Zero-Trust policy scan, DLP outbound masking, and Netlify-ready asset bundling",
      subtasks: [
        { id: "st-11", label: "Run Outbound Secret DLP scan", done: true },
        { id: "st-12", label: "Verify CSRF & SSRF protection boundaries", done: false },
      ],
      timeMs: 600,
    },
    {
      id: "step-7",
      name: "Completed & Ready to Ship",
      status: "pending",
      description: "Final build verification and 1-click Netlify production deployment ready",
      subtasks: [
        { id: "st-13", label: "Generate deployment preview URL & SSL cert", done: false },
      ],
      timeMs: 0,
    },
  ]

  return (
    <div class="kilo-studio-container">
      {/* Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span style="color: var(--kilo-lime);">🤖</span> Autonomous Agent Mode (Auto-Pilot)
          </h1>
          <p class="kilo-section-desc">
            Complete autonomous execution from natural language goals: DAG planning, AST diff patching, and visual self-healing UI loops.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <button
            class="kilo-btn-claim"
            style="display: flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1.1rem;"
            onClick={() => store.startAutonomousAgent()}
          >
            <span>{store.isAutoPilotRunning() ? "⚡ Running Loop..." : "▶️ Re-run Auto-Pilot"}</span>
          </button>
        </div>
      </div>

      {/* Mode Sub-nav Tabs */}
      <div class="kilo-tab-bar" style="margin-bottom: 1.25rem; border-radius: 8px;">
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "pipeline" }}
          onClick={() => setActiveTab("pipeline")}
        >
          📈 Real-Time DAG Pipeline
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "vision_healing" }}
          onClick={() => setActiveTab("vision_healing")}
        >
          👁️ Visual UI Self-Healing
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "ab_worktree" }}
          onClick={() => setActiveTab("ab_worktree")}
        >
          🔀 Parallel A/B Worktree Snapshots
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "nightly_patrol" }}
          onClick={() => setActiveTab("nightly_patrol")}
        >
          🌙 Nightly Autonomous Patrol
        </button>
      </div>

      {/* Tab 1: Real-time DAG Pipeline */}
      <Show when={activeTab() === "pipeline"}>
        <div class="kilo-bento-grid">
          {/* Left Column: DAG Timeline & Steps (7 cols) */}
          <div style="grid-column: span 7; display: flex; flex-direction: column; gap: 1rem;">
            {/* Horizontal Pipeline Visualizer */}
            <div class="kilo-card highlight">
              <span style="font-size: 0.8rem; font-weight: 700; color: var(--kilo-lime); text-transform: uppercase;">
                DAG Execution Timeline
              </span>
              <div class="kilo-dag-pipeline">
                <For each={dagSteps}>
                  {(step, idx) => (
                    <>
                      <div
                        class="kilo-dag-node"
                        classList={{
                          completed: step.status === "completed",
                          active: step.status === "running",
                          healing: step.status === "healing",
                        }}
                      >
                        <span>{idx() + 1}.</span>
                        <span>{step.name.split(" ")[0]}</span>
                        <Show when={step.status === "completed"}>
                          <span style="color: #10b981;">✓</span>
                        </Show>
                        <Show when={step.status === "healing"}>
                          <span style="color: #f59e0b;">👁️</span>
                        </Show>
                      </div>
                      <Show when={idx() < dagSteps.length - 1}>
                        <span class="kilo-dag-arrow">→</span>
                      </Show>
                    </>
                  )}
                </For>
              </div>
            </div>

            {/* Detailed Step Cards */}
            <For each={dagSteps}>
              {(step) => (
                <div class="kilo-card" style="padding: 1rem;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                      <span
                        class="kilo-badge"
                        classList={{
                          emerald: step.status === "completed",
                          lime: step.status === "running",
                          amber: step.status === "healing",
                          purple: step.status === "pending",
                        }}
                      >
                        {step.status.toUpperCase()}
                      </span>
                      <strong style="color: #fff; font-size: 0.95rem;">{step.name}</strong>
                    </div>
                    <Show when={step.astSavingsPct}>
                      <span class="kilo-badge lime">AST Diff -{step.astSavingsPct}% Saved</span>
                    </Show>
                  </div>
                  <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin: 0 0 0.65rem;">
                    {step.description}
                  </p>

                  <div style="display: flex; flex-direction: column; gap: 0.35rem; background: #080c12; padding: 0.6rem; border-radius: 6px; border: 1px solid #1a2230;">
                    <For each={step.subtasks}>
                      {(sub) => (
                        <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.75rem;">
                          <div style="display: flex; align-items: center; gap: 0.4rem; color: #e2e8f0;">
                            <span style={`color: ${sub.done ? "#10b981" : "#8b9bb4"};`}>{sub.done ? "✓" : "○"}</span>
                            <span>{sub.label}</span>
                          </div>
                          <Show when={sub.file}>
                            <span style="font-family: monospace; color: var(--kilo-cyan); font-size: 0.7rem;">
                              {sub.file}
                            </span>
                          </Show>
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              )}
            </For>
          </div>

          {/* Right Column: AST Diff Inspector & Live Execution Terminal (5 cols) */}
          <div style="grid-column: span 5; display: flex; flex-direction: column; gap: 1rem;">
            {/* AST Partial Diff Viewer */}
            <div class="kilo-card highlight-cyan">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <span style="font-weight: 700; font-size: 0.85rem; color: #fff;">
                  ✂️ AST Syntax Tree Partial Patch (Diff)
                </span>
                <span class="kilo-badge cyan">68.4% Saved</span>
              </div>
              <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin-bottom: 0.5rem;">
                Patches only modified syntax nodes using hash-anchor resolution instead of full file rewrites.
              </p>

              <pre style="background: #06090e; border: 1px solid #1a2332; border-radius: 8px; padding: 0.75rem; font-family: monospace; font-size: 0.75rem; color: #94a3b8; overflow-x: auto; line-height: 1.4;">
<span style="color: #64748b;">// @@ src/api/crypto.ts:42,12 AST Block @@</span>
<span style="color: #ef4444;">- function updateTicker(price: number) &#123;</span>
<span style="color: #ef4444;">-   setState("ticker", price)</span>
<span style="color: #ef4444;">- &#125;</span>
<span style="color: #10b981;">+ export function updateTicker(price: number, change24h: number) &#123;</span>
<span style="color: #10b981;">+   batch(() =&gt; &#123;</span>
<span style="color: #10b981;">+     setTicker(&#123; price, change24h, updatedAt: Date.now() &#125;)</span>
<span style="color: #10b981;">+     pushPacketLog("/api/crypto/ticker", "WS_FRAME", 200)</span>
<span style="color: #10b981;">+   &#125;)</span>
<span style="color: #10b981;">+ &#125;</span>
              </pre>
            </div>

            {/* Safety Guardrails HUD */}
            <div class="kilo-card">
              <span style="font-weight: 700; font-size: 0.85rem; color: #fff;">
                🛡️ Zero-Trust Guardrails HUD
              </span>
              <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-top: 0.75rem; font-size: 0.8rem;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="color: var(--kilo-text-muted);">Git Auto Checkpoint:</span>
                  <span class="kilo-badge emerald">checkpoint/auto-982a Ready</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="color: var(--kilo-text-muted);">Destructive Command Block:</span>
                  <span class="kilo-badge lime">Active (rm -rf / DROP Shield)</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span style="color: var(--kilo-text-muted);">Root Egress Confinement:</span>
                  <span class="kilo-badge cyan">Isolated to /vercel/share/v0-project</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 2: Visual UI Self-Healing */}
      <Show when={activeTab() === "vision_healing"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 7; display: flex; flex-direction: column; gap: 1rem;">
            <div class="kilo-card highlight">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                <span style="font-weight: 700; font-size: 1rem; color: #fff;">
                  👁️ Headless Playwright Render & Nemotron VL Vision Score
                </span>
                <span class="kilo-badge emerald">
                  Passed Score: {store.selfHealingScore()} / 100 (Threshold 85+)
                </span>
              </div>
              <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin-bottom: 1rem;">
                Renders generated code in a real headless browser and iteratively self-heals until visual score passes 85+.
              </p>

              {/* Headless Browser Frame */}
              <div style="background: #080c12; border: 1px solid #1f2838; border-radius: 8px; overflow: hidden;">
                <div style="background: #111722; padding: 0.4rem 0.75rem; display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; color: #8b9bb4;">
                  <span style="color: #ef4444;">●</span>
                  <span style="color: #f59e0b;">●</span>
                  <span style="color: #10b981;">●</span>
                  <span style="margin-left: 0.5rem; color: #cbd5e1; font-family: monospace;">http://localhost:3000/trading (Headless 1440x900)</span>
                </div>
                <div style="padding: 1rem; min-height: 220px; background: #0a0e14;">
                  <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #1e293b; padding-bottom: 0.75rem; margin-bottom: 1rem;">
                    <div>
                      <strong style="color: #fff; font-size: 1.1rem;">Kilo Crypto Engine</strong>
                      <div style="font-size: 0.75rem; color: var(--kilo-lime);">BTC/USDT $94,820.00 (+5.82%)</div>
                    </div>
                    <div class="kilo-badge lime">Live WebSocket</div>
                  </div>
                  <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 0.75rem;">
                    <div style="background: #131a24; border: 1px solid #1e2838; border-radius: 6px; padding: 0.75rem; height: 110px; display: flex; align-items: flex-end;">
                      <div style="width: 100%; height: 60%; background: linear-gradient(180deg, rgba(198, 241, 53, 0.25) 0%, transparent 100%); border-top: 2px solid var(--kilo-lime);"></div>
                    </div>
                    <div style="background: #131a24; border: 1px solid #1e2838; border-radius: 6px; padding: 0.75rem; font-size: 0.7rem; color: #94a3b8;">
                      <div style="color: #fff; font-weight: bold; margin-bottom: 4px;">Orderbook</div>
                      <div>Ask: $94,830.50 (0.42 BTC)</div>
                      <div>Bid: $94,815.00 (1.15 BTC)</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style="grid-column: span 5; display: flex; flex-direction: column; gap: 1rem;">
            {/* Vision Score Breakdown */}
            <div class="kilo-card">
              <span style="font-weight: 700; font-size: 0.9rem; color: #fff;">
                📊 Vision Model Metrics Breakdown (Nemotron VL)
              </span>
              <div style="display: flex; flex-direction: column; gap: 0.65rem; margin-top: 0.75rem;">
                <div>
                  <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 2px;">
                    <span style="color: var(--kilo-text-muted);">Layout & Spacing</span>
                    <strong style="color: var(--kilo-lime);">92 / 100</strong>
                  </div>
                  <div class="kilo-progress-bar"><div class="kilo-progress-fill" style="width: 92%;"></div></div>
                </div>

                <div>
                  <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 2px;">
                    <span style="color: var(--kilo-text-muted);">Typography & Contrast</span>
                    <strong style="color: var(--kilo-cyan);">88 / 100</strong>
                  </div>
                  <div class="kilo-progress-bar"><div class="kilo-progress-fill" style="width: 88%;"></div></div>
                </div>

                <div>
                  <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 2px;">
                    <span style="color: var(--kilo-text-muted);">Mobile Responsiveness</span>
                    <strong style="color: #10b981;">85 / 100</strong>
                  </div>
                  <div class="kilo-progress-bar"><div class="kilo-progress-fill" style="width: 85%;"></div></div>
                </div>
              </div>

              {/* Self-Correction History */}
              <div style="margin-top: 1rem; border-top: 1px solid #1a2230; padding-top: 0.75rem;">
                <span style="font-size: 0.75rem; font-weight: 700; color: #cbd5e1;">Healing Loop Telemetry:</span>
                <div style="font-size: 0.75rem; color: var(--kilo-text-muted); margin-top: 0.35rem; display: flex; flex-direction: column; gap: 0.3rem;">
                  <div>• <span style="color: #ef4444;">Iteration 1:</span> Score 64.0 (Mobile card overflow detected)</div>
                  <div>• <span style="color: var(--kilo-cyan);">Auto Fix:</span> Applied flex-wrap and responsive gap-4 patch</div>
                  <div>• <span style="color: #10b981;">Iteration 2:</span> Score 88.3 (Passed with green status)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 3: A/B UI Worktree */}
      <Show when={activeTab() === "ab_worktree"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card highlight">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                <span style="font-weight: 700; font-size: 1rem; color: #fff;">
                  🔀 Git Worktree Parallel A/B UI Comparison & 1-Click Merge
                </span>
                <div style="display: flex; gap: 0.5rem;">
                  <button
                    class="kilo-chip"
                    classList={{ credit: store.abWorktreeDiffSelected() === "A" }}
                    onClick={() => store.setAbWorktreeDiffSelected("A")}
                  >
                    Variant A (Minimal Dark)
                  </button>
                  <button
                    class="kilo-chip"
                    classList={{ credit: store.abWorktreeDiffSelected() === "B" }}
                    onClick={() => store.setAbWorktreeDiffSelected("B")}
                  >
                    Variant B (Electric Lime Neon)
                  </button>
                  <button
                    class="kilo-btn-claim"
                    style="padding: 0.35rem 0.85rem;"
                    onClick={() => alert(`Variant ${store.abWorktreeDiffSelected()} successfully merged into main branch!`)}
                  >
                    ✓ Adopt & Merge Variant {store.abWorktreeDiffSelected()}
                  </button>
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div
                  style="border: 2px solid #1f2838; border-radius: 8px; padding: 1rem; background: #0c1017;"
                  classList={{ "border-lime": store.abWorktreeDiffSelected() === "A" }}
                >
                  <strong style="color: #fff;">Variant A: Minimal Obsidian Theme</strong>
                  <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin: 0.35rem 0 0.75rem;">
                    Monochrome slate borders with clean flat cards
                  </p>
                  <div style="background: #111822; padding: 1rem; border-radius: 6px; font-size: 0.8rem; color: #cbd5e1;">
                    [Preview A]: Clean White Text, Flat Borders, Compact Grid
                  </div>
                </div>

                <div
                  style="border: 2px solid var(--kilo-lime); border-radius: 8px; padding: 1rem; background: #0c1017; box-shadow: 0 0 12px var(--kilo-lime-glow);"
                  classList={{ "border-lime": store.abWorktreeDiffSelected() === "B" }}
                >
                  <div style="display: flex; justify-content: space-between;">
                    <strong style="color: var(--kilo-lime);">Variant B: Electric Lime Signature (Recommended)</strong>
                    <span class="kilo-badge lime">High Converting</span>
                  </div>
                  <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin: 0.35rem 0 0.75rem;">
                    Signature Electric Lime accents with glassmorphism sparkline cards
                  </p>
                  <div style="background: #111822; padding: 1rem; border-radius: 6px; font-size: 0.8rem; color: #c6f135; border: 1px solid rgba(198, 241, 53, 0.3);">
                    [Preview B]: Lime Accents, Live Sparklines, Glowing HUD Badges
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 4: Nightly Patrol */}
      <Show when={activeTab() === "nightly_patrol"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                <span style="font-weight: 700; font-size: 1rem; color: #fff;">
                  🌙 Nightly Autonomous Patrol
                </span>
                <span class="kilo-badge purple">Scheduled: Daily at 03:00 KST</span>
              </div>
              <p style="font-size: 0.85rem; color: var(--kilo-text-muted); margin-bottom: 1rem;">
                Leverages remaining daily free quota to repair broken unit tests, patch security vulnerabilities, and stage automated PRs on <code style="color: var(--kilo-cyan);">nightly/patrol-{new Date().toISOString().slice(0, 10)}</code>.
              </p>

              <div style="background: #080c12; border: 1px solid #1a2230; border-radius: 8px; padding: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                  <strong style="color: #fff; font-size: 0.9rem;">
                    Latest Patrol Result: PR #142 (nightly/patrol-today)
                  </strong>
                  <span class="kilo-badge emerald">Ready to Merge</span>
                </div>
                <div style="font-size: 0.8rem; color: #94a3b8; display: flex; flex-direction: column; gap: 0.25rem;">
                  <div>• Repaired Tests: <code style="color: #fff;">tests/crypto-orders.test.ts</code> (2 failed tests restored)</div>
                  <div>• Dependency Upgrade: <code style="color: #fff;">undici</code> security patch verified without regression</div>
                  <div>• Saved Tokens: 42,000 tokens (100% free nightly pool)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </div>
  )
}
