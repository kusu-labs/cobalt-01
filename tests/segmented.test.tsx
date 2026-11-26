import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { Segmented } from "@/registry/hardware/ui/segmented-control"

const opts = ["1", "2", "3", "4"]

describe("B-07 segmented control", () => {
  test("is a radio group named by its label, with the chosen position checked", () => {
    render(<Segmented label="PATTERN" options={opts} defaultValue="1" />)
    expect(screen.getByRole("radiogroup", { name: "PATTERN" })).toBeTruthy()
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual(opts)
    expect(screen.getByRole("radio", { name: "1" }).getAttribute("aria-checked")).toBe("true")
  })

  test("the key sits on the chosen position", () => {
    const { rerender } = render(<Segmented label="PATTERN" options={opts} defaultValue="1" value="1" />)
    const key = () => (document.querySelector('[data-kit="segmented-indicator"]') as HTMLElement).style.left
    expect(key()).toBe("0.4px")
    rerender(<Segmented label="PATTERN" options={opts} defaultValue="1" value="3" />)
    expect(key()).toBe("260.4px")
  })

  test("arrow keys and clicks choose a position and report it", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Segmented label="PATTERN" options={opts} defaultValue="1" onValueChange={onValueChange} />)
    await user.click(screen.getByRole("radio", { name: "3" }))
    expect(onValueChange).toHaveBeenLastCalledWith("3")
    await user.keyboard("{ArrowRight}")
    expect(onValueChange).toHaveBeenLastCalledWith("4")
  })

  test("disabled, it does not change", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Segmented label="PATTERN" options={opts} defaultValue="1" onValueChange={onValueChange} disabled />)
    await user.click(screen.getByRole("radio", { name: "3" }))
    expect(onValueChange).not.toHaveBeenCalled()
  })
})
