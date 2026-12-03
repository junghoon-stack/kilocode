import { createSignal, For, Show } from "solid-js"
import { useKiloStore, type McpServerItem } from "../../state/kilo-store"

export function McpStudioRoute() {
  const store = useKiloStore()

  const [activeTab, setActiveTab] = createSignal<"builder" | "sandbox" | "acl" | "self_evolving">("builder")
  const [mcpPrompt, setMcpPrompt] = createSignal(
    "Build a custom MCP server for Stripe Subscription & Invoice management with OpenAPI Swagger import support and granular ACL",
  )
  const [pipelineStep, setPipelineStep] = createSignal(4) // 4 = Code Generation

  const mcpPipeline = [
    { step: 1, title: "1. Requirement Analysis", desc: "Extract tools, resources, and prompt intents", status: "completed" },
    { step: 2, title: "2. Architecture Design", desc: "Model JSON-RPC interfaces and schemas", status: "completed" },
    { step: 3, title: "3. Schema Definition", desc: "Define Zod & JSONSchema contracts", status: "completed" },
    { step: 4, title: "4. Code Generation", desc: "Generate TypeScript server with MCP SDK", status: "running" },
    { step: 5, title: "5. Security Policy Scan", desc: "Verify Zero-Trust ACL read/write rules", status: "pending" },
    { step: 6, title: "6. Hot-Reload Sandbox", desc: "Test and inspect in isolated sandbox", status: "pending" },
    { step: 7, title: "7. Registry & Mount", desc: "Publish to market and 1-click mount", status: "pending" },
  ]

  return (
    <div class="kilo-studio-container">
      {/* Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span style="color: var(--kilo-lime);">🧩</span> MCP Studio (Natural Language MCP Builder & Sandbox)
          </h1>
          <p class="kilo-section-desc">
            Design, build, test, and mount standard Model Context Protocol servers from natural language or OpenAPI Swagger specs.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <span class="kilo-badge lime">Mounted Servers: {store.mcpServers().length}</span>
        </div>
      </div>

      {/* Sub-nav Tabs */}
      <div class="kilo-tab-bar" style="margin-bottom: 1.25rem; border-radius: 8px;">
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "builder" }}
          onClick={() => setActiveTab("builder")}
        >
          🛠️ 7-Step Natural Language Builder
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "sandbox" }}
          onClick={() => setActiveTab("sandbox")}
        >
          🔬 Hot-Reload Sandbox & Debugger
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "acl" }}
          onClick={() => setActiveTab("acl")}
        >
          🛡️ Zero-Trust Granular ACL Gateway
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeTab() === "self_evolving" }}
          onClick={() => setActiveTab("self_evolving")}
        >
          🧬 Self-Evolving MCP Engine
        </button>
      </div>

      {/* Tab 1: 7-Step Builder */}
      <Show when={activeTab() === "builder"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card highlight">
              <span style="font-size: 0.8rem; font-weight: 700; color: var(--kilo-lime); text-transform: uppercase;">
                Natural Language MCP Server Pipeline
              </span>

              <div style="display: flex; gap: 0.75rem; margin: 0.75rem 0;">
                <textarea
                  style="flex: 1; min-height: 4rem; background: #080c12; border: 1px solid #1e2838; border-radius: 8px; color: #fff; padding: 0.65rem; font-family: inherit; font-size: 0.85rem;"
                  value={mcpPrompt()}
                  onInput={(e) => setMcpPrompt(e.currentTarget.value)}
                  placeholder="Enter tools, resources requirements, or paste an OpenAPI / Swagger spec URL..."
                />
                <button
                  class="kilo-btn-claim"
                  style="padding: 0.5rem 1.25rem; font-size: 0.85rem; align-self: flex-start;"
                  onClick={() => alert("MCP Pipeline dispatched: generating TypeScript server and mounting in hot-reload sandbox!")}
                >
                  ⚡ Generate MCP Server
                </button>
              </div>

              {/* Pipeline Nodes */}
              <div class="kilo-dag-pipeline" style="margin-top: 1rem;">
                <For each={mcpPipeline}>
                  {(st) => (
                    <div
                      class="kilo-dag-node"
                      classList={{
                        completed: st.status === "completed",
                        active: st.status === "running",
                      }}
                    >
                      <span>{st.title}</span>
                      <Show when={st.status === "completed"}>
                        <span style="color: #10b981;">✓</span>
                      </Show>
                      <Show when={st.status === "running"}>
                        <span style="color: var(--kilo-lime);">⚡</span>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>

          {/* Mounted MCP Servers List */}
          <div style="grid-column: span 12;">
            <div class="kilo-card">
              <strong style="color: #fff; font-size: 0.95rem;">
                📦 Active Mounted MCP Servers
              </strong>

              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 1rem;">
                <For each={store.mcpServers()}>
                  {(srv) => (
                    <div style="background: #0d121a; border: 1px solid #1e2838; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; justify-content: space-between; gap: 0.5rem;">
                      <div>
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                          <strong style="color: var(--kilo-cyan); font-size: 0.9rem;">{srv.name}</strong>
                          <span class="kilo-badge emerald">v{srv.version}</span>
                        </div>
                        <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 0 0 0.5rem;">
                          {srv.description}
                        </p>
                      </div>

                      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #18202c; padding-top: 0.5rem; font-size: 0.75rem;">
                        <span style="color: var(--kilo-text-dim);">
                          {srv.toolsCount} Tools · {srv.resourcesCount} Resources
                        </span>
                        <span class="kilo-badge lime">{srv.aclPolicy}</span>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 2: Sandbox & Debugger */}
      <Show when={activeTab() === "sandbox"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card highlight-cyan">
              <span style="font-weight: 700; font-size: 0.95rem; color: #fff;">
                🔬 Hot-Reload JSON-RPC 2.0 Debugger
              </span>
              <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin: 0.25rem 0 1rem;">
                Test tools in real time against standard JSON-RPC 2.0 protocol specifications and inspect raw payloads.
              </p>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div style="background: #080c12; border: 1px solid #1c2432; border-radius: 8px; padding: 0.75rem;">
                  <span style="font-size: 0.75rem; color: var(--kilo-cyan); font-weight: 700;">REQUEST (tools/call)</span>
                  <pre style="font-family: monospace; font-size: 0.75rem; color: #cbd5e1; margin-top: 0.4rem; line-height: 1.4;">
&#123;
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": &#123;
    "name": "neon_query",
    "arguments": &#123;
      "sql": "SELECT * FROM users LIMIT 5;"
    &#125;
  &#125;
&#125;
                  </pre>
                </div>

                <div style="background: #080c12; border: 1px solid #1c2432; border-radius: 8px; padding: 0.75rem;">
                  <span style="font-size: 0.75rem; color: var(--kilo-lime); font-weight: 700;">RESPONSE (Result 200 OK)</span>
                  <pre style="font-family: monospace; font-size: 0.75rem; color: #cbd5e1; margin-top: 0.4rem; line-height: 1.4;">
&#123;
  "jsonrpc": "2.0",
  "id": 1,
  "result": &#123;
    "content": [
      &#123;
        "type": "text",
        "text": "Fetched 5 rows in 14ms (ACL: Auto-Allowed Read-Only)"
      &#125;
    ]
  &#125;
&#125;
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 3: Zero-Trust ACL Gateway */}
      <Show when={activeTab() === "acl"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card">
              <span style="font-weight: 700; font-size: 0.95rem; color: #fff;">
                🛡️ Zero-Trust MCP ACL Policy Gateway
              </span>
              <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin: 0.25rem 0 1rem;">
                Read-only tools (SELECT, fetch, screenshot) execute autonomously; mutating/destructive tools (DROP, DELETE, publish) require explicit approval.
              </p>

              <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.8rem;">
                <div style="background: #111722; padding: 0.75rem 1rem; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <strong style="color: #fff;">SELECT / Read-Only Tools</strong>
                    <div style="color: var(--kilo-text-muted); font-size: 0.75rem;">neon_query (SELECT), get_build_logs, read_file</div>
                  </div>
                  <span class="kilo-badge emerald">Auto-Allowed</span>
                </div>

                <div style="background: #111722; padding: 0.75rem 1rem; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <strong style="color: #fff;">DROP / DELETE / Mutate Tools</strong>
                    <div style="color: var(--kilo-text-muted); font-size: 0.75rem;">neon_query (DROP/DELETE), delete_database, deploy_production</div>
                  </div>
                  <span class="kilo-badge rose">Approval Gated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>

      {/* Tab 4: Self-Evolving MCP */}
      <Show when={activeTab() === "self_evolving"}>
        <div class="kilo-bento-grid">
          <div style="grid-column: span 12;">
            <div class="kilo-card highlight">
              <span style="font-weight: 700; font-size: 0.95rem; color: #fff;">
                🧬 Self-Evolving MCP Engine
              </span>
              <p style="font-size: 0.85rem; color: var(--kilo-text-muted); margin: 0.25rem 0 1rem;">
                When an external API call repeatedly fails, the agent crawls official docs, auto-generates a dedicated MCP server, mounts it, and finishes the task.
              </p>

              <div style="background: #080c12; border: 1px solid #1a2230; border-radius: 8px; padding: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                  <strong style="color: #fff; font-size: 0.85rem;">Latest Self-Evolution Event: Stripe v2026 API Schema Drift</strong>
                  <span class="kilo-badge lime">Self-Healed</span>
                </div>
                <div style="font-size: 0.8rem; color: #94a3b8; display: flex; flex-direction: column; gap: 0.25rem;">
                  <div>• Trigger: Deprecated `createSubscription` parameter (400 Bad Request)</div>
                  <div>• Evolution: Crawled stripe.com/docs OpenAPI 3.1 spec and generated `stripe-v2-mcp`</div>
                  <div>• Outcome: Hot-reloaded MCP server; subscription task succeeded with 100% test pass</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </div>
  )
}
