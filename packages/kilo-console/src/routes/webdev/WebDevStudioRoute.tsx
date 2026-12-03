import { createSignal, For, Show } from "solid-js"
import { useKiloStore, type WebDevPacket } from "../../state/kilo-store"

export function WebDevStudioRoute() {
  const store = useKiloStore()

  const [promptInput, setPromptInput] = createSignal(
    "Add live orderbook WebSocket streaming, Neon DB portfolio persistence, and instant Buy/Sell trigger button",
  )
  const [selectedDbProvider, setSelectedDbProvider] = createSignal<"neon" | "supabase" | "cloudflare_d1">("neon")
  const [newSecretKey, setNewSecretKey] = createSignal("")
  const [newSecretVal, setNewSecretVal] = createSignal("")

  const samplePackets: WebDevPacket[] = [
    {
      id: "pkt-1",
      timestamp: "14:22:01.402",
      domElement: "<button id='btn-buy-eth'>Buy 0.5 ETH</button>",
      action: "Click",
      apiEndpoint: "/api/orders/create",
      httpMethod: "POST",
      sqlQuery: "INSERT INTO orders (user_id, symbol, amount, price) VALUES ($1, 'ETH', 0.5, 3840.50) RETURNING *;",
      durationMs: 42,
      status: 201,
    },
    {
      id: "pkt-2",
      timestamp: "14:22:01.450",
      domElement: "<div class='portfolio-balance'>$14,820.00</div>",
      action: "DOM Re-render",
      apiEndpoint: "/api/portfolio/summary",
      httpMethod: "GET",
      sqlQuery: "SELECT sum(amount * current_price) as total_usd FROM balances WHERE user_id = $1;",
      durationMs: 18,
      status: 200,
    },
    {
      id: "pkt-3",
      timestamp: "14:22:04.120",
      domElement: "<div class='orderbook-ticker'>BTC $94,820</div>",
      action: "WebSocket Msg",
      apiEndpoint: "wss://api.kilo.dev/ws/tickers",
      httpMethod: "WS_PUSH",
      sqlQuery: "UPDATE tickers SET price = 94820.00, updated_at = NOW() WHERE symbol = 'BTC';",
      durationMs: 12,
      status: 200,
    },
  ]

  const sampleFiles = [
    { name: "src/App.tsx", lines: 142, modified: "1 min ago" },
    { name: "src/components/TradingHUD.tsx", lines: 98, modified: "2 mins ago" },
    { name: "src/server/routes.ts", lines: 210, modified: "4 mins ago" },
    { name: "src/db/schema.ts", lines: 84, modified: "10 mins ago" },
    { name: "netlify.toml", lines: 32, modified: "15 mins ago" },
  ]

  return (
    <div class="kilo-studio-container">
      {/* Studio Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span class="kilo-badge cyan">WEBDEV</span> WebDev Studio (Manus Style All-In-One)
          </h1>
          <p class="kilo-section-desc">
            Build production-ready fullstack webapps from natural language with live Preview, Code, Database, Secrets, and Netlify-first 1-click deployment.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <span class="kilo-badge emerald">NETLIFY AI GATEWAY: CONNECTED</span>
          <span class="kilo-badge lime">NEON DB: HEALTHY</span>
        </div>
      </div>

      {/* Main 2-Column Studio Layout */}
      <div class="kilo-webdev-layout">
        {/* Left Column: Prompt & Generation Activity */}
        <div class="kilo-webdev-left">
          <div class="kilo-card highlight">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <strong style="color: #fff; font-size: 0.9rem;">WebDev Agent Directive</strong>
              <span class="kilo-badge cyan">AST DIFF PARTIAL PATCH</span>
            </div>

            <textarea
              style="width: 100%; min-height: 4.5rem; background: #080c12; border: 1px solid #1e2838; border-radius: 8px; color: #fff; padding: 0.65rem; font-family: inherit; font-size: 0.85rem;"
              value={promptInput()}
              onInput={(e) => setPromptInput(e.currentTarget.value)}
              placeholder="Describe frontend, backend, or database features to add or modify..."
            />

            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.75rem;">
              <span style="font-size: 0.75rem; color: var(--kilo-text-dim);">
                Estimated Savings: 74% (AST Hash-Anchor)
              </span>
              <button
                class="kilo-btn-claim"
                style="padding: 0.4rem 1rem; font-size: 0.8rem;"
                onClick={() => alert("WebDev agent generating and hot-reloading code directly into preview frame!")}
              >
                Live Build & Hot-Inject
              </button>
            </div>
          </div>

          {/* DOM/API/DB Packet Time Machine Log */}
          <div class="kilo-card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <strong style="color: #fff; font-size: 0.85rem;">
                DOM / API / DB Packet Time-Machine
              </strong>
              <span style="font-size: 0.7rem; color: var(--kilo-text-dim);">
                Click preview elements to inspect linked backend
              </span>
            </div>

            <div class="kilo-packet-timeline">
              <For each={samplePackets}>
                {(pkt) => (
                  <div
                    class="kilo-packet-item"
                    classList={{ selected: store.selectedDomPacket()?.id === pkt.id }}
                    onClick={() => store.setSelectedDomPacket(pkt)}
                  >
                    <div class="kilo-packet-row">
                      <strong style="color: var(--kilo-cyan);">{pkt.action}</strong>
                      <span style="color: var(--kilo-text-dim); font-family: monospace;">{pkt.timestamp}</span>
                    </div>
                    <div style="font-size: 0.75rem; color: #cbd5e1; font-family: monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                      DOM: {pkt.domElement}
                    </div>
                    <div class="kilo-packet-row" style="margin-top: 2px;">
                      <span style="color: var(--kilo-lime); font-family: monospace;">{pkt.httpMethod} {pkt.apiEndpoint}</span>
                      <span class="kilo-badge emerald">{pkt.durationMs}ms ({pkt.status})</span>
                    </div>
                    <div style="font-size: 0.7rem; color: #94a3b8; font-family: monospace; background: #080c12; padding: 4px 6px; border-radius: 4px; margin-top: 3px;">
                      SQL: {pkt.sqlQuery}
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>

        {/* Right Column: 5 Workspace Tabs (Preview, Code, Database, Secrets, Deploy) */}
        <div class="kilo-webdev-right">
          {/* Tab Navigation Bar */}
          <div class="kilo-tab-bar">
            <button
              class="kilo-tab-btn"
              classList={{ active: store.webDevActiveTab() === "preview" }}
              onClick={() => store.setWebDevActiveTab("preview")}
            >
              Preview & DOM Inspector
            </button>
            <button
              class="kilo-tab-btn"
              classList={{ active: store.webDevActiveTab() === "code" }}
              onClick={() => store.setWebDevActiveTab("code")}
            >
              Code Tree
            </button>
            <button
              class="kilo-tab-btn"
              classList={{ active: store.webDevActiveTab() === "database" }}
              onClick={() => store.setWebDevActiveTab("database")}
            >
              Database & Time-Travel
            </button>
            <button
              class="kilo-tab-btn"
              classList={{ active: store.webDevActiveTab() === "secrets" }}
              onClick={() => store.setWebDevActiveTab("secrets")}
            >
              Secrets Vault
            </button>
            <button
              class="kilo-tab-btn"
              classList={{ active: store.webDevActiveTab() === "deploy" }}
              onClick={() => store.setWebDevActiveTab("deploy")}
            >
              Netlify First Deploy
            </button>
          </div>

          {/* Tab 1: Live Interactive Preview */}
          <Show when={store.webDevActiveTab() === "preview"}>
            <div class="kilo-tab-content" style="padding: 0; display: flex; flex-direction: column;">
              <div style="background: #111722; padding: 0.4rem 0.75rem; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #1f2838; font-size: 0.75rem;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <span style="color: #10b981;">●</span>
                  <span style="color: #cbd5e1; font-family: monospace;">Preview Port :3000 (Live Interactive DOM)</span>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                  <button class="kilo-chip" style="font-size: 0.7rem; padding: 2px 8px;">Mobile View</button>
                  <button class="kilo-chip" style="font-size: 0.7rem; padding: 2px 8px;">Desktop View</button>
                </div>
              </div>

              {/* Mock Interactive Web Preview */}
              <div style="flex: 1; padding: 1.25rem; background: #080c10; overflow-y: auto;">
                <div style="background: #0d121a; border: 1px solid #1f2a3a; border-radius: 12px; padding: 1.25rem;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <div>
                      <h2 style="font-size: 1.25rem; font-weight: 700; color: #fff; margin: 0;">
                        Kilo Trading Terminal v5
                      </h2>
                      <span style="font-size: 0.8rem; color: var(--kilo-lime);">
                        BTC/USDT $94,820.00 · ETH/USDT $3,842.50
                      </span>
                    </div>
                    <button
                      id="btn-buy-eth"
                      class="kilo-btn-claim"
                      onClick={() => alert("Packet Time-Machine: POST /api/orders/create and INSERT INTO orders executed!")}
                    >
                      + Buy 0.5 ETH ($1,921.25)
                    </button>
                  </div>

                  <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                    <div style="background: #111722; border: 1px solid #1f2838; border-radius: 8px; padding: 1rem; height: 160px; display: flex; flex-direction: column; justify-content: space-between;">
                      <span style="font-size: 0.8rem; color: #94a3b8;">ETH Live Price Sparkline</span>
                      <div style="width: 100%; height: 70%; background: linear-gradient(180deg, rgba(34, 211, 238, 0.2) 0%, transparent 100%); border-top: 2px solid var(--kilo-cyan); border-radius: 4px;"></div>
                    </div>

                    <div style="background: #111722; border: 1px solid #1f2838; border-radius: 8px; padding: 1rem; font-size: 0.8rem; color: #cbd5e1;">
                      <strong style="color: #fff;">Portfolio Summary</strong>
                      <div style="margin-top: 0.5rem; display: flex; flex-direction: column; gap: 0.35rem;">
                        <div class="portfolio-balance" style="font-size: 1.1rem; font-weight: 700; color: var(--kilo-lime);">$14,820.00 USD</div>
                        <div style="color: #10b981;">+$1,420.50 (24h +10.6%)</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Show>

          {/* Tab 2: Code Tree */}
          <Show when={store.webDevActiveTab() === "code"}>
            <div class="kilo-tab-content">
              <strong style="color: #fff; font-size: 0.9rem;">Project File Tree</strong>
              <div style="margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.4rem;">
                <For each={sampleFiles}>
                  {(file) => (
                    <div style="display: flex; justify-content: space-between; align-items: center; background: #111722; padding: 0.6rem 0.85rem; border-radius: 6px; border: 1px solid #1f2838; font-size: 0.8rem;">
                      <span style="font-family: monospace; color: var(--kilo-cyan);">{file.name}</span>
                      <span style="color: var(--kilo-text-dim);">{file.lines} lines · {file.modified}</span>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </Show>

          {/* Tab 3: Database & Snapshot Rollback */}
          <Show when={store.webDevActiveTab() === "database"}>
            <div class="kilo-tab-content">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                <strong style="color: #fff; font-size: 0.9rem;">
                  Database Provisioning & 1-Click Snapshot Branching
                </strong>
                <div style="display: flex; gap: 0.4rem;">
                  <button
                    class="kilo-chip"
                    classList={{ credit: selectedDbProvider() === "neon" }}
                    onClick={() => setSelectedDbProvider("neon")}
                  >
                    Neon Postgres
                  </button>
                  <button
                    class="kilo-chip"
                    classList={{ credit: selectedDbProvider() === "supabase" }}
                    onClick={() => setSelectedDbProvider("supabase")}
                  >
                    Supabase
                  </button>
                  <button
                    class="kilo-chip"
                    classList={{ credit: selectedDbProvider() === "cloudflare_d1" }}
                    onClick={() => setSelectedDbProvider("cloudflare_d1")}
                  >
                    Cloudflare D1
                  </button>
                </div>
              </div>

              <div style="display: flex; flex-direction: column; gap: 0.65rem;">
                <For each={store.dbBranchList()}>
                  {(snap) => (
                    <div style="background: #111722; border: 1px solid #1f2838; border-radius: 8px; padding: 0.85rem; display: flex; justify-content: space-between; align-items: center;">
                      <div>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                          <strong style="color: #fff; font-size: 0.85rem;">{snap.label}</strong>
                          <Show when={snap.isCurrent}>
                            <span class="kilo-badge lime">CURRENT</span>
                          </Show>
                        </div>
                        <div style="font-size: 0.75rem; color: var(--kilo-text-muted); margin-top: 2px;">
                          Branch: <code style="color: var(--kilo-cyan);">{snap.branchName}</code> · {snap.tablesCount} tables · {snap.rowCount} rows · {snap.timestamp}
                        </div>
                      </div>

                      <button
                        class="kilo-chip"
                        disabled={snap.isCurrent}
                        onClick={() => store.rollbackDbSnapshot(snap.id)}
                        style="font-size: 0.75rem;"
                      >
                        {snap.isCurrent ? "Active Snapshot" : "Rollback to Snapshot"}
                      </button>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </Show>

          {/* Tab 4: Secrets Vault */}
          <Show when={store.webDevActiveTab() === "secrets"}>
            <div class="kilo-tab-content">
              <strong style="color: #fff; font-size: 0.9rem;">
                AES-256-GCM Encrypted Secrets Vault
              </strong>
              <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 0.25rem 0 0.75rem;">
                Zero plaintext .env leakage. Secrets are managed with masked keys and decrypted only during build/runtime.
              </p>

              <div style="display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1rem;">
                <For each={store.secretsVault()}>
                  {(sec) => (
                    <div style="background: #111722; border: 1px solid #1f2838; border-radius: 8px; padding: 0.65rem 0.85rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem;">
                      <div>
                        <strong style="color: var(--kilo-cyan); font-family: monospace;">{sec.key}</strong>
                        <div style="color: #94a3b8; font-family: monospace; font-size: 0.75rem; margin-top: 2px;">
                          {sec.valueMasked}
                        </div>
                      </div>
                      <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <span class="kilo-badge purple">{sec.environment}</span>
                        <span style="font-size: 0.7rem; color: var(--kilo-text-dim);">{sec.lastRotated}</span>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </Show>

          {/* Tab 5: Netlify First Deploy */}
          <Show when={store.webDevActiveTab() === "deploy"}>
            <div class="kilo-tab-content">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                <div>
                  <strong style="color: #fff; font-size: 0.95rem;">Netlify-First Deployment Center</strong>
                  <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 2px 0 0;">
                    Netlify AI Gateway adapter and automated production 500 error hotfix PR isolation
                  </p>
                </div>
                <button
                  class="kilo-btn-claim"
                  onClick={() => alert("Netlify production build & SSL certificate issued successfully!")}
                >
                  1-Click Netlify Production Deploy
                </button>
              </div>

              <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                <For each={store.deployments()}>
                  {(dep) => (
                    <div style="background: #111722; border: 1px solid #1f2838; border-radius: 8px; padding: 0.85rem;">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                          <span class="kilo-badge lime">{dep.target.toUpperCase()}</span>
                          <a href={dep.url} target="_blank" style="color: var(--kilo-cyan); text-decoration: none; font-weight: 700; font-size: 0.85rem;">
                            {dep.url} ↗
                          </a>
                        </div>
                        <span class="kilo-badge emerald">{dep.status.toUpperCase()}</span>
                      </div>
                      <div style="font-size: 0.75rem; color: #cbd5e1; margin-bottom: 0.35rem;">
                        Commit: <code style="color: #c6f135;">{dep.commitSha}</code> - {dep.commitMsg}
                      </div>
                      <div style="display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--kilo-text-dim);">
                        <span>Branch: {dep.branch} · SSL Active</span>
                        <span>Deployed: {dep.deployedAt}</span>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </Show>
        </div>
      </div>
    </div>
  )
}
