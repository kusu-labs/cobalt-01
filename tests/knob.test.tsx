import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { FlatKnob } from "@/registry/hardware/ui/flat-knob"

const litCount = () => (document.querySelector('[data-kit="knob-ticks"] [data-lit]')!.getAttribute("d")!.match(/M/g) ?? []).length

describe("B-01 knob", () => {
  test("its readout is a number field named by the label, showing the value", () => {
    render(<FlatKnob label="SPEED" defaultValue={69} />)
    const field = screen.getByRole("textbox", { name: "SPEED" }) as HTMLInputElement
    expect(field.value).toBe("69")
    expect(screen.getByText("SPEED")).toBeTruthy()
    expect(field.hasAttribute("aria-disabled")).toBe(false)
  })

  test("the arc lights one dash more per 100/42 of the value, from one at zero", () => {
    const { rerender } = render(<FlatKnob label="SPEED" value={0} />)
    expect(litCount()).toBe(1)
    rerender(<FlatKnob label="SPEED" value={69} />)
    expect(litCount()).toBe(29)
    rerender(<FlatKnob label="SPEED" value={100} />)
    expect(litCount()).toBe(43)
  })

  test("the notch points at the value", () => {
    const { rerender } = render(<FlatKnob label="SPEED" value={69} />)
    const notch = () => document.querySelector('[data-kit="knob-notch"] path:not([data-light])')!.getAttribute("d")
    expect(notch()).toBe("M251.4 122.8 L266.6 110.6")
    rerender(<FlatKnob label="SPEED" value={55} />)
    expect(notch()).toBe("M201.4 91.0 L205.9 72.1")
  })

  test("arrow keys step the value and report it", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<FlatKnob label="SPEED" defaultValue={69} onValueChange={onValueChange} />)
    await user.tab()
    await user.keyboard("{ArrowUp}")
    expect(onValueChange).toHaveBeenLastCalledWith(70)
    await user.keyboard("{ArrowDown}{ArrowDown}")
    expect(onValueChange).toHaveBeenLastCalledWith(68)
  })

  test("disabled, it takes no input", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<FlatKnob label="SPEED" defaultValue={69} onValueChange={onValueChange} disabled />)
    await user.tab()
    await user.keyboard("{ArrowUp}")
    expect(onValueChange).not.toHaveBeenCalled()
    expect((screen.getByRole("textbox", { name: "SPEED" }) as HTMLInputElement).disabled).toBe(true)
  })
})
