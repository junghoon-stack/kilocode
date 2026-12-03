export type Path =
  | "/"
  | "/gateway"
  | "/autonomous"
  | "/webdev"
  | "/codemode"
  | "/mcp-studio"
  | "/kilobots"
  | "/cli-studio"
  | "/arena"
  | "/quests"
  | "/providers"
  | "/deployments"
  | "/security"
  | "/projects"
  | "/project"
  | "/profile"
  | "/settings"

function base() {
  return (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "")
}

export function strip(input: string, prefix = base()) {
  if (!prefix || prefix === "/") return input
  if (input === prefix) return "/"
  if (input.startsWith(`${prefix}/`)) return input.slice(prefix.length)
  return input
}

export function settings(input: string, prefix = base()) {
  const route = strip(input, prefix)
  const index = route.indexOf("/settings")
  if (index > 0) return `${route.slice(0, index)}/settings`
  if (route.startsWith("/config")) return "/config"
  return "/settings"
}

export function path(input: string, prefix = base()): Path {
  const route = strip(input, prefix)
  if (route === "/" || route === "/gateway") return "/gateway"
  if (route.startsWith("/autonomous")) return "/autonomous"
  if (route.startsWith("/webdev")) return "/webdev"
  if (route.startsWith("/codemode")) return "/codemode"
  if (route.startsWith("/mcp-studio")) return "/mcp-studio"
  if (route.startsWith("/kilobots")) return "/kilobots"
  if (route.startsWith("/cli-studio")) return "/cli-studio"
  if (route.startsWith("/arena")) return "/arena"
  if (route.startsWith("/quests")) return "/quests"
  if (route.startsWith("/providers")) return "/providers"
  if (route.startsWith("/deployments")) return "/deployments"
  if (route.startsWith("/security")) return "/security"
  if (route === "/profile" || route.startsWith("/kilo/login")) return "/profile"
  if (route.startsWith("/settings") || route.startsWith("/config")) return "/settings"
  if (route.startsWith("/projects/")) return "/project"
  return "/projects"
}
