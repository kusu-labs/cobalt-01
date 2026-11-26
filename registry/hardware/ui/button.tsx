import * as React from "react"
import { Button as SdkButton } from "@ui-sdk/react/button"

type Tone = "primary" | "secondary"

// A key. The button element never moves, so its whole area takes presses;
// the label sits on a face part that the skin raises, lights and sinks
// (COBALT-01's B-04, docs/references/button-wall.md in the project). Under
// the COBALT-01 skin, tone="primary" is the large hero key.
function Button({
  tone = "secondary",
  round,
  children,
  ...props
}: React.ComponentProps<typeof SdkButton> & { tone?: Tone; round?: boolean }) {
  return (
    <SdkButton data-kit="button" data-tone={tone} data-shape={round ? "round" : undefined} {...props}>
      {(state) => <span data-kit="button-face">{typeof children === "function" ? children(state) : children}</span>}
    </SdkButton>
  )
}

export { Button }
