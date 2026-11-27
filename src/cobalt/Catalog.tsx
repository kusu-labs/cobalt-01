import * as React from "react"
import { Toggle } from "@ui-sdk/react/toggle"
import { onSoundChange, setSoundEnabled, soundEnabled } from "@/registry/hardware/lib/sound"
import { haptic } from "@/registry/hardware/lib/haptics"
import { Button } from "@/registry/hardware/ui/button"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { FlatKnob } from "@/registry/hardware/ui/flat-knob"
import { PageWheel } from "@/registry/hardware/ui/page-wheel"
import { Segmented } from "@/registry/hardware/ui/segmented-control"
import { Select } from "@/registry/hardware/ui/select"
import { SlideSwitch } from "@/registry/hardware/ui/slide-switch"
import { Slider } from "@/registry/hardware/ui/slider"
import { Switch } from "@/registry/hardware/ui/switch"

// The COBALT-01 catalogue: Paper's `Core · Holo pilot · v5 · 3D`, a bento of
// eight panels, one control each, with the real controls in them. Every
// panel and every control sits where Paper draws it (catalog.css).

const pad = (n: number) => String(n).padStart(3, "0")

// A panel: a name and a readout above, the control in a field drawn in
// Paper's own coordinates, and two readouts below.
function Panel({
  kind,
  title,
  meta,
  foot,
  field,
  children,
}: {
  kind: string
  title: string
  meta?: React.ReactNode
  foot?: [React.ReactNode, React.ReactNode]
  field?: { height: number; box: { left: number; top: number; width: number; height: number } }
  children: React.ReactNode
}) {
  return (
    <section data-panel={kind} aria-label={title}>
      <header data-panel-head="">
        <h2 data-panel-title="">{title}</h2>
        {meta !== undefined && <span data-panel-meta="">{meta}</span>}
      </header>
      {field ? (
        <div data-panel-field="" style={{ height: field.height }}>
          <div
            data-panel-box=""
            style={{ left: field.box.left, top: field.box.top, width: field.box.width, height: field.box.height }}
          >
            {children}
          </div>
        </div>
      ) : (
        children
      )}
      {foot && (
        <footer data-panel-foot="">
          <span>{foot[0]}</span>
          <span>{foot[1]}</span>
        </footer>
      )}
    </section>
  )
}

// Places a control at Paper's coordinates inside a panel's field.
const At = ({
  left,
  top,
  place,
  index,
  children,
}: {
  left: number
  top: number
  place?: string
  index?: number
  children: React.ReactNode
}) => (
  <div data-at="" data-place={place} data-index={index} style={{ left, top }}>
    {children}
  </div>
)

// Interaction sounds on or off, remembered across visits (SPEC-01's mute
// key, drawn for COBALT-01 on `Core · States · v1`).
function SoundKey() {
  const [on, setOn] = React.useState(soundEnabled)
  React.useEffect(() => onSoundChange(setOn), [])
  return (
    <Toggle
      data-kit="sound-key"
      aria-label="Interaction sounds"
      pressed={on}
      onPressedChange={(next) => {
        setSoundEnabled(next)
        if (next) haptic("selection")
      }}
    >
      <span data-kit="sound-key-face">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="M2 6H5L9 3V13L5 10H2V6Z" strokeLinejoin="round" />
          {on ? (
            <>
              <path d="M11.4 5.6C12.6 6.9 12.6 9.1 11.4 10.4" strokeLinecap="round" />
              <path d="M13.2 3.8C15.3 6.1 15.3 9.9 13.2 12.2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M11.2 6.2L14.8 9.8" strokeLinecap="round" />
              <path d="M14.8 6.2L11.2 9.8" strokeLinecap="round" />
            </>
          )}
        </svg>
      </span>
    </Toggle>
  )
}

const rates = ["44.1", "47.25", "48", "50", "50.4", "64", "88.2"].map((v) => ({ value: v, label: `${v} kHz` }))
const states = ["REST", "HOVER", "PRESSED", "FOCUS", "DISABLED"] as const

function Catalog() {
  const [volume, setVolume] = React.useState(67)
  const [rate, setRate] = React.useState("50")
  const [power, setPower] = React.useState(true)
  const [page, setPage] = React.useState(19)
  return (
    <Cobalt data-catalog="">
      <header data-site-head="">
        <h1>COBALT-01 / CONTROL KIT</h1>
        <div data-site-head-end="">
          <span>HOLOGRAPHIC · 8 CONTROLS</span>
          <SoundKey />
        </div>
      </header>

      <main data-banks="">
      <div data-bank="upper">
        <Panel kind="knob" title="B-01 FLAT KNOB" meta="4 CH · RNG 000–100" foot={["STEP 010", "TOL ±020"]}>
          <div data-knobs="">
            <FlatKnob label="SPEED" defaultValue={69} />
            <FlatKnob label="FEED" defaultValue={42} />
            <FlatKnob label="TORQUE" defaultValue={55} />
            <FlatKnob label="FLOW" defaultValue={18} />
          </div>
        </Panel>
        <div data-column="720">
          <Panel kind="slider" title="B-02 SLIDER" meta={`VAL ${pad(volume)} PCT`} foot={["VOLUME", "Δ +012 PCT"]}>
            <div data-slider-body="">
              <Slider label="VOLUME" value={volume} onValueChange={setVolume} />
            </div>
          </Panel>
          <Panel kind="button" title="B-04 BUTTON" meta="RDY" field={{ height: 340, box: { left: 7, top: -80, width: 640, height: 480 } }}>
            <At left={180} top={111.25} place="button-hero">
              <Button tone="primary">EXECUTE</Button>
            </At>
            {states.map((state, i) => (
              <React.Fragment key={state}>
                {/* Specimens of each state, for people to look at: named for
                    their state, and hidden from agents, which use the hero. */}
                <At left={[44, 160.45, 276.9, 393.35, 509.8][i]} top={287.9} place="button-specimen" index={i}>
                  <Button
                    aria-label={`EXECUTE, ${state.toLowerCase()} state`}
                    data-agent-hidden=""
                    data-preview={
                      state === "HOVER"
                        ? "hover"
                        : state === "PRESSED"
                          ? "pressed"
                          : state === "FOCUS"
                            ? "focus"
                            : undefined
                    }
                    disabled={state === "DISABLED"}
                  >
                    EXECUTE
                  </Button>
                </At>
                <span data-key-state="" data-index={i} style={{ left: 44.8 + i * 116.45 }}>
                  {state}
                </span>
              </React.Fragment>
            ))}
          </Panel>
        </div>
      </div>

      <div data-bank="lower">
        <div data-column="760">
          <div data-row="">
            <Panel kind="select" title="B-08 SELECT" meta={`${rates.length} OPT`} foot={[`SEL ${rate} kHz`, "DRUM"]} field={{ height: 350, box: { left: -124, top: -49, width: 640, height: 480 } }}>
              <At left={123.33} top={63.2} place="select-drum">
                <Select label="SAMPLE RATE" options={rates} value={rate} onValueChange={setRate} />
              </At>
            </Panel>
            <Panel kind="switch" title="B-10 SWITCH" meta={power ? "ON" : "OFF"} foot={[`SEL ${power ? "ON" : "OFF"}`, "TOGGLE"]} field={{ height: 350, box: { left: -184, top: -42, width: 640, height: 480 } }}>
              <At left={176} top={145} place="switch-power">
                <Switch label="POWER" checked={power} onCheckedChange={setPower} />
              </At>
            </Panel>
          </div>
          <Panel kind="pagination" title="B-03 PAGINATION" meta={`PG ${page}`} foot={[`SEL PG ${page}`, "WHEEL"]} field={{ height: 117, box: { left: 36, top: -119, width: 640, height: 360 } }}>
            <At left={62} top={145} place="pagination-wheel">
              <PageWheel pageCount={24} page={page} onPageChange={setPage} />
            </At>
          </Panel>
        </div>
        <div data-column="600">
          <Panel kind="slide-switch" title="B-06 SLIDE SWITCH" field={{ height: 215, box: { left: -55, top: -114, width: 640, height: 427 } }}>
            <At left={68} top={134.4} place="slide-output">
              <SlideSwitch label="OUTPUT" options={["MAIN", "CUE", "BOTH"]} defaultValue="CUE" orientation="vertical" side="start" />
            </At>
            <At left={180.4} top={177.2} place="slide-quality">
              <SlideSwitch label="QUALITY" options={["LO", "MID", "HI"]} defaultValue="MID" />
            </At>
            <At left={491.2} top={134.4} place="slide-input">
              <SlideSwitch label="INPUT" options={["LINE", "MIC", "USB"]} defaultValue="LINE" orientation="vertical" side="end" />
            </At>
          </Panel>
          <Panel kind="segmented" title="B-07 SEGMENTED" field={{ height: 284, box: { left: -24, top: -115, width: 600, height: 480 } }}>
            <At left={45} top={141} place="segmented-pattern">
              <Segmented label="PATTERN" options={["1", "2", "3", "4"]} defaultValue="1" />
            </At>
          </Panel>
        </div>
      </div>
      </main>
    </Cobalt>
  )
}

export { Catalog }
