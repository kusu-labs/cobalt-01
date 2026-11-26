import * as React from "react"
import { haptic } from "@/registry/hardware/lib/haptics"
import { Switch as SdkSwitch, SwitchThumb } from "@ui-sdk/react/switch"

// A switch you can click or drag: a disc thumb in a lit capsule, between OFF
// and ON. Dragging, the thumb follows the pointer and settles on whichever
// side is nearer when let go; the click that follows a drag is ignored, so
// it doesn't toggle a second time (SPEC-01's switch). The whole drawing is
// the switch, so a press anywhere on it toggles; the name above labels it.
//
// Geometry is Paper's (COBALT-01's B-10): the thumb rests 73 px from the
// left when off and travels 80.8 px to on (cobalt-switch.css places it).
const travel = 80.8

function Switch({
  label,
  checked: controlled,
  defaultChecked,
  onCheckedChange,
  disabled,
}: {
  label: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
}) {
  const [stored, setStored] = React.useState(Boolean(defaultChecked))
  const checked = controlled ?? stored
  const drag = React.useRef<{ x: number; moved: boolean; from: boolean; at: number } | null>(null)
  const ignoreClick = React.useRef(false)
  // Clicked or dragged across, the switch snaps over with one firm tap.
  const set = (next: boolean) => {
    if (next !== checked) haptic("medium")
    setStored(next)
    onCheckedChange?.(next)
  }

  return (
    <label data-kit="switch-row">
      <span data-kit="label">{label}</span>
      <SdkSwitch
        data-kit="switch"
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => {
          if (ignoreClick.current) return
          set(next)
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 || disabled) return
          drag.current = { x: event.clientX, moved: false, from: checked, at: checked ? 1 : 0 }
        }}
        onPointerMove={(event) => {
          const current = drag.current
          if (!current) return
          const dx = event.clientX - current.x
          const el = event.currentTarget
          if (!current.moved) {
            if (Math.abs(dx) < 3) return
            current.moved = true
            el.setPointerCapture(event.pointerId)
            el.dataset.dragging = ""
          }
          current.at = Math.min(1, Math.max(0, (current.from ? 1 : 0) + dx / travel))
          el.style.setProperty("--switch-drag-x", `${Number((current.at * travel).toFixed(3))}px`)
        }}
        onPointerUp={(event) => {
          const current = drag.current
          drag.current = null
          if (!current?.moved) return
          const el = event.currentTarget
          delete el.dataset.dragging
          el.style.removeProperty("--switch-drag-x")
          set(current.at > 0.5)
          ignoreClick.current = true
          setTimeout(() => {
            ignoreClick.current = false
          })
        }}
        onPointerCancel={(event) => {
          // A cancelled drag puts the thumb back where it was.
          drag.current = null
          const el = event.currentTarget
          delete el.dataset.dragging
          el.style.removeProperty("--switch-drag-x")
        }}
      >
        <span data-kit="switch-caption" data-side="off" aria-hidden>
          OFF
        </span>
        <i data-kit="switch-mark" data-side="off" aria-hidden />
        <span data-kit="switch-caption" data-side="on" aria-hidden>
          ON
        </span>
        <i data-kit="switch-mark" data-side="on" aria-hidden />
        <span data-kit="switch-capsule" aria-hidden />
        <SwitchThumb data-kit="switch-thumb" />
      </SdkSwitch>
    </label>
  )
}

export { Switch }
