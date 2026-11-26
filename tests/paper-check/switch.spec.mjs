// B-10's states against Paper. The states sheet drags the thumb from ON
// 42.8 px toward OFF and holds it there.
const s = (name) => `states/switch-${name}.jsx`
const center = async (live) => {
  const b = await live.boundingBox()
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
}
export default {
  name: "switch",
  live: "switch.live.tsx",
  states: [
    { name: "v5", fixture: "v5/switch.jsx", slot: "switch" },
    { name: "rest-on", fixture: s("rest-on"), slot: "switch" },
    { name: "rest-off", fixture: s("rest-off"), slot: "switch", params: { off: "1" } },
    { name: "hover", fixture: s("hover"), slot: "switch", drive: async (page, live) => { const { x, y } = await center(live); await page.mouse.move(x, y) } },
    {
      name: "keyboard-focus",
      fixture: s("keyboard-focus"),
      slot: "switch",
      drive: async (page) => {
        await page.keyboard.press("Tab")
        return async () => ({ focused: await page.evaluate(() => document.activeElement?.getAttribute("role")) })
      },
    },
    {
      name: "drag",
      fixture: s("drag"),
      slot: "switch",
      drive: async (page, live) => {
        const { x, y } = await center(live)
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x - 42.8, y, { steps: 6 })
        return async () => {
          await page.mouse.up()
        }
      },
    },
    { name: "disabled", fixture: s("disabled"), slot: "switch", params: { disabled: "1" } },
  ],
}
