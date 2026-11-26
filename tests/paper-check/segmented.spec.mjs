// B-07's states against Paper. The drag holds the key 0.619 of a position
// past 1, which chooses 2.
const s = (name) => `states/segmented-${name}.jsx`
const center = async (el) => {
  const b = await el.boundingBox()
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}
const segment = (page, i) => page.locator('[data-kit="segment"]').nth(i)
const pressOn = (i) => async (page) => {
  const b = await page.locator('[data-kit="segmented-track"]').boundingBox()
  await page.mouse.move(b.x + 59.25 + i * 130, b.y + 60)
  await page.mouse.down()
  return async () => {
    await page.mouse.up()
  }
}
export default {
  name: "segmented",
  live: "segmented.live.tsx",
  states: [
    { name: "v5", fixture: "v5/segmented.jsx", slot: "segmented" },
    { name: "hover", fixture: s("hover"), slot: "segmented", drive: async (page) => { const { x, y } = await center(segment(page, 1)); await page.mouse.move(x, y) } },
    {
      name: "keyboard-focus",
      fixture: s("keyboard-focus"),
      slot: "segmented",
      drive: async (page) => {
        await page.keyboard.press("Tab")
        return async () => ({ focused: await page.evaluate(() => document.activeElement?.textContent) })
      },
    },
    { name: "press-selected", fixture: s("press-selected"), slot: "segmented", drive: pressOn(0) },
    { name: "press-unselected", fixture: s("press-unselected"), slot: "segmented", drive: pressOn(1) },
    {
      name: "drag",
      fixture: s("drag"),
      slot: "segmented",
      drive: async (page) => {
        // From the control's whole-pixel origin: the key's centre rests at
        // 59.65 px and is dragged to 140.13 px.
        const root = await page.locator('[data-kit="segmented"]').boundingBox()
        const y = root.y + 106.4
        await page.mouse.move(root.x + 59.65, y)
        await page.mouse.down()
        await page.mouse.move(root.x + 140.13, y, { steps: 6 })
        return async () => {
          await page.mouse.up()
        }
      },
    },
    { name: "disabled", fixture: s("disabled"), slot: "segmented", params: { disabled: "1" } },
  ],
}
