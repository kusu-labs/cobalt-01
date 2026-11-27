import * as React from "react"
import { bindRepeat } from "@ui-sdk/core"
import { Pagination, PaginationNext, PaginationPrevious } from "@ui-sdk/react/pagination"
import { useCompact } from "@/registry/hardware/lib/compact"
import { haptic } from "@/registry/hardware/lib/haptics"

// The step parts mark an end with aria-disabled and keep it focusable; these
// keys also take the native disabled at the ends, as they always have, so
// an end key can't be focused and the skin's :disabled look applies. (The
// parts' types allow for links, which have no disabled.)
const nativeDisabled = (disabled: boolean) => ({ disabled }) as object
// The same goes for their refs, typed for links: these keys are buttons.
const keyRef = (ref: React.RefObject<HTMLButtonElement | null>) => ref as unknown as React.Ref<HTMLAnchorElement>

// Holding a key keeps paging. A pointer press steps through core's
// bindRepeat: once on the press (a touch tap, on release), then every 80ms
// after 380ms held; the click that follows is swallowed so the part doesn't
// step again. A click with no pointer behind it (Enter, Space, a screen
// reader) is left to the part, which steps once. A press that ends without a
// click is forgotten at the next press.
function useHoldToStep(key: React.RefObject<HTMLElement | null>, step: React.RefObject<() => void>) {
  React.useEffect(() => {
    const el = key.current!
    let held = false
    const reset = () => (held = false)
    const swallow = (event: MouseEvent) => {
      if (!held) return
      held = false
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    el.addEventListener("pointerdown", reset, true)
    el.addEventListener("click", swallow, true)
    const unbind = bindRepeat(el, {
      delay: 380,
      repeat: 80,
      keys: [],
      onStep: ({ count, input }) => {
        if (input === "click") return
        held = true
        // Each repeat is felt; the press itself is felt from the press.
        if (count > 1) haptic("selection")
        step.current()
      },
    })
    return () => {
      unbind()
      el.removeEventListener("pointerdown", reset, true)
      el.removeEventListener("click", swallow, true)
    }
  }, [key, step])
}

// One page is 46 px of drag along the desktop drum, 36 px on compact phones.
const desktopSpacing = 46
const compactSpacing = 36

// COBALT-01's B-03, drawn in Paper: desktop (`Core · Holo pilot · v5 · 3D`)
// shows nine slots in a 381 px window; compact (`Core · Holo pilot · phone ·
// v1`) shows seven slots in a 238 px window so both arrows stay 44 px wide.
type Slot = { left: number; size: number; track: number; fade: number }
const desktopSlots: Record<number, Slot> = {
  [-5]: { left: 11.2, size: 16, track: -0.12, fade: 0 },
  [-4]: { left: 48.2, size: 16, track: -0.12, fade: 0.3 },
  [-3]: { left: 89.25, size: 18, track: -0.1, fade: 0.5 },
  [-2]: { left: 134.25, size: 19.5, track: -0.06, fade: 0.85 },
  [-1]: { left: 182.4, size: 22, track: -0.06, fade: 1 },
  [0]: { left: 228.6, size: 27, track: -0.04, fade: 1 },
  [1]: { left: 275.9, size: 22, track: -0.06, fade: 1 },
  [2]: { left: 322.4, size: 19.5, track: -0.06, fade: 0.85 },
  [3]: { left: 367.2, size: 18, track: -0.1, fade: 0.5 },
  [4]: { left: 407.8, size: 16, track: -0.12, fade: 0.3 },
  [5]: { left: 444.8, size: 16, track: -0.12, fade: 0 },
}
const compactSlots: Record<number, Slot> = {
  [-4]: { left: 24, size: 18, track: -0.1, fade: 0 },
  [-3]: { left: 54, size: 18, track: -0.1, fade: 0.3 },
  [-2]: { left: 86, size: 19.5, track: -0.06, fade: 0.85 },
  [-1]: { left: 120, size: 22, track: -0.06, fade: 1 },
  [0]: { left: 159, size: 27, track: -0.04, fade: 1 },
  [1]: { left: 198, size: 22, track: -0.06, fade: 1 },
  [2]: { left: 232, size: 19.5, track: -0.06, fade: 0.85 },
  [3]: { left: 264, size: 18, track: -0.1, fade: 0.3 },
  [4]: { left: 294, size: 18, track: -0.1, fade: 0 },
}
const round = (n: number, places: number) => Number((n + Math.sign(n) * 1e-6).toFixed(places))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function numberAt(d: number, compact: boolean) {
  const limit = compact ? 4 : 5
  const table = compact ? compactSlots : desktopSlots
  if (d <= -limit || d >= limit) return null
  const from = Math.floor(d)
  const t = d - from
  const a = table[from]
  const b = table[from + 1]
  const near = table[Math.round(d)]
  return {
    left: round(mix(a.left, b.left, t), 3),
    size: round(mix(a.size, b.size, t), 3),
    track: near.track,
    fade: Math.max(0, round(mix(a.fade, b.fade, t), 3)),
    current: Math.round(d) === 0,
  }
}

// The cog rulers along the drum's edges: Paper's ticks, which slide one
// tick per page as the drum turns, so every page rests on the same picture.
const desktopRulerPath = "M2.71 0V4.6M6.75 0V4.6M10.79 0V4.6M14.83 0V4.6M18.86 0V4.6M22.90 0V4.6M26.94 0V4.6M30.98 0V4.6M35.02 0V4.6M39.06 0V4.6M43.10 0V4.6M47.14 0V4.6M51.18 0V4.6M55.22 0V4.6M59.25 0V4.6M63.29 0V4.6M67.33 0V4.6M71.37 0V4.6M75.41 0V4.6M79.45 0V4.6M83.49 0V4.6M87.53 0V4.6M91.57 0V4.6M95.60 0V4.6M99.64 0V4.6M103.68 0V4.6M107.72 0V4.6M111.76 0V4.6M115.80 0V4.6M119.84 0V4.6M123.88 0V4.6M127.92 0V4.6M131.96 0V4.6M135.99 0V4.6M140.03 0V4.6M144.07 0V4.6M148.11 0V4.6M152.15 0V4.6M156.19 0V4.6M160.23 0V4.6M164.27 0V4.6M168.31 0V4.6M172.35 0V4.6M176.38 0V4.6M180.42 0V4.6M184.46 0V4.6M188.50 0V4.6M192.54 0V4.6M196.58 0V4.6M200.62 0V4.6M204.66 0V4.6M208.70 0V4.6M212.74 0V4.6M216.77 0V4.6M220.81 0V4.6M224.85 0V4.6M228.89 0V4.6M232.93 0V4.6M236.97 0V4.6M241.01 0V4.6M245.05 0V4.6M249.09 0V4.6M253.12 0V4.6M257.16 0V4.6M261.20 0V4.6M265.24 0V4.6M269.28 0V4.6M273.32 0V4.6M277.36 0V4.6M281.40 0V4.6M285.44 0V4.6M289.48 0V4.6M293.51 0V4.6M297.55 0V4.6M301.59 0V4.6M305.63 0V4.6M309.67 0V4.6M313.71 0V4.6M317.75 0V4.6M321.79 0V4.6M325.83 0V4.6M329.87 0V4.6M333.90 0V4.6M337.94 0V4.6M341.98 0V4.6M346.02 0V4.6M350.06 0V4.6M354.10 0V4.6M358.14 0V4.6M362.18 0V4.6M366.22 0V4.6M370.26 0V4.6M374.29 0V4.6M378.33 0V4.6"
const compactRulerPath = Array.from({ length: 59 }, (_, i) => `M${(119 + (i - 29) * 4.04).toFixed(2)} 0V4.6`).join("")
const tickPitch = 4.0389
const rulerShift = (turned: number) => {
  const shift = turned * tickPitch
  return shift - tickPitch * Math.round(shift / tickPitch)
}

// The step keys' chevron: a dark stroke, then a lit relief clipped in two
// halves and a soft highlight, as Paper draws it. Its paints are roles,
// set on the stops in cobalt-pagination.css.
function Chevron({ side }: { side: "prev" | "next" }) {
  const id = React.useId().replace(/:/g, "")
  const d = side === "prev" ? "M10.25 3.15 L3.4 10 L10.25 16.85" : "M3.75 3.15 L10.6 10 L3.75 16.85"
  const [a, b] = side === "prev" ? [[2.22, 4.58], [4.58, 2.22]] : [[11.78, 9.42], [9.42, 11.78]]
  return (
    <svg data-kit="page-arrow-glyph" xmlns="http://www.w3.org/2000/svg" width="14" height="20" viewBox="0 0 14 20" aria-hidden>
      <defs>
        <clipPath id={`${id}u`}>
          <rect x="-1" y="-1" width="16" height="11" />
        </clipPath>
        <linearGradient id={`${id}a`} gradientUnits="userSpaceOnUse" x1={a[0]} y1="8.82" x2={a[1]} y2="11.18">
          <stop data-paint="shade" offset="0" stopOpacity=".9" />
          <stop data-paint="shade" offset=".24" stopOpacity=".85" />
          <stop data-paint="light" offset=".44" stopOpacity={side === "prev" ? "0.38" : "0.46"} />
          <stop data-paint="bevel" offset=".57" stopOpacity={side === "prev" ? "0.82" : "0.77"} />
          <stop data-paint="bevel" offset="1" stopOpacity={side === "prev" ? "0.94" : "0.89"} />
        </linearGradient>
        <clipPath id={`${id}l`}>
          <rect x="-1" y="10" width="16" height="12" />
        </clipPath>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1={b[0]} y1="8.82" x2={b[1]} y2="11.18">
          <stop data-paint="shade" offset="0" stopOpacity=".9" />
          <stop data-paint="shade" offset=".24" stopOpacity=".85" />
          <stop data-paint="light" offset=".44" stopOpacity={side === "prev" ? "0.46" : "0.38"} />
          <stop data-paint="bevel" offset=".57" stopOpacity={side === "prev" ? "0.77" : "0.82"} />
          <stop data-paint="bevel" offset="1" stopOpacity={side === "prev" ? "0.89" : "0.94"} />
        </linearGradient>
        <radialGradient id={`${id}r`} gradientUnits="userSpaceOnUse" cx={side === "prev" ? "3.4" : "10.6"} cy="10" r="5.5">
          <stop data-paint="bevel" offset="0" stopOpacity=".91" />
          <stop data-paint="bevel" offset=".42" stopOpacity=".72" />
          <stop data-paint="bevel" offset="1" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path data-glyph="" d={d} fill="none" strokeWidth="3.9" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(.14 .34)">
        <path d={d} clipPath={`url(#${id}u)`} fill="none" stroke={`url(#${id}a)`} strokeWidth="3.35" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} clipPath={`url(#${id}l)`} fill="none" stroke={`url(#${id}b)`} strokeWidth="3.35" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d={d} transform="translate(.15 .62)" fill="none" stroke={`url(#${id}r)`} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PageWheel({
  pageCount,
  page: controlled,
  defaultPage = 1,
  onPageChange,
  label = "Page",
  disabled,
  compact: compactProp,
}: {
  pageCount: number
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  label?: string
  disabled?: boolean
  compact?: boolean
}) {
  const compact = useCompact(compactProp)
  const compactRef = React.useRef(compact)
  compactRef.current = compact
  const [stored, setStored] = React.useState(defaultPage)
  const page = controlled ?? stored
  const [center, setCenter] = React.useState(page)
  const wheel = React.useRef<HTMLDivElement>(null)
  // `center` is the page last at the center, for the tick as each one passes.
  const motion = React.useRef({ pos: page, target: page, frame: 0, last: 0, center: page })
  const drag = React.useRef<{
    x: number
    target: number
    samples: [number, number][]
    moved: boolean
  } | null>(null)
  const settle = React.useRef(0)
  const latest = React.useRef({ page, commit: (_: number) => {} })

  const clamp = (p: number) => Math.min(pageCount, Math.max(1, p))
  // Beyond the ends the drum still moves, but only a fraction as far.
  const give = (p: number) =>
    p < 1 ? 1 - (1 - p) * 0.3 : p > pageCount ? pageCount + (p - pageCount) * 0.3 : p

  const commit = (next: number) => {
    setStored(next)
    if (next !== latest.current.page) onPageChange?.(next)
  }
  latest.current = { page, commit }

  // The page the rulers rest on, so they sit where Paper draws them for the
  // page the wheel first shows.
  const firstPage = React.useRef(page)
  const paint = () => {
    const el = wheel.current
    if (!el) return
    const { pos } = motion.current
    const isCompact = compactRef.current
    for (const ruler of el.querySelectorAll<SVGSVGElement>('[data-kit="page-wheel-teeth"]')) {
      ruler.style.left = `${round(rulerShift(firstPage.current - pos), 3)}px`
    }
    for (const span of el.parentElement!.querySelectorAll<HTMLElement>("[data-n]")) {
      const n = numberAt(Number(span.dataset.n) - pos, isCompact)
      if (!n) {
        span.hidden = true
        continue
      }
      span.hidden = false
      span.style.left = `${n.left}px`
      span.style.fontSize = `${n.size}px`
      span.style.letterSpacing = `${n.track}em`
      span.style.opacity = n.fade === 1 ? "" : String(n.fade)
      span.toggleAttribute("data-current", n.current)
    }
  }

  // Eases the drum toward its target at the same rate whatever the frame
  // rate, then stops the loop once it has arrived.
  const run = () => {
    const m = motion.current
    if (m.frame) return
    m.last = performance.now()
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(64, now - m.last))
      m.last = now
      // Held, the drum stays under the finger; let go, it eases to its page.
      // Held, or with reduced motion, the drum is where it's going at once.
      if (drag.current || matchMedia("(prefers-reduced-motion: reduce)").matches) m.pos = m.target
      else m.pos += (m.target - m.pos) * (1 - Math.exp(-0.014 * dt))
      if (Math.abs(m.target - m.pos) < 0.001) m.pos = m.target
      paint()
      const rounded = Math.round(m.pos)
      // A tick as each page passes the center, as the drum turns.
      if (rounded !== m.center) {
        haptic("selection")
        m.center = rounded
      }
      setCenter((c) => (c === rounded ? c : rounded))
      if (m.pos === m.target && !drag.current) {
        m.frame = 0
        return
      }
      m.frame = requestAnimationFrame(tick)
    }
    m.frame = requestAnimationFrame(tick)
  }

  const aim = (target: number) => {
    motion.current.target = target
    run()
  }

  const goTo = (next: number) => {
    const p = clamp(next)
    aim(p)
    commit(p)
  }

  // The keys repeat from where the drum is headed, which is current between
  // renders.
  const previousKey = React.useRef<HTMLButtonElement>(null)
  const nextKey = React.useRef<HTMLButtonElement>(null)
  const stepBack = React.useRef(() => {})
  const stepOn = React.useRef(() => {})
  stepBack.current = () => goTo(Math.round(motion.current.target) - 1)
  stepOn.current = () => goTo(Math.round(motion.current.target) + 1)
  useHoldToStep(previousKey, stepBack)
  useHoldToStep(nextKey, stepOn)

  React.useLayoutEffect(paint)

  React.useEffect(() => {
    if (!drag.current && motion.current.target !== page) aim(page)
    // Only an outside change of page moves it.
  }, [page])

  // Scrolling moves the target as it goes and settles on a page once it
  // stops. React's wheel listener is passive, so it's added here to keep the
  // page from scrolling with it.
  React.useEffect(() => {
    const el = wheel.current!
    const onWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (!delta) return
      event.preventDefault()
      const m = motion.current
      const stepSpacing = compactRef.current ? compactSpacing : desktopSpacing
      m.target = give(m.target + delta / stepSpacing / 1.5)
      run()
      clearTimeout(settle.current)
      settle.current = window.setTimeout(() => {
        const p = clamp(Math.round(motion.current.target))
        motion.current.target = p
        run()
        latest.current.commit(p)
      }, 120)
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      el.removeEventListener("wheel", onWheel)
      clearTimeout(settle.current)
      cancelAnimationFrame(motion.current.frame)
    }
  }, [])

  const first = Math.max(1, center - 5)
  const last = Math.min(pageCount, center + 5)
  const numbers = Array.from({ length: last - first + 1 }, (_, i) => first + i)
  const rulerWidth = compact ? 238 : 381
  const rulerPath = compact ? compactRulerPath : desktopRulerPath
  const dragSpacing = compact ? compactSpacing : desktopSpacing

  return (
    <Pagination
      data-kit="page-wheel-row"
      data-compact={compact || undefined}
      aria-label={label}
      page={page}
      pageCount={pageCount}
      onPageChange={(next: number) => goTo(next)}
    >
      <PaginationPrevious ref={keyRef(previousKey)} data-kit="button" data-arrow="prev" aria-label="Previous page" {...nativeDisabled(disabled || page <= 1)}>
        <Chevron side="prev" />
      </PaginationPrevious>
      <div
        ref={wheel}
        data-kit="page-wheel"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={pageCount}
        aria-valuenow={page}
        aria-valuetext={`Page ${page} of ${pageCount}`}
        onKeyDown={(event) => {
          if (disabled) return
          const to = {
            ArrowRight: page + 1,
            ArrowUp: page + 1,
            ArrowLeft: page - 1,
            ArrowDown: page - 1,
            Home: 1,
            End: pageCount,
            PageUp: page + 3,
            PageDown: page - 3,
          }[event.key]
          if (to === undefined) return
          event.preventDefault()
          goTo(to)
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 || disabled) return
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = { x: event.clientX, target: motion.current.target, samples: [], moved: false }
        }}
        onPointerMove={(event) => {
          const d = drag.current
          if (!d) return
          const dx = event.clientX - d.x
          if (!d.moved && Math.abs(dx) < 3) return
          if (!d.moved) event.currentTarget.dataset.dragging = ""
          d.moved = true
          const target = give(d.target - dx / dragSpacing)
          d.samples = [...d.samples.slice(-4), [performance.now(), target]]
          aim(target)
        }}
        onPointerUp={(event) => {
          const d = drag.current
          drag.current = null
          delete event.currentTarget.dataset.dragging
          if (!d) return
          if (!d.moved) {
            const box = event.currentTarget.getBoundingClientRect()
            goTo(Math.round(motion.current.target + (event.clientX - box.left - box.width / 2) / dragSpacing))
            return
          }
          // A flick carries on in the direction it was going, by how fast.
          const [a, b] = [d.samples[0], d.samples.at(-1)]
          const velocity = a && b && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0
          goTo(Math.round(motion.current.target + velocity * 220))
        }}
        onPointerCancel={(event) => {
          drag.current = null
          delete event.currentTarget.dataset.dragging
          goTo(Math.round(motion.current.target))
        }}
      >
        <span data-kit="page-wheel-well" aria-hidden />
        {/* In Paper's order: the top ruler, both marks, then the bottom ruler
            over the lower mark. */}
        <svg data-kit="page-wheel-teeth" data-edge="top" width={rulerWidth} height="5" viewBox={`0 0 ${rulerWidth} 4.6`} aria-hidden>
          <path d={rulerPath} />
        </svg>
        <i data-kit="page-wheel-mark" data-edge="top" aria-hidden />
        <i data-kit="page-wheel-mark" data-edge="bottom" aria-hidden />
        <svg data-kit="page-wheel-teeth" data-edge="bottom" width={rulerWidth} height="5" viewBox={`0 0 ${rulerWidth} 4.6`} aria-hidden>
          <path d={rulerPath} />
        </svg>
      </div>
      <PaginationNext ref={keyRef(nextKey)} data-kit="button" data-arrow="next" aria-label="Next page" {...nativeDisabled(disabled || page >= pageCount)}>
        <Chevron side="next" />
      </PaginationNext>
      {/* The numbers paint over the keys, as in Paper. */}
      <div data-kit="page-wheel-drum" aria-hidden>
        {numbers.map((n) => (
          <span key={n} data-n={n} data-kit="page-wheel-number">
            {n}
          </span>
        ))}
      </div>
    </Pagination>
  )
}

export { PageWheel }
