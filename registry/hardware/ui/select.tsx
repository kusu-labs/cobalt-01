import * as React from "react"
import { haptic } from "@/registry/hardware/lib/haptics"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"

// A select drawn as a picker drum: the options turn past a fixed pair of
// marks, and whichever stops between them is chosen. Scroll, swipe, drag it
// with a mouse, click an option, or use the arrow keys and typing, which the
// listbox already handles (SPEC-01's wheel).
//
// The listbox scrolls rows of one pitch. What shows is painted from that
// scroll position: each visible row takes the size, leading, tracking,
// weight and fade of its slot on the drum, blended between two slots while
// the drum turns (COBALT-01's B-08, drawn in Paper; docs/references/
// select-drum.md in the project). Labels are centred by half their
// tracking, which CSS adds after the last letter.
const wheelRow = 32

// The drum's slots, from three rows above the marks (-3) to three below
// (+3), with one more each side for rows that leave. Positions are from the
// top of the well, in px.
type Slot = { top: number; size: number; leading: number; track: number; weight: number; fade: number }
const slots: Record<number, Slot> = {
  [-4]: { top: -20.93, size: 15, leading: 20, track: 0.326, weight: 400, fade: -0.371 },
  [-3]: { top: 0, size: 15, leading: 20, track: 0.326, weight: 400, fade: 0.28 },
  [-2]: { top: 33.3, size: 18.5, leading: 24, track: 0.319, weight: 400, fade: 0.6 },
  [-1]: { top: 75.8, size: 24.5, leading: 32, track: 0.174, weight: 500, fade: 1 },
  [0]: { top: 124.3, size: 35.5, leading: 44, track: 0.008, weight: 600, fade: 1 },
  [1]: { top: 183.8, size: 24, leading: 32, track: 0.147, weight: 500, fade: 1 },
  [2]: { top: 232.3, size: 21, leading: 26, track: 0.238, weight: 400, fade: 0.6 },
  [3]: { top: 273.2, size: 14.5, leading: 20, track: 0.488, weight: 400, fade: 0.28 },
  [4]: { top: 294.13, size: 14.5, leading: 20, track: 0.488, weight: 400, fade: -0.371 },
}

// The face boxes are as wide as Paper's, centred on the well; the faces'
// layer starts where Paper's drawing box does (cobalt-select.css), so each
// box's offset is the half-tracking shift alone.
const faceWidth = 640

// The side scales: 41 ticks, every fourth long, that move one tick per row.
const tickPitch = 6.625
const ticks = Array.from({ length: 41 }, (_, i) => i)
const railTop = 9.5
// One path per scale, as Paper draws it. A long tick spans the scale; a
// short one is the half nearer the drum. `shift` counts the rows turned
// since the drum first showed, which moves the long ticks up one each.
const scalePath = (side: string, shift: number) =>
  ticks
    .map((i) => {
      // Paper truncates the tick positions to two places.
      const y = Math.floor((5.42 + i * tickPitch) * 100 + 1e-6) / 100
      const long = (((i + shift) % 4) + 4) % 4 === 0
      return long ? `M0 ${y}H9.6` : side === "left" ? `M0 ${y}H4.8` : `M4.8 ${y}H9.6`
    })
    .join("")

// Halves round up, as Paper's values do; the epsilon absorbs binary and pointer
// fractions like 0.38049999 for 0.3805.
// With reduced motion, the drum jumps to a row instead of rolling there.
const glide = (): ScrollBehavior =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"

const round = (n: number, places: number) => Number((n + Math.sign(n) * 1e-6).toFixed(places))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

function faceAt(d: number) {
  if (d <= -4 || d >= 4) return null
  const from = Math.floor(d)
  const t = d - from
  const a = slots[from]
  const b = slots[from + 1]
  const near = slots[Math.round(d)]
  const size = round(mix(a.size, b.size, t), 3)
  const track = round(mix(a.track, b.track, t), 3)
  const fade = Math.max(0, round(mix(a.fade, b.fade, t), 4))
  return {
    top: round(mix(a.top, b.top, t), 3),
    left: round((size * track) / 2, 3),
    size,
    leading: round(mix(a.leading, b.leading, t), 3),
    track,
    weight: near.weight,
    fade,
    chosen: Math.round(d) === 0,
  }
}

function Select({
  label,
  options,
  defaultValue,
  value: controlled,
  onValueChange,
  disabled,
}: {
  label: string
  options: { value: string; label: string }[]
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
}) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? options[0]?.value ?? "")
  const value = controlled ?? uncontrolled
  const setValue = (next: string) => {
    if (controlled === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }
  const list = React.useRef<HTMLDivElement>(null)
  const settle = React.useRef(0)
  const drag = React.useRef<{ y: number; top: number; moved: boolean } | null>(null)
  const dragged = React.useRef(false)
  const ready = React.useRef(false)
  const fromScroll = React.useRef(false)
  const target = React.useRef<number | null>(null)
  const chosen = React.useRef(value)
  chosen.current = value
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  // The scales' long ticks rest where Paper draws them for the value the
  // drum first shows.
  const firstIndex = React.useRef(index)

  const frame = React.useRef<HTMLDivElement>(null)
  // While a drag holds the drum, it paints where the pointer puts it, which
  // scroll offsets (whole device pixels) can only approximate.
  const held = React.useRef<number | null>(null)
  const paint = () => {
    const el = list.current
    const root = frame.current
    if (!el || !root) return
    const at = held.current ?? el.scrollTop / wheelRow
    root.querySelectorAll<HTMLElement>('[data-kit="wheel-face"]').forEach((face, i) => {
      const f = faceAt(i - at)
      if (!f) {
        face.hidden = true
        return
      }
      face.hidden = false
      face.style.top = `${f.top}px`
      face.style.left = `${f.left}px`
      face.style.fontSize = `${f.size}px`
      face.style.lineHeight = `${f.leading}px`
      face.style.letterSpacing = `${f.track}em`
      face.style.fontWeight = String(f.weight)
      face.style.opacity = f.fade === 1 ? "" : String(f.fade)
      face.toggleAttribute("data-chosen", f.chosen)
    })
    // One tick per row: whole ticks move the long marks, the rest moves the
    // scale, so it shifts at most half a tick either way.
    const turned = Math.round(at)
    const rest = at - turned
    root.querySelectorAll<SVGSVGElement>('[data-kit="wheel-rail"]').forEach((rail) => {
      rail.style.top = `${round(railTop - rest * tickPitch, 3)}px`
      rail.firstElementChild!.setAttribute("d", scalePath(rail.dataset.side!, turned - firstIndex.current))
    })
  }

  React.useLayoutEffect(() => {
    const el = list.current!
    if (fromScroll.current) {
      fromScroll.current = false
      return paint()
    }
    if (Math.abs(el.scrollTop - index * wheelRow) < 1 || drag.current) {
      ready.current = true
      return paint()
    }
    target.current = index * wheelRow
    el.scrollTo({ top: target.current, behavior: ready.current ? glide() : "instant" })
    ready.current = true
    paint()
  }, [index])

  // The row between the marks is chosen as it passes, while the drum turns.
  const chooseCentered = () => {
    const el = list.current
    if (!el) return
    const option = options[Math.max(0, Math.min(options.length - 1, Math.round(el.scrollTop / wheelRow)))]
    if (option.value === chosen.current) return
    chosen.current = option.value
    haptic("selection")
    fromScroll.current = true
    setValue(option.value)
  }

  // Once the drum stops, keyboard focus joins the chosen row, so arrow keys
  // continue from there.
  const focusCentered = () => {
    const el = list.current
    if (!el || !el.contains(document.activeElement)) return
    const row = el.querySelectorAll<HTMLElement>('[role="option"]')[Math.round(el.scrollTop / wheelRow)]
    if (row && row !== document.activeElement) row.focus({ preventScroll: true })
  }

  const painting = React.useRef(0)
  const onScroll = () => {
    if (!painting.current)
      painting.current = requestAnimationFrame(() => {
        painting.current = 0
        paint()
      })
    const el = list.current!
    if (target.current !== null) {
      if (Math.abs(el.scrollTop - target.current) < 1) target.current = null
    } else chooseCentered()
    clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      target.current = null
      if (drag.current) return
      chooseCentered()
      focusCentered()
    }, 120)
  }

  // A press picks the row painted under the pointer, which is not always
  // the listbox row there, since painted rows grow toward the marks.
  const optionAt = (clientY: number) => {
    const el = list.current!
    const top = frame.current!.getBoundingClientRect().top
    const at = el.scrollTop / wheelRow
    let best: number | null = null
    options.forEach((_, i) => {
      const f = faceAt(i - at)
      if (f && f.fade > 0 && clientY >= top + f.top && clientY < top + f.top + f.leading) best = i
    })
    return best
  }

  return (
    <Field data-kit="field" disabled={disabled}>
      <FieldLabel data-kit="label">{label}</FieldLabel>
      <div
        ref={frame}
        data-kit="wheel-frame"
        // Long labels are cut at the marks; the clip is only set when needed,
        // since it changes how faded rows blend.
        data-long-labels={options.some((o) => o.label.length > 12) || undefined}
        style={{ "--wheel-row": `${wheelRow}px` } as React.CSSProperties}
      >
        {["left", "right"].map((side) => (
          <svg key={side} data-kit="wheel-rail" data-side={side} width="10" height="280" viewBox="0 0 10 280" aria-hidden>
            <path d={scalePath(side, 0)} />
          </svg>
        ))}
        <i data-kit="wheel-mark" data-side="left" aria-hidden />
        <i data-kit="wheel-mark" data-side="right" aria-hidden />
        <div data-kit="wheel-faces" aria-hidden>
          {options.map((option) => (
            <span key={option.value} data-kit="wheel-face" style={{ width: faceWidth }}>
              {option.label}
            </span>
          ))}
        </div>
        <Listbox
          ref={list}
          data-kit="wheel"
          value={value}
          disabled={disabled}
          onValueChange={(next) => next && setValue(next)}
          onScroll={onScroll}
          onPointerDown={(event) => {
            dragged.current = false
            if (event.pointerType !== "mouse" || event.button !== 0) return
            drag.current = { y: event.clientY, top: event.currentTarget.scrollTop, moved: false }
          }}
          onPointerMove={(event) => {
            const current = drag.current
            if (!current) return
            const dy = event.clientY - current.y
            const el = event.currentTarget
            if (!current.moved) {
              if (Math.abs(dy) < 3) return
              current.moved = true
              el.setPointerCapture(event.pointerId)
              el.dataset.dragging = ""
            }
            el.scrollTop = current.top - dy
            held.current = (current.top - dy) / wheelRow
            paint()
          }}
          onPointerUp={(event) => {
            const current = drag.current
            drag.current = null
            held.current = null
            if (!current?.moved) return
            const el = event.currentTarget
            delete el.dataset.dragging
            const option = options[Math.max(0, Math.min(options.length - 1, Math.round(el.scrollTop / wheelRow)))]
            el.scrollTo({ top: options.indexOf(option) * wheelRow, behavior: glide() })
            setValue(option.value)
            dragged.current = true
          }}
          onMouseDown={(event) => {
            // Focus the pressed row without scrolling; the drum rolls to it.
            const option = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]')
            if (!option) return
            event.preventDefault()
            option.focus({ preventScroll: true })
          }}
          onClickCapture={(event) => {
            if (dragged.current) {
              // WebKit sends the click to the row the drag started on.
              dragged.current = false
              event.preventDefault()
              event.stopPropagation()
              return
            }
            const i = optionAt(event.clientY)
            if (i === null || disabled) return
            event.preventDefault()
            event.stopPropagation()
            setValue(options[i].value)
          }}
          onPointerCancel={(event) => {
            // A cancelled drag lets go: snapping comes back and the drum
            // settles on the row nearest the marks.
            drag.current = null
            held.current = null
            delete event.currentTarget.dataset.dragging
            paint()
            chooseCentered()
          }}
        >
          {options.map((option) => (
            <ListboxItem key={option.value} value={option.value} data-kit="wheel-item">
              {option.label}
            </ListboxItem>
          ))}
        </Listbox>
      </div>
    </Field>
  )
}

export { Select }
