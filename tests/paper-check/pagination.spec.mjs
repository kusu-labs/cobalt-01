// B-03's states against Paper: page 19 of 24.
const s = (name) => `states/pagination-${name}.jsx`
const next = (page) => page.locator('[data-arrow="next"]')
const tab = (n) => async (page) => {
  for (let i = 0; i < n; i++) await page.keyboard.press("Tab")
  return async () => ({ focused: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) })
}
export default {
  name: "pagination",
  live: "pagination.live.tsx",
  states: [
    { name: "v5", fixture: "v5/pagination.jsx", slot: "pagination" },
    {
      name: "hover-next",
      fixture: s("hover-next"),
      slot: "pagination",
      drive: async (page) => {
        const b = await next(page).boundingBox()
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
      },
    },
    { name: "keyboard-focus-next", fixture: s("keyboard-focus-next"), slot: "pagination", drive: tab(3) },
    {
      // A press steps at once, so the states sheet shows page 20 with the
      // key held: one click to 20, the drum settles, then Space held.
      name: "press-next",
      fixture: s("press-next"),
      slot: "pagination",
      drive: async (page) => {
        await next(page).click()
        await page.waitForTimeout(900)
        await next(page).focus()
        await page.keyboard.down(" ")
        // Holding Space puts the page in keyboard mode, so the code rightly draws
        // the focus ring too. Paper's pressed state is a pointer press with no ring,
        // and the ring has its own keyboard-focus states, so it is hidden here,
        // page-wide because the arrows sit outside #live.
        await page.addStyleTag({ content: "* { outline: none !important }" })
        return async () => {
          await page.keyboard.up(" ")
        }
      },
    },
    {
      // 0.42 of a page toward the higher numbers: 19.32 px left.
      name: "drag-wheel",
      fixture: s("drag-wheel"),
      slot: "pagination",
      drive: async (page, live) => {
        const b = await live.boundingBox()
        const x = b.x + 190.5
        const y = b.y + 32
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x - 19.32, y, { steps: 6 })
        await page.waitForTimeout(100)
        return async () => {
          await page.mouse.up()
        }
      },
    },
    { name: "keyboard-focus-wheel", fixture: s("keyboard-focus-wheel"), slot: "pagination", drive: tab(2) },
    { name: "disabled", fixture: s("disabled"), slot: "pagination", params: { disabled: "1" } },
    { name: "first-page", fixture: s("first-page"), slot: "pagination", params: { page: "1" } },
    { name: "last-page", fixture: s("last-page"), slot: "pagination", params: { page: "24" } },
  ],
}
