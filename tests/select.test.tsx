import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { Select } from "@/registry/hardware/ui/select"

const options = ["44.1", "47.25", "48", "50", "50.4", "64", "88.2"].map((v) => ({ value: v, label: `${v} kHz` }))

describe("B-08 select", () => {
  test("is a listbox named by its label, with the default option chosen", () => {
    render(<Select label="SAMPLE RATE" options={options} defaultValue="50" />)
    const list = screen.getByRole("listbox", { name: "SAMPLE RATE" })
    const items = screen.getAllByRole("option")
    expect(items.map((o) => o.textContent)).toEqual(options.map((o) => o.label))
    expect(screen.getByRole("option", { name: "50 kHz" }).getAttribute("aria-selected")).toBe("true")
    expect(list.hasAttribute("aria-disabled")).toBe(false)
  })

  test("the painted rows are hidden from assistive technology", () => {
    render(<Select label="SAMPLE RATE" options={options} defaultValue="50" />)
    const faces = document.querySelector('[data-kit="wheel-faces"]')!
    expect(faces.getAttribute("aria-hidden")).toBe("true")
    expect(faces.querySelectorAll('[data-kit="wheel-face"]')).toHaveLength(7)
  })

  test("arrow keys choose the next and previous options and report them", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Select label="SAMPLE RATE" options={options} defaultValue="50" onValueChange={onValueChange} />)
    await user.tab()
    expect(document.activeElement?.textContent).toBe("50 kHz")
    await user.keyboard("{ArrowDown}")
    expect(onValueChange).toHaveBeenLastCalledWith("50.4")
    expect(screen.getByRole("option", { name: "50.4 kHz" }).getAttribute("aria-selected")).toBe("true")
    await user.keyboard("{ArrowUp}{ArrowUp}")
    expect(onValueChange).toHaveBeenLastCalledWith("48")
    await user.keyboard("{End}")
    expect(onValueChange).toHaveBeenLastCalledWith("88.2")
    await user.keyboard("{Home}")
    expect(onValueChange).toHaveBeenLastCalledWith("44.1")
  })

  test("a controlled value follows its owner", async () => {
    const { rerender } = render(<Select label="SAMPLE RATE" options={options} defaultValue="50" value="64" />)
    expect(screen.getByRole("option", { name: "64 kHz" }).getAttribute("aria-selected")).toBe("true")
    rerender(<Select label="SAMPLE RATE" options={options} defaultValue="50" value="48" />)
    expect(screen.getByRole("option", { name: "48 kHz" }).getAttribute("aria-selected")).toBe("true")
  })

  test("disabled, it leaves the tab order and keeps its value", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Select label="SAMPLE RATE" options={options} defaultValue="50" onValueChange={onValueChange} disabled />)
    await user.tab()
    await user.keyboard("{ArrowDown}")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole("option", { name: "50 kHz" }).getAttribute("aria-selected")).toBe("true")
  })
})
