import * as React from "react"
import { crosses, haptic } from "@/registry/hardware/lib/haptics"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Slider as SdkSlider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"

// A slider: a disc thumb on a recessed rail of 41 dashes, lit up to the
// value and white beyond it, between two end marks. The dashes the thumb
// covers are left out. Geometry is Paper's (COBALT-01's B-02): a 648 x 72
// box, the rail from 20 to 628, dashes every 14.9 from 26, to one decimal.
const dashCount = 41
const railStart = 20
const railLength = 608
const thumbSize = 42
const dashX = Array.from({ length: dashCount }, (_, i) => (26 + i * 14.9).toFixed(1))

function Scale({ share }: { share: number }) {
  const center = railStart + share * railLength
  const left = center - thumbSize / 2
  return (
    <svg data-kit="slider-scale" width="648" height="72" viewBox="0 0 648 72" aria-hidden>
      <line data-end="" x1="20" y1="22" x2="20" y2="50" />
      <line data-end="" x1="628" y1="22" x2="628" y2="50" />
      {dashX.map((x) => {
        const at = Number(x)
        if (at + 2.5 > left && at - 2.5 < left + thumbSize) return null
        return <line key={x} data-lit={at < center ? "" : undefined} x1={x} y1="28" x2={x} y2="44" />
      })}
    </svg>
  )
}

function Slider({
  label,
  value: controlled,
  defaultValue,
  min = 0,
  max = 100,
  step,
  onValueChange,
  disabled,
}: {
  label: string
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  onValueChange?: (value: number) => void
  disabled?: boolean
}) {
  const [stored, setStored] = React.useState(defaultValue ?? min)
  const value = controlled ?? stored
  // A tick each time the thumb passes a twentieth of the range.
  const detent = (max - min) / 20
  const change = (next: number) => {
    if (crosses(value - min, next - min, detent)) haptic("selection")
    setStored(next)
    onValueChange?.(next)
  }
  return (
    <Field data-kit="field" disabled={disabled}>
      <FieldLabel data-kit="label">{label}</FieldLabel>
      <SdkSlider
        data-kit="slider"
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={(next) => change(next as number)}
      >
        <SliderControl data-kit="slider-control">
          <span data-kit="slider-recess" aria-hidden />
          <Scale share={(value - min) / (max - min)} />
          <SliderTrack data-kit="slider-track">
            <SliderThumb data-kit="slider-thumb" aria-label={label} />
          </SliderTrack>
        </SliderControl>
      </SdkSlider>
    </Field>
  )
}

export { Slider }
