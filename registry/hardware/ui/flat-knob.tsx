import * as React from "react"
import { haptic } from "@/registry/hardware/lib/haptics"
import { NumberInput, NumberInputControl, NumberInputScrubArea } from "@ui-sdk/react/number-input"

// A knob: a brushed cap inside a bezel, a notch that points at the value,
// and an arc of 43 dashes over a 270deg sweep, lit up to the value. As in
// SPEC-01's flat knob, the cap never turns, so its sheen and bevel are
// painted once; only the notch and the arc follow the value. Drag the dial
// up or down, or type in the readout, which the number input handles.
//
// Geometry is Paper's (COBALT-01's B-01, `Core · Holo pilot · v5 · 3D`), in
// the drawing's 360-unit square: dashes from radius 134 to 159, the notch
// from 91.5 to 111, every point to one decimal place.
const dashes = 42
const sweep = 270
const litDashes = (value: number) => Math.floor((value * dashes) / 100) + 1

const point = (radius: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180
  return `${(180 + radius * Math.sin(a)).toFixed(1)} ${(180 - radius * Math.cos(a)).toFixed(1)}`
}
const angleOf = (value: number) => -sweep / 2 + (value / 100) * sweep
const dash = (i: number) => {
  const angle = -sweep / 2 + (i * sweep) / dashes
  return `M${point(134, angle)} L${point(159, angle)}`
}
const allDashes = Array.from({ length: dashes + 1 }, (_, i) => dash(i))

function KnobArc({ value }: { value: number }) {
  const lit = litDashes(value)
  return (
    <svg data-kit="knob-ticks" width="168" height="168" viewBox="0 0 360 360" aria-hidden>
      <path data-lit="" d={allDashes.slice(0, lit).join(" ")} />
      <path d={allDashes.slice(lit).join(" ")} />
    </svg>
  )
}

function KnobNotch({ value }: { value: number }) {
  const angle = angleOf(value)
  const d = `M${point(91.5, angle)} L${point(111, angle)}`
  return (
    <svg data-kit="knob-notch" width="168" height="168" viewBox="0 0 360 360" aria-hidden>
      <path data-light="" d={d} transform="translate(2.2 2.2)" />
      <path d={d} />
    </svg>
  )
}

function FlatKnob({
  label,
  color,
  value: controlled,
  defaultValue = 0,
  onValueChange,
  disabled,
}: {
  label: string
  /** SPEC-01's key colour; the COBALT-01 skin ignores it. */
  color?: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  disabled?: boolean
}) {
  const [stored, setStored] = React.useState<number | null>(defaultValue)
  const value = controlled ?? stored ?? 0
  const setValue = (next: number | null) => {
    setStored(next)
    if (next === null) return
    // A detent each time another dash lights or goes out.
    if (litDashes(value) !== litDashes(next)) haptic("selection")
    onValueChange?.(next)
  }
  return (
    <NumberInput min={0} max={100} value={value} onValueChange={setValue} disabled={disabled}>
      <div data-kit="knob" data-color={color}>
        <NumberInputScrubArea data-kit="knob-dial" orientation="vertical" pixelsPerStep={2}>
          <KnobArc value={value} />
          <span data-kit="knob-bezel" />
          <span data-kit="knob-cap" />
          <KnobNotch value={value} />
        </NumberInputScrubArea>
        <div data-kit="knob-readout-row">
          <NumberInputControl data-kit="knob-readout" aria-label={label} />
          <span data-kit="label">{label}</span>
        </div>
      </div>
    </NumberInput>
  )
}

export { FlatKnob }
