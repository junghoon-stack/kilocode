import { appendFile, mkdir, readFile } from "node:fs/promises"
import path from "path"
import type { EventRow, Recorder } from "./types"

// eslint-disable-next-line -- Recorder is re-exported for server typing
export type { Recorder }

const LOG = "events.jsonl"

// Local audit trail (JSONL) for every WebDev Studio action that also maps to
// a quest event type.
export function openEvents(root: string) {
  async function append(type: string, data?: Record<string, string | number | boolean>) {
    await mkdir(root, { recursive: true })
    const row: EventRow = { type, at: Date.now(), ...(data ? { data } : {}) }
    await appendFile(path.join(root, LOG), `${JSON.stringify(row)}\n`)
  }

  async function recent(limit = 50): Promise<EventRow[]> {
    let raw = ""
    try {
      raw = await readFile(path.join(root, LOG), "utf8")
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code == "ENOENT") return []
      throw err
    }
    return raw
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .slice(-limit)
      .map((line) => JSON.parse(line) as EventRow)
      .reverse()
  }

  return { append, recent }
}

// Quest Center economy recorder (best effort — quest failures never break a
// WebDev action). Local JSONL auditing is handled separately by openEvents.
export function questRecorder(questDir: string | undefined): Recorder | undefined {
  if (!questDir) return undefined
  return (type, data) => {
    void import("@kilocode/cli/kilocode/quest/center")
      .then(async ({ open }) => {
        const center = await open({ dir: questDir, user: "local" })
        return center.record({ type, at: center.now(), data })
      })
      .catch(() => undefined)
    return undefined
  }
}

// Combines local JSONL auditing with economy recording.
export function teeRecorder(...recorders: (Recorder | undefined)[]): Recorder {
  return (type, data) => {
    for (const recorder of recorders) {
      try {
        void Promise.resolve(recorder?.(type, data)).catch((err) => {
          console.error("recorder failed", type, err)
        })
      } catch (err) {
        console.error("recorder failed", type, err)
      }
    }
  }
}
