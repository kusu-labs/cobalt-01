import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { PageWheel } from "@/registry/hardware/ui/page-wheel"

describe("B-03 pagination", () => {
  test("is a page slider between previous and next keys", () => {
    render(<PageWheel pageCount={24} defaultPage={19} />)
    const wheel = screen.getByRole("slider", { name: "Page" })
    expect(wheel.getAttribute("aria-valuenow")).toBe("19")
    expect(wheel.getAttribute("aria-valuetext")).toBe("Page 19 of 24")
    expect(screen.getByRole("button", { name: "Previous page" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Next page" })).toBeTruthy()
  })

  test("the numbers are drawing, hidden from assistive technology, nine about the page", () => {
    render(<PageWheel pageCount={24} defaultPage={19} />)
    const drum = document.querySelector('[data-kit="page-wheel-drum"]')!
    expect(drum.getAttribute("aria-hidden")).toBe("true")
    const shown = [...drum.querySelectorAll<HTMLElement>("[data-n]")].filter((n) => !n.hidden).map((n) => n.textContent)
    expect(shown).toEqual(["15", "16", "17", "18", "19", "20", "21", "22", "23"])
  })

  test("arrow keys, Home and End move the page and report it", async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<PageWheel pageCount={24} defaultPage={19} onPageChange={onPageChange} />)
    screen.getByRole("slider", { name: "Page" }).focus()
    await user.keyboard("{ArrowRight}")
    expect(onPageChange).toHaveBeenLastCalledWith(20)
    await user.keyboard("{Home}")
    expect(onPageChange).toHaveBeenLastCalledWith(1)
    await user.keyboard("{End}")
    expect(onPageChange).toHaveBeenLastCalledWith(24)
  })

  test("the step keys stop at the ends", () => {
    const { rerender } = render(<PageWheel pageCount={24} page={1} />)
    expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(true)
    rerender(<PageWheel pageCount={24} page={24} />)
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true)
  })

  test("disabled, it takes no keys and leaves the tab order", async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<PageWheel pageCount={24} defaultPage={19} onPageChange={onPageChange} disabled />)
    const wheel = screen.getByRole("slider", { name: "Page" })
    expect(wheel.getAttribute("tabindex")).toBe("-1")
    wheel.focus()
    await user.keyboard("{ArrowRight}")
    expect(onPageChange).not.toHaveBeenCalled()
  })
})
