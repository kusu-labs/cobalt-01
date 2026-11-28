import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

type StartRecord = { stateAtStart: string; at: number; currentTimeAtStart: number }

class FakeAudioContext {
  static instances: FakeAudioContext[] = []
  static nextResumeDelayMs = 20
  static resumeFailsWhileInterrupted = false
  static requireTouchOrClickToUnlock = false
  static inTouchOrClick = false

  state: "suspended" | "running" | "interrupted" | "closed" = "suspended"
  currentTime = 0
  sampleRate = 48000
  destination = {}
  starts: StartRecord[] = []
  resumeCalls = 0
  closed = false

  constructor() {
    FakeAudioContext.instances.push(this)
  }

  createGain() {
    const node = {
      gain: {
        value: 1,
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(() => node),
    }
    return node
  }

  createBiquadFilter() {
    const node = {
      type: "bandpass",
      frequency: { value: 0 },
      Q: { value: 1 },
      connect: vi.fn(() => node),
    }
    return node
  }

  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length)
    return {
      length,
      getChannelData: () => data,
    }
  }

  createBufferSource() {
    const ctx = this
    const node = {
      buffer: null as { length: number } | null,
      playbackRate: { value: 1 },
      connect: vi.fn(() => node),
      start: vi.fn((at = 0) => {
        // Ignore 1-sample silent unlock buffer when tracking audible voice starts.
        if (node.buffer && node.buffer.length <= 1) return
        ctx.starts.push({ stateAtStart: ctx.state, at, currentTimeAtStart: ctx.currentTime })
      }),
      stop: vi.fn(),
    }
    return node
  }

  createOscillator() {
    const ctx = this
    const node = {
      frequency: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(() => node),
      start: vi.fn((at = 0) => {
        ctx.starts.push({ stateAtStart: ctx.state, at, currentTimeAtStart: ctx.currentTime })
      }),
      stop: vi.fn(),
    }
    return node
  }

  resume() {
    this.resumeCalls++
    if (this.state === "interrupted" && FakeAudioContext.resumeFailsWhileInterrupted) {
      return Promise.reject(new Error("interrupted context stuck"))
    }
    if (FakeAudioContext.requireTouchOrClickToUnlock && !FakeAudioContext.inTouchOrClick) {
      return Promise.resolve()
    }
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        if (!this.closed) {
          this.currentTime += 0.05
          this.state = "running"
        }
        resolve()
      }, FakeAudioContext.nextResumeDelayMs)
    })
  }

  close() {
    this.closed = true
    this.state = "closed"
    return Promise.resolve()
  }
}

describe("iOS Safari Web Audio reliability", () => {
  const originalAudioContext = window.AudioContext

  beforeEach(() => {
    vi.resetModules()
    FakeAudioContext.instances = []
    FakeAudioContext.nextResumeDelayMs = 15
    FakeAudioContext.resumeFailsWhileInterrupted = false
    FakeAudioContext.requireTouchOrClickToUnlock = false
    FakeAudioContext.inTouchOrClick = false
    ;(window as unknown as { AudioContext: unknown }).AudioContext = FakeAudioContext
  })

  afterEach(() => {
    ;(window as unknown as { AudioContext: unknown }).AudioContext = originalAudioContext
  })

  it("waits for an async suspended AudioContext to reach running before scheduling voices", async () => {
    const { soundFor } = await import("@/registry/hardware/lib/sound")

    soundFor("medium")
    const ctx = FakeAudioContext.instances[0]
    expect(ctx).toBeDefined()
    // Should not schedule audible voices while still suspended.
    expect(ctx.starts.filter((s) => s.stateAtStart !== "running")).toEqual([])

    await new Promise((r) => setTimeout(r, 40))
    expect(ctx.state).toBe("running")
    expect(ctx.starts.length).toBeGreaterThan(0)
    expect(ctx.starts.every((s) => s.stateAtStart === "running" && s.at >= s.currentTimeAtStart)).toBe(true)
  })

  it("unlocks AudioContext on touchstart so the first touch drag sounds without waiting for touchend", async () => {
    FakeAudioContext.requireTouchOrClickToUnlock = true
    const { installSound } = await import("@/registry/hardware/lib/sound")
    installSound()

    FakeAudioContext.inTouchOrClick = true
    document.dispatchEvent(new Event("touchstart", { bubbles: true }))
    FakeAudioContext.inTouchOrClick = false

    await new Promise((r) => setTimeout(r, 40))
    const ctx = FakeAudioContext.instances[0]
    expect(ctx).toBeDefined()
    expect(ctx.state).toBe("running")
  })

  it("replaces an interrupted AudioContext when resume fails", async () => {
    const { soundFor } = await import("@/registry/hardware/lib/sound")

    soundFor("selection")
    await new Promise((r) => setTimeout(r, 40))
    const first = FakeAudioContext.instances[0]
    expect(first.state).toBe("running")

    // Simulate iOS backgrounding/interruption where resume() rejects.
    first.state = "interrupted"
    FakeAudioContext.resumeFailsWhileInterrupted = true

    soundFor("selection")
    await new Promise((r) => setTimeout(r, 60))

    expect(FakeAudioContext.instances.length).toBe(2)
    const second = FakeAudioContext.instances[1]
    expect(second.state).toBe("running")
    expect(second.starts.length).toBeGreaterThan(0)
  })
})
