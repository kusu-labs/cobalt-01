import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { Button } from "@/registry/hardware/ui/button"
import { Cobalt } from "@/registry/hardware/ui/cobalt"

// Paper's B-04 panel: "Original control coordinates" holds the drawn keys
// in this order.
const slots = { hero: 0, rest: 1, hover: 2, pressed: 3, focus: 4, disabled: 5 } as const

// Replace one drawn key with the real button, where Paper's resting key sits.
export function mount(panel: HTMLElement, slot: keyof typeof slots, q: URLSearchParams) {
  const field = panel.children[1].firstElementChild as HTMLElement
  const drawn = field.children[slots[slot]] as HTMLElement
  const hero = slot === "hero"
  const top = (hero ? 111.25 : 287.9) + Number(q.get("nudge") ?? 0)
  const host = document.createElement("div")
  host.style.display = "contents"
  drawn.replaceWith(host)
  ;(window as unknown as { clicks: number }).clicks = 0
  flushSync(() =>
    createRoot(host).render(
      <Cobalt style={{ display: "contents" }}>
        <Button
          id="live"
          tone={hero ? "primary" : "secondary"}
          disabled={slot === "disabled" || q.has("disabled")}
          style={{ position: "absolute", left: drawn.style.left, top: `${top}px` }}
          onClick={() => (window as unknown as { clicks: number }).clicks++}
        >
          EXECUTE
        </Button>
      </Cobalt>,
    ),
  )
}
