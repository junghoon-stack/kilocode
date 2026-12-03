import { A } from "@solidjs/router"
import { useKiloStore } from "../../state/kilo-store"
import { OmniSearch } from "./OmniSearch"

export function AppHeader() {
  const store = useKiloStore()

  return (
    <header class="kilo-hub-header">
      {/* Brand & Version Badge */}
      <div style="display: flex; align-items: center; gap: 0.85rem;">
        <A class="kilo-brand-link" href="/" aria-label="Kilo Ultimate Gateway">
          <img
            class="header-mark header-mark-logo"
            src={`${import.meta.env.BASE_URL}kilo-logo.svg`}
            alt=""
            width="28"
            height="28"
          />
          <span style="font-weight: 800; letter-spacing: -0.02em;">KILO</span>
          <span class="kilo-brand-tag">ULTIMATE V5</span>
        </A>

        {/* Studio Mode Quick Switcher Pills */}
        <div class="kilo-mode-nav" style="display: flex;">
          <A href="/" class="kilo-mode-btn" end activeClass="active">
            Gateway
          </A>
          <A href="/autonomous" class="kilo-mode-btn" activeClass="active">
            Auto-Pilot
          </A>
          <A href="/webdev" class="kilo-mode-btn" activeClass="active">
            WebDev
          </A>
          <A href="/codemode" class="kilo-mode-btn" activeClass="active">
            Code
          </A>
          <A href="/mcp-studio" class="kilo-mode-btn" activeClass="active">
            MCP Studio
          </A>
          <A href="/kilobots" class="kilo-mode-btn" activeClass="active">
            Kilobots
          </A>
          <A href="/cli-studio" class="kilo-mode-btn" activeClass="active">
            CLI
          </A>
          <A href="/arena" class="kilo-mode-btn" activeClass="active">
            Arena
          </A>
        </div>
      </div>

      {/* Central Search */}
      <div style="flex: 1; max-width: 320px;">
        <OmniSearch />
      </div>

      {/* Real-time Status Bar: Credits, Check-in, Token Savings, Rank */}
      <nav class="kilo-status-bar" aria-label="Kilo Live Ecosystem Status">
        {/* Credit Badge */}
        <A href="/quests" class="kilo-chip credit" title="Ecosystem Credit Balance (Starter $5.00 Included)">
          <span class="kilo-badge lime">USD</span>
          <strong>${store.credits().toFixed(2)}</strong>
        </A>

        {/* Daily Check-in Button */}
        <button
          class="kilo-chip"
          classList={{ "checkin-active": !store.hasCheckedInToday() }}
          onClick={() => {
            const res = store.claimDailyCheckIn()
            alert(res.message)
          }}
          title="Daily Check-In: +$0.10/day (7-day streak grants 1h Kilo-Pro pass)"
        >
          <span class="kilo-badge cyan">DAY {store.checkInStreak()}</span>
          <span>{store.hasCheckedInToday() ? "Checked In" : "Check-In +$0.10"}</span>
        </button>

        {/* Token Savings Metric */}
        <div class="kilo-chip savings" title="Tokens Saved via AST Diff Partial Patching">
          <span class="kilo-badge emerald">DIFF</span>
          <span>-{store.astSavingsRate()}% AST</span>
        </div>

        {/* Monthly Leaderboard Standing */}
        <A href="/quests" class="kilo-chip rank" title="Monthly Top 100 Leaderboard ($100 Prize Pool)">
          <span class="kilo-badge purple">TOP 100</span>
          <span>#14 (6.1k XP)</span>
        </A>
      </nav>
    </header>
  )
}
