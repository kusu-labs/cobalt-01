import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { Slider } from "@/registry/hardware/ui/slider"

const lit = () => document.querySelectorAll('[data-kit="slider-scale"] line[data-lit]').length
const dashes = () => document.querySelectorAll('[data-kit="slider-scale"] line:not([data-end])').length

describe("B-02 slider", () => {
  test("is a slider named by its label, at its value", () => {
    render(<Slider label="VOLUME" defaultValue={67} />)
    const thumb = screen.getByRole("slider", { name: "VOLUME" })
    expect((thumb as HTMLInputElement).value).toBe("67")
    expect(thumb.hasAttribute("aria-disabled")).toBe(false)
  })

  test("the rail lights the dashes below the value and leaves out those under the thumb", () => {
    const { rerender } = render(<Slider label="VOLUME" value={67} />)
    expect(lit()).toBe(26)
    expect(dashes()).toBe(38)
    rerender(<Slider label="VOLUME" value={77} />)
    expect(lit()).toBe(30)
    rerender(<Slider label="VOLUME" value={0} />)
    expect(lit()).toBe(0)
  })

  test("arrow keys step the value and report it", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Slider label="VOLUME" defaultValue={67} onValueChange={onValueChange} />)
    await user.tab()
    await user.keyboard("{ArrowRight}")
    expect(onValueChange).toHaveBeenLastCalledWith(68)
    await user.keyboard("{End}")
    expect(onValueChange).toHaveBeenLastCalledWith(100)
  })

  test("disabled, it takes no input", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Slider label="VOLUME" defaultValue={67} onValueChange={onValueChange} disabled />)
    await user.tab()
    await user.keyboard("{ArrowRight}")
    expect(onValueChange).not.toHaveBeenCalled()
  })
})
