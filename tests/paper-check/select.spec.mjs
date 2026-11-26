// B-08's states against Paper. The drum's middle row is the chosen one.
const row = async (page) => {
  const b = await page.locator('#live [data-kit="wheel-frame"]').boundingBox()
  return { x: b.x + b.width / 2, y: b.y + 124.3 + 22 }
}
const s = (name) => `states/select-${name}.jsx`
export default {
  name: "select",
  live: "select.live.tsx",
  states: [
    { name: "v5", fixture: "v5/select.jsx", slot: "select" },
    { name: "rest", fixture: s("rest"), slot: "select" },
    {
      name: "hover",
      fixture: s("hover"),
      slot: "select",
      drive: async (page) => {
        const { x, y } = await row(page)
        await page.mouse.move(x, y)
      },
    },
    {
      name: "keyboard-focus",
      fixture: s("keyboard-focus"),
      slot: "select",
      drive: async (page) => {
        await page.keyboard.press("Tab")
        return async () => ({ focused: await page.evaluate(() => document.activeElement?.getAttribute("role")) })
      },
    },
    {
      name: "pressed",
      fixture: s("pressed"),
      slot: "select",
      drive: async (page) => {
        const { x, y } = await row(page)
        await page.mouse.move(x, y)
        await page.mouse.down()
        return async () => {
          await page.mouse.up()
        }
      },
    },
    {
      name: "drag-mid-turn",
      fixture: s("drag-mid-turn"),
      slot: "select",
      drive: async (page) => {
        // 43% of a 32 px row: the drum turns up by 13.76 px.
        const { x, y } = await row(page)
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x, y - 5, { steps: 2 })
        await page.mouse.move(x, y - 13.76, { steps: 4 })
        return async () => {
          const at = await page.evaluate(() => document.querySelector('[data-kit="wheel"]').scrollTop)
          await page.mouse.up()
          return { scrollTop: at }
        }
      },
    },
    { name: "disabled", fixture: s("disabled"), slot: "select", params: { disabled: "1" } },
  ],
}
