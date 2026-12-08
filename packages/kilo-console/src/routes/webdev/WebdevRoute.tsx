import { createResource, createSignal, For, Show, type Component } from "solid-js"
import { Button } from "@kilocode/kilo-web-ui/button"
import { Card } from "@kilocode/kilo-web-ui/card"
import { A } from "@solidjs/router"
import "../../styles/webdev.css"

type ProjectInfo = { id: string; name: string; createdAt: number; files: number; bytes: number }
type TreeEntry = { path: string; size: number }
type SecretMasked = { name: string; masked: string; updatedAt: number }
type DbState = {
  provider: string
  connected: boolean
  connSecret?: string
  schemaFile: string
  snapshots: { id: string; at: number; note: string; bytes: number }[]
}
type DbPayload = { state: DbState; providers: { id: string; label: string; note: string; secret: string }[]; schema: string }
type DeployEntry = { id: string; target: string; at: number; status: string; url?: string; log: string[] }
type EventRow = { type: string; at: number; data?: Record<string, string | number | boolean> }

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  const data = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new Error(data.error ?? `${res.status} ${res.statusText}`)
  return data
}

const jsonInit = (payload: unknown, method: string): RequestInit => ({
  method,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(payload ?? {}),
})

const post = <T,>(url: string, payload?: unknown) => api<T>(url, jsonInit(payload, "POST"))
const put = <T,>(url: string, payload?: unknown) => api<T>(url, jsonInit(payload, "PUT"))
const del = <T,>(url: string) => api<T>(url, { method: "DELETE" })

const TABS = ["preview", "code", "database", "secrets", "deploy"] as const
type Tab = (typeof TABS)[number]

export const WebdevRoute: Component = () => {
  const [tab, setTab] = createSignal<Tab>("preview")
  const [projectId, setProjectId] = createSignal<string | null>(null)
  const [notice, setNotice] = createSignal<{ text: string; bad?: boolean } | null>(null)
  const [reload, setReload] = createSignal(0)

  async function run(action: () => Promise<string>): Promise<void> {
    try {
      const text = await action()
      setNotice({ text })
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : String(err), bad: true })
    } finally {
      setReload(Date.now())
    }
  }

  const [projects] = createResource(reload, () => api<ProjectInfo[]>("/api/webdev/projects"))
  const [project] = createResource(() => [projectId(), reload()], async ([id]) =>
    id ? api<{ id: string; name: string; tree: TreeEntry[] }>(`/api/webdev/projects/${id}`) : { id: "", name: "", tree: [] },
  )

  function createApp(event: SubmitEvent) {
    event.preventDefault()
    const form = new FormData(event.target as HTMLFormElement)
    const name = String(form.get("name") ?? "").trim()
    void run(async () => {
      const created = await post<ProjectInfo>("/api/webdev/projects", { name })
      setProjectId(created.id)
      ;(event.target as HTMLFormElement).reset()
      return `project "${created.name}" created with starter files — open the Preview tab`
    })
  }

  function PreviewTab() {
    return (
      <Card class="webdev-panel">
        <div class="webdev-toolbar">
          <span>Live preview — served by the WebDev API straight from the project files.</span>
          <Button size="sm" variant="outline" onClick={() => setReload(Date.now())}>
            Reload
          </Button>
        </div>
        <iframe class="webdev-frame" title="preview" src={`/preview/${projectId()}/?t=${reload()}`} />
      </Card>
    )
  }

  function CodeTab() {
    const [file, setFile] = createSignal<string | null>(null)
    const [content, setContent] = createSignal("")
    const [dirty, setDirty] = createSignal(false)

    async function open(path: string) {
      setFile(path)
      const data = await api<{ content: string }>(`/api/webdev/projects/${projectId()}/file?path=${encodeURIComponent(path)}`)
      setContent(data.content)
      setDirty(false)
    }

    return (
      <Card class="webdev-panel">
        <div class="webdev-code">
          <ul class="webdev-tree">
            <For each={project()?.tree ?? []}>
              {(item) => (
                <li class={file() == item.path ? "on" : ""}>
                  <button
                    onClick={() => {
                      void open(item.path).catch((err) => setNotice({ text: String(err), bad: true }))
                    }}
                  >
                    {item.path}
                    <span>{item.size}B</span>
                  </button>
                </li>
              )}
            </For>
          </ul>
          <div class="webdev-editor">
            <Show when={file()} fallback={<p class="webdev-empty">Pick a file from the tree.</p>}>
              <textarea
                spellcheck={false}
                value={content()}
                onInput={(event) => {
                  setContent(event.currentTarget.value)
                  setDirty(true)
                }}
              />
              <div class="webdev-toolbar">
                <span>
                  {file()} {dirty() ? "• unsaved" : ""}
                </span>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    run(async () => {
                      await put(`/api/webdev/projects/${projectId()}/file`, { path: file(), content: content() })
                      setDirty(false)
                      return `${file()} saved — preview re-rendered`
                    })
                  }
                >
                  Save
                </Button>
              </div>
            </Show>
          </div>
        </div>
      </Card>
    )
  }

  function DatabaseTab() {
    const [data] = createResource(reload, () => api<DbPayload>(`/api/webdev/projects/${projectId()}/db`))
    const [schema, setSchema] = createSignal<string | null>(null)
    const [rows, setRows] = createSignal<
      { ok: true; columns: string[]; rows: Record<string, unknown>[] } | { ok: false; why: string } | null
    >(null)
    const [table, setTable] = createSignal("")

    const state = () => data()?.state
    const schemaText = () => schema() ?? data()?.schema ?? ""

    return (
      <Card class="webdev-panel">
        <div class="webdev-grid2">
          <section>
            <h3>Provider</h3>
            <p class="webdev-sub">
              {state()?.connected
                ? `connected via secret "${state()?.connSecret}" (${state()?.provider})`
                : "not connected — pick a provider, store its connection secret in the vault, then connect"}
            </p>
            <div class="webdev-providers">
              <For each={data()?.providers ?? []}>
                {(item) => (
                  <button
                    class="webdev-chip"
                    onClick={() =>
                      run(async () => {
                        await post(`/api/webdev/projects/${projectId()}/db/connect`, { provider: item.id, secret: item.secret })
                        return `${item.label} selected — ensure secret "${item.secret}" exists in the Secrets tab`
                      })
                    }
                  >
                    {item.label}
                    <span>{item.note}</span>
                  </button>
                )}
              </For>
            </div>
            <Show when={state()?.connected}>
              <div class="webdev-toolbar">
                <input placeholder="table name (e.g. users)" value={table()} onInput={(e) => setTable(e.currentTarget.value)} />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    run(async () => {
                      const out = await api<{ ok: boolean; why?: string }>(
                        `/api/webdev/projects/${projectId()}/db/rows?table=${encodeURIComponent(table())}`,
                      )
                      setRows(
                        out.ok
                          ? (out as { ok: true; columns: string[]; rows: Record<string, unknown>[] })
                          : { ok: false, why: out.why ?? "failed" },
                      )
                      return out.ok ? `${table()} rows loaded` : (out.why ?? "query failed")
                    })
                  }
                >
                  Load rows
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    run(async () => {
                      await post(`/api/webdev/projects/${projectId()}/db/disconnect`)
                      setRows(null)
                      return "disconnected"
                    })
                  }
                >
                  Disconnect
                </Button>
              </div>
              <Show when={rows()}>
                {(out) => (
                  <Show when={out().ok} fallback={<p class="webdev-sub bad">{(out() as { ok: false; why: string }).why}</p>}>
                    <table class="webdev-table">
                      <thead>
                        <tr>
                          <For each={(out() as { ok: true; columns: string[] }).columns}>{(col) => <th>{col}</th>}</For>
                        </tr>
                      </thead>
                      <tbody>
                        <For each={(out() as { ok: true; rows: Record<string, unknown>[] }).rows.slice(0, 20)}>
                          {(row) => (
                            <tr>
                              <For each={Object.values(row)}>{(cell) => <td>{String(cell)}</td>}</For>
                            </tr>
                          )}
                        </For>
                      </tbody>
                    </table>
                  </Show>
                )}
              </Show>
            </Show>
          </section>
          <section>
            <h3>Schema ({state()?.schemaFile ?? "db/schema.sql"})</h3>
            <textarea class="webdev-schema" spellcheck={false} value={schemaText()} onInput={(e) => setSchema(e.currentTarget.value)} />
            <div class="webdev-toolbar">
              <Button
                size="sm"
                variant="primary"
                onClick={() =>
                  run(async () => {
                    await put(`/api/webdev/projects/${projectId()}/db/schema`, { content: schemaText() })
                    return "schema saved"
                  })
                }
              >
                Save schema
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  run(async () => {
                    const snap = await post<{ id: string }>(`/api/webdev/projects/${projectId()}/db/snapshots`, { note: "manual" })
                    return `snapshot ${snap.id} created`
                  })
                }
              >
                Snapshot
              </Button>
            </div>
            <h4>Snapshots — 1-click branch & rollback</h4>
            <ul class="webdev-list">
              <For each={state()?.snapshots.slice().reverse() ?? []}>
                {(snap) => (
                  <li>
                    <span>
                      {snap.id} · {new Date(snap.at).toLocaleTimeString()} · {snap.bytes}B
                    </span>
                    <Button
                      size="xs"
                      variant="destructive"
                      onClick={() =>
                        run(async () => {
                          await post(`/api/webdev/projects/${projectId()}/db/snapshots/${snap.id}/rollback`)
                          return `schema rolled back to ${snap.id}`
                        })
                      }
                    >
                      Rollback
                    </Button>
                  </li>
                )}
              </For>
            </ul>
          </section>
        </div>
      </Card>
    )
  }

  function SecretsTab() {
    const [secrets] = createResource(reload, () => api<SecretMasked[]>(`/api/webdev/projects/${projectId()}/secrets`))
    const [env, setEnv] = createSignal("")

    return (
      <Card class="webdev-panel">
        <div class="webdev-grid2">
          <section>
            <h3>Vault ({secrets()?.length ?? 0})</h3>
            <p class="webdev-sub">AES-256-GCM encrypted at rest — only masked previews ever reach the UI.</p>
            <ul class="webdev-list">
              <For each={secrets() ?? []}>
                {(item) => (
                  <li>
                    <code>{item.name}</code>
                    <span class="webdev-mask">{item.masked}</span>
                    <Button
                      size="xs"
                      variant="destructive"
                      onClick={() =>
                        run(async () => {
                          await del(`/api/webdev/projects/${projectId()}/secrets/${encodeURIComponent(item.name)}`)
                          return `${item.name} removed`
                        })
                      }
                    >
                      Delete
                    </Button>
                  </li>
                )}
              </For>
            </ul>
            <form
              class="webdev-create"
              onSubmit={(event) => {
                event.preventDefault()
                const form = new FormData(event.target as HTMLFormElement)
                const name = String(form.get("name") ?? "").trim()
                const value = String(form.get("value") ?? "")
                void run(async () => {
                  await put(`/api/webdev/projects/${projectId()}/secrets/${encodeURIComponent(name)}`, { value })
                  ;(event.target as HTMLFormElement).reset()
                  return `${name} stored`
                })
              }}
            >
              <input name="name" placeholder="SECRET_NAME" required />
              <input name="value" type="password" placeholder="value" required />
              <Button type="submit" size="sm" variant="primary">
                Add
              </Button>
            </form>
          </section>
          <section>
            <h3>Import .env (Vault Keeper)</h3>
            <p class="webdev-sub">
              Paste plaintext .env content — it is encrypted into the vault so the plaintext file can be deleted.
            </p>
            <textarea
              class="webdev-schema"
              spellcheck={false}
              placeholder={"DATABASE_URL=postgres://…\nNETLIFY_TOKEN=nfp_…"}
              value={env()}
              onInput={(e) => setEnv(e.currentTarget.value)}
            />
            <div class="webdev-toolbar">
              <Button
                size="sm"
                variant="primary"
                onClick={() =>
                  run(async () => {
                    const out = await post<{ moved: number }>(`/api/webdev/projects/${projectId()}/secrets/import`, { env: env() })
                    setEnv("")
                    return `${out.moved} secret(s) migrated into the vault — delete the plaintext .env now`
                  })
                }
              >
                Migrate
              </Button>
            </div>
          </section>
        </div>
      </Card>
    )
  }

  function DeployTab() {
    const [state] = createResource(reload, () =>
      api<{ entries: DeployEntry[] }>(`/api/webdev/projects/${projectId()}/deploys`),
    )
    const [target, setTarget] = createSignal<"static" | "netlify">("static")

    return (
      <Card class="webdev-panel">
        <h3>Deploy — Netlify first</h3>
        <p class="webdev-sub">
          Static deploys freeze a copy served by the preview API. Netlify deploys use <strong>your own</strong> token
          stored as the <code>netlify_token</code> secret — tokens are never shared between users.
        </p>
        <div class="webdev-toolbar">
          <select class="webdev-select" value={target()} onChange={(e) => setTarget(e.currentTarget.value as "static" | "netlify")}>
            <option value="static">Static (local snapshot)</option>
            <option value="netlify">Netlify (live URL)</option>
          </select>
          <Button
            size="sm"
            variant="primary"
            onClick={() =>
              run(async () => {
                const out = await post<{ entry: DeployEntry }>(`/api/webdev/projects/${projectId()}/deploys`, { target: target() })
                if (out.entry.status != "success") throw new Error(out.entry.log.at(-1) ?? "deploy failed")
                return out.entry.target == "netlify" ? `live at ${out.entry.url}` : `frozen at ${out.entry.url}`
              })
            }
          >
            Deploy now
          </Button>
        </div>
        <ul class="webdev-list">
          <For each={state()?.entries.slice().reverse() ?? []}>
            {(item) => (
              <li>
                <span class={item.status == "success" ? "ok" : "bad"}>
                  {item.status == "success" ? "✓" : "✗"} {item.target} · {new Date(item.at).toLocaleTimeString()}
                  <Show when={item.url}>
                    {" "}
                    <a href={item.url?.startsWith("/") ? item.url : `https://${item.url}`} target="_blank" rel="noreferrer">
                      {item.url}
                    </a>
                  </Show>
                </span>
                <details>
                  <summary>log</summary>
                  <pre>{item.log.join("\n")}</pre>
                </details>
              </li>
            )}
          </For>
        </ul>
        <details class="webdev-events">
          <summary>quest event trail</summary>
          <EventList />
        </details>
      </Card>
    )
  }

  function EventList() {
    const [events] = createResource(reload, () => api<EventRow[]>(`/api/webdev/projects/${projectId()}/events`))
    return (
      <ul class="webdev-list">
        <For each={events() ?? []}>
          {(row) => (
            <li>
              <span>
                {row.type} · {new Date(row.at).toLocaleTimeString()}
                <Show when={row.data}> · {JSON.stringify(row.data)}</Show>
              </span>
            </li>
          )}
        </For>
      </ul>
    )
  }

  return (
    <div class="webdev">
      <header class="webdev-head">
        <div>
          <h1>WebDev Studio</h1>
          <p class="webdev-sub">
            Manus-style fullstack workspace — starter apps, live preview, secrets vault, DB snapshots, one-click
            deploys. <A href="/projects">← Console</A>
          </p>
        </div>
        <form class="webdev-create" onSubmit={createApp}>
          <input name="name" placeholder="new app name…" required />
          <Button type="submit" size="sm" variant="primary">
            Create
          </Button>
        </form>
      </header>

      <Show when={notice()}>{(item) => <div class={`webdev-notice${item().bad ? " bad" : ""}`}>{item().text}</div>}</Show>

      <div class="webdev-projects">
        <For each={projects() ?? []}>
          {(item) => (
            <button
              class={`webdev-chip${projectId() == item.id ? " on" : ""}`}
              onClick={() => {
                setProjectId(item.id)
                setNotice(null)
              }}
            >
              {item.name}
              <span>{item.files} files</span>
            </button>
          )}
        </For>
      </div>

      <Show when={projectId()} fallback={<div class="webdev-empty">Create or pick a project to open the workspace.</div>}>
        <nav class="webdev-tabs">
          <For each={[...TABS]}>
            {(item) => (
              <button class={tab() == item ? "on" : ""} onClick={() => setTab(item)}>
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            )}
          </For>
        </nav>
        <Show when={tab() == "preview"}>
          <PreviewTab />
        </Show>
        <Show when={tab() == "code"}>
          <CodeTab />
        </Show>
        <Show when={tab() == "database"}>
          <DatabaseTab />
        </Show>
        <Show when={tab() == "secrets"}>
          <SecretsTab />
        </Show>
        <Show when={tab() == "deploy"}>
          <DeployTab />
        </Show>
      </Show>
    </div>
  )
}
