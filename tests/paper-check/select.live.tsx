import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { Select } from "@/registry/hardware/ui/select"

const options = ["44.1", "47.25", "48", "50", "50.4", "64", "88.2"].map((v) => ({ value: v, label: `${v} kHz` }))

// Paper's B-08 panel draws the control in one 640 x 480 box; replace that
// box with the real select, its label where Paper's sits.
export function mount(panel: HTMLElement, _slot: string, q: URLSearchParams) {
  const drawn = [...panel.querySelectorAll<HTMLElement>("div")].find(
    (el) => el.style.width === "640px" && el.style.height === "480px",
  )!
  const host = document.createElement("div")
  host.style.cssText = drawn.style.cssText
  host.replaceChildren()
  drawn.replaceWith(host)
  flushSync(() =>
    createRoot(host).render(
      <Cobalt style={{ display: "contents" }}>
        <div id="live" style={{ position: "absolute", left: "123.33px", top: "63.2px" }}>
          <Select label="SAMPLE RATE" options={options} defaultValue="50" disabled={q.has("disabled")} />
        </div>
      </Cobalt>,
    ),
  )
}
