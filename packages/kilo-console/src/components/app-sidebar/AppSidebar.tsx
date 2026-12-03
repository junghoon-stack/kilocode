import { A, useLocation } from "@solidjs/router"
import { createEffect, createMemo, createResource, createSignal, For, onCleanup } from "solid-js"
import {
  discover,
  forgetCached,
  loadRecentProjects,
  loadProjectLiveStatus,
  loadProjectOpenSessions,
  loadCached,
  resolveServer,
  saveCached,
  subscribeProjectEvents,
  type RecentProjectItem,
  type ProjectQuery,
} from "../../client"
import { strip, type Path } from "../../shared/navigation"
import { clean, friendly } from "../../shared/utils"
import {
  projectStatus,
  projectForDir,
  eventTypeName,
  eventSessionId,
  markError,
  clearError,
  markAttention,
  clearAttention,
  markUnread,
  clearUnread,
  clearBusy,
  markBusy,
  type GlobalEvent,
} from "../../shared/terminal-status"

const ports = new Set(["3017", "3018", "3000"])

function shouldDiscover(input: URLSearchParams) {
  if (input.get("server")) return false
  return ports.has(window.location.port)
}

function base(input: URLSearchParams) {
  const param = input.get("server")
  if (param) return param
  const cached = shouldDiscover(input) ? loadCached() : ""
  if (cached) return cached
  if (shouldDiscover(input)) return ""
  return window.location.origin
}

function repo(input: string) {
  const parts = input.split(/[\\/]/).filter(Boolean)
  return parts.at(-1) ?? "Global"
}

function name(item: RecentProjectItem) {
  return friendly(item.name?.trim() || repo(item.worktree) || item.id.slice(0, 8))
}

function mark(item: RecentProjectItem) {
  const parts = name(item)
    .split(/[\s._/-]+/)
    .filter(Boolean)
  const text = `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? parts[0]?.[1] ?? ""}`
  return text.toUpperCase() || "KG"
}

function tail(input: URLSearchParams) {
  const next = new URLSearchParams(input)
  next.delete("directory")
  const query = next.toString()
  return query ? `?${query}` : ""
}

function href(item: RecentProjectItem, input: URLSearchParams) {
  return `/projects/${encodeURIComponent(item.id)}${tail(input)}`
}

type Props = {
  path: Path
}

function StudioGlyph(props: { name: string }) {
  if (props.name === "gateway") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    )
  }
  if (props.name === "autonomous") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="3" y="11" width="18" height="10" rx="2" />
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v4" />
        <line x1="8" y1="16" x2="8" y2="16" />
        <line x1="16" y1="16" x2="16" y2="16" />
      </svg>
    )
  }
  if (props.name === "webdev") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    )
  }
  if (props.name === "codemode") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    )
  }
  if (props.name === "mcp") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    )
  }
  if (props.name === "kilobots") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 8V4H8" />
        <rect width="16" height="12" x="4" y="8" rx="2" />
        <path d="M2 14h2" />
        <path d="M20 14h2" />
        <path d="M15 13v2" />
        <path d="M9 13v2" />
      </svg>
    )
  }
  if (props.name === "cli") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="4 17 10 11 4 5" />
        <line x1="12" y1="19" x2="20" y2="19" />
      </svg>
    )
  }
  if (props.name === "arena") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
        <path d="M13 19l6-6" />
        <path d="M16 16l4 4" />
        <path d="M19 21l2-2" />
      </svg>
    )
  }
  if (props.name === "quests") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    )
  }
  if (props.name === "providers") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
        <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
        <line x1="6" y1="1" x2="6" y2="4" />
        <line x1="10" y1="1" x2="10" y2="4" />
        <line x1="14" y1="1" x2="14" y2="4" />
      </svg>
    )
  }
  if (props.name === "deployments") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
      </svg>
    )
  }
  if (props.name === "security") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    )
  }
  if (props.name === "projects") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2" />
      </svg>
    )
  }
  if (props.name === "settings") {
    return (
      <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    )
  }

  return (
    <svg class="rail-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

export function AppSidebar(props: Props) {
  const loc = useLocation()
  const params = createMemo(() => new URLSearchParams(loc.search))
  const route = createMemo(() => strip(loc.pathname))
  const discoverable = () => shouldDiscover(params())
  const fallback = () => base(params())
  const [url, setUrl] = createSignal(fallback())
  const timers = { refetch: undefined as number | undefined }

  const query = createMemo<ProjectQuery | undefined>(() => {
    const target = clean(url()) || fallback()
    if (!target) return undefined
    return { url: target, dir: "" }
  })
  const [items, { refetch }] = createResource(query, loadRecentProjects)
  const checks = new Map<string, number>()

  const activeProject = createMemo(() => {
    const match = route().match(/^\/projects\/([^/]+)/)
    return match ? decodeURIComponent(match[1]) : undefined
  })

  const settings = () => `/settings${tail(params())}`
  const selected = (item: RecentProjectItem) =>
    route().startsWith(`/projects/${encodeURIComponent(item.id)}/`) ||
    route() === `/projects/${encodeURIComponent(item.id)}`

  const nav = () =>
    [
      { href: "/", label: "Kilo Gateway", name: "gateway", path: "/gateway" },
      { href: "/autonomous", label: "Autonomous Agent (Auto-Pilot)", name: "autonomous", path: "/autonomous" },
      { href: "/webdev", label: "WebDev Studio (Manus Style)", name: "webdev", path: "/webdev" },
      { href: "/codemode", label: "Code Mode & Tour", name: "codemode", path: "/codemode" },
      { href: "/mcp-studio", label: "MCP Studio", name: "mcp", path: "/mcp-studio" },
      { href: "/kilobots", label: "Kilobots (kilo-auth-bot)", name: "kilobots", path: "/kilobots" },
      { href: "/cli-studio", label: "Kilo CLI & CLI Studio", name: "cli", path: "/cli-studio" },
      { href: "/arena", label: "Kilo Arena (Blind Battle)", name: "arena", path: "/arena" },
      { href: "/quests", label: "60 Quests & Top 100 Ranking", name: "quests", path: "/quests" },
      { href: "/providers", label: "Provider Registry (32종)", name: "providers", path: "/providers" },
      { href: "/deployments", label: "Deployment Center (Netlify First)", name: "deployments", path: "/deployments" },
      { href: "/security", label: "AI Security Center", name: "security", path: "/security" },
      { href: "/projects", label: "Projects Console", name: "projects", path: "/projects" },
    ] as const

  const bottom = () =>
    [
      { href: "/profile", label: "Profile", name: "profile", path: "/profile" },
      { href: settings(), label: "Settings", name: "settings", path: "/settings" },
    ] as const

  function scheduleRefetch() {
    if (timers.refetch) return
    timers.refetch = window.setTimeout(() => {
      timers.refetch = undefined
      void refetch()
    }, 150)
  }

  createEffect(() => {
    const next = params().get("server")
    if (next && next !== url()) setUrl(next)
  })

  createEffect(() => {
    if (!discoverable()) return
    void resolveServer().then((value) => {
      if (!value) return
      saveCached(value)
      setUrl(value)
    })
  })

  createEffect(() => {
    const current = query()
    if (!items() || !current || !discoverable()) return
    saveCached(current.url)
  })

  createEffect(() => {
    if (!query()) return
    const timer = window.setInterval(() => void refetch(), 5000)
    onCleanup(() => window.clearInterval(timer))
  })

  return (
    <aside class="rail" aria-label="Primary navigation" style="overflow-y: auto;">
      <nav class="rail-nav" aria-label="Primary" style="display: flex; flex-direction: column; gap: 4px;">
        <For each={nav()}>
          {(item) => (
            <A
              class="rail-action"
              classList={{ active: props.path === item.path || (item.path === "/gateway" && (route() === "/" || route() === "/gateway")) }}
              href={item.href}
              aria-label={item.label}
              title={item.label}
            >
              <StudioGlyph name={item.name} />
            </A>
          )}
        </For>
      </nav>

      <div class="rail-favorites" aria-label="Projects with recent sessions">
        <For each={items() ?? []}>
          {(item) => {
            const status = () => projectStatus(item.id)
            return (
              <A
                class="favorite-project"
                classList={{
                  active: selected(item),
                  "status-error": status() === "error",
                  "status-attention": status() === "attention",
                  "status-unread": status() === "unread",
                  "status-busy": status() === "busy",
                }}
                href={href(item, params())}
                aria-label={name(item)}
                aria-current={selected(item) ? "page" : undefined}
                title={name(item)}
              >
                {mark(item)}
              </A>
            )
          }}
        </For>
      </div>

      <nav class="rail-bottom" aria-label="Account and settings">
        <For each={bottom()}>
          {(item) => (
            <A
              class="rail-action"
              classList={{ active: props.path === item.path }}
              href={item.href}
              aria-label={item.label}
              aria-current={props.path === item.path ? "page" : undefined}
              title={item.label}
            >
              <StudioGlyph name={item.name} />
            </A>
          )}
        </For>
      </nav>
    </aside>
  )
}
