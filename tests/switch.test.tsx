import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { Switch } from "@/registry/hardware/ui/switch"

describe("B-10 switch", () => {
  test("is a switch named by its label alone, on or off", () => {
    render(<Switch label="POWER" defaultChecked />)
    const sw = screen.getByRole("switch", { name: "POWER" })
    expect(sw.getAttribute("aria-checked")).toBe("true")
    expect(sw.hasAttribute("aria-disabled")).toBe(false)
    // OFF and ON are drawing, not content: hidden from assistive technology.
    for (const caption of sw.querySelectorAll('[data-kit="switch-caption"]')) expect(caption.getAttribute("aria-hidden")).toBe("true")
  })

  test("a click and Space each toggle it once and report it", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch label="POWER" defaultChecked onCheckedChange={onCheckedChange} />)
    const sw = screen.getByRole("switch", { name: "POWER" })
    await user.click(sw)
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
    expect(sw.getAttribute("aria-checked")).toBe("false")
    await user.keyboard(" ")
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    expect(onCheckedChange).toHaveBeenCalledTimes(2)
  })

  test("a click on its name toggles it", async () => {
    const user = userEvent.setup()
    render(<Switch label="POWER" />)
    await user.click(screen.getByText("POWER"))
    expect(screen.getByRole("switch", { name: "POWER" }).getAttribute("aria-checked")).toBe("true")
  })

  test("disabled, it does not toggle", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch label="POWER" defaultChecked onCheckedChange={onCheckedChange} disabled />)
    await user.click(screen.getByRole("switch", { name: "POWER" }))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})
