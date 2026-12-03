import { createSignal, createMemo } from "solid-js"

export interface Quest {
  id: string
  title: string
  category:
    | "ecosystem"
    | "cli"
    | "ui_vision"
    | "backend_db"
    | "kilobots_security"
    | "monthly_rotation"
    | "daily_hidden"
  description: string
  rewardUsd: number
  rewardXp: number
  rewardBadge?: string
  rewardPass?: string
  progress: number // 0 to 100
  target: number
  current: number
  unit: string
  completed: boolean
  claimed: boolean
  isBlind?: boolean
  clue?: string
  multiplier?: string
}

export interface LeaderboardUser {
  rank: number
  name: string
  handle: string
  xp: number
  tier: string
  badge: string
  rewardUsd: number
  passReward: string
  isCurrentUser?: boolean
  avatarColor: string
}

export interface ProviderItem {
  id: string
  name: string
  category: "text" | "media" | "free_pool" | "pro_frontier"
  models: string[]
  contextLimit: string
  ttftMs: number
  tps: number
  status: "healthy" | "degraded" | "racing" | "standby"
  tier: "kilo-auto/free" | "kilo-auth-bot" | "Kilo-Pro" | "Media"
  authRequired: "none" | "byok" | "auto_harvested" | "cloud_token"
  byokConfigured: boolean
  canaryDowngradeScore: number // 100 = authentic, <80 = suspicious
  mediaTypes?: ("image" | "video" | "audio" | "3d")[]
  racingActive?: boolean
}

export interface AutonomousDagStep {
  id: string
  name: string
  status: "pending" | "running" | "completed" | "healing" | "failed"
  description: string
  subtasks: { id: string; label: string; done: boolean; file?: string }[]
  timeMs: number
  astSavingsPct?: number
}

export interface WebDevPacket {
  id: string
  timestamp: string
  domElement: string
  action: string
  apiEndpoint: string
  httpMethod: string
  sqlQuery: string
  durationMs: number
  status: 200 | 201 | 400 | 500
}

export interface DbSnapshot {
  id: string
  label: string
  timestamp: string
  tablesCount: number
  rowCount: number
  branchName: string
  isCurrent: boolean
}

export interface SecretItem {
  key: string
  valueMasked: string
  environment: "development" | "preview" | "production"
  lastRotated: string
  provider?: string
}

export interface DeploymentItem {
  id: string
  target: "netlify" | "vercel" | "cloudflare" | "github_pages"
  url: string
  status: "live" | "building" | "failed" | "rolled_back"
  commitSha: string
  commitMsg: string
  branch: string
  deployedAt: string
  sslActive: boolean
  aiGatewayStatus: "connected" | "standby"
  hotfixActive?: boolean
}

export interface KilobotSession {
  id: string
  targetService: string
  mode: "auth_harvest" | "browser_swarm" | "code_fix"
  status: "idle" | "searching" | "executing" | "encrypting_vault" | "completed"
  swarmSteps: { id: string; worker: string; action: string; time: string; state: "ok" | "running" | "waiting" }[]
  playbookCached: boolean
  keyHarvested?: string
  vaultKeyName?: string
  branchCreated?: string
}

export interface McpServerItem {
  id: string
  name: string
  description: string
  version: string
  status: "running" | "stopped" | "evolving"
  toolsCount: number
  resourcesCount: number
  aclPolicy: "auto_read_only" | "gated_write" | "strict_approval"
  codeSnippet: string
  mounted: boolean
}

export interface ArenaBattle {
  id: string
  category: "text" | "code" | "web_ui"
  prompt: string
  modelA: { name: string; latencyMs: number; tokens: number; rating: number; previewHtml?: string; codeSnippet?: string }
  modelB: { name: string; latencyMs: number; tokens: number; rating: number; previewHtml?: string; codeSnippet?: string }
  status: "voting" | "decided"
  winner?: "A" | "B" | "tie"
  userVoted?: "A" | "B" | "tie"
}

// ─── INITIAL STATE DATA (CRISP TYPOGRAPHY) ───────────────────────────────────

const initialQuests: Quest[] = [
  // 1) Ecosystem & API Contribution (8)
  {
    id: "eco-1",
    title: "Public API Pioneer",
    category: "ecosystem",
    description: "Register a verified active model/node to Kilo-Free public pool and sustain 24h uptime",
    rewardUsd: 1.0,
    rewardXp: 500,
    rewardBadge: "Ecosystem Pioneer",
    progress: 100,
    target: 24,
    current: 24,
    unit: "hours",
    completed: true,
    claimed: true,
    multiplier: "1.0x",
  },
  {
    id: "eco-2",
    title: "Private BYOK Setup",
    category: "ecosystem",
    description: "Register your private provider API key into the AES-256-GCM encrypted vault",
    rewardUsd: 0.1,
    rewardXp: 50,
    progress: 100,
    target: 1,
    current: 1,
    unit: "provider",
    completed: true,
    claimed: false,
    multiplier: "0.1x",
  },
  {
    id: "eco-3",
    title: "Uptime Master I",
    category: "ecosystem",
    description: "Maintain 99%+ uptime for 7 consecutive days on your registered public node",
    rewardUsd: 0.5,
    rewardXp: 600,
    rewardBadge: "Verified Node",
    progress: 85,
    target: 7,
    current: 6,
    unit: "days",
    completed: false,
    claimed: false,
  },
  {
    id: "eco-4",
    title: "Uptime Master II",
    category: "ecosystem",
    description: "Serve 1,000 successful inference requests to the community free pool",
    rewardUsd: 0.8,
    rewardXp: 1000,
    rewardBadge: "Traffic Pillar",
    progress: 62,
    target: 1000,
    current: 620,
    unit: "inferences",
    completed: false,
    claimed: false,
  },
  {
    id: "eco-5",
    title: "First Fullstack Launch",
    category: "ecosystem",
    description: "Deploy a live fullstack app with database and custom domain via WebDev Studio",
    rewardUsd: 0.3,
    rewardXp: 300,
    rewardBadge: "Ship Architect",
    progress: 100,
    target: 1,
    current: 1,
    unit: "deploy",
    completed: true,
    claimed: false,
  },
  {
    id: "eco-6",
    title: "MCP Creator",
    category: "ecosystem",
    description: "Design and hot-reload mount at least 1 Model Context Protocol server via natural language",
    rewardUsd: 0.25,
    rewardXp: 250,
    rewardBadge: "MCP Craftsman",
    progress: 100,
    target: 1,
    current: 1,
    unit: "server",
    completed: true,
    claimed: false,
  },
  {
    id: "eco-7",
    title: "OpenAPI Wizard",
    category: "ecosystem",
    description: "Import an external Swagger/OpenAPI spec and auto-convert into live MCP tools",
    rewardUsd: 0.2,
    rewardXp: 200,
    progress: 100,
    target: 1,
    current: 1,
    unit: "spec",
    completed: true,
    claimed: false,
  },
  {
    id: "eco-8",
    title: "Template Creator",
    category: "ecosystem",
    description: "Publish a fullstack webapp template and unlock P2P royalty revenue sharing",
    rewardUsd: 0.25,
    rewardXp: 300,
    rewardBadge: "Royalty Beneficiary",
    progress: 50,
    target: 1,
    current: 0,
    unit: "template",
    completed: false,
    claimed: false,
  },

  // 2) Terminal CLI Quests (12)
  {
    id: "cli-1",
    title: "First Blood",
    category: "cli",
    description: "Pipe error stack trace to Kilo CLI and pass the automated build repair in one shot",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "fix",
    completed: true,
    claimed: true,
  },
  {
    id: "cli-2",
    title: "Speedrunner",
    category: "cli",
    description: "Complete project initialization to live Netlify deploy in under 3 minutes",
    rewardUsd: 0.25,
    rewardXp: 250,
    rewardBadge: "Speedrunner",
    progress: 100,
    target: 1,
    current: 1,
    unit: "run",
    completed: true,
    claimed: false,
  },
  {
    id: "cli-3",
    title: "Zero-Token Ninja",
    category: "cli",
    description: "Complete 5 AST partial patch diffs saving over 70% tokens vs full file rewrites",
    rewardUsd: 0.2,
    rewardXp: 200,
    rewardBadge: "Token Ninja",
    progress: 80,
    target: 5,
    current: 4,
    unit: "patches",
    completed: false,
    claimed: false,
  },
  {
    id: "cli-4",
    title: "Git Time Traveler",
    category: "cli",
    description: "Execute 'kilo rollback' checkpoint recovery and pass all regression tests",
    rewardUsd: 0.1,
    rewardXp: 100,
    progress: 100,
    target: 1,
    current: 1,
    unit: "rollback",
    completed: true,
    claimed: false,
  },
  {
    id: "cli-5",
    title: "Swarm Commander",
    category: "cli",
    description: "Generate parallel A/B UI worktree branches and merge the winning variation",
    rewardUsd: 0.2,
    rewardXp: 200,
    progress: 100,
    target: 1,
    current: 1,
    unit: "merge",
    completed: true,
    claimed: false,
  },
  {
    id: "cli-6",
    title: "Test Guardian",
    category: "cli",
    description: "Autonomously repair 3 failing unit/integration tests without human intervention",
    rewardUsd: 0.2,
    rewardXp: 220,
    progress: 66,
    target: 3,
    current: 2,
    unit: "tests",
    completed: false,
    claimed: false,
  },
  {
    id: "cli-7",
    title: "Shell Architect",
    category: "cli",
    description: "Design and package a custom CLI command plugin in CLI Studio",
    rewardUsd: 0.25,
    rewardXp: 250,
    progress: 100,
    target: 1,
    current: 1,
    unit: "cmd",
    completed: true,
    claimed: false,
  },
  {
    id: "cli-8",
    title: "Pipe Master",
    category: "cli",
    description: "Run 'git diff | kilo review' 5 times to perform AST-aware code inspections",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 60,
    target: 5,
    current: 3,
    unit: "pipes",
    completed: false,
    claimed: false,
  },
  {
    id: "cli-9",
    title: "Batch Surgeon",
    category: "cli",
    description: "Batch repair TypeScript type errors across 10+ files simultaneously",
    rewardUsd: 0.2,
    rewardXp: 200,
    progress: 100,
    target: 1,
    current: 1,
    unit: "batch",
    completed: true,
    claimed: false,
  },
  {
    id: "cli-10",
    title: "Docker Alchemist",
    category: "cli",
    description: "Generate a multi-stage lightweight Dockerfile and pass build verification",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "docker",
    completed: true,
    claimed: false,
  },
  {
    id: "cli-11",
    title: "Dependency Medic",
    category: "cli",
    description: "Upgrade vulnerable dependencies and pass all automated regression tests",
    rewardUsd: 0.15,
    rewardXp: 180,
    progress: 100,
    target: 1,
    current: 1,
    unit: "dep",
    completed: true,
    claimed: false,
  },
  {
    id: "cli-12",
    title: "Headless Marathon",
    category: "cli",
    description: "Complete a 5+ step complex autonomous task via 'kilo auto --headless'",
    rewardUsd: 0.25,
    rewardXp: 250,
    rewardBadge: "Autonomous Legend",
    progress: 100,
    target: 5,
    current: 5,
    unit: "steps",
    completed: true,
    claimed: false,
  },

  // 3) UI/UX & Vision Self-Healing (8)
  {
    id: "ui-1",
    title: "Pixel Doctor",
    category: "ui_vision",
    description: "Complete 3 automated Playwright screenshot + Nemotron VL vision self-heals",
    rewardUsd: 0.2,
    rewardXp: 200,
    rewardBadge: "Pixel Doctor",
    progress: 100,
    target: 3,
    current: 3,
    unit: "heals",
    completed: true,
    claimed: false,
  },
  {
    id: "ui-2",
    title: "Design Alchemist",
    category: "ui_vision",
    description: "Convert a UI screenshot into pixel-perfect React + Tailwind CSS components",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "transform",
    completed: true,
    claimed: false,
  },
  {
    id: "ui-3",
    title: "Media Weaver",
    category: "ui_vision",
    description: "Inject generative assets into a webapp via fal.ai / Pollinations media router",
    rewardUsd: 0.2,
    rewardXp: 200,
    progress: 100,
    target: 1,
    current: 1,
    unit: "asset",
    completed: true,
    claimed: false,
  },
  {
    id: "ui-4",
    title: "Packet Detective",
    category: "ui_vision",
    description: "Click a DOM element in Preview to trace and modify its backend API & DB query in time-machine",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "trace",
    completed: true,
    claimed: false,
  },
  {
    id: "ui-5",
    title: "Theme Crafter",
    category: "ui_vision",
    description: "Pass 85+ score in dark/light high-contrast theme and mobile responsive audits",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "audit",
    completed: true,
    claimed: false,
  },
  {
    id: "ui-6",
    title: "Motion Designer",
    category: "ui_vision",
    description: "Build a landing page featuring orchestrated micro-interactions and smooth reveals",
    rewardUsd: 0.15,
    rewardXp: 160,
    progress: 100,
    target: 1,
    current: 1,
    unit: "motion",
    completed: true,
    claimed: false,
  },
  {
    id: "ui-7",
    title: "Component Splitter",
    category: "ui_vision",
    description: "Refactor a 500+ line monolithic file into 5 atomic reusable components",
    rewardUsd: 0.15,
    rewardXp: 170,
    progress: 100,
    target: 1,
    current: 1,
    unit: "split",
    completed: true,
    claimed: false,
  },
  {
    id: "ui-8",
    title: "Accessibility Hero",
    category: "ui_vision",
    description: "Achieve a 95+ Accessibility audit score (ARIA, contrast, keyboard nav)",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "a11y",
    completed: true,
    claimed: false,
  },

  // 4) Backend, DB & Infrastructure (8)
  {
    id: "be-1",
    title: "Schema Architect",
    category: "backend_db",
    description: "Auto-migrate PostgreSQL / Cloudflare D1 ORM schemas and seed test data",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "migration",
    completed: true,
    claimed: false,
  },
  {
    id: "be-2",
    title: "Time-Travel DBA",
    category: "backend_db",
    description: "Create a 1-click DB snapshot branch and verify rollback time-travel recovery",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "snapshot",
    completed: true,
    claimed: false,
  },
  {
    id: "be-3",
    title: "Vault Keeper",
    category: "backend_db",
    description: "Eliminate plaintext .env files and migrate 3+ secrets into AES-256 encrypted vault",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 3,
    current: 3,
    unit: "secrets",
    completed: true,
    claimed: false,
  },
  {
    id: "be-4",
    title: "Webhook Responder",
    category: "backend_db",
    description: "Receive production 500 error webhook and merge the automated hotfix PR",
    rewardUsd: 0.25,
    rewardXp: 250,
    rewardBadge: "Hotfix Medic",
    progress: 100,
    target: 1,
    current: 1,
    unit: "pr",
    completed: true,
    claimed: false,
  },
  {
    id: "be-5",
    title: "Zero-Latency Cache",
    category: "backend_db",
    description: "Reduce API response latency by 50%+ using Redis/memory caching layer",
    rewardUsd: 0.2,
    rewardXp: 200,
    progress: 100,
    target: 1,
    current: 1,
    unit: "cache",
    completed: true,
    claimed: false,
  },
  {
    id: "be-6",
    title: "Auth Fortress",
    category: "backend_db",
    description: "Implement JWT token rotation and Role-Based Access Control (RBAC) API security",
    rewardUsd: 0.2,
    rewardXp: 200,
    progress: 100,
    target: 1,
    current: 1,
    unit: "auth",
    completed: true,
    claimed: false,
  },
  {
    id: "be-7",
    title: "SQL Optimizer",
    category: "backend_db",
    description: "Detect N+1 query bottlenecks and apply JOIN/index optimization patch",
    rewardUsd: 0.15,
    rewardXp: 170,
    progress: 100,
    target: 1,
    current: 1,
    unit: "query",
    completed: true,
    claimed: false,
  },
  {
    id: "be-8",
    title: "Mock Simulator",
    category: "backend_db",
    description: "Generate mock API backend with realistic seed data for isolated local development",
    rewardUsd: 0.1,
    rewardXp: 120,
    progress: 100,
    target: 1,
    current: 1,
    unit: "mock",
    completed: true,
    claimed: false,
  },

  // 5) Kilobots & Security (6)
  {
    id: "bot-1",
    title: "Bot Summoner",
    category: "kilobots_security",
    description: "Call @kilobot to crawl official technical docs and auto-update README.md",
    rewardUsd: 0.1,
    rewardXp: 120,
    progress: 100,
    target: 1,
    current: 1,
    unit: "summary",
    completed: true,
    claimed: false,
  },
  {
    id: "bot-2",
    title: "Auto-Key Harvester",
    category: "kilobots_security",
    description: "Use @kilobot to sign up and auto-register API keys directly into Secrets Vault",
    rewardUsd: 0.2,
    rewardXp: 200,
    rewardBadge: "Key Harvester",
    progress: 100,
    target: 1,
    current: 1,
    unit: "key",
    completed: true,
    claimed: false,
  },
  {
    id: "bot-3",
    title: "Playbook Pioneer",
    category: "kilobots_security",
    description: "Speed up 2nd-run @kilobot tasks by 70% using cached navigation playbooks",
    rewardUsd: 0.15,
    rewardXp: 150,
    progress: 100,
    target: 1,
    current: 1,
    unit: "speedup",
    completed: true,
    claimed: false,
  },
  {
    id: "bot-4",
    title: "MCP Chain Master",
    category: "kilobots_security",
    description: "Execute a multi-step pipeline chaining 2 or more independent MCP servers",
    rewardUsd: 0.2,
    rewardXp: 200,
    progress: 100,
    target: 1,
    current: 1,
    unit: "chain",
    completed: true,
    claimed: false,
  },
  {
    id: "bot-5",
    title: "Security Auditor",
    category: "kilobots_security",
    description: "Perform read-only security scan to intercept prompt injection and SSRF risks",
    rewardUsd: 0.15,
    rewardXp: 180,
    progress: 100,
    target: 1,
    current: 1,
    unit: "audit",
    completed: true,
    claimed: false,
  },
  {
    id: "bot-6",
    title: "Nightly Watchman",
    category: "kilobots_security",
    description: "Review and merge automated nightly/patrol PR created by Nightly Patrol",
    rewardUsd: 0.2,
    rewardXp: 200,
    progress: 100,
    target: 1,
    current: 1,
    unit: "pr",
    completed: true,
    claimed: false,
  },

  // 6) Monthly Rotation Quests (Active 6 of 8 Pool)
  {
    id: "m-rot-1",
    title: "MCP Builder Trio",
    category: "monthly_rotation",
    description: "Design and register 3 custom MCP servers across distinct categories this month",
    rewardUsd: 0.5,
    rewardXp: 500,
    rewardBadge: "Monthly Builder",
    progress: 66,
    target: 3,
    current: 2,
    unit: "servers",
    completed: false,
    claimed: false,
  },
  {
    id: "m-rot-2",
    title: "7-Streak Zero-Fail Deploy",
    category: "monthly_rotation",
    description: "Complete 7 consecutive Netlify production deployments without build failure",
    rewardUsd: 0.4,
    rewardXp: 450,
    progress: 71,
    target: 7,
    current: 5,
    unit: "deploys",
    completed: false,
    claimed: false,
  },
  {
    id: "m-rot-3",
    title: "Arena Voter 20x",
    category: "monthly_rotation",
    description: "Cast 20+ votes in Kilo Arena blind model and live Web UI battles",
    rewardUsd: 0.25,
    rewardXp: 300,
    progress: 90,
    target: 20,
    current: 18,
    unit: "votes",
    completed: false,
    claimed: false,
  },
  {
    id: "m-rot-4",
    title: "Codebase Flight Tours 5x",
    category: "monthly_rotation",
    description: "Complete 5 interactive onboarding flight simulator tours on open source repos",
    rewardUsd: 0.2,
    rewardXp: 250,
    progress: 80,
    target: 5,
    current: 4,
    unit: "tours",
    completed: false,
    claimed: false,
  },
  {
    id: "m-rot-5",
    title: "1M Token AST Savings",
    category: "monthly_rotation",
    description: "Surpass 1,000,000 cumulative tokens saved via AST partial diff patching",
    rewardUsd: 0.35,
    rewardXp: 400,
    rewardBadge: "Mega Saver",
    progress: 82,
    target: 1000000,
    current: 824000,
    unit: "tokens",
    completed: false,
    claimed: false,
  },
  {
    id: "m-rot-6",
    title: "Triple WebApp Launch",
    category: "monthly_rotation",
    description: "Launch and deploy 3 distinct fullstack web applications to live production",
    rewardUsd: 0.5,
    rewardXp: 500,
    progress: 66,
    target: 3,
    current: 2,
    unit: "apps",
    completed: false,
    claimed: false,
  },

  // 7) Daily Hidden Missions (Active 1 of 10 Pool - With Clues)
  {
    id: "hid-1",
    title: "Midnight Hacker (Hidden Mission)",
    category: "daily_hidden",
    description: "Requirement: ??? (Hint: Complete an autonomous Auto-Pilot task between 00:00 and 03:00 KST)",
    rewardUsd: 0.15,
    rewardXp: 150,
    rewardPass: "Kilo-Pro 30-Min Pass",
    progress: 100,
    target: 1,
    current: 1,
    unit: "hidden",
    completed: true,
    claimed: false,
    isBlind: true,
    clue: "🌙 Complete 1 autonomous build between 00:00 and 03:00 KST.",
  },
]

const initialLeaderboard: LeaderboardUser[] = [
  {
    rank: 1,
    name: "Alex Vance",
    handle: "@vance_ai",
    xp: 14250,
    tier: "Grand Architect",
    badge: "👑 Grand Architect",
    rewardUsd: 15.0,
    passReward: "30-Day Kilo-Pro Priority Pass",
    avatarColor: "#c6f135",
  },
  {
    rank: 2,
    name: "Minho Kim",
    handle: "@minho_dev",
    xp: 12800,
    tier: "Master Builder",
    badge: "🥈 Master Builder",
    rewardUsd: 8.0,
    passReward: "14-Day Kilo-Pro Pass",
    avatarColor: "#22d3ee",
  },
  {
    rank: 3,
    name: "Elena Rostova",
    handle: "@elena_rust",
    xp: 11950,
    tier: "Master Builder",
    badge: "🥉 Master Builder",
    rewardUsd: 8.0,
    passReward: "14-Day Kilo-Pro Pass",
    avatarColor: "#a855f7",
  },
  {
    rank: 4,
    name: "Siddharth Rao",
    handle: "@sid_mcp",
    xp: 10400,
    tier: "Top 10 Contributor",
    badge: "⭐ Top 10",
    rewardUsd: 3.0,
    passReward: "7-Day Kilo-Pro Pass",
    avatarColor: "#3b82f6",
  },
  {
    rank: 5,
    name: "Marcus Chen",
    handle: "@marcus_c",
    xp: 9800,
    tier: "Top 10 Contributor",
    badge: "⭐ Top 10",
    rewardUsd: 3.0,
    passReward: "7-Day Kilo-Pro Pass",
    avatarColor: "#10b981",
  },
  {
    rank: 6,
    name: "Yuki Tanaka",
    handle: "@yuki_t",
    xp: 9200,
    tier: "Top 10 Contributor",
    badge: "⭐ Top 10",
    rewardUsd: 3.0,
    passReward: "7-Day Kilo-Pro Pass",
    avatarColor: "#f59e0b",
  },
  {
    rank: 7,
    name: "Sarah Jenkins",
    handle: "@sarah_j",
    xp: 8750,
    tier: "Top 10 Contributor",
    badge: "⭐ Top 10",
    rewardUsd: 3.0,
    passReward: "7-Day Kilo-Pro Pass",
    avatarColor: "#ec4899",
  },
  {
    rank: 8,
    name: "David Dubois",
    handle: "@david_d",
    xp: 8300,
    tier: "Top 10 Contributor",
    badge: "⭐ Top 10",
    rewardUsd: 3.0,
    passReward: "7-Day Kilo-Pro Pass",
    avatarColor: "#6366f1",
  },
  {
    rank: 9,
    name: "Hanna Schmidt",
    handle: "@hanna_s",
    xp: 7900,
    tier: "Top 10 Contributor",
    badge: "⭐ Top 10",
    rewardUsd: 3.0,
    passReward: "7-Day Kilo-Pro Pass",
    avatarColor: "#14b8a6",
  },
  {
    rank: 10,
    name: "Junghoon Stack",
    handle: "@junghoon_stack",
    xp: 7450,
    tier: "Top 10 Contributor",
    badge: "⭐ Top 10",
    rewardUsd: 3.0,
    passReward: "7-Day Kilo-Pro Pass",
    avatarColor: "#c6f135",
    isCurrentUser: true,
  },
  {
    rank: 11,
    name: "Lucas Silva",
    handle: "@lucas_s",
    xp: 7100,
    tier: "Elite Quester",
    badge: "💎 Elite",
    rewardUsd: 1.0,
    passReward: "Kilo-Free 1.5x Limit",
    avatarColor: "#8b5cf6",
  },
  {
    rank: 12,
    name: "Amina Al-Mansoor",
    handle: "@amina_m",
    xp: 6850,
    tier: "Elite Quester",
    badge: "💎 Elite",
    rewardUsd: 1.0,
    passReward: "Kilo-Free 1.5x Limit",
    avatarColor: "#06b6d4",
  },
  {
    rank: 13,
    name: "Pavel Novak",
    handle: "@pavel_n",
    xp: 6400,
    tier: "Elite Quester",
    badge: "💎 Elite",
    rewardUsd: 1.0,
    passReward: "Kilo-Free 1.5x Limit",
    avatarColor: "#84cc16",
  },
  {
    rank: 14,
    name: "You (Active Session)",
    handle: "@kilo_master",
    xp: 6150,
    tier: "Elite Quester",
    badge: "💎 Elite",
    rewardUsd: 1.0,
    passReward: "Kilo-Free 1.5x Limit",
    avatarColor: "#c6f135",
    isCurrentUser: true,
  },
  {
    rank: 15,
    name: "Chloe Martin",
    handle: "@chloe_m",
    xp: 5900,
    tier: "Elite Quester",
    badge: "💎 Elite",
    rewardUsd: 1.0,
    passReward: "Kilo-Free 1.5x Limit",
    avatarColor: "#f43f5e",
  },
]

const initialProviders: ProviderItem[] = [
  {
    id: "fal-ai",
    name: "fal.ai",
    category: "media",
    models: ["fal-ai/flux-pro/v1.1", "fal-ai/recraft-v3", "fal-ai/kling-video/v1.5", "fal-ai/fast-sdxl"],
    contextLimit: "Image / Video / 3D",
    ttftMs: 450,
    tps: 24,
    status: "healthy",
    tier: "Media",
    authRequired: "cloud_token",
    byokConfigured: true,
    canaryDowngradeScore: 100,
    mediaTypes: ["image", "video", "3d"],
  },
  {
    id: "pollinations",
    name: "Pollinations",
    category: "media",
    models: ["pollinations/flux", "pollinations/stable-diffusion-turbo", "pollinations/audio-gen"],
    contextLimit: "Open Media Mesh",
    ttftMs: 380,
    tps: 30,
    status: "healthy",
    tier: "Media",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 100,
    mediaTypes: ["image", "audio"],
  },
  {
    id: "nvidia",
    name: "NVIDIA NIM",
    category: "free_pool",
    models: ["nvidia/nemotron-3.5-super-vl:free", "nvidia/nemotron-3-ultra:free", "nvidia/llama-3.3-70b-instruct:free"],
    contextLimit: "128K",
    ttftMs: 140,
    tps: 88,
    status: "racing",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 98,
    racingActive: true,
  },
  {
    id: "groq",
    name: "Groq LPU",
    category: "free_pool",
    models: ["groq/llama-3.3-70b-versatile", "groq/mixtral-8x7b-32768", "groq/gemma2-9b-it"],
    contextLimit: "128K",
    ttftMs: 65,
    tps: 450,
    status: "racing",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 100,
    racingActive: true,
  },
  {
    id: "anthropic",
    name: "Anthropic",
    category: "pro_frontier",
    models: ["claude-3-7-sonnet-20250219", "claude-3-5-opus-20241022", "claude-3-5-haiku-20241022"],
    contextLimit: "200K (1M beta)",
    ttftMs: 220,
    tps: 95,
    status: "healthy",
    tier: "Kilo-Pro",
    authRequired: "byok",
    byokConfigured: true,
    canaryDowngradeScore: 100,
  },
  {
    id: "google-gemini",
    name: "Google Gemini",
    category: "pro_frontier",
    models: ["gemini-2.0-flash-exp", "gemini-2.0-pro-exp", "gemini-1.5-pro-002"],
    contextLimit: "2M Context",
    ttftMs: 180,
    tps: 110,
    status: "healthy",
    tier: "Kilo-Pro",
    authRequired: "byok",
    byokConfigured: true,
    canaryDowngradeScore: 100,
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    category: "text",
    models: ["deepseek/deepseek-r1", "deepseek/deepseek-chat-v3", "qwen/qwen-2.5-coder-32b-instruct"],
    contextLimit: "128K",
    ttftMs: 190,
    tps: 72,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 97,
  },
  {
    id: "mistral",
    name: "Mistral AI",
    category: "text",
    models: ["mistral-large-2411", "codestral-2501", "pixtral-large-2411"],
    contextLimit: "128K",
    ttftMs: 210,
    tps: 80,
    status: "healthy",
    tier: "Kilo-Pro",
    authRequired: "byok",
    byokConfigured: false,
    canaryDowngradeScore: 100,
  },
  {
    id: "ollama",
    name: "Ollama (Local)",
    category: "text",
    models: ["qwen2.5-coder:32b", "deepseek-r1:14b", "llama3.3:70b"],
    contextLimit: "32K / 128K",
    ttftMs: 40,
    tps: 60,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 100,
  },
  {
    id: "upstage",
    name: "Upstage Solar",
    category: "text",
    models: ["solar-pro-preview", "solar-mini"],
    contextLimit: "64K",
    ttftMs: 175,
    tps: 85,
    status: "healthy",
    tier: "Kilo-Pro",
    authRequired: "byok",
    byokConfigured: false,
    canaryDowngradeScore: 100,
  },
  {
    id: "novita",
    name: "Novita AI",
    category: "text",
    models: ["deepseek-ai/deepseek-r1", "meta-llama/llama-3.3-70b-instruct"],
    contextLimit: "64K",
    ttftMs: 230,
    tps: 65,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: false,
    canaryDowngradeScore: 94,
  },
  {
    id: "sensnova",
    name: "SenseNova",
    category: "text",
    models: ["SenseChat-5-Vision", "SenseChat-5-Code"],
    contextLimit: "128K",
    ttftMs: 280,
    tps: 55,
    status: "healthy",
    tier: "Kilo-Pro",
    authRequired: "byok",
    byokConfigured: false,
    canaryDowngradeScore: 96,
  },
  {
    id: "volcano-ark",
    name: "Volcano Ark (ByteDance)",
    category: "text",
    models: ["Doubao-pro-128k", "Doubao-vision-pro"],
    contextLimit: "128K",
    ttftMs: 250,
    tps: 70,
    status: "healthy",
    tier: "Kilo-Pro",
    authRequired: "byok",
    byokConfigured: false,
    canaryDowngradeScore: 99,
  },
  {
    id: "blazerail",
    name: "BlazeRail",
    category: "text",
    models: ["blaze-fast-code-v2", "blaze-deep-reasoner"],
    contextLimit: "64K",
    ttftMs: 110,
    tps: 130,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 99,
  },
  {
    id: "felo",
    name: "Felo AI",
    category: "text",
    models: ["felo-search-pro-v3", "felo-deep-research"],
    contextLimit: "128K",
    ttftMs: 310,
    tps: 45,
    status: "healthy",
    tier: "kilo-auth-bot",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 95,
  },
  {
    id: "opperr",
    name: "Opperr AI",
    category: "text",
    models: ["opperr-coder-8x22b", "opperr-instruct-v2"],
    contextLimit: "64K",
    ttftMs: 190,
    tps: 78,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: false,
    canaryDowngradeScore: 92,
  },
  {
    id: "respan",
    name: "Respan Edge",
    category: "text",
    models: ["respan-ultra-fast", "respan-code-v1"],
    contextLimit: "32K",
    ttftMs: 80,
    tps: 210,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: false,
    canaryDowngradeScore: 97,
  },
  {
    id: "vlm-run",
    name: "vlm.run",
    category: "media",
    models: ["vlm-vision-ocr-v2", "vlm-ui-inspector-3.5"],
    contextLimit: "Vision Specialized",
    ttftMs: 290,
    tps: 50,
    status: "healthy",
    tier: "Media",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 100,
    mediaTypes: ["image"],
  },
  {
    id: "api-airforce",
    name: "api.airforce",
    category: "free_pool",
    models: ["airforce/claude-3-5-sonnet", "airforce/gpt-4o", "airforce/deepseek-r1"],
    contextLimit: "64K",
    ttftMs: 320,
    tps: 42,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 91,
  },
  {
    id: "freemodel-dev",
    name: "freemodel.dev",
    category: "free_pool",
    models: ["freemodel/llama-3.3-70b", "freemodel/qwen-2.5-72b"],
    contextLimit: "64K",
    ttftMs: 260,
    tps: 48,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 90,
  },
  {
    id: "llmsrelay",
    name: "LLMsRelay",
    category: "text",
    models: ["relay-gpt-4o-mini", "relay-claude-3-haiku"],
    contextLimit: "32K",
    ttftMs: 210,
    tps: 60,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: false,
    canaryDowngradeScore: 93,
  },
  {
    id: "opus-proxy",
    name: "Opus Proxy",
    category: "pro_frontier",
    models: ["opus-proxy-direct", "opus-fallback-pool"],
    contextLimit: "200K",
    ttftMs: 340,
    tps: 40,
    status: "healthy",
    tier: "Kilo-Pro",
    authRequired: "byok",
    byokConfigured: true,
    canaryDowngradeScore: 100,
  },
  {
    id: "opencodezen",
    name: "Opencodezen",
    category: "text",
    models: ["zen-coder-fast", "zen-architect-v2"],
    contextLimit: "64K",
    ttftMs: 160,
    tps: 84,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: false,
    canaryDowngradeScore: 96,
  },
  {
    id: "ashna",
    name: "Ashna AI",
    category: "text",
    models: ["ashna-deep-math", "ashna-code-refactor"],
    contextLimit: "64K",
    ttftMs: 240,
    tps: 58,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: false,
    canaryDowngradeScore: 94,
  },
  {
    id: "ai1api",
    name: "Ai1api",
    category: "text",
    models: ["ai1-gpt-4o", "ai1-claude-3.5-sonnet", "ai1-o1"],
    contextLimit: "128K",
    ttftMs: 270,
    tps: 52,
    status: "healthy",
    tier: "Kilo-Pro",
    authRequired: "byok",
    byokConfigured: false,
    canaryDowngradeScore: 97,
  },
  {
    id: "blockrun",
    name: "BlockRun",
    category: "text",
    models: ["blockrun/llama-3.3-70b-instruct", "blockrun/deepseek-r1"],
    contextLimit: "128K",
    ttftMs: 190,
    tps: 76,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 98,
  },
  {
    id: "openapis-online",
    name: "openapis.online",
    category: "text",
    models: ["oao/gpt-4o", "oao/claude-3.5-sonnet"],
    contextLimit: "64K",
    ttftMs: 230,
    tps: 62,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: false,
    canaryDowngradeScore: 95,
  },
  {
    id: "oneaiapi",
    name: "OneAIAPI",
    category: "text",
    models: ["oneai-router-v3", "oneai-fast-completion"],
    contextLimit: "64K",
    ttftMs: 200,
    tps: 68,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: false,
    canaryDowngradeScore: 96,
  },
  {
    id: "orcarouter",
    name: "OrcaRouter",
    category: "text",
    models: ["orca-smart-fallback", "orca-latency-optimized"],
    contextLimit: "128K",
    ttftMs: 150,
    tps: 92,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 99,
  },
  {
    id: "huggingface",
    name: "Hugging Face Inference",
    category: "text",
    models: ["Qwen/Qwen2.5-Coder-32B-Instruct", "meta-llama/Llama-3.3-70B-Instruct"],
    contextLimit: "32K",
    ttftMs: 310,
    tps: 45,
    status: "healthy",
    tier: "kilo-auto/free",
    authRequired: "byok",
    byokConfigured: true,
    canaryDowngradeScore: 100,
  },
  {
    id: "zro",
    name: "ZRO Gateway",
    category: "free_pool",
    models: ["zro/nemotron-vl-free", "zro/deepseek-r1-free", "zro/gemma-4-free"],
    contextLimit: "128K",
    ttftMs: 115,
    tps: 120,
    status: "racing",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 99,
    racingActive: true,
  },
  {
    id: "100millionseek",
    name: "100MillionSeek",
    category: "free_pool",
    models: ["100m/deepseek-v3", "100m/deepseek-r1-turbo"],
    contextLimit: "64K",
    ttftMs: 130,
    tps: 105,
    status: "racing",
    tier: "kilo-auto/free",
    authRequired: "none",
    byokConfigured: true,
    canaryDowngradeScore: 98,
    racingActive: true,
  },
]

// ─── SINGLETON GLOBAL SIGNALS ──────────────────────────────────────────────────

const [credits, setCredits] = createSignal<number>(5.0)
const [hasCheckedInToday, setHasCheckedInToday] = createSignal<boolean>(false)
const [checkInStreak, setCheckInStreak] = createSignal<number>(5)
const [totalTokensSaved, setTotalTokensSaved] = createSignal<number>(824000)
const [astSavingsRate, setAstSavingsRate] = createSignal<number>(68.4)
const [activeProPassExpiry, setActiveProPassExpiry] = createSignal<string | null>("23h 42m remaining")

const [quests, setQuests] = createSignal<Quest[]>(initialQuests)
const [leaderboard, setLeaderboard] = createSignal<LeaderboardUser[]>(initialLeaderboard)
const [providers, setProviders] = createSignal<ProviderItem[]>(initialProviders)

const [redeemedCodes, setRedeemedCodes] = createSignal<string[]>(["KILO-V5-STARTER"])

// Autonomous Agent Signals
const [activeDagStepIndex, setActiveDagStepIndex] = createSignal<number>(4) // Visual & Build Testing
const [selfHealingScore, setSelfHealingScore] = createSignal<number>(88.3)
const [isAutoPilotRunning, setIsAutoPilotRunning] = createSignal<boolean>(false)
const [abWorktreeDiffSelected, setAbWorktreeDiffSelected] = createSignal<"A" | "B">("B")

// WebDev Studio Signals
const [webDevActiveTab, setWebDevActiveTab] = createSignal<"preview" | "code" | "database" | "secrets" | "deploy">("preview")
const [selectedDomPacket, setSelectedDomPacket] = createSignal<WebDevPacket | null>(null)
const [dbBranchList, setDbBranchList] = createSignal<DbSnapshot[]>([
  { id: "snap-1", label: "Initial Schema v1.0", timestamp: "10 mins ago", tablesCount: 4, rowCount: 120, branchName: "main", isCurrent: false },
  { id: "snap-2", label: "Added Todo RBAC & Tags", timestamp: "3 mins ago", tablesCount: 6, rowCount: 380, branchName: "feat/rbac-tags", isCurrent: true },
])
const [secretsVault, setSecretsVault] = createSignal<SecretItem[]>([
  { key: "DATABASE_URL", valueMasked: "postgres://kilo_usr:••••••••••••@ep-dry-water-a1.aws.neon.tech/neondb", environment: "production", lastRotated: "2 hours ago" },
  { key: "NETLIFY_AUTH_TOKEN", valueMasked: "nfp_••••••••••••••••89a2", environment: "production", lastRotated: "Yesterday" },
  { key: "FAL_KEY", valueMasked: "fal_••••••••••••••••33b1", environment: "production", lastRotated: "3 days ago", provider: "fal.ai" },
  { key: "STRIPE_SECRET_KEY", valueMasked: "sk_test_••••••••••••••••419f", environment: "development", lastRotated: "1 week ago" },
])

// Netlify Deployments
const [deployments, setDeployments] = createSignal<DeploymentItem[]>([
  {
    id: "dep-102",
    target: "netlify",
    url: "https://kilo-superapp.netlify.app",
    status: "live",
    commitSha: "8a39f1c",
    commitMsg: "feat: Self-healing vision UI & AST partial patch engine v5",
    branch: "main",
    deployedAt: "1 min ago",
    sslActive: true,
    aiGatewayStatus: "connected",
  },
  {
    id: "dep-101",
    target: "netlify",
    url: "https://preview-hotfix-500.kilo-superapp.netlify.app",
    status: "live",
    commitSha: "4c11b0e",
    commitMsg: "hotfix/err-500-token-stream: isolated webhook recovery PR",
    branch: "hotfix/err-500-token-stream",
    deployedAt: "14 mins ago",
    sslActive: true,
    aiGatewayStatus: "connected",
    hotfixActive: true,
  },
])

// Kilobots
const [kilobotSessions, setKilobotSessions] = createSignal<KilobotSession[]>([
  {
    id: "bot-session-901",
    targetService: "api.airforce & Pollinations Mesh",
    mode: "auth_harvest",
    status: "completed",
    swarmSteps: [
      { id: "s-1", worker: "Swarm Worker #1", action: "Navigate to developer portal via headless browser", time: "10:14:02", state: "ok" },
      { id: "s-2", worker: "Swarm Worker #2", action: "Execute automated verification with cached playbook", time: "10:14:15", state: "ok" },
      { id: "s-3", worker: "Swarm Worker #3", action: "Generate API token & pipe directly to AES-256-GCM vault (zero LLM log leakage)", time: "10:14:28", state: "ok" },
    ],
    playbookCached: true,
    keyHarvested: "sk-airforce-••••••••982a",
    vaultKeyName: "AIRFORCE_API_KEY",
  },
])

// Arena Battles
const [arenaBattles, setArenaBattles] = createSignal<ArenaBattle[]>([
  {
    id: "battle-1",
    category: "web_ui",
    prompt: "A futuristic real-time crypto portfolio dashboard with electric lime accents and glassmorphism sparklines",
    status: "decided",
    winner: "A",
    userVoted: "A",
    modelA: {
      name: "Blind Model Alpha (Claude 3.7 Sonnet)",
      latencyMs: 1420,
      tokens: 2840,
      rating: 1840,
      previewHtml: `<div style="padding:16px;background:#0d1117;color:#fff;border-radius:12px;border:1px solid #30363d;font-family:sans-serif;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><span style="color:#c6f135;font-weight:bold;font-size:18px;">ETH/USDT $3,842.50</span><span style="background:#238636;color:#fff;padding:2px 8px;border-radius:12px;font-size:12px;">+14.2%</span></div><div style="height:60px;background:linear-gradient(180deg, rgba(198,241,53,0.2) 0%, transparent 100%);border-bottom:2px solid #c6f135;border-radius:4px;"></div></div>`,
    },
    modelB: {
      name: "Blind Model Beta (GPT-4.5 / Gemini 2.0)",
      latencyMs: 1890,
      tokens: 2210,
      rating: 1795,
      previewHtml: `<div style="padding:16px;background:#18181b;color:#e4e4e7;border-radius:12px;border:1px solid #27272a;font-family:sans-serif;"><div style="display:flex;justify-content:space-between;margin-bottom:12px;"><span style="font-weight:600;">ETH Asset</span><span style="color:#22c55e;">+$482</span></div><div style="height:40px;background:#27272a;border-radius:4px;"></div></div>`,
    },
  },
])

// MCP Studio Items
const [mcpServers, setMcpServers] = createSignal<McpServerItem[]>([
  {
    id: "mcp-neon",
    name: "neon-postgres-mcp",
    description: "Postgres live schema inspection, query execution, and snapshot time-travel branching",
    version: "1.4.2",
    status: "running",
    toolsCount: 8,
    resourcesCount: 4,
    aclPolicy: "auto_read_only",
    mounted: true,
    codeSnippet: `import { Server } from "@modelcontextprotocol/sdk/server/index.js";\n// Zero-Trust Granular ACL: SELECT auto-allowed, DROP/DELETE gated with approval`,
  },
  {
    id: "mcp-netlify",
    name: "netlify-deploy-mcp",
    description: "Netlify AI Gateway provisioning, live deploy status, and 500 error webhook hotfix isolation",
    version: "2.1.0",
    status: "running",
    toolsCount: 6,
    resourcesCount: 2,
    aclPolicy: "gated_write",
    mounted: true,
    codeSnippet: `export const netlifyTools = [\n  { name: "deploy_site", requireApproval: true },\n  { name: "get_build_logs", requireApproval: false }\n];`,
  },
  {
    id: "mcp-fal",
    name: "fal-media-router-mcp",
    description: "Dynamic image, video, audio, and 3D asset generation for interactive web designs",
    version: "1.2.0",
    status: "running",
    toolsCount: 5,
    resourcesCount: 3,
    aclPolicy: "auto_read_only",
    mounted: true,
    codeSnippet: `export async function generateAsset(prompt: string, type: "image" | "video") {\n  return fal.subscribe("fal-ai/flux-pro", { input: { prompt } });\n}`,
  },
])

// ─── STORE ACTIONS ─────────────────────────────────────────────────────────────

export function useKiloStore() {
  const isStarterClaimed = createMemo(() => true)
  const completedQuestsCount = createMemo(() => quests().filter((q) => q.completed).length)
  const unclaimedQuestsCount = createMemo(() => quests().filter((q) => q.completed && !q.claimed).length)

  // Daily Check-in Action ($0.10/day, max $3.00 cap, streak bonus)
  function claimDailyCheckIn() {
    if (hasCheckedInToday()) return { success: false, message: "You have already claimed today's check-in bonus." }
    const current = credits()
    const bonus = checkInStreak() >= 6 ? " (+ 7-Day Streak Bonus: 1-Hour Kilo-Pro Priority Pass Granted!)" : ""
    setCredits(Math.min(current + 0.1, 100.0))
    setHasCheckedInToday(true)
    setCheckInStreak((prev) => prev + 1)
    if (checkInStreak() >= 7) {
      setActiveProPassExpiry("1h 00m remaining (Streak Bonus)")
    }
    return {
      success: true,
      message: `Daily Check-In complete! +$0.10 USD credited to your balance.${bonus}`,
    }
  }

  // Promo Code Redeem Action
  function redeemPromoCode(code: string) {
    const trimmed = code.trim().toUpperCase()
    if (!trimmed) return { success: false, message: "Please enter a valid promo code." }
    if (redeemedCodes().includes(trimmed)) {
      return { success: false, message: "This promo code has already been redeemed for this account." }
    }

    if (trimmed === "KILO-V5-PROMO" || trimmed === "KILO-PRO" || trimmed === "MANUS-WEBDEV" || trimmed === "KILOBOT-AI") {
      setCredits((prev) => prev + 2.5)
      setRedeemedCodes((prev) => [...prev, trimmed])
      return { success: true, message: `🎉 Promo code [${trimmed}] verified! +$2.50 USD event credit added instantly.` }
    }

    if (trimmed === "KILO-FREE-BOOST") {
      setCredits((prev) => prev + 1.0)
      setActiveProPassExpiry("24h 00m remaining")
      setRedeemedCodes((prev) => [...prev, trimmed])
      return { success: true, message: `⚡ [${trimmed}] applied! +$1.00 USD and Kilo-Pro 24-Hour Pass activated.` }
    }

    return { success: false, message: "Invalid or expired promo code." }
  }

  // Claim Quest Reward
  function claimQuestReward(questId: string) {
    const target = quests().find((q) => q.id === questId)
    if (!target || !target.completed || target.claimed) return false

    setCredits((prev) => prev + target.rewardUsd)
    setQuests((prev) => prev.map((q) => (q.id === questId ? { ...q, claimed: true } : q)))

    // Update current user XP in leaderboard
    setLeaderboard((prev) =>
      prev.map((user) => (user.isCurrentUser ? { ...user, xp: user.xp + target.rewardXp } : user)),
    )
    return true
  }

  // Trigger Speculative Racing Simulation
  function triggerSpeculativeRacing() {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.racingActive) {
          return {
            ...p,
            ttftMs: Math.floor(50 + Math.random() * 40),
            tps: Math.floor(100 + Math.random() * 80),
          }
        }
        return p
      }),
    )
  }

  // Trigger Autonomous Agent Loop
  function startAutonomousAgent() {
    setIsAutoPilotRunning(true)
    let step = 0
    const interval = setInterval(() => {
      step++
      if (step > 6) {
        setIsAutoPilotRunning(false)
        clearInterval(interval)
        return
      }
      setActiveDagStepIndex(step)
    }, 1200)
  }

  // Rollback to DB snapshot
  function rollbackDbSnapshot(snapId: string) {
    setDbBranchList((prev) =>
      prev.map((snap) => ({
        ...snap,
        isCurrent: snap.id === snapId,
      })),
    )
  }

  return {
    // Signals
    credits,
    hasCheckedInToday,
    checkInStreak,
    totalTokensSaved,
    astSavingsRate,
    activeProPassExpiry,
    quests,
    leaderboard,
    providers,
    redeemedCodes,
    activeDagStepIndex,
    selfHealingScore,
    isAutoPilotRunning,
    abWorktreeDiffSelected,
    setAbWorktreeDiffSelected,
    webDevActiveTab,
    setWebDevActiveTab,
    selectedDomPacket,
    setSelectedDomPacket,
    dbBranchList,
    secretsVault,
    deployments,
    kilobotSessions,
    arenaBattles,
    setArenaBattles,
    mcpServers,

    // Computed
    isStarterClaimed,
    completedQuestsCount,
    unclaimedQuestsCount,

    // Actions
    claimDailyCheckIn,
    redeemPromoCode,
    claimQuestReward,
    triggerSpeculativeRacing,
    startAutonomousAgent,
    rollbackDbSnapshot,
    setCredits,
    setSelfHealingScore,
  }
}
