import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, test, vi } from "vitest"
import { Button } from "@/registry/hardware/ui/button"
import { Cobalt } from "@/registry/hardware/ui/cobalt"

describe("B-04 button", () => {
  test("is a button named by its label, with the label inside one face part", () => {
    render(<Button>EXECUTE</Button>)
    const button = screen.getByRole("button", { name: "EXECUTE" })
    const faces = button.querySelectorAll('[data-kit="button-face"]')
    expect(faces).toHaveLength(1)
    expect(faces[0].textContent).toBe("EXECUTE")
    expect(button.getAttribute("data-kit")).toBe("button")
    expect(button.getAttribute("type")).toBe("button")
    expect(button.hasAttribute("aria-disabled")).toBe(false)
    expect(button.hasAttribute("aria-pressed")).toBe(false)
  })

  test("a click, Enter and Space each press it exactly once", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>EXECUTE</Button>)
    const button = screen.getByRole("button", { name: "EXECUTE" })
    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
    button.focus()
    await user.keyboard("{Enter}")
    expect(onClick).toHaveBeenCalledTimes(2)
    await user.keyboard(" ")
    expect(onClick).toHaveBeenCalledTimes(3)
  })

  test("a click on the face presses the button", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>EXECUTE</Button>)
    await user.click(screen.getByText("EXECUTE"))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test("disabled, it takes no presses and leaves the tab order", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        EXECUTE
      </Button>,
    )
    const button = screen.getByRole("button", { name: "EXECUTE" })
    await user.click(button)
    await user.tab()
    expect(onClick).not.toHaveBeenCalled()
    expect(document.activeElement).not.toBe(button)
    expect(button.hasAttribute("data-disabled")).toBe(true)
  })

  test("tone marks the hero key, and secondary is the default", () => {
    render(
      <>
        <Button tone="primary">RUN</Button>
        <Button>STOP</Button>
      </>,
    )
    expect(screen.getByRole("button", { name: "RUN" }).getAttribute("data-tone")).toBe("primary")
    expect(screen.getByRole("button", { name: "STOP" }).getAttribute("data-tone")).toBe("secondary")
  })

  test("a render-function label still sits inside the face", () => {
    render(<Button>{(state) => (state.pending ? "WAIT" : "EXECUTE")}</Button>)
    const button = screen.getByRole("button", { name: "EXECUTE" })
    expect(button.querySelector('[data-kit="button-face"]')?.textContent).toBe("EXECUTE")
  })
})

describe("COBALT-01 root", () => {
  test("scopes the skin and opens in the holographic theme", () => {
    render(
      <Cobalt data-testid="root">
        <Button>EXECUTE</Button>
      </Cobalt>,
    )
    const root = screen.getByTestId("root")
    expect(root.getAttribute("data-skin")).toBe("cobalt-01")
    expect(root.getAttribute("data-theme")).toBe("holo")
    expect(root.contains(screen.getByRole("button", { name: "EXECUTE" }))).toBe(true)
  })
})
