import { type ComponentProps } from "solid-js"

// 8-step fill from sliver to full.
const FILL = ["▏", "▎", "▍", "▌", "▋", "▊", "▉", "█"]
// State markers: idle, running, active, step, sub-step, command.
const MARKER = { idle: "○", running: "◉", active: "●", step: "▸", sub: "↳", cmd: "⌘" }

export interface ProgressBarProps extends ComponentProps<"span"> {
  value?: number
  goal?: number
  width?: number
  state?: keyof typeof MARKER
  label?: string
}

export function ProgressBar(props: ProgressBarProps) {
  const { value = 0, goal = 1, width = 12, state, label, class: className, classList, ...rest } = props
  const ratio = goal > 0 ? Math.max(0, Math.min(1, value / goal)) : 0
  const fillCount = Math.round(ratio * width)
  const remainder = ratio * width - fillCount
  const partialIndex = remainder > 0 ? Math.min(7, Math.round(remainder * 8)) : -1
  const marker = state == null ? "" : MARKER[state] + " "

  const bars: string[] = []
  for (let i = 0; i < fillCount; i++) bars.push(FILL[7])
  if (partialIndex >= 0) bars.push(FILL[partialIndex])
  for (let i = bars.length; i < width; i++) bars.push("░")

  return (
    <span
      {...rest}
      data-component="progress-bar"
      class={className}
      classList={{
        ...classList,
        "kilo-progress-bar": true,
      }}
      aria-label={label ?? "progress"}
    >
      {marker}{bars.join("")} {Math.round(ratio * 100)}%
    </span>
  )
}
