import { createSignal, For, Show } from "solid-js"
import { useKiloStore } from "../../state/kilo-store"

export function SecurityCenterRoute() {
  const store = useKiloStore()

  const [isKillSwitchEngaged, setIsKillSwitchEngaged] = createSignal(false)
  const [dlpTestInput, setDlpTestInput] = createSignal("Sending request with API_KEY=sk-test-8492019482019482 and user token")
  const [dlpMaskedOutput, setDlpMaskedOutput] = createSignal("Sending request with API_KEY=sk-test-•••••••••••••••• and user token")

  const auditLogs = [
    { time: "14:22:15", event: "DLP_SECRET_MASK", actor: "Egress Policy Engine", detail: "sk-••••89a2 masked from outbound payload", level: "info" },
    { time: "14:21:40", event: "PROMPT_INJECTION_DEFENSE", actor: "AI Policy Guard", detail: "External web crawling data isolated into Untrusted Context", level: "info" },
    { time: "14:18:22", event: "CHECKPOINT_CREATED", actor: "Git Guardrail", detail: "Auto checkpoint created at refs/heads/checkpoint/auto-982a", level: "info" },
    { time: "14:15:02", event: "SSRF_FILTER_BLOCKED", actor: "Cloudflare Edge", detail: "Blocked attempt to access metadata endpoint 169.254.169.254", level: "warn" },
  ]

  function toggleKillSwitch() {
    setIsKillSwitchEngaged((prev) => !prev)
    if (!isKillSwitchEngaged()) {
      alert("🚨 Emergency Kill Switch engaged! Agent execution suspended; checkpoint rollback staged.")
    } else {
      alert("✓ Security guardrails restored to normal operational state.")
    }
  }

  return (
    <div class="kilo-studio-container">
      {/* Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span style="color: var(--kilo-lime);">🛡️</span> AI Security Center & Zero-Trust Multi-Layer Shield
          </h1>
          <p class="kilo-section-desc">
            Independent backend policy engines enforce 4-layer multi-shield security, outbound secret DLP masking, and runaway prevention kill switches.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <button
            class="kilo-btn-claim"
            style={`background: ${isKillSwitchEngaged() ? "#10b981" : "#f43f5e"}; color: #fff; padding: 0.45rem 1rem;`}
            onClick={toggleKillSwitch}
          >
            {isKillSwitchEngaged() ? "✓ Disarm Kill Switch" : "🚨 Emergency Kill Switch"}
          </button>
        </div>
      </div>

      {/* 4-Layer Multi-Shield HUD */}
      <div class="kilo-bento-grid" style="margin-bottom: 1.25rem;">
        {/* Layer 1: Cloudflare Edge */}
        <div class="kilo-card highlight" style="grid-column: span 3;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <strong style="color: #fff; font-size: 0.85rem;">1. Cloudflare Edge</strong>
            <span class="kilo-badge lime">Active</span>
          </div>
          <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 0;">
            WAF, DDoS mitigation, Edge Rate Limiting, Bot Shield, and API Shielding.
          </p>
        </div>

        {/* Layer 2: Backend Security & DLP */}
        <div class="kilo-card highlight-cyan" style="grid-column: span 3;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <strong style="color: #fff; font-size: 0.85rem;">2. Backend Security & DLP</strong>
            <span class="kilo-badge cyan">Active</span>
          </div>
          <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 0;">
            JWT rotation, SSRF/CSRF blocks, and real-time outbound secret DLP masking.
          </p>
        </div>

        {/* Layer 3: AI Policy Guard */}
        <div class="kilo-card highlight" style="grid-column: span 3;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <strong style="color: #fff; font-size: 0.85rem;">3. AI Policy Guard</strong>
            <span class="kilo-badge purple">Active</span>
          </div>
          <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 0;">
            Prompt injection sandbox; external web data isolated into Untrusted Context.
          </p>
        </div>

        {/* Layer 4: Emergency Quarantine */}
        <div class="kilo-card" style="grid-column: span 3;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <strong style="color: #fff; font-size: 0.85rem;">4. Emergency Quarantine</strong>
            <span class="kilo-badge emerald">Standby</span>
          </div>
          <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 0;">
            Instant container destruction, session isolation, token revocation, audit preservation.
          </p>
        </div>
      </div>

      {/* Main Content: DLP Masking Simulator & Audit Log */}
      <div class="kilo-bento-grid">
        {/* DLP Outbound Secret Masking Simulator (6 cols) */}
        <div style="grid-column: span 6; display: flex; flex-direction: column; gap: 1rem;">
          <div class="kilo-card">
            <strong style="color: #fff; font-size: 0.95rem; margin-bottom: 0.5rem; display: block;">
              🔒 Real-Time Outbound Secret DLP Masking (DLP Simulator)
            </strong>
            <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin-bottom: 0.75rem;">
              Inspects all outbound network payloads dispatched to LLMs or external endpoints and auto-masks secret keys.
            </p>

            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              <span style="font-size: 0.75rem; color: var(--kilo-text-dim);">Raw Outbound Payload:</span>
              <textarea
                style="width: 100%; min-height: 3.5rem; background: #080c12; border: 1px solid #1f2838; border-radius: 6px; color: #fff; padding: 0.5rem; font-family: monospace; font-size: 0.8rem;"
                value={dlpTestInput()}
                onInput={(e) => {
                  setDlpTestInput(e.currentTarget.value)
                  setDlpMaskedOutput(
                    e.currentTarget.value.replace(/sk-[a-zA-Z0-9_-]{10,}/g, "sk-••••••••••••••••"),
                  )
                }}
              />

              <span style="font-size: 0.75rem; color: var(--kilo-lime);">DLP Sanitized Outbound Payload:</span>
              <div style="background: #080c12; border: 1px solid #1a2230; border-radius: 6px; padding: 0.65rem; font-family: monospace; font-size: 0.8rem; color: var(--kilo-cyan);">
                {dlpMaskedOutput()}
              </div>
            </div>
          </div>
        </div>

        {/* Immutable Audit Log Stream (6 cols) */}
        <div style="grid-column: span 6; display: flex; flex-direction: column; gap: 1rem;">
          <div class="kilo-card">
            <strong style="color: #fff; font-size: 0.95rem; margin-bottom: 0.5rem; display: block;">
              📜 Immutable Security Audit Log
            </strong>

            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              <For each={auditLogs}>
                {(log) => (
                  <div style="background: #111722; border: 1px solid #1f2838; border-radius: 6px; padding: 0.65rem 0.85rem; font-size: 0.8rem;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
                      <div style="display: flex; align-items: center; gap: 0.4rem;">
                        <span class="kilo-badge" classList={{ lime: log.level === "info", amber: log.level === "warn" }}>
                          {log.event}
                        </span>
                        <strong style="color: #fff;">{log.actor}</strong>
                      </div>
                      <span style="color: var(--kilo-text-dim); font-family: monospace; font-size: 0.75rem;">{log.time}</span>
                    </div>
                    <div style="color: #cbd5e1; font-size: 0.75rem; margin-top: 2px;">
                      {log.detail}
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
