import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { PageWheel } from "@/registry/hardware/ui/page-wheel"

// Paper's B-03 panel draws the control in a 640 x 360 box; replace it with
// the real one at a whole-pixel origin 62 px in and 145 px down.
export function mount(panel: HTMLElement, _slot: string, q: URLSearchParams) {
  const drawn = [...panel.querySelectorAll<HTMLElement>("div")].find(
    (el) => el.style.width === "640px" && el.style.height === "360px",
  )!
  const host = document.createElement("div")
  host.style.cssText = drawn.style.cssText
  drawn.replaceWith(host)
  flushSync(() =>
    createRoot(host).render(
      <Cobalt style={{ display: "contents" }}>
        <div style={{ position: "absolute", left: "62px", top: "145px" }}>
          <PageWheel pageCount={24} defaultPage={Number(q.get("page") ?? 19)} disabled={q.has("disabled")} />
        </div>
      </Cobalt>,
    ),
  )
  document.querySelector('[data-kit="page-wheel"]')!.id = "live"
}
