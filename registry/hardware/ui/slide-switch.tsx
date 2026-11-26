import * as React from "react"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { haptic } from "@/registry/hardware/lib/haptics"
import { Radio, RadioGroup } from "@ui-sdk/react/radio"

// A multi-position slide switch, like a radio's band selector or a pedal's
// three-way switch: a slot with a detent per option, each labeled, and a
// ribbed lever that snaps to the chosen one. Click a position, use the
// arrow keys, or drag the lever along the slot. For a few short options set
// once; it's a radio group underneath, so each position has its name
// (SPEC-01's slide switch).
//
// Geometry is Paper's (COBALT-01's B-06), measured from the top left of the
// switch's name: detents 54.4 px apart down a vertical slot, 102.4 px
// apart along a horizontal one. cobalt-slide-switch.css places the still
// parts; the lever and the detents follow the position here.
const layout = {
  vertical: { pitch: 54.4, first: 57, lever: 42.2, mark: 56.2 },
  horizontal: { pitch: 102.4, first: 50.4, lever: 36.8, mark: 49.6 },
} as const

const px = (n: number) => `${Number(n.toFixed(3))}px`

function SlideSwitch({
  label,
  options,
  value: controlled,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  side = "end",
  disabled,
}: {
  label: string
  options: string[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  orientation?: "horizontal" | "vertical"
  /** Which side of the slot the labels print on: below or right ("end"),
   *  above or left ("start"). */
  side?: "start" | "end"
  disabled?: boolean
}) {
  const [stored, setStored] = React.useState(defaultValue ?? options[0])
  const value = controlled ?? stored
  const index = Math.max(0, options.indexOf(value))
  const [drag, setDrag] = React.useState<number | null>(null)
  const root = React.useRef<HTMLDivElement>(null)
  const g = layout[orientation]
  // A tick at each detent the lever reaches, clicked or dragged.
  const choose = (next: string) => {
    setStored(next)
    if (next === value) return
    haptic("selection")
    onValueChange?.(next)
  }
  // Where the pointer is along the slot, in positions: 0 at the first
  // detent, n - 1 at the last.
  const at = (event: React.PointerEvent<HTMLElement>) => {
    const box = root.current!.getBoundingClientRect()
    const along = orientation === "vertical" ? event.clientY - box.top : event.clientX - box.left
    return Math.min(options.length - 1, Math.max(0, (along - g.first) / g.pitch))
  }
  const pos = drag ?? index
  const shown = Math.round(pos)
  return (
    <Field data-kit="field" disabled={disabled}>
      <div
        ref={root}
        data-kit="slide-switch-frame"
        data-orientation={orientation}
        data-side={side}
        // Paper draws three positions; each more lengthens the slot by one pitch.
        style={{ "--extra": px((options.length - 3) * g.pitch) } as React.CSSProperties}
      >
        <FieldLabel data-kit="label">{label}</FieldLabel>
        <span data-kit="slide-switch-slot" aria-hidden />
        {options.map((option, i) => (
          <i
            key={option}
            data-kit="slide-switch-mark"
            data-lit={i === shown || undefined}
            aria-hidden
            style={orientation === "vertical" ? { top: px(g.mark + i * g.pitch) } : { left: px(g.mark + i * g.pitch) }}
          />
        ))}
        <RadioGroup
          data-kit="slide-switch"
          data-orientation={orientation}
          data-dragging={drag !== null || undefined}
          value={options[shown]}
          disabled={disabled}
          onValueChange={(next) => next && choose(String(next))}
          onPointerDown={(event) => {
            if (event.button !== 0 || disabled) return
            event.currentTarget.setPointerCapture(event.pointerId)
            setDrag(at(event))
          }}
          onPointerMove={(event) => {
            if (drag === null) return
            const next = at(event)
            setDrag(next)
            choose(options[Math.round(next)])
          }}
          onPointerUp={(event) => {
            if (drag === null) return
            choose(options[Math.round(at(event))])
            setDrag(null)
          }}
          onPointerCancel={() => setDrag(null)}
        >
          <span
            data-kit="slide-switch-lever"
            aria-hidden
            style={orientation === "vertical" ? { top: px(g.lever + pos * g.pitch) } : { left: px(g.lever + pos * g.pitch) }}
          >
            <i />
            <i />
            <i />
          </span>
          {options.map((option, i) => (
            <Radio
              key={option}
              value={option}
              data-kit="slide-switch-stop"
              style={orientation === "vertical" ? { top: px(48 + i * g.pitch) } : { left: px(3.3 + i * g.pitch) }}
            >
              {option}
            </Radio>
          ))}
        </RadioGroup>
      </div>
    </Field>
  )
}

export { SlideSwitch }
