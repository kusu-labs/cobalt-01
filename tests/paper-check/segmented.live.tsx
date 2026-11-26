import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { Segmented } from "@/registry/hardware/ui/segmented-control"

// Paper's B-07 panel draws the control in a 600 x 480 box; replace it with
// the real one at a whole-pixel origin 45 px in and 141 px down.
export function mount(panel: HTMLElement, _slot: string, q: URLSearchParams) {
  const drawn = [...panel.querySelectorAll<HTMLElement>("div")].find(
    (el) => el.style.width === "600px" && el.style.height === "480px",
  )!
  const host = document.createElement("div")
  host.style.cssText = drawn.style.cssText
  drawn.replaceWith(host)
  flushSync(() =>
    createRoot(host).render(
      <Cobalt style={{ display: "contents" }}>
        <div style={{ position: "absolute", left: "45px", top: "141px" }}>
          <Segmented label="PATTERN" options={["1", "2", "3", "4"]} defaultValue="1" disabled={q.has("disabled")} />
        </div>
      </Cobalt>,
    ),
  )
  document.querySelector('[data-kit="segmented-indicator"]')!.id = "live"
}
