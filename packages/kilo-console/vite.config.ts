import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import solidPlugin from "vite-plugin-solid"

const emptyKatex = fileURLToPath(new URL("./src/styles/empty.css", import.meta.url))

const webdevApi = process.env.KILO_WEBDEV_API ?? "http://127.0.0.1:3019"

export default defineConfig({
  base: process.env.KILO_CONSOLE_BASE ?? "/",
  plugins: [solidPlugin()],
  server: {
    host: process.env.KILO_CONSOLE_HOST ?? "127.0.0.1",
    port: 3017,
    // Set KILO_CONSOLE_ALLOW_HOSTS=1 when the dev server is exposed through a
    // preview proxy (e.g. a remote sandbox host).
    allowedHosts: process.env.KILO_CONSOLE_ALLOW_HOSTS == "1" || undefined,
    proxy: {
      "/api/webdev": { target: webdevApi, changeOrigin: true },
      "/preview": { target: webdevApi, changeOrigin: true },
    },
  },
  resolve: {
    alias: [{ find: /^katex\/dist\/katex\.min\.css$/, replacement: emptyKatex }],
    conditions: ["browser", "solid", "module", "import"],
    dedupe: ["solid-js", "solid-js/web", "solid-js/store", "@pierre/diffs"],
  },
  build: {
    target: "esnext",
  },
  worker: {
    format: "es",
  },
})
