// B-01's states against Paper. Only a drag changes how the knob looks: the
// states sheet drags SPEED from 69 down to 55.
const s = (name) => `states/knob-${name}.jsx`
const center = async (live) => {
  const b = await live.boundingBox()
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}
export default {
  name: "knob",
  live: "knob.live.tsx",
  states: [
    { name: "v5", fixture: "v5/knob.jsx", slot: "knob" },
    {
      name: "hover",
      fixture: s("hover"),
      slot: "knob",
      drive: async (page, live) => {
        const { x, y } = await center(live)
        await page.mouse.move(x, y)
      },
    },
    {
      name: "keyboard-focus",
      fixture: s("keyboard-focus"),
      slot: "knob",
      drive: async (page) => {
        await page.keyboard.press("Tab")
        return async () => ({ focused: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) })
      },
    },
    {
      name: "drag",
      fixture: s("drag"),
      slot: "knob",
      drive: async (page, live) => {
        const { x, y } = await center(live)
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x, y + 28, { steps: 7 })
        return async () => {
          const value = await page.evaluate(() => document.querySelector('[data-kit="knob-readout"]').value)
          await page.mouse.up()
          return { value }
        }
      },
    },
    { name: "disabled", fixture: s("disabled"), slot: "knob", params: { disabled: "1" } },
  ],
}
