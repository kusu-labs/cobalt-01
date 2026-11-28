// The kit's interaction sounds: machined steel, with a faint glass tone
// when a value settles. Every sound is synthesized with the Web Audio API on
// the spot, so there are no audio files. Each play varies its pitch and level
// a little, as no two presses of a real part sound alike.
//
// Metal is built from three pieces: a burst of filtered noise for the
// contact, a short falling tone for the body, and a few sine partials at
// inharmonic ratios for the ring of struck steel.
//
// The controls sound by mechanism, in three families:
// - Keys (a button, a segment, the mute key) sound in two parts: a thock as
//   the key goes down (on the press, so nothing lags) and a lighter tick as
//   it comes back up (on the click). A primary key is deeper.
// - Rotary parts (the knob, the select drum, the page wheel) tick at each
//   detent: short, bright, with a small ring.
// - Linear parts (the slider, the slide switch) tick lower and drier.
// - The switch throws with a snap and a spring; on is brighter than off.
//
// The glass tone plays only when a value settles: a key comes up, the switch
// is thrown, a drag is let go, or 150 ms after the last step from the
// keyboard or a wheel. Detents during a drag stay pure metal.
//
// Sound follows the haptics: `haptic(kind)` plays the matching sound, so
// every press, tick and drag that buzzes also sounds. It can be muted, and
// the choice is remembered.
import { type Haptic } from "@/registry/hardware/lib/haptics"

type Voice = "down" | "down-primary" | "up" | "rotary" | "linear" | "throw-on" | "throw-off" | "light"

const storageKey = "cobalt01:sound"
let enabled = typeof localStorage === "undefined" || localStorage.getItem(storageKey) !== "off"
const listeners = new Set<(on: boolean) => void>()

function soundEnabled() {
  return enabled
}

function setSoundEnabled(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(storageKey, on ? "on" : "off")
  } catch {}
  listeners.forEach((listener) => listener(on))
  // Turned back on, the mute key's own click is the first thing heard: its
  // press came while sound was still off, and the haptic that follows the
  // change falls inside the press's 30 ms window.
  if (on && typeof window !== "undefined") {
    downKey = null
    play("up")
    play("light", 0.03)
  }
}

function onSoundChange(listener: (on: boolean) => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

// One context for the page, made on the first sound: browsers only let a
// page start audio inside a user gesture, which every sound here follows.
let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null
let silentBuffer: AudioBuffer | null = null
let resuming: Promise<void> | null = null

type Pending = { voice: Voice; delay: number; queuedAt: number }
let pending: Pending[] = []

function makeContext() {
  const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!Context) return null
  const c = new Context({ latencyHint: "interactive" })
  ctx = c
  master = c.createGain()
  master.gain.value = 0.55
  master.connect(c.destination)
  // Half a second of white noise, the raw material of every contact.
  noise = c.createBuffer(1, c.sampleRate / 2, c.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  // A one-sample silent buffer primes iOS Safari's audio graph on touchstart.
  silentBuffer = c.createBuffer(1, 1, c.sampleRate)
  return c
}

function flushPending() {
  if (!ctx || !master || ctx.state !== "running" || pending.length === 0) return
  const now = performance.now()
  const items = pending
  pending = []
  for (const item of items) {
    // Drop sounds from stale gestures so a later unlock never bursts old clicks.
    if (now - item.queuedAt > 250) continue
    voices[item.voice](ctx.currentTime + 0.002 + item.delay)
  }
}

function recoverContext(broken: AudioContext) {
  if (ctx !== broken) return
  ctx = null
  master = null
  noise = null
  silentBuffer = null
  broken.close().catch(() => {})
  const fresh = makeContext()
  if (!fresh) return
  if (fresh.state === "running") {
    flushPending()
    return
  }
  fresh
    .resume()
    .then(() => {
      if (ctx === fresh && fresh.state === "running") flushPending()
    })
    .catch(() => {})
}

function wake(c: AudioContext) {
  if (c.state === "running") {
    flushPending()
    return
  }
  if (resuming) return
  const wasInterrupted = (c.state as string) === "interrupted"
  resuming = c
    .resume()
    .then(() => {
      resuming = null
      if (ctx !== c) return
      if (c.state === "running") {
        flushPending()
      } else if (wasInterrupted || (c.state as string) === "interrupted") {
        // iOS Safari can leave an interrupted context stuck even after resume resolves.
        recoverContext(c)
      }
    })
    .catch(() => {
      resuming = null
      if (wasInterrupted || (c.state as string) === "interrupted") recoverContext(c)
    })
}

function audio() {
  // A context the browser closed is replaced.
  if (ctx?.state === "closed") {
    ctx = null
    resuming = null
  }
  const c = ctx ?? makeContext()
  if (!c) return null
  // Not only "suspended": Safari parks a context as "interrupted" when the
  // tab goes to the background, the screen locks or other audio plays, and
  // never resumes it on its own, which left sounds missing until a reload.
  if (c.state !== "running") wake(c)
  return c
}

// Browsers only let audio start inside a gesture, and iOS only on some
// (touchstart, touchend, click). Priming a one-sample silent buffer alongside
// resume() wakes iOS Safari on first touch so drag ticks sound immediately.
function unlock() {
  if (!enabled || typeof window === "undefined") return
  const c = audio()
  if (!c) return
  if (c.state !== "running" && silentBuffer) {
    try {
      const source = c.createBufferSource()
      source.buffer = silentBuffer
      source.connect(c.destination)
      source.start(0)
    } catch {}
    wake(c)
  }
}

const vary = (amount: number) => 1 + (Math.random() * 2 - 1) * amount

// A burst of filtered noise: the contact of metal on metal.
function burst(at: number, { type = "bandpass", freq, q = 1, level, decay }: { type?: BiquadFilterType; freq: number; q?: number; level: number; decay: number }) {
  const c = ctx!
  const source = c.createBufferSource()
  source.buffer = noise
  source.playbackRate.value = vary(0.1)
  const filter = c.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq * vary(0.06)
  filter.Q.value = q
  const gain = c.createGain()
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(level * vary(0.15), at + 0.0008)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay)
  source.connect(filter).connect(gain).connect(master!)
  source.start(at, Math.random() * 0.4)
  source.stop(at + decay + 0.02)
}

// A tone with a pitch drop and a fast decay: a part's body, one partial of
// a ring, or the glass tone.
function tone(at: number, { freq, to = freq, level, decay, attack = 0.001 }: { freq: number; to?: number; level: number; decay: number; attack?: number }) {
  const c = ctx!
  const osc = c.createOscillator()
  const f = freq * vary(0.03)
  osc.frequency.setValueAtTime(f, at)
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, (to / freq) * f), at + decay)
  const gain = c.createGain()
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(level * vary(0.12), at + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay)
  osc.connect(gain).connect(master!)
  osc.start(at)
  osc.stop(at + decay + 0.02)
}

// Struck steel: partials at inharmonic ratios to `freq`, each [ratio,
// level, decay].
function ring(at: number, freq: number, parts: [number, number, number][]) {
  for (const [ratio, level, decay] of parts) tone(at, { freq: freq * ratio, level, decay, attack: 0.0006 })
}

const voices: Record<Voice, (at: number) => void> = {
  // A key bottoming out: a contact, a short body and a steel ring.
  down: (at) => {
    burst(at, { freq: 2300, q: 0.9, level: 0.24, decay: 0.014 })
    tone(at, { freq: 170, to: 110, level: 0.36, decay: 0.045 })
    ring(at, 2900, [[1, 0.035, 0.09], [1.35, 0.022, 0.07], [2.21, 0.014, 0.05], [2.95, 0.008, 0.04]])
  },
  // A primary key is bigger and lower.
  "down-primary": (at) => {
    burst(at, { freq: 1800, q: 0.8, level: 0.28, decay: 0.018 })
    tone(at, { freq: 135, to: 85, level: 0.5, decay: 0.06 })
    ring(at, 2200, [[1, 0.035, 0.1], [1.35, 0.022, 0.08], [2.21, 0.014, 0.06], [2.95, 0.008, 0.045]])
  },
  // The key returning: a light, high tick.
  up: (at) => {
    burst(at, { type: "highpass", freq: 4500, level: 0.18, decay: 0.006 })
    ring(at, 4100, [[1, 0.027, 0.03]])
  },
  // A rotary detent: a tiny bright click with a small ring.
  rotary: (at) => {
    burst(at, { type: "highpass", freq: 5200, level: 0.14, decay: 0.003 })
    ring(at, 3800, [[1, 0.03, 0.04], [1.47, 0.018, 0.03], [2.09, 0.01, 0.02]])
  },
  // A linear detent: lower and drier than the rotary one.
  linear: (at) => {
    burst(at, { freq: 3000, q: 3, level: 0.18, decay: 0.005 })
    ring(at, 2900, [[1, 0.036, 0.03], [1.52, 0.018, 0.02]])
  },
  // The switch thrown on: a snap, a body, a bright ring and a spring.
  "throw-on": (at) => {
    burst(at, { type: "highpass", freq: 3800, level: 0.42, decay: 0.005 })
    tone(at, { freq: 240, to: 160, level: 0.54, decay: 0.03 })
    ring(at, 3400, [[1, 0.054, 0.12], [1.41, 0.032, 0.09], [2.6, 0.018, 0.06]])
    burst(at + 0.004, { freq: 1500, q: 35, level: 0.07, decay: 0.1 })
  },
  // Thrown off: the same throw, lower and duller.
  "throw-off": (at) => {
    burst(at, { type: "highpass", freq: 3000, level: 0.4, decay: 0.006 })
    tone(at, { freq: 200, to: 130, level: 0.54, decay: 0.035 })
    ring(at, 2600, [[1, 0.047, 0.1], [1.41, 0.027, 0.07]])
    burst(at + 0.004, { freq: 1100, q: 35, level: 0.063, decay: 0.09 })
  },
  // The glass tone, about 18 dB under a key.
  light: (at) => {
    tone(at, { freq: 3136, level: 0.018, decay: 0.2, attack: 0.004 })
    tone(at, { freq: 3136 * 2.76, level: 0.004, decay: 0.09, attack: 0.004 })
  },
}

let lastLight = 0

function play(voice: Voice, delay = 0) {
  if (!enabled || typeof window === "undefined") return
  const c = audio()
  if (!c || !master) return
  // One settling sounds once: a click that follows a drag's release, or
  // the page drum still turning after its arrow key came up.
  if (voice === "light") {
    const now = performance.now()
    if (now - lastLight < 300) return
    lastLight = now
  }
  if (c.state !== "running") {
    // Queue until resume() brings the context to running; keep at most two
    // recent entries so rapid drag ticks while waking don't burst together.
    if (pending.length >= 2) pending.shift()
    pending.push({ voice, delay, queuedAt: performance.now() })
    wake(c)
    return
  }
  voices[voice](c.currentTime + 0.002 + delay)
}

// The glass tone after a value settles. Steps taken while a pointer is down
// settle when it lets go; other steps (keys, wheels, taps) 150 ms after the
// last one.
let unsettled = false
let held = false
let settleTimer: ReturnType<typeof setTimeout> | undefined

function stepped() {
  unsettled = true
  clearTimeout(settleTimer)
  if (!held) settleTimer = setTimeout(settle, 150)
}

function settle() {
  clearTimeout(settleTimer)
  if (!unsettled) return
  unsettled = false
  play("light")
}

// Where the interaction is happening: the pressed element, or the focused
// one for the keyboard.
let pointerTarget: Element | null = null
let pointerAt = 0
// The key whose down-stroke already sounded, so its click plays the
// up-stroke rather than a second thock.
let downKey: Element | null = null

const keyLike = '[data-kit="button"], [data-kit="segment"], [data-kit="sound-key"]'
const rotary = '[data-kit="knob"], [data-kit="wheel-frame"], [data-kit="page-wheel-row"]'
const linear = '[data-kit="slider"], [data-kit="slide-switch-frame"]'

function context() {
  return performance.now() - pointerAt < 1500 ? pointerTarget : document.activeElement
}

// A key coming up, or pressed from the keyboard (no down-stroke yet).
function keyUp(key: Element, kind: "down" | "down-primary") {
  if (key === downKey) {
    downKey = null
    play("up")
  } else play(kind)
  play("light", 0.03)
}

// The sound for a haptic, as `haptic()` plays it.
function soundFor(kind: Haptic) {
  const el = context()
  // The switch: its haptic comes before it moves, so it shows the old side.
  const toggle = el?.closest('[data-kit="switch"]')
  if (toggle) {
    const wasOn = toggle.getAttribute("aria-checked") === "true" || toggle.hasAttribute("data-checked")
    play(wasOn ? "throw-off" : "throw-on")
    play("light", 0.03)
    return
  }
  if (kind !== "selection") {
    const key = el?.closest(keyLike)
    const voice = kind === "light" ? "down" : "down-primary"
    return key ? keyUp(key, voice) : play(voice)
  }
  // Steps sound by mechanism. The page wheel's arrow keys sit inside its
  // row, so the drum turning after a press ticks as a wheel.
  if (el?.closest(rotary)) return play("rotary"), stepped()
  if (el?.closest(linear)) return play("linear"), stepped()
  const key = el?.closest(keyLike)
  if (!key) return play("rotary"), stepped()
  // A segment chosen by its click, or the mute key turned on: the key
  // comes up.
  if (!held) return keyUp(key, "down")
  // Dragged across the segments, each one the key lands on goes down; the
  // press's own choice already sounded on the press.
  if (performance.now() - pointerAt > 60) play("down"), stepped()
}

function installSound() {
  for (const type of ["touchstart", "pointerdown", "pointerup", "touchend", "keydown", "click"])
    document.addEventListener(type, unlock, { capture: true, passive: true })
  // Back from another tab or app: try to resume straight away (the next
  // gesture will if the browser doesn't allow it yet).
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && ctx && ctx.state !== "running") wake(ctx)
  })
  // A key press is judged by the focused control, a wheel scroll by the
  // one under the pointer.
  document.addEventListener("keydown", () => void (pointerAt = 0), true)
  document.addEventListener(
    "wheel",
    (event) => {
      pointerTarget = event.target as Element
      pointerAt = performance.now()
    },
    { capture: true, passive: true },
  )
  // The down-stroke, on the press itself.
  document.addEventListener(
    "pointerdown",
    (event) => {
      pointerTarget = event.target as Element
      pointerAt = performance.now()
      if (event.button !== 0) return
      held = true
      const key = (event.target as Element | null)?.closest?.(keyLike)
      if (!key || key.matches(':disabled, [aria-disabled="true"], [data-disabled]')) return
      downKey = key
      play(key.matches('[data-tone="primary"]') ? "down-primary" : "down")
    },
    true,
  )
  // Letting go settles whatever the drag moved.
  const release = (event: PointerEvent) => {
    if (event.type === "pointercancel") downKey = null
    if (!held) return
    held = false
    // A key held to repeat, or dragged across the segments, gets no click
    // afterwards, so it comes up here.
    if (unsettled && downKey) {
      downKey = null
      play("up")
    }
    settle()
  }
  document.addEventListener("pointerup", release, true)
  document.addEventListener("pointercancel", release, true)
}

export { installSound, onSoundChange, setSoundEnabled, soundEnabled, soundFor }
