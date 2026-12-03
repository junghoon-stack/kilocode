import { createSignal, For, Show } from "solid-js"
import { useKiloStore } from "../../state/kilo-store"

export function CodeModeRoute() {
  const store = useKiloStore()

  const [activeTab, setActiveTab] = createSignal<"editor" | "flight_simulator" | "terminal">("flight_simulator")
  const [activeTourStep, setActiveTourStep] = createSignal(1)
  const [selectedFile, setSelectedFile] = createSignal("src/server/routes.ts")
  const [showApprovalModal, setShowApprovalModal] = createSignal(false)

  const tourSteps = [
    {
      step: 1,
      title: "1. Entry Point",
      file: "packages/kilo-console/src/index.tsx",
      desc: "Application bootstrapper, Solid Router registration, and global theme provider boundaries.",
      code: `import "@kilocode/kilo-web-ui/styles"\nimport { Router, Route } from "@solidjs/router"\nimport App from "./App"\n// Client hydration & Router boundary`,
    },
    {
      step: 2,
      title: "2. API & Gateway Routing",
      file: "packages/kilo-gateway/src/server/routes.ts",
      desc: "Dispatches incoming text and generative media inference across 32 providers with speculative racing.",
      code: `export function registerGatewayRoutes(app: Hono) {\n  app.post("/v1/chat/completions", handleSpeculativeRacing)\n  app.get("/v1/media/fal", handleFalProxy)\n}`,
    },
    {
      step: 3,
      title: "3. Database & ORM Layer",
      file: "src/db/schema.ts",
      desc: "PostgreSQL and D1 schema definitions with 1-click snapshot time-travel branching.",
      code: `export const users = pgTable("users", {\n  id: serial("id").primaryKey(),\n  email: text("email").notNull().unique(),\n  credits: decimal("credits", { precision: 10, scale: 2 }).default("5.00")\n})`,
    },
    {
      step: 4,
      title: "4. UI & Self-Healing Components",
      file: "src/components/TradingHUD.tsx",
      desc: "Playwright-verified and Nemotron VL scored signature dark UI components.",
      code: `export function TradingHUD(props: Props) {\n  return (\n    <div class="kilo-card highlight">\n      <div class="hud-sparkline" />\n    </div>\n  )\n}`,
    },
  ]

  const terminalLogs = [
    { type: "info", text: "$ bun run check:architecture" },
    { type: "success", text: "✓ Architecture allowlist validated (0 violations)" },
    { type: "info", text: "$ bun test packages/kilo-console" },
    { type: "error", text: "TypeError: Cannot read properties of undefined (reading 'price') at src/api/crypto.ts:42" },
    { type: "prompt", text: "⚡ AI Intercept: Proposed optional chaining '?.' and default 0.0 fallback patch. [1-Click Auto Patch]" },
  ]

  return (
    <div class="kilo-studio-container">
      {/* Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span style="color: var(--kilo-lime);">💻</span> Code Mode & Codebase Flight Simulator
          </h1>
          <p class="kilo-section-desc">
            Monaco editor, real-time error stack intercepting terminal, and interactive flight simulator tours for repo onboarding.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <button
            class="kilo-chip"
            onClick={() => setShowApprovalModal(true)}
            style="background: rgba(244, 63, 94, 0.1); border-color: rgba(244, 63, 94, 0.4); color: #f43f5e;"
          >
            ⚠️ Test Destructive Approval Modal
          </button>
        </div>
      </div>

      {/* Mode Sub-nav Tabs */}
      <div class="kilo-tab-bar" style="margin-bottom: 1.25rem; border-radius: 8px;">
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "flight_simulator" }}
          onClick={() => setActiveTab("flight_simulator")}
        >
          ✈️ Interactive Flight Simulator Tour
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "editor" }}
          onClick={() => setActiveTab("editor")}
        >
          📝 Monaco Code Editor & File Tree
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "terminal" }}
          onClick={() => setActiveTab("terminal")}
        >
          🖥️ Web Terminal & Error Intercept
        </button>
      </div>

      {/* Tab 1: Flight Simulator Onboarding Tour */}
      <Show when={activeTab() === "flight_simulator"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card highlight">
              <span style="font-size: 0.8rem; font-weight: 700; color: var(--kilo-lime); text-transform: uppercase;">
                Codebase Execution Flight Simulator
              </span>
              <p style="font-size: 0.85rem; color: var(--kilo-text-muted); margin: 0.35rem 0 1rem;">
                Step-by-step interactive onboarding through critical path execution nodes (Entry Point → API → DB → UI).
              </p>

              {/* Step Navigation Pills */}
              <div style="display: flex; gap: 0.5rem; margin-bottom: 1.25rem; overflow-x: auto;">
                <For each={tourSteps}>
                  {(st) => (
                    <button
                      class="kilo-chip"
                      classList={{ credit: activeTourStep() === st.step }}
                      onClick={() => setActiveTourStep(st.step)}
                      style="font-size: 0.8rem; padding: 0.45rem 0.85rem;"
                    >
                      {st.title}
                    </button>
                  )}
                </For>
              </div>

              {/* Active Step Details & Code Card */}
              <div style="display: grid; grid-template-columns: 1.2fr 1.8fr; gap: 1rem;">
                <div style="background: #080c12; border: 1px solid #1c2432; border-radius: 8px; padding: 1rem;">
                  <strong style="color: var(--kilo-cyan); font-size: 1rem;">
                    {tourSteps[activeTourStep() - 1].title}
                  </strong>
                  <div style="font-family: monospace; font-size: 0.75rem; color: var(--kilo-lime); margin: 0.4rem 0 0.75rem;">
                    Target: {tourSteps[activeTourStep() - 1].file}
                  </div>
                  <p style="font-size: 0.85rem; color: #cbd5e1; line-height: 1.5;">
                    {tourSteps[activeTourStep() - 1].desc}
                  </p>
                  <div style="margin-top: 1.25rem; display: flex; gap: 0.5rem;">
                    <button
                      class="kilo-chip"
                      disabled={activeTourStep() === 1}
                      onClick={() => setActiveTourStep((p) => Math.max(1, p - 1))}
                    >
                      ← Previous
                    </button>
                    <button
                      class="kilo-btn-claim"
                      style="padding: 0.35rem 0.85rem;"
                      disabled={activeTourStep() === tourSteps.length}
                      onClick={() => setActiveTourStep((p) => Math.min(tourSteps.length, p + 1))}
                    >
                      Next Step →
                    </button>
                  </div>
                </div>

                <div style="background: #06090e; border: 1px solid #1a2332; border-radius: 8px; padding: 1rem;">
                  <div style="font-size: 0.75rem; color: #64748b; font-family: monospace; margin-bottom: 0.5rem;">
                    // Sequence Highlight Preview
                  </div>
                  <pre style="font-family: monospace; font-size: 0.8rem; color: #e2e8f0; line-height: 1.5; margin: 0; overflow-x: auto;">
                    {tourSteps[activeTourStep() - 1].code}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 2: Editor */}
      <Show when={activeTab() === "editor"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card" style="padding: 0; overflow: hidden; border-radius: 10px;">
              <div style="background: #111722; padding: 0.5rem 1rem; border-bottom: 1px solid #1f2838; display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem;">
                <span style="font-family: monospace; color: var(--kilo-cyan);">{selectedFile()}</span>
                <span class="kilo-badge lime">AST Diff Ready</span>
              </div>
              <pre style="background: #080c12; margin: 0; padding: 1.25rem; font-family: monospace; font-size: 0.85rem; color: #cbd5e1; line-height: 1.5; overflow-x: auto; min-height: 320px;">
<span style="color: #64748b;">// packages/kilo-gateway/src/server/routes.ts</span>
<span style="color: #a855f7;">import</span> &#123; Hono &#125; <span style="color: #a855f7;">from</span> <span style="color: #10b981;">"hono"</span>
<span style="color: #a855f7;">import</span> &#123; handleSpeculativeRacing &#125; <span style="color: #a855f7;">from</span> <span style="color: #10b981;">"../provider"</span>

<span style="color: #a855f7;">export function</span> <span style="color: #22d3ee;">registerGatewayRoutes</span>(app: Hono) &#123;
  <span style="color: #64748b;">// 1) Speculative Racing Free Router</span>
  app.post(<span style="color: #10b981;">"/v1/chat/completions"</span>, <span style="color: #a855f7;">async</span> (c) =&gt; &#123;
    <span style="color: #a855f7;">return</span> handleSpeculativeRacing(c)
  &#125;)
&#125;
              </pre>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 3: Web Terminal with AI Intercept */}
      <Show when={activeTab() === "terminal"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-terminal-box">
              <For each={terminalLogs}>
                {(line) => (
                  <div
                    class="kilo-terminal-line"
                    classList={{
                      info: line.type === "info",
                      success: line.type === "success",
                      error: line.type === "error",
                      prompt: line.type === "prompt",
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
                  placeholder="Type a kilo or bun command... (e.g. kilo auto --headless)"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      alert(`Terminal executed: ${e.currentTarget.value}`)
                      e.currentTarget.value = ""
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Human-in-the-Loop Destructive Change Modal */}
      <Show when={showApprovalModal()}>
        <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.75); display: flex; align-items: center; justify-content: center; z-index: 100;">
          <div style="background: #0f141c; border: 1px solid #f43f5e; border-radius: 12px; padding: 1.5rem; max-width: 480px; width: 90%;">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
              <span style="font-size: 1.25rem;">⚠️</span>
              <strong style="color: #f43f5e; font-size: 1.1rem;">Human-in-the-Loop Approval Required</strong>
            </div>
            <p style="font-size: 0.85rem; color: #cbd5e1; line-height: 1.5; margin-bottom: 1rem;">
              The agent requested execution of <code style="color: #f43f5e;">DROP TABLE legacy_users;</code> and direct merge into production. Do you approve?
            </p>
            <div style="display: flex; justify-content: flex-end; gap: 0.5rem;">
              <button
                class="kilo-chip"
                onClick={() => setShowApprovalModal(false)}
              >
                Reject
              </button>
              <button
                class="kilo-btn-claim"
                style="background: #f43f5e; color: #fff;"
                onClick={() => {
                  alert("Operation explicitly approved under Zero-Trust guardrails.")
                  setShowApprovalModal(false)
                }}
              >
                Explicitly Approve
              </button>
            </div>
          </div>
        </div>
      </Show>
    </div>
  )
}
