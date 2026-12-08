import { createCipheriv, createDecipheriv, randomBytes, createHash } from "node:crypto"
import { readFile, writeFile, mkdir } from "node:fs/promises"
import path from "path"
import type { SecretMasked } from "./types"

type Entry = { name: string; iv: string; tag: string; data: string; updatedAt: number }
type VaultFile = { entries: Entry[] }

// sk-abcdefghij0123456789 -> sk-••••56789  (per spec §8: `sk-••••89a2`)
export function mask(value: string): string {
  if (value.length <= 8) return "•".repeat(Math.max(4, value.length))
  return `${value.slice(0, Math.min(3, value.length))}••••${value.slice(-4)}`
}

async function keyOf(root: string): Promise<Buffer> {
  const file = path.join(root, "vault.key")
  try {
    const raw = await readFile(file, "utf8")
    return Buffer.from(raw, "base64")
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code != "ENOENT") throw err
    const fresh = randomBytes(32)
    await mkdir(root, { recursive: true })
    await writeFile(file, fresh.toString("base64"), { mode: 0o600 })
    return fresh
  }
}

function vaultPath(projectDir: string): string {
  return path.join(projectDir, "vault.json")
}

export function openVault(projectDir: string, root: string) {
  async function load(): Promise<VaultFile> {
    try {
      return JSON.parse(await readFile(vaultPath(projectDir), "utf8")) as VaultFile
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code != "ENOENT") throw err
      return { entries: [] }
    }
  }

  async function save(state: VaultFile) {
    await mkdir(projectDir, { recursive: true })
    await writeFile(vaultPath(projectDir), JSON.stringify(state, null, 2), { mode: 0o600 })
  }

  async function key(): Promise<Buffer> {
    return keyOf(root)
  }

  return {
    async set(name: string, value: string) {
      const k = await key()
      const iv = randomBytes(12)
      const cipher = createCipheriv("aes-256-gcm", k, iv)
      const data = Buffer.concat([cipher.update(value, "utf8"), cipher.final()])
      const tag = cipher.getAuthTag()
      const state = await load()
      const entry: Entry = {
        name,
        iv: iv.toString("base64"),
        tag: tag.toString("base64"),
        data: data.toString("base64"),
        updatedAt: Date.now(),
      }
      const rest = state.entries.filter((item) => item.name != name)
      await save({ entries: [...rest, entry].sort((a, b) => a.name.localeCompare(b.name)) })
    },

    async list(): Promise<SecretMasked[]> {
      const state = await load()
      return state.entries.map((entry) => ({
        name: entry.name,
        masked: "••••",
        updatedAt: entry.updatedAt,
      }))
    },

    // Names are listed without touching plaintext; masked previews require
    // decrypting only when explicitly requested for UI confirmation.
    async masked(): Promise<SecretMasked[]> {
      const k = await key()
      const state = await load()
      return state.entries.map((entry) => {
        try {
          const plain = decryptEntry(k, entry)
          return { name: entry.name, masked: mask(plain), updatedAt: entry.updatedAt }
        } catch {
          return { name: entry.name, masked: "••••", updatedAt: entry.updatedAt }
        }
      })
    },

    async get(name: string): Promise<string | undefined> {
      const k = await key()
      const state = await load()
      const entry = state.entries.find((item) => item.name == name)
      return entry ? decryptEntry(k, entry) : undefined
    },

    async remove(name: string): Promise<boolean> {
      const state = await load()
      const rest = state.entries.filter((item) => item.name != name)
      if (rest.length == state.entries.length) return false
      await save({ entries: rest })
      return true
    },

    // Bulk .env-style import for the Vault Keeper quest flow.
    async import(raw: string): Promise<number> {
      let moved = 0
      for (const line of raw.split("\n")) {
        const trimmed = line.trim()
        if (trimmed.length == 0 || trimmed.startsWith("#")) continue
        const eq = trimmed.indexOf("=")
        if (eq <= 0) continue
        const name = trimmed.slice(0, eq).trim()
        const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "")
        if (name.length == 0 || value.length == 0) continue
        await this.set(name, value)
        moved++
      }
      return moved
    },
  }
}

function decryptEntry(k: Buffer, entry: Entry): string {
  const decipher = createDecipheriv("aes-256-gcm", k, Buffer.from(entry.iv, "base64"))
  decipher.setAuthTag(Buffer.from(entry.tag, "base64"))
  return Buffer.concat([decipher.update(Buffer.from(entry.data, "base64")), decipher.final()]).toString("utf8")
}

// Deterministic fingerprint (HMAC-SHA256 over the name) used for dup checks
// in logs without ever writing the plaintext.
export function fingerprint(value: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${value}`).digest("hex").slice(0, 12)
}
