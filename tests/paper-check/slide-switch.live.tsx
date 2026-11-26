import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { SlideSwitch } from "@/registry/hardware/ui/slide-switch"

// Paper's B-06 panel draws three slide switches in one 640 x 427 box;
// replace it with the real three, each placed at its name.
export function mount(panel: HTMLElement, _slot: string, q: URLSearchParams) {
  const drawn = [...panel.querySelectorAll<HTMLElement>("div")].find(
    (el) => el.style.width === "640px" && el.style.height === "427px",
  )!
  const host = document.createElement("div")
  host.style.cssText = drawn.style.cssText
  drawn.replaceWith(host)
  const at = (left: number, top: number) => ({ position: "absolute" as const, left: `${left}px`, top: `${top}px` })
  flushSync(() =>
    createRoot(host).render(
      <Cobalt style={{ display: "contents" }}>
        <div style={at(68, 134.4)}>
          <SlideSwitch label="OUTPUT" options={["MAIN", "CUE", "BOTH"]} defaultValue="CUE" orientation="vertical" side="start" />
        </div>
        <div id="quality" style={at(180.4, 177.2)}>
          <SlideSwitch label="QUALITY" options={["LO", "MID", "HI"]} defaultValue="MID" disabled={q.has("disabled")} />
        </div>
        <div style={at(491.2, 134.4)}>
          <SlideSwitch label="INPUT" options={["LINE", "MIC", "USB"]} defaultValue="LINE" orientation="vertical" side="end" />
        </div>
      </Cobalt>,
    ),
  )
  document.querySelector('#quality [data-kit="slide-switch-lever"]')!.id = "live"
}
