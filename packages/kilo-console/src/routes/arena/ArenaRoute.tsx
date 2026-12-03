import { createSignal, For, Show } from "solid-js"
import { useKiloStore, type ArenaBattle } from "../../state/kilo-store"

export function ArenaRoute() {
  const store = useKiloStore()

  const [activeCategory, setActiveCategory] = createSignal<"web_ui" | "code" | "text">("web_ui")
  const [selectedVote, setSelectedVote] = createSignal<"A" | "B" | "tie" | null>(null)
  const [revealedNames, setRevealedNames] = createSignal(false)

  const eloLeaderboard = [
    { rank: 1, model: "Claude 3.7 Sonnet (Thinking)", elo: 1842, wins: 412, winRate: "78.4%", badge: "👑 Top Elo" },
    { rank: 2, model: "GPT-4.5 / Gemini 2.0 Pro", elo: 1795, wins: 388, winRate: "72.1%", badge: "🥈 Master" },
    { rank: 3, model: "DeepSeek R1 (Open Weight)", elo: 1760, wins: 350, winRate: "68.9%", badge: "🥉 Contender" },
    { rank: 4, model: "Nemotron 3.5 Super VL (Kilo-Free)", elo: 1720, wins: 310, winRate: "65.2%", badge: "⚡ Free King" },
    { rank: 5, model: "Qwen 2.5 Coder 32B", elo: 1690, wins: 280, winRate: "61.8%", badge: "💻 Code Specialist" },
  ]

  function castVote(vote: "A" | "B" | "tie") {
    setSelectedVote(vote)
    setRevealedNames(true)
    alert(`🎉 Vote registered for Model ${vote}! Elo leaderboard updated instantly.`)
  }

  return (
    <div class="kilo-studio-container">
      {/* Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span style="color: var(--kilo-lime);">⚔️</span> Kilo Arena (Blind Model & Live Web UI Battle)
          </h1>
          <p class="kilo-section-desc">
            Benchmark text reasoning, code generation, and live side-by-side Web UI rendering in blind battles with crowd-sourced Elo ratings.
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <span class="kilo-badge lime">Battle Mode: Web UI Rendering</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div class="kilo-tab-bar" style="margin-bottom: 1.25rem; border-radius: 8px;">
        <button
          class="kilo-tab-btn"
          classList={{ active: activeCategory() === "web_ui" }}
          onClick={() => setActiveCategory("web_ui")}
        >
          🌐 Live Web UI/UX Battle
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeCategory() === "code" }}
          onClick={() => setActiveCategory("code")}
        >
          💻 Code & Refactor Battle
        </button>
        <button
          class="kilo-tab-btn"
          classList={{ active: activeCategory() === "text" }}
          onClick={() => setActiveCategory("text")}
        >
          📝 Reasoning & Architecture Battle
        </button>
      </div>

      {/* Battle Container */}
      <div class="kilo-card highlight" style="margin-bottom: 1.25rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
          <strong style="color: #fff; font-size: 0.95rem;">
            🎯 Prompt: "Futuristic real-time crypto portfolio dashboard with electric lime neon charts"
          </strong>
          <span class="kilo-badge cyan">Blind Voting Active</span>
        </div>

        <div class="kilo-arena-container">
          {/* Fighter A */}
          <div class="kilo-arena-fighter" classList={{ winner: selectedVote() === "A" }}>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <strong style="color: var(--kilo-lime); font-size: 1rem;">
                {revealedNames() ? "Model A: Claude 3.7 Sonnet" : "Blind Model Alpha (Anonymous A)"}
              </strong>
              <span class="kilo-badge lime">TTFT: 140ms · 1,420ms Total</span>
            </div>

            <div style="background: #080c12; border: 1px solid #1a2230; border-radius: 8px; padding: 1rem; min-height: 180px;">
              <div style="padding: 12px; background: #0d1117; color: #fff; border-radius: 8px; border: 1px solid #30363d;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="color: #c6f135; font-weight: bold;">ETH/USDT $3,842.50</span>
                  <span style="color: #10b981; font-weight: bold;">+14.2% (24h)</span>
                </div>
                <div style="height: 50px; background: linear-gradient(180deg, rgba(198,241,53,0.25) 0%, transparent 100%); border-bottom: 2px solid #c6f135; border-radius: 4px;"></div>
              </div>
            </div>

            <button
              class="kilo-btn-claim"
              style="margin-top: 0.5rem;"
              onClick={() => castVote("A")}
            >
              👍 Vote Model A as Winner
            </button>
          </div>

          {/* Fighter B */}
          <div class="kilo-arena-fighter" classList={{ winner: selectedVote() === "B" }}>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <strong style="color: var(--kilo-cyan); font-size: 1rem;">
                {revealedNames() ? "Model B: GPT-4.5 / Gemini" : "Blind Model Beta (Anonymous B)"}
              </strong>
              <span class="kilo-badge cyan">TTFT: 180ms · 1,890ms Total</span>
            </div>

            <div style="background: #080c12; border: 1px solid #1a2230; border-radius: 8px; padding: 1rem; min-height: 180px;">
              <div style="padding: 12px; background: #18181b; color: #e4e4e7; border-radius: 8px; border: 1px solid #27272a;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="font-weight: 600;">ETH Asset Balance</span>
                  <span style="color: #22c55e;">+$482 USD</span>
                </div>
                <div style="height: 40px; background: #27272a; border-radius: 4px;"></div>
              </div>
            </div>

            <button
              class="kilo-btn-claim"
              style="margin-top: 0.5rem; background: var(--kilo-cyan);"
              onClick={() => castVote("B")}
            >
              👍 Vote Model B as Winner
            </button>
          </div>
        </div>
      </div>

      {/* Elo Rating Leaderboard */}
      <div class="kilo-card">
        <strong style="color: #fff; font-size: 0.95rem; margin-bottom: 0.75rem; display: block;">
          🏆 Kilo Arena Official Elo Leaderboard
        </strong>

        <table class="kilo-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Model Name</th>
              <th>Elo Rating</th>
              <th>Total Wins</th>
              <th>Win Rate</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <For each={eloLeaderboard}>
              {(m) => (
                <tr>
                  <td style="font-weight: bold; color: var(--kilo-lime);">#{m.rank}</td>
                  <td style="font-weight: 600; color: #fff;">{m.model}</td>
                  <td style="color: var(--kilo-cyan); font-weight: bold;">{m.elo}</td>
                  <td>{m.wins} wins</td>
                  <td>{m.winRate}</td>
                  <td><span class="kilo-badge lime">{m.badge}</span></td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  )
}
