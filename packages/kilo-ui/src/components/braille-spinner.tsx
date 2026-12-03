import { createSignal, onCleanup, type ComponentProps } from "solid-js"

const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]

export interface BrailleSpinnerProps extends ComponentProps<"span"> {
  interval?: number
}

export function BrailleSpinner(props: BrailleSpinnerProps) {
  const { interval = 80, class: className, classList, ...rest } = props
  const [index, setIndex] = createSignal(0)

  let timer: ReturnType<typeof setInterval>
  timer = setInterval(() => setIndex((i) => (i + 1) % FRAMES.length), interval)
  onCleanup(() => clearInterval(timer))

  return (
    <span
      {...rest}
      data-component="braille-spinner"
      class={className}
      classList={{
        ...classList,
        "kilo-braille-spinner": true,
      }}
      aria-label="loading"
    >
      {FRAMES(index())}
    </span>
  )
}
