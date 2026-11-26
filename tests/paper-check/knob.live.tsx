import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { FlatKnob } from "@/registry/hardware/ui/flat-knob"

const knobs = [
  { label: "SPEED", value: 69 },
  { label: "FEED", value: 42 },
  { label: "TORQUE", value: 55 },
  { label: "FLOW", value: 18 },
]

// Paper's B-01 panel draws four knobs, each in a 260 px column; replace each
// column with a real knob. The first may be disabled.
export function mount(panel: HTMLElement, _slot: string, q: URLSearchParams) {
  const columns = [...panel.querySelectorAll<HTMLElement>("div")].filter((el) => el.style.width === "260px")
  columns.forEach((drawn, i) => {
    const host = document.createElement("div")
    host.style.display = "contents"
    drawn.replaceWith(host)
    flushSync(() =>
      createRoot(host).render(
        <Cobalt style={{ display: "contents" }}>
          <FlatKnob
            label={knobs[i].label}
            defaultValue={knobs[i].value}
            disabled={i === 0 && q.has("disabled")}
          />
        </Cobalt>,
      ),
    )
  })
  document.querySelector('[data-kit="knob-dial"]')!.id = "live"
}
