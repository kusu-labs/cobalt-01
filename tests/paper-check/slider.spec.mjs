// B-02's states against Paper. The states sheet drags the thumb from 67 to
// 77, which is 60.8 px along the 608 px rail.
const s = (name) => `states/slider-${name}.jsx`
const center = async (live) => {
  const b = await live.boundingBox()
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}
export default {
  name: "slider",
  live: "slider.live.tsx",
  states: [
    { name: "v5", fixture: "v5/slider.jsx", slot: "slider" },
    { name: "hover", fixture: s("hover"), slot: "slider", drive: async (page, live) => { const { x, y } = await center(live); await page.mouse.move(x, y) } },
    {
      name: "keyboard-focus",
      fixture: s("keyboard-focus"),
      slot: "slider",
      drive: async (page) => {
        await page.keyboard.press("Tab")
        return async () => ({ focused: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) })
      },
    },
    {
      name: "drag",
      fixture: s("drag"),
      slot: "slider",
      drive: async (page, live) => {
        const { x, y } = await center(live)
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x + 60.8, y, { steps: 6 })
        return async () => {
          const value = await page.evaluate(() => document.querySelector('[data-kit="slider-thumb"] input')?.value)
          await page.mouse.up()
          return { value }
        }
      },
    },
    { name: "disabled", fixture: s("disabled"), slot: "slider", params: { disabled: "1" } },
  ],
}
