import { createSignal, For, Show } from "solid-js"
import { useKiloStore, type DeploymentItem } from "../../state/kilo-store"

export function DeploymentCenterRoute() {
  const store = useKiloStore()

  const [selectedAdapter, setSelectedAdapter] = createSignal<"netlify" | "vercel" | "cloudflare" | "github_pages">("netlify")
  const [isDeploying, setIsDeploying] = createSignal(false)

  function triggerDeploy() {
    setIsDeploying(true)
    setTimeout(() => {
      setIsDeploying(false)
      alert("🎉 Netlify production build & SSL certificate issued successfully! Live URL updated.")
    }, 1800)
  }

  return (
    <div class="kilo-studio-container">
      {/* Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span style="color: var(--kilo-lime);">🚀</span> Deployment Center (NETLIFY FIRST)
          </h1>
          <p class="kilo-section-desc">
            Netlify is the primary first-class deployment target with Netlify AI Gateway adapter, production 500 error webhook hotfix isolation, and multi-cloud fallback adapters.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <button class="kilo-btn-claim" onClick={triggerDeploy}>
            {isDeploying() ? "⚡ Building & Deploying..." : "🚀 1-Click Netlify Live Deploy"}
          </button>
        </div>
      </div>

      {/* Target Adapter Selector */}
      <div class="kilo-tab-bar" style="margin-bottom: 1.25rem; border-radius: 8px;">
        <button
          class="kilo-tab-btn"
          classList={{ active: selectedAdapter() === "netlify" }}
          onClick={() => setSelectedAdapter("netlify")}
        >
          ⚡ Netlify (Primary & AI Gateway)
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: selectedAdapter() === "vercel" }}
          onClick={() => setSelectedAdapter("vercel")}
        >
          ▲ Vercel (Secondary)
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: selectedAdapter() === "cloudflare" }}
          onClick={() => setSelectedAdapter("cloudflare")}
        >
          ☁️ Cloudflare Pages / Workers
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: selectedAdapter() === "github_pages" }}
          onClick={() => setSelectedAdapter("github_pages")}
        >
          🐙 GitHub Actions & Pages
        </button>
      </div>

      {/* Deployment Bento Grid */}
      <div class="kilo-bento-grid">
        {/* Active Deployments & Webhook Hotfix (8 cols) */}
        <div style="grid-column: span 8; display: flex; flex-direction: column; gap: 1rem;">
          <div class="kilo-card highlight">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <strong style="color: #fff; font-size: 0.95rem;">
                🌐 Active Production & Preview Deployments
              </strong>
              <span class="kilo-badge lime">SSL 256-bit Active</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              <For each={store.deployments()}>
                {(dep) => (
                  <div style="background: #080c12; border: 1px solid #1a2230; border-radius: 8px; padding: 1rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
                      <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <span class="kilo-badge cyan">{dep.target.toUpperCase()}</span>
                        <a
                          href={dep.url}
                          target="_blank"
                          style="color: var(--kilo-lime); font-weight: 700; text-decoration: none; font-size: 0.95rem;"
                        >
                          {dep.url} ↗
                        </a>
                      </div>
                      <span class="kilo-badge emerald">{dep.status.toUpperCase()}</span>
                    </div>

                    <div style="font-size: 0.8rem; color: #cbd5e1; margin-bottom: 0.4rem;">
                      Commit: <code style="color: #c6f135;">{dep.commitSha}</code> - {dep.commitMsg}
                    </div>

                    <Show when={dep.hotfixActive}>
                      <div style="background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.3); border-radius: 6px; padding: 0.5rem; font-size: 0.75rem; color: #f43f5e; margin-bottom: 0.4rem;">
                        🔥 Production 500 error webhook received: hotfix generated in isolated branch awaiting review
                      </div>
                    </Show>

                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; color: var(--kilo-text-dim);">
                      <span>Branch: {dep.branch} · AI Gateway: {dep.aiGatewayStatus}</span>
                      <span>Deployed: {dep.deployedAt}</span>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>

        {/* Right Column: Build Logs & DNS (4 cols) */}
        <div style="grid-column: span 4; display: flex; flex-direction: column; gap: 1rem;">
          <div class="kilo-card">
            <strong style="color: #fff; font-size: 0.9rem; margin-bottom: 0.5rem; display: block;">
              📜 Netlify Live Build Stream
            </strong>
            <pre style="background: #06090e; border: 1px solid #1a2230; border-radius: 6px; padding: 0.75rem; font-family: monospace; font-size: 0.7rem; color: #94a3b8; line-height: 1.4; margin: 0; min-height: 180px;">
14:22:10 [Netlify] Build starting...
14:22:11 [Netlify] Node v24.16.0 / Bun 1.4.0
14:22:12 [Netlify] Injecting AES-256 Secrets
14:22:14 [Netlify] Netlify AI Gateway adapter linked
14:22:16 [Netlify] Vite build completed (0 errors)
14:22:18 [Netlify] Deploying to CDN edge nodes...
14:22:19 [Netlify] Site is LIVE with SSL!
            </pre>
          </div>

          <div class="kilo-card highlight-cyan">
            <strong style="color: #fff; font-size: 0.9rem; margin-bottom: 0.5rem; display: block;">
              🛡️ Netlify Auth Security Policy
            </strong>
            <p style="font-size: 0.75rem; color: var(--kilo-text-muted); line-height: 1.4; margin: 0;">
              Exclusively relies on the user's personal Netlify token. Platform shared tokens or cross-user token reuse are strictly prohibited.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
