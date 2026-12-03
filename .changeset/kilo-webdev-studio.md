---
"@kilocode/kilo-console": minor
---

Add **WebDev Studio** to the Kilo Console at `/webdev`: a Manus-style five-tab workspace (Preview, Code, Database, Secrets, Deploy) backed by a local Bun API server. Preview renders the project's files live in an iframe; the Code tab edits and saves files through the API; the Database tab supports Supabase/Neon/D1/Postgres providers, schema editing, 1-click snapshots and rollback, and honest live row viewing over a real Postgres connection; the Secrets tab stores values in an AES-256-GCM vault with masked previews and bulk `.env` migration; the Deploy tab ships Netlify-first (using the user's own `netlify_token` secret) plus offline static snapshots. Every action emits quest events (deploy, snapshot rollback, secrets migration) into the shared Quest Center economy. Run `bun run --cwd packages/kilo-console dev:webdev` alongside the console dev server.
