// B-06's states against Paper, on QUALITY. Hover lights HI's label; the
// drag holds the lever 0.6275 of a detent past MID, toward HI.
const s = (name) => `states/slide-switch-${name}.jsx`
const center = async (live) => {
  const b = await live.boundingBox()
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}
export default {
  name: "slide-switch",
  live: "slide-switch.live.tsx",
  states: [
    { name: "v5", fixture: "v5/slide-switch.jsx", slot: "slide-switch" },
    {
      name: "hover",
      fixture: s("hover"),
      slot: "slide-switch",
      drive: async (page) => {
        const b = await page.locator('#quality [data-kit="slide-switch-stop"]').nth(2).boundingBox()
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
      },
    },
    {
      name: "keyboard-focus",
      fixture: s("keyboard-focus"),
      slot: "slide-switch",
      drive: async (page) => {
        await page.locator('#quality [data-kit="slide-switch-stop"]').nth(1).focus()
        return async () => ({ focused: await page.evaluate(() => document.activeElement?.textContent) })
      },
    },
    {
      name: "drag",
      fixture: s("drag"),
      slot: "slide-switch",
      drive: async (page, live) => {
        const { x, y } = await center(live)
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x + 64.26, y, { steps: 6 })
        return async () => {
          await page.mouse.up()
        }
      },
    },
    { name: "disabled", fixture: s("disabled"), slot: "slide-switch", params: { disabled: "1" } },
  ],
}
