import { render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { expect, test, vi } from "vitest"
import { Catalog } from "../src/cobalt/Catalog"

// One bridge for this file (it has no destroy).
const agent = createAgent()

test("an agent can find and use every control in the catalogue", async () => {
  const press = vi.fn()
  render(<Catalog />)
  document.querySelector('[data-tone="primary"]')!.addEventListener("click", press)

  const entries = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more")
  for (const entry of entries) expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
  const labels = entries.map((entry) => entry.label)
  for (const label of ["Interaction sounds", "SPEED", "FEED", "TORQUE", "FLOW", "VOLUME", "EXECUTE", "SAMPLE RATE", "POWER", "Page", "OUTPUT", "QUALITY", "INPUT", "PATTERN"])
    expect(labels, `${label} is missing from the snapshot`).toContain(label)
  expect(labels.filter((label) => label === "EXECUTE")).toHaveLength(1)

  const result = await agent.act({
    steps: [
      { ref: "SPEED", action: "setValue", args: [30] },
      { ref: "VOLUME", action: "setValue", args: [40] },
      { ref: "EXECUTE", action: "press" },
      { ref: "SAMPLE RATE", action: "setValue", args: ["64"] },
      { ref: "POWER", action: "setChecked", args: [false] },
      { ref: "Page", action: "setPage", args: [5] },
      { ref: "OUTPUT", action: "setValue", args: ["BOTH"] },
      { ref: "QUALITY", action: "setValue", args: ["HI"] },
      { ref: "INPUT", action: "setValue", args: ["USB"] },
      { ref: "PATTERN", action: "setValue", args: ["3"] },
      { ref: "Interaction sounds", action: "setPressed", args: [false] },
    ],
  })
  expect(result.ok, result.error?.message).toBe(true)

  // Each change reached the page and its readouts.
  expect((screen.getByRole("textbox", { name: "SPEED" }) as HTMLInputElement).value).toBe("30")
  expect(screen.getByText("VAL 040 PCT")).toBeTruthy()
  expect(press).toHaveBeenCalledTimes(1)
  expect(screen.getByText("SEL 64 kHz")).toBeTruthy()
  expect(screen.getByRole("switch", { name: "POWER" }).getAttribute("aria-checked")).toBe("false")
  expect(screen.getByText("SEL OFF")).toBeTruthy()
  expect(screen.getByText("PG 5")).toBeTruthy()
  for (const name of ["BOTH", "HI", "USB", "3"]) expect(screen.getByRole("radio", { name }).getAttribute("aria-checked")).toBe("true")
  expect(screen.getByRole("button", { name: "Interaction sounds" }).getAttribute("aria-pressed")).toBe("false")
})
