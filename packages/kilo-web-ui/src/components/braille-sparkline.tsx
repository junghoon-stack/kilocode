import { type ComponentProps } from "solid-js"

// Braille density blocks from empty to full.
const BLOCKS = ["⠀", "⣀", "⣤", "⣶", "⣿"]

function level(value: number): number {
  const clamped = Math.max(0, Math.min(1, value))
  return Math.round(clamped * (BLOCKS.length - 1))
}

export interface BrailleSparklineProps extends ComponentProps<"span"> {
  values: number[]
}

export function BrailleSparkline(props: BrailleSparklineProps) {
  const { values, class: className, classList, ...rest } = props
  return (
    <span
      {...rest}
      data-component="braille-sparkline"
      class={className}
      classList={{
        ...classList,
        "kilo-braille-sparkline": true,
      }}
      aria-label="sparkline"
    >
      {values.map((value) => BLOCKS[level(value)])}
    </span>
  )
}
