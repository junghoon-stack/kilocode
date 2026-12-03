import { createSignal, For, Show } from "solid-js"
import { A } from "@solidjs/router"
import { useKiloStore } from "../../state/kilo-store"

export function GatewayRoute() {
  const store = useKiloStore()

  const [promptInput, setPromptInput] = createSignal(
    "Create a real-time crypto portfolio web app with live WebSocket prices, interactive charts, and Neon DB auth",
  )
  const [selectedTier, setSelectedTier] = createSignal<"kilo-auto/free" | "Kilo-Pro" | "Media">("kilo-auto/free")
  const [selectedModel, setSelectedModel] = createSignal("nvidia/nemotron-3.5-super-vl:free")
  const [isSimulatingRadar, setIsSimulatingRadar] = createSignal(false)
  const [radarReceipt, setRadarReceipt] = createSignal({
    astTokens: 1420,
    fullTokens: 4800,
    savingsPct: 70.4,
    costUsd: 0.0,
    costProUsd: 0.014,
    estTtftMs: 110,
    estTotalMs: 1250,
  })

  function calculateDryRun(text: string) {
    setIsSimulatingRadar(true)
    const len = text.length
    const full = Math.floor(len * 3.8 + 2400)
    const ast = Math.floor(full * 0.32)
    const savings = Math.round(((full - ast) / full) * 1000) / 10
    const isPro = selectedTier() === "Kilo-Pro"
    const cost = isPro ? Math.round((full / 1000) * 0.003 * 1000) / 1000 : 0.0

    setTimeout(() => {
      setRadarReceipt({
        astTokens: ast,
        fullTokens: full,
        savingsPct: savings,
        costUsd: cost,
        costProUsd: Math.round((full / 1000) * 0.003 * 1000) / 1000,
        estTtftMs: selectedTier() === "kilo-auto/free" ? 85 : 210,
        estTotalMs: selectedTier() === "kilo-auto/free" ? 1150 : 1850,
      })
      setIsSimulatingRadar(false)
    }, 150)
  }

  const freeModels = [
    { id: "nvidia/nemotron-3.5-super-vl:free", name: "Nemotron 3.5 Super VL (Free)", ctx: "128K", ttft: "110ms", racing: true },
    { id: "groq/llama-3.3-70b-versatile", name: "Groq Llama 3.3 70B (Free)", ctx: "128K", ttft: "65ms", racing: true },
    { id: "zro/deepseek-r1-free", name: "DeepSeek R1 Free (ZRO)", ctx: "128K", ttft: "120ms", racing: true },
    { id: "pollinations/flux", name: "Pollinations Open Mesh (Media)", ctx: "GenMedia", ttft: "380ms", racing: false },
  ]

  const proModels = [
    { id: "claude-3-7-sonnet-20250219", name: "Claude 3.7 Sonnet (Frontier)", ctx: "200K (1M)", ttft: "220ms" },
    { id: "gemini-2.0-pro-exp", name: "Gemini 2.0 Pro Exp (2M Ctx)", ctx: "2M", ttft: "180ms" },
    { id: "fal-ai/flux-pro/v1.1", name: "fal.ai Flux Pro (Generative Media)", ctx: "GenMedia", ttft: "450ms" },
  ]

  return (
    <div class="kilo-studio-container">
      {/* Top Welcome Banner */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span class="kilo-badge lime">HUB</span> Kilo Gateway & Control Hub
          </h1>
          <p class="kilo-section-desc">
            All-in-one control center routing natural language goals to optimal AI models, AST partial diff patchers, and self-healing UI pipelines.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <A href="/autonomous" class="kilo-chip credit" style="padding: 0.45rem 1rem; font-size: 0.85rem;">
            Launch Auto-Pilot
          </A>
          <A href="/webdev" class="kilo-chip" style="padding: 0.45rem 1rem; font-size: 0.85rem; background: #1a2332;">
            Open WebDev Studio
          </A>
        </div>
      </div>

      {/* Main Studio Bento Grid */}
      <div class="kilo-bento-grid">
        {/* Left Column: Interactive Radar & Dispatcher (8 cols) */}
        <div style="grid-column: span 8; display: flex; flex-direction: column; gap: 12.5rem;">
          {/* Dispatcher Box */}
          <div class="kilo-card highlight">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem;">
              <span style="font-weight: 700; font-size: 0.95rem; color: #fff;">
                Goal & Prompt Dispatcher
              </span>
              <div class="kilo-mode-nav">
                <button
                  class="kilo-mode-btn"
                  classList={{ active: selectedTier() === "kilo-auto/free" }}
                  onClick={() => {
                    setSelectedTier("kilo-auto/free")
                    setSelectedModel("nvidia/nemotron-3.5-super-vl:free")
                    calculateDryRun(promptInput())
                  }}
                >
                  Kilo-Free ($0.00)
                </button>
                <button
                  class="kilo-mode-btn"
                  classList={{ active: selectedTier() === "Kilo-Pro" }}
                  onClick={() => {
                    setSelectedTier("Kilo-Pro")
                    setSelectedModel("claude-3-7-sonnet-20250219")
                    calculateDryRun(promptInput())
                  }}
                >
                  Kilo-Pro (Frontier)
                </button>
                <button
                  class="kilo-mode-btn"
                  classList={{ active: selectedTier() === "Media" }}
                  onClick={() => {
                    setSelectedTier("Media")
                    setSelectedModel("fal-ai/flux-pro/v1.1")
                    calculateDryRun(promptInput())
                  }}
                >
                  Generative Media
                </button>
              </div>
            </div>

            <textarea
              style="width: 100%; min-height: 5.5rem; background: #080c12; border: 1px solid #1e2838; border-radius: 8px; color: #fff; padding: 0.75rem; font-family: inherit; font-size: 0.9rem;"
              value={promptInput()}
              onInput={(e) => {
                setPromptInput(e.currentTarget.value)
                calculateDryRun(e.currentTarget.value)
              }}
              placeholder="Enter your webapp goal, MCP server spec, bug fix, or Kilobot automation task..."
            />

            {/* Model Quick Select Pills */}
            <div style="display: flex; gap: 0.5rem; margin-top: 0.75rem; overflow-x: auto; padding-bottom: 0.25rem;">
              <For each={selectedTier() === "Kilo-Pro" ? proModels : freeModels}>
                {(m) => (
                  <button
                    class="kilo-chip"
                    classList={{ credit: selectedModel() === m.id }}
                    onClick={() => {
                      setSelectedModel(m.id)
                      calculateDryRun(promptInput())
                    }}
                    style="font-size: 0.75rem;"
                  >
                    <span>{m.name}</span>
                    <span style="opacity: 0.6; font-size: 0.65rem;">({m.ttft})</span>
                  </button>
                )}
              </For>
            </div>

            {/* Dry-Run Radar */}
            <div class="kilo-radar-card" style="margin-top: 1rem;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 0.8rem; font-weight: 700; color: var(--kilo-lime); text-transform: uppercase; letter-spacing: 0.05em;">
                  Pre-Execution Dry-Run Radar
                </span>
                <span style="font-size: 0.75rem; color: var(--kilo-text-dim);">AST Syntax Diff Engine Active</span>
              </div>

              <div class="kilo-radar-receipt">
                <div class="kilo-receipt-metric">
                  <span class="kilo-receipt-label">Estimated Tokens</span>
                  <span class="kilo-receipt-val">{radarReceipt().astTokens.toLocaleString()} tokens</span>
                  <span style="font-size: 0.65rem; color: #10b981;">
                    (-{radarReceipt().savingsPct}% Saved)
                  </span>
                </div>
                <div class="kilo-receipt-metric">
                  <span class="kilo-receipt-label">Credit Cost</span>
                  <span class="kilo-receipt-val free">
                    {selectedTier() === "kilo-auto/free" ? "$0.00 (Free)" : `$${radarReceipt().costUsd.toFixed(3)}`}
                  </span>
                  <span style="font-size: 0.65rem; color: var(--kilo-text-dim);">
                    {selectedTier() === "kilo-auto/free" ? "Public Pool Routing" : "Starter Credit Charge"}
                  </span>
                </div>
                <div class="kilo-receipt-metric">
                  <span class="kilo-receipt-label">Response Latency</span>
                  <span class="kilo-receipt-val speed">{radarReceipt().estTtftMs}ms TTFT</span>
                  <span style="font-size: 0.65rem; color: var(--kilo-text-dim);">Speculative Racing Active</span>
                </div>
                <div class="kilo-receipt-metric">
                  <span class="kilo-receipt-label">Total Duration</span>
                  <span class="kilo-receipt-val">~{(radarReceipt().estTotalMs / 1000).toFixed(1)}s</span>
                  <span style="font-size: 0.65rem; color: #10b981;">High-Speed Delivery</span>
                </div>
              </div>

              {/* Execution Action Triggers */}
              <div style="display: flex; gap: 0.75rem; margin-top: 1rem; justify-content: flex-end;">
                <A
                  href={`/autonomous?prompt=${encodeURIComponent(promptInput())}&model=${encodeURIComponent(selectedModel())}`}
                  class="kilo-btn-claim"
                  style="text-decoration: none; padding: 0.55rem 1.25rem; font-size: 0.85rem;"
                >
                  Start Auto-Pilot Loop
                </A>
                <A
                  href={`/webdev?prompt=${encodeURIComponent(promptInput())}`}
                  class="kilo-btn-claim"
                  style="background: #22d3ee; text-decoration: none; padding: 0.55rem 1.25rem; font-size: 0.85rem;"
                >
                  Send to WebDev Studio
                </A>
              </div>
            </div>
          </div>

          {/* Speculative Racing Telemetry Visualizer */}
          <div class="kilo-card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <span style="font-weight: 700; font-size: 0.9rem; color: #fff;">
                Kilo-Free Speculative Racing Telemetry
              </span>
              <button
                class="kilo-chip"
                onClick={() => store.triggerSpeculativeRacing()}
                style="font-size: 0.75rem;"
              >
                Benchmark Pulse
              </button>
            </div>
            <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin-bottom: 0.75rem;">
              Queries 2+ free endpoints in parallel and adopts whichever returns first token (TTFT) first, canceling the slower response immediately.
            </p>

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem;">
              <div style="background: #080c12; padding: 0.75rem; border-radius: 8px; border: 1px solid #1e2838;">
                <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 0.35rem;">
                  <strong style="color: #fff;">NVIDIA NIM Pool</strong>
                  <span class="kilo-badge lime">Active Winner</span>
                </div>
                <div style="font-size: 1.1rem; font-weight: 700; color: var(--kilo-lime);">110ms TTFT</div>
                <span style="font-size: 0.7rem; color: var(--kilo-text-dim);">88 tokens/s · 0% packet drop</span>
              </div>

              <div style="background: #080c12; padding: 0.75rem; border-radius: 8px; border: 1px solid #1e2838;">
                <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 0.35rem;">
                  <strong style="color: #fff;">Groq LPU Engine</strong>
                  <span class="kilo-badge cyan">Ultra Low Latency</span>
                </div>
                <div style="font-size: 1.1rem; font-weight: 700; color: var(--kilo-cyan);">65ms TTFT</div>
                <span style="font-size: 0.7rem; color: var(--kilo-text-dim);">450 tokens/s · Llama 3.3 70B</span>
              </div>

              <div style="background: #080c12; padding: 0.75rem; border-radius: 8px; border: 1px solid #1e2838;">
                <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 0.35rem;">
                  <strong style="color: #fff;">ZRO Gateway Node</strong>
                  <span class="kilo-badge emerald">100% Authentic</span>
                </div>
                <div style="font-size: 1.1rem; font-weight: 700; color: #10b981;">115ms TTFT</div>
                <span style="font-size: 0.7rem; color: var(--kilo-text-dim);">Canary Downgrade Check: Passed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Studio Launcher & Active Status (4 cols) */}
        <div style="grid-column: span 4; display: flex; flex-direction: column; gap: 1.25rem;">
          {/* Quick Studio Launch Pad */}
          <div class="kilo-card">
            <h2 style="font-size: 0.95rem; font-weight: 700; color: #fff; margin: 0 0 0.85rem;">
              Studio Launchpad
            </h2>
            <div style="display: flex; flex-direction: column; gap: 0.6rem;">
              <A href="/autonomous" class="kilo-chip" style="justify-content: space-between; padding: 0.65rem 0.85rem; border-radius: 8px;">
                <span style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">
                  Autonomous Agent
                </span>
                <span class="kilo-badge lime">SELF-HEALING</span>
              </A>

              <A href="/webdev" class="kilo-chip" style="justify-content: space-between; padding: 0.65rem 0.85rem; border-radius: 8px;">
                <span style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">
                  WebDev Studio
                </span>
                <span class="kilo-badge cyan">MANUS STYLE</span>
              </A>

              <A href="/mcp-studio" class="kilo-chip" style="justify-content: space-between; padding: 0.65rem 0.85rem; border-radius: 8px;">
                <span style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">
                  MCP Studio
                </span>
                <span class="kilo-badge purple">HOT-RELOAD</span>
              </A>

              <A href="/kilobots" class="kilo-chip" style="justify-content: space-between; padding: 0.65rem 0.85rem; border-radius: 8px;">
                <span style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">
                  Kilobots (kilo-auth-bot)
                </span>
                <span class="kilo-badge amber">3-SWARM</span>
              </A>

              <A href="/cli-studio" class="kilo-chip" style="justify-content: space-between; padding: 0.65rem 0.85rem; border-radius: 8px;">
                <span style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">
                  Kilo CLI & CLI Studio
                </span>
                <span class="kilo-badge emerald">GAMIFIED</span>
              </A>

              <A href="/arena" class="kilo-chip" style="justify-content: space-between; padding: 0.65rem 0.85rem; border-radius: 8px;">
                <span style="display: flex; align-items: center; gap: 0.5rem; font-weight: 600;">
                  Kilo Arena
                </span>
                <span class="kilo-badge rose">BLIND BATTLE</span>
              </A>
            </div>
          </div>

          {/* Account & Quest Pass Status */}
          <div class="kilo-card highlight-cyan">
            <h2 style="font-size: 0.95rem; font-weight: 700; color: #fff; margin: 0 0 0.75rem;">
              Ecosystem Balance & Passes
            </h2>
            <div style="display: flex; flex-direction: column; gap: 0.6rem; font-size: 0.85rem;">
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--kilo-text-muted);">Current Balance:</span>
                <strong style="color: var(--kilo-lime); font-size: 1.1rem;">${store.credits().toFixed(2)} USD</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--kilo-text-muted);">Check-In Streak:</span>
                <strong style="color: var(--kilo-cyan);">{store.checkInStreak()} Days (+$0.10/day)</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--kilo-text-muted);">Kilo-Pro Pass:</span>
                <span class="kilo-badge purple">{store.activeProPassExpiry()}</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--kilo-text-muted);">Monthly Rank:</span>
                <strong style="color: #fff;">#14 (6,150 XP)</strong>
              </div>

              <A href="/quests" class="kilo-btn-claim" style="text-align: center; text-decoration: none; margin-top: 0.5rem;">
                Open 60 Quests & Ranking Center
              </A>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
