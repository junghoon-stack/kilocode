import { createSignal, For, Show } from "solid-js"
import { useKiloStore, type Quest } from "../../state/kilo-store"

export function QuestsRoute() {
  const store = useKiloStore()

  const [activeCategory, setActiveCategory] = createSignal<
    "all" | "ecosystem" | "cli" | "ui_vision" | "backend_db" | "kilobots_security" | "monthly_rotation" | "daily_hidden" | "leaderboard"
  >("all")
  const [promoInput, setPromoInput] = createSignal("")
  const [promoMessage, setPromoMessage] = createSignal<string | null>(null)
  const [promoSuccess, setPromoSuccess] = createSignal(false)

  const filteredQuests = () => {
    const cat = activeCategory()
    if (cat === "all") return store.quests()
    if (cat === "leaderboard") return []
    return store.quests().filter((q) => q.category === cat)
  }

  function handlePromoRedeem() {
    const res = store.redeemPromoCode(promoInput())
    setPromoMessage(res.message)
    setPromoSuccess(res.success)
    if (res.success) setPromoInput("")
  }

  function handleCheckIn() {
    const res = store.claimDailyCheckIn()
    alert(res.message)
  }

  return (
    <div class="kilo-studio-container">
      {/* Header */}
      <div class="kilo-section-header">
        <div>
          <h1 class="kilo-section-title">
            <span class="kilo-badge lime">QUESTS</span> Credit, Promo Code & 60-Quest Ranking Center
          </h1>
          <p class="kilo-section-desc">
            Starter $5.00 · Daily Check-in $0.10 · 60 Declarative Quests & Monthly Top 100 Leaderboard ($100 Prize Pool Economy).
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <span class="kilo-chip credit" style="font-size: 0.9rem; padding: 0.45rem 1rem;">
            Balance: <strong>${store.credits().toFixed(2)} USD</strong>
          </span>
        </div>
      </div>

      {/* Top 3 Banners: Starter, Check-in, Promo */}
      <div class="kilo-bento-grid" style="margin-bottom: 1.25rem;">
        {/* Banner 1: Starter $5.00 */}
        <div class="kilo-card highlight" style="grid-column: span 4;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong style="color: #fff; font-size: 0.95rem;">New Account Starter Credit</strong>
            <span class="kilo-badge lime">1x per Account</span>
          </div>
          <div style="font-size: 1.5rem; font-weight: 800; color: var(--kilo-lime); margin: 0.35rem 0;">
            $5.00 USD
          </div>
          <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 0;">
            Available immediately for Kilo-Pro frontier models and high-performance inference.
          </p>
        </div>

        {/* Banner 2: Daily Check-in */}
        <div class="kilo-card highlight-cyan" style="grid-column: span 4;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong style="color: #fff; font-size: 0.95rem;">Daily Check-In (+$0.10/day)</strong>
            <span class="kilo-badge cyan">{store.checkInStreak()}-Day Streak</span>
          </div>
          <p style="font-size: 0.75rem; color: var(--kilo-text-muted); margin: 0.35rem 0 0.65rem;">
            7-day consecutive streak grants a bonus <code style="color: #c084fc;">1-Hour Kilo-Pro Pass</code>! (Max cap $3.00)
          </p>
          <button
            class="kilo-btn-claim"
            style="width: 100%; background: var(--kilo-cyan);"
            disabled={store.hasCheckedInToday()}
            onClick={handleCheckIn}
          >
            {store.hasCheckedInToday() ? "Checked In" : "Claim Today's $0.10 USD"}
          </button>
        </div>

        {/* Banner 3: Promo Code Redeem */}
        <div class="kilo-card" style="grid-column: span 4;">
          <strong style="color: #fff; font-size: 0.95rem;">Redeem Promo Code</strong>
          <div style="display: flex; gap: 0.4rem; margin-top: 0.45rem;">
            <input
              style="flex: 1; padding: 0.4rem 0.65rem; font-size: 0.8rem; background: #080c12; border: 1px solid #1f2838; border-radius: 6px; color: #fff;"
              placeholder="e.g. KILO-V5-PROMO"
              value={promoInput()}
              onInput={(e) => setPromoInput(e.currentTarget.value)}
            />
            <button
              class="kilo-btn-claim"
              style="padding: 0.4rem 0.85rem; font-size: 0.8rem;"
              onClick={handlePromoRedeem}
            >
              Redeem
            </button>
          </div>
          <Show when={promoMessage()}>
            <div
              style={`font-size: 0.75rem; margin-top: 0.4rem; color: ${promoSuccess() ? "#10b981" : "#f43f5e"};`}
            >
              {promoMessage()}
            </div>
          </Show>
        </div>
      </div>

      {/* Category Tabs */}
      <div class="kilo-tab-bar" style="margin-bottom: 1.25rem; border-radius: 8px;">
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "all" }} onClick={() => setActiveCategory("all")}>
          All Quests (60)
        </button>
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "ecosystem" }} onClick={() => setActiveCategory("ecosystem")}>
          1. Ecosystem & API (8)
        </button>
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "cli" }} onClick={() => setActiveCategory("cli")}>
          2. Terminal CLI (12)
        </button>
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "ui_vision" }} onClick={() => setActiveCategory("ui_vision")}>
          3. UI & Vision Healing (8)
        </button>
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "backend_db" }} onClick={() => setActiveCategory("backend_db")}>
          4. Backend & DB (8)
        </button>
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "kilobots_security" }} onClick={() => setActiveCategory("kilobots_security")}>
          5. Bots & Security (6)
        </button>
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "monthly_rotation" }} onClick={() => setActiveCategory("monthly_rotation")}>
          6. Monthly Pool (8)
        </button>
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "daily_hidden" }} onClick={() => setActiveCategory("daily_hidden")}>
          7. Daily Hidden (10)
        </button>
        <button class="kilo-tab-btn" classList={{ active: activeCategory() === "leaderboard" }} onClick={() => setActiveCategory("leaderboard")}>
          Top 100 Leaderboard ($100 Prize)
        </button>
      </div>

      {/* Quests Grid */}
      <Show when={activeCategory() !== "leaderboard"}>
        <div class="kilo-quest-grid">
          <For each={filteredQuests()}>
            {(q) => (
              <div class="kilo-quest-card" classList={{ completed: q.completed }}>
                <div>
                  <div class="kilo-quest-header">
                    <h3 class="kilo-quest-title">{q.title}</h3>
                    <div class="kilo-quest-reward">
                      <span>+${q.rewardUsd.toFixed(2)}</span>
                      <span class="kilo-badge purple">+{q.rewardXp} XP</span>
                    </div>
                  </div>

                  <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin: 0.5rem 0 0.75rem; line-height: 1.4;">
                    {q.description}
                  </p>

                  <Show when={q.clue}>
                    <div style="font-size: 0.75rem; color: var(--kilo-cyan); background: #080c12; padding: 4px 8px; border-radius: 4px; margin-bottom: 0.5rem;">
                      {q.clue}
                    </div>
                  </Show>
                </div>

                <div>
                  {/* Progress Bar */}
                  <div style="display: flex; justify-content: space-between; font-size: 0.75rem; margin-bottom: 4px; color: #94a3b8;">
                    <span>Progress</span>
                    <span>{q.current} / {q.target} {q.unit} ({q.progress}%)</span>
                  </div>
                  <div class="kilo-progress-bar">
                    <div class="kilo-progress-fill" style={`width: ${q.progress}%;`}></div>
                  </div>

                  {/* Claim Button */}
                  <div style="margin-top: 0.75rem; display: flex; justify-content: space-between; align-items: center;">
                    <Show when={q.rewardBadge}>
                      <span class="kilo-badge lime">{q.rewardBadge}</span>
                    </Show>
                    <Show when={!q.rewardBadge}>
                      <span></span>
                    </Show>

                    <button
                      class="kilo-btn-claim"
                      disabled={!q.completed || q.claimed}
                      onClick={() => {
                        const ok = store.claimQuestReward(q.id)
                        if (ok) alert(`[${q.title}] Reward Claimed! +$${q.rewardUsd.toFixed(2)} USD and +${q.rewardXp} XP added to your balance.`)
                      }}
                    >
                      {q.claimed ? "Claimed" : q.completed ? "Claim Reward" : "In Progress"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>

      {/* Leaderboard View */}
      <Show when={activeCategory() === "leaderboard"}>
        <div class="kilo-card highlight">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <div>
              <strong style="color: #fff; font-size: 1.1rem;">
                Monthly Top 100 Quest Leaderboard ($100.00 Fixed Budget Defense)
              </strong>
              <p style="font-size: 0.8rem; color: var(--kilo-text-muted); margin: 2px 0 0;">
                Calculated on the last day of each month at 23:59:59 KST. Rewards are paid out in direct credits and Kilo-Pro passes.
              </p>
            </div>
            <span class="kilo-badge emerald">Next Settlement: D-19</span>
          </div>

          {/* Prize Tier Breakdown HUD */}
          <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 0.5rem; margin-bottom: 1rem; background: #080c12; padding: 0.75rem; border-radius: 8px; border: 1px solid #1a2230;">
            <div style="font-size: 0.75rem;"><strong style="color: var(--kilo-lime);">1st:</strong> $15.00 + 30-Day Pass</div>
            <div style="font-size: 0.75rem;"><strong style="color: var(--kilo-cyan);">2-3rd:</strong> $8.00 + 14-Day Pass</div>
            <div style="font-size: 0.75rem;"><strong style="color: #c084fc);">4-10th:</strong> $3.00 + 7-Day Pass</div>
            <div style="font-size: 0.75rem;"><strong style="color: #3b82f6);">11-30th:</strong> $1.00 + 1.5x Limit</div>
            <div style="font-size: 0.75rem;"><strong style="color: #10b981);">31-50th:</strong> $0.60 + 3-Day Pass</div>
            <div style="font-size: 0.75rem;"><strong style="color: #94a3b8);">51-100th:</strong> $0.32</div>
          </div>

          <table class="kilo-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Developer</th>
                <th>Quest XP</th>
                <th>Tier Badge</th>
                <th>Prize</th>
                <th>Pass Reward</th>
              </tr>
            </thead>
            <tbody>
              <For each={store.leaderboard()}>
                {(user) => (
                  <tr classList={{ "current-user": user.isCurrentUser }}>
                    <td style="font-weight: bold; color: var(--kilo-lime);">#{user.rank}</td>
                    <td>
                      <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <span style={`width: 20px; height: 20px; border-radius: 50%; background: ${user.avatarColor}; display: inline-block;`}></span>
                        <strong>{user.name}</strong>
                        <span style="color: var(--kilo-text-dim); font-size: 0.75rem;">{user.handle}</span>
                      </div>
                    </td>
                    <td style="color: var(--kilo-cyan); font-weight: bold;">{user.xp.toLocaleString()} XP</td>
                    <td><span class="kilo-badge purple">{user.badge}</span></td>
                    <td style="color: var(--kilo-lime); font-weight: bold;">${user.rewardUsd.toFixed(2)}</td>
                    <td style="font-size: 0.75rem; color: #cbd5e1;">{user.passReward}</td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </Show>
    </div>
  )
}
