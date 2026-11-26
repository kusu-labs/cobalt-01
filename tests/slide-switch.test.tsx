import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { SlideSwitch } from "@/registry/hardware/ui/slide-switch"

describe("B-06 slide switch", () => {
  test("is a radio group named by its label, with the chosen position checked", () => {
    render(<SlideSwitch label="QUALITY" options={["LO", "MID", "HI"]} defaultValue="MID" />)
    expect(screen.getByRole("radiogroup", { name: "QUALITY" })).toBeTruthy()
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual(["LO", "MID", "HI"])
    expect(screen.getByRole("radio", { name: "MID" }).getAttribute("aria-checked")).toBe("true")
  })

  test("the chosen position's mark is lit and the lever sits on it", () => {
    const { rerender } = render(<SlideSwitch label="QUALITY" options={["LO", "MID", "HI"]} value="MID" />)
    const marks = () => [...document.querySelectorAll('[data-kit="slide-switch-mark"]')].map((m) => m.hasAttribute("data-lit"))
    const lever = () => (document.querySelector('[data-kit="slide-switch-lever"]') as HTMLElement).style.left
    expect(marks()).toEqual([false, true, false])
    expect(lever()).toBe("139.2px")
    rerender(<SlideSwitch label="QUALITY" options={["LO", "MID", "HI"]} value="HI" />)
    expect(marks()).toEqual([false, false, true])
    expect(lever()).toBe("241.6px")
  })

  test("arrow keys and clicks choose a position and report it", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<SlideSwitch label="QUALITY" options={["LO", "MID", "HI"]} defaultValue="MID" onValueChange={onValueChange} />)
    await user.click(screen.getByRole("radio", { name: "LO" }))
    expect(onValueChange).toHaveBeenLastCalledWith("LO")
    await user.keyboard("{ArrowRight}")
    expect(onValueChange).toHaveBeenLastCalledWith("MID")
  })

  test("disabled, it does not change", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<SlideSwitch label="QUALITY" options={["LO", "MID", "HI"]} defaultValue="MID" onValueChange={onValueChange} disabled />)
    await user.click(screen.getByRole("radio", { name: "LO" }))
    expect(onValueChange).not.toHaveBeenCalled()
  })
})
