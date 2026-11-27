import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { PageWheel } from "@/registry/hardware/ui/page-wheel"
import { Segmented } from "@/registry/hardware/ui/segmented-control"
import { Slider } from "@/registry/hardware/ui/slider"

describe("Compact phone geometry", () => {
  it("renders B-02 Slider on its 356 px compact rail with 22-dash scale", () => {
    const { container } = render(
      <Cobalt>
        <Slider label="VOLUME" value={67} compact />
      </Cobalt>,
    )
    const svg = container.querySelector('[data-kit="slider-scale"]')!
    expect(svg.getAttribute("width")).toBe("356")
    expect(svg.getAttribute("viewBox")).toBe("0 0 356 72")
    const endMarks = svg.querySelectorAll("line[data-end]")
    expect(endMarks[1]?.getAttribute("x1")).toBe("336")
  })

  it("renders B-03 Pagination on its 238 px compact wheel with 7 visible page numbers", () => {
    const { container } = render(
      <Cobalt>
        <PageWheel pageCount={24} page={19} compact />
      </Cobalt>,
    )
    const row = container.querySelector('[data-kit="page-wheel-row"]')!
    expect(row.hasAttribute("data-compact")).toBe(true)
    const rulers = container.querySelectorAll('[data-kit="page-wheel-teeth"]')
    expect(rulers[0]?.getAttribute("width")).toBe("238")
    const visible = [...container.querySelectorAll<HTMLElement>('[data-kit="page-wheel-number"]')].filter(
      (el) => !el.hidden,
    )
    expect(visible.map((el) => el.textContent)).toEqual(["16", "17", "18", "19", "20", "21", "22"])
  })

  it("renders B-07 Segmented on its 89.8 px compact pitch and selects options cleanly", () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <Cobalt>
        <Segmented label="PATTERN" options={["1", "2", "3", "4"]} defaultValue="1" onValueChange={onValueChange} compact />
      </Cobalt>,
    )
    const divider = container.querySelector<HTMLElement>('[data-kit="segmented-divider"]')!
    const indicator = container.querySelector<HTMLElement>('[data-kit="segmented-indicator"]')!
    expect(divider.style.left).toBe("84.45px")
    expect(indicator.style.left).toBe("2.3px")

    fireEvent.click(screen.getByRole("radio", { name: "3" }))
    expect(onValueChange).toHaveBeenCalledWith("3")
    expect(indicator.style.left).toBe("181.9px")
  })
})
