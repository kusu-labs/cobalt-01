import * as React from "react"
import { haptic } from "@/registry/hardware/lib/haptics"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control"

// A row of positions in a recessed track, with a ribbed key that slides to
// the chosen one and a lamp and number under each. Drag the key across:
// it follows the pointer, the position under it is chosen as it passes,
// and it snaps into place on release. A press without movement is left to
// the position's own click (SPEC-01's segmented control).
//
// Geometry is Paper's (COBALT-01's B-07): positions 130 px apart; the key
// rests 0.4 px into each. cobalt-segmented.css places the still parts.
const pitch = 130
const keyInset = 0.4
const keyHalf = 118.5 / 2

const px = (n: number) => `${Number(n.toFixed(3))}px`

function Segmented({
  label,
  options,
  value: controlled,
  defaultValue,
  onValueChange,
  disabled,
}: {
  label: string
  options: string[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
}) {
  const [stored, setStored] = React.useState(defaultValue ?? options[0] ?? "")
  const value = controlled ?? stored
  const index = Math.max(0, options.indexOf(value))
  const [drag, setDrag] = React.useState<number | null>(null)
  // The position being pressed. UI SDK takes the press, so :active never
  // matches; the slot sinks from this instead.
  const [pressed, setPressed] = React.useState<number | null>(null)
  const pointer = React.useRef<{ x: number; id: number; moved: boolean } | null>(null)
  const select = (next: string) => {
    setStored(next)
    if (next === value) return
    haptic("selection")
    onValueChange?.(next)
  }

  // The key's centre follows the pointer; the position under the pointer
  // is chosen.
  const follow = (root: HTMLElement, clientX: number) => {
    const x = clientX - root.getBoundingClientRect().left
    const last = options.length - 1
    setDrag(Math.min(last, Math.max(0, (x - keyInset - keyHalf) / pitch)))
    select(options[Math.min(last, Math.max(0, Math.floor(x / pitch)))])
  }

  return (
    <Field
      data-kit="field"
      disabled={disabled}
      // Paper draws four positions; each more or fewer changes the track by one pitch.
      style={{ "--extra": px((options.length - 4) * pitch) } as React.CSSProperties}
    >
      <FieldLabel data-kit="label">{label}</FieldLabel>
      <SegmentedControl
        data-kit="segmented"
        data-dragging={drag !== null || undefined}
        value={value}
        disabled={disabled}
        onValueChange={(next) => next && select(next)}
        onPointerDown={(event) => {
          if (event.button !== 0 || disabled) return
          pointer.current = { x: event.clientX, id: event.pointerId, moved: false }
        }}
        onPointerMove={(event) => {
          const current = pointer.current
          if (!current || current.id !== event.pointerId) return
          const root = event.currentTarget
          if (!current.moved) {
            if (Math.abs(event.clientX - current.x) < 4) return
            current.moved = true
            root.setPointerCapture(event.pointerId)
          }
          follow(root, event.clientX)
        }}
        onPointerUp={(event) => {
          if (pointer.current?.moved) event.currentTarget.releasePointerCapture(event.pointerId)
          pointer.current = null
          setDrag(null)
          setPressed(null)
        }}
        onPointerCancel={() => {
          pointer.current = null
          setDrag(null)
          setPressed(null)
        }}
      >
        <span data-kit="segmented-track" aria-hidden />
        {options.map((option, i) => (
          <i
            key={option}
            data-kit="segmented-slot"
            data-pressed={(pressed === i && drag === null && i !== index) || undefined}
            aria-hidden
            style={{ left: px(keyInset + i * pitch) }}
          />
        ))}
        {options.slice(1).map((option, i) => (
          <i key={option} data-kit="segmented-divider" aria-hidden style={{ left: px(125 + i * pitch) }} />
        ))}
        <SegmentedControlIndicator data-kit="segmented-indicator" style={{ left: px(keyInset + (drag ?? index) * pitch) }}>
          <i />
          <i />
          <i />
        </SegmentedControlIndicator>
        {options.map((option, i) => (
          <SegmentedControlItem
            key={option}
            value={option}
            data-kit="segment"
            style={{ left: px(i * pitch) }}
            onPointerDown={(event) => event.button === 0 && !disabled && setPressed(i)}
            onPointerLeave={() => setPressed(null)}
          >
            <span data-kit="led" aria-hidden />
            <span data-kit="segment-label">{option}</span>
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </Field>
  )
}

export { Segmented }
