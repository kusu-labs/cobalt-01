import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { Switch } from "@/registry/hardware/ui/switch"

// Paper's B-10 panel draws the switch in one 640 x 480 box; replace it with
// the real switch, its OFF caption 176 px and its name 145 px into the box.
export function mount(panel: HTMLElement, _slot: string, q: URLSearchParams) {
  const drawn = [...panel.querySelectorAll<HTMLElement>("div")].find(
    (el) => el.style.width === "640px" && el.style.height === "480px",
  )!
  const host = document.createElement("div")
  host.style.cssText = drawn.style.cssText
  drawn.replaceWith(host)
  flushSync(() =>
    createRoot(host).render(
      <Cobalt style={{ display: "contents" }}>
        <div style={{ position: "absolute", left: "176px", top: "145px" }}>
          <Switch label="POWER" defaultChecked={!q.has("off")} disabled={q.has("disabled")} />
        </div>
      </Cobalt>,
    ),
  )
  document.querySelector('[data-kit="switch-thumb"]')!.id = "live"
}
