import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { FlatKnob } from "@/registry/hardware/ui/flat-knob"
import { Select } from "@/registry/hardware/ui/select"
import { Slider } from "@/registry/hardware/ui/slider"
import { Switch } from "@/registry/hardware/ui/switch"

const rates = ["44.1", "48", "50"].map((v) => ({ value: v, label: `${v} kHz` }))

describe("a cancelled drag", () => {
  test("puts the switch's thumb back and changes nothing", () => {
    const onCheckedChange = vi.fn()
    render(<Switch label="POWER" defaultChecked onCheckedChange={onCheckedChange} />)
    const sw = screen.getByRole("switch", { name: "POWER" })
    fireEvent.pointerDown(sw, { button: 0, clientX: 100, pointerId: 1 })
    fireEvent.pointerMove(sw, { clientX: 60, pointerId: 1 })
    expect(sw.hasAttribute("data-dragging")).toBe(true)
    expect(sw.style.getPropertyValue("--switch-drag-x")).not.toBe("")
    fireEvent.pointerCancel(sw, { pointerId: 1 })
    expect(sw.hasAttribute("data-dragging")).toBe(false)
    expect(sw.style.getPropertyValue("--switch-drag-x")).toBe("")
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(sw.getAttribute("aria-checked")).toBe("true")
  })

  test("lets the select's drum snap again", () => {
    render(<Select label="SAMPLE RATE" options={rates} defaultValue="48" />)
    const list = screen.getByRole("listbox", { name: "SAMPLE RATE" })
    fireEvent.pointerDown(list, { button: 0, clientY: 100, pointerId: 1, pointerType: "mouse" })
    fireEvent.pointerMove(list, { clientY: 80, pointerId: 1, pointerType: "mouse" })
    expect(list.hasAttribute("data-dragging")).toBe(true)
    fireEvent.pointerCancel(list, { pointerId: 1 })
    expect(list.hasAttribute("data-dragging")).toBe(false)
  })
})

describe("bounds", () => {
  test("the knob stays within 0 to 100", async () => {
    const user = userEvent.setup()
    const { rerender } = render(<FlatKnob label="SPEED" value={100} />)
    const field = screen.getByRole("textbox", { name: "SPEED" }) as HTMLInputElement
    field.focus()
    await user.keyboard("{ArrowUp}")
    expect(field.value).toBe("100")
    rerender(<FlatKnob label="SPEED" value={0} />)
    await user.keyboard("{ArrowDown}")
    expect(field.value).toBe("0")
  })

  test("the slider stays within its range", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Slider label="VOLUME" defaultValue={99} onValueChange={onValueChange} />)
    await user.tab()
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}")
    expect((screen.getByRole("slider", { name: "VOLUME" }) as HTMLInputElement).value).toBe("100")
    await user.keyboard("{Home}{ArrowLeft}")
    expect((screen.getByRole("slider", { name: "VOLUME" }) as HTMLInputElement).value).toBe("0")
  })
})
