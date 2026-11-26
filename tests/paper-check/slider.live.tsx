import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { Slider } from "@/registry/hardware/ui/slider"

// Paper's B-02 panel draws the slider in a 648 x 72 box; replace it.
export function mount(panel: HTMLElement, _slot: string, q: URLSearchParams) {
  const drawn = [...panel.querySelectorAll<HTMLElement>("div")].find((el) => el.style.width === "648px")!
  const host = document.createElement("div")
  host.style.display = "contents"
  drawn.replaceWith(host)
  flushSync(() =>
    createRoot(host).render(
      <Cobalt style={{ display: "contents" }}>
        <Slider label="VOLUME" defaultValue={67} disabled={q.has("disabled")} />
      </Cobalt>,
    ),
  )
  document.querySelector('[data-kit="slider-thumb"]')!.id = "live"
}
