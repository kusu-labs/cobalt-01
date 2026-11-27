import * as React from "react"
import { useCompact } from "@/registry/hardware/lib/compact"
import { crosses, haptic } from "@/registry/hardware/lib/haptics"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Slider as SdkSlider, SliderControl, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"

// A slider: a disc thumb on a recessed rail of dashes, lit up to the value
// and white beyond it, between two end marks. The dashes the thumb covers are
// left out. Desktop geometry is Paper's `Core · Holo pilot · v5 · 3D` (648 px,
// 41 dashes); compact geometry is `Core · Holo pilot · phone · v1` (356 px,
// 22 dashes).
const railStart = 20
const thumbSize = 42
const scales = {
  desktop: {
    width: 648,
    railLength: 608,
    railEnd: 628,
    dashes: Array.from({ length: 41 }, (_, i) => (26 + i * 14.9).toFixed(1)),
  },
  compact: {
    width: 356,
    railLength: 316,
    railEnd: 336,
    dashes: Array.from({ length: 22 }, (_, i) => (26 + i * (304 / 21)).toFixed(2)),
  },
} as const

function Scale({ share, compact }: { share: number; compact: boolean }) {
  const g = compact ? scales.compact : scales.desktop
  const center = railStart + share * g.railLength
  const left = center - thumbSize / 2
  return (
    <svg data-kit="slider-scale" width={g.width} height="72" viewBox={`0 0 ${g.width} 72`} aria-hidden>
      <line data-end="" x1={railStart} y1="22" x2={railStart} y2="50" />
      <line data-end="" x1={g.railEnd} y1="22" x2={g.railEnd} y2="50" />
      {g.dashes.map((x) => {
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
  compact: compactProp,
}: {
  label: string
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  onValueChange?: (value: number) => void
  disabled?: boolean
  compact?: boolean
}) {
  const compact = useCompact(compactProp)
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
    <Field data-kit="field" data-compact={compact || undefined} disabled={disabled}>
      <FieldLabel data-kit="label">{label}</FieldLabel>
      <SdkSlider
        data-kit="slider"
        data-compact={compact || undefined}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={(next) => change(next as number)}
      >
        <SliderControl data-kit="slider-control">
          <span data-kit="slider-recess" aria-hidden />
          <Scale share={(value - min) / (max - min)} compact={compact} />
          <SliderTrack data-kit="slider-track">
            <SliderThumb data-kit="slider-thumb" aria-label={label} />
          </SliderTrack>
        </SliderControl>
      </SdkSlider>
    </Field>
  )
}

export { Slider }
