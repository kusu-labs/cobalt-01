// B-04's states against Paper. Each press is held while the panel is
// captured, then released, and the release must click exactly once.
const center = async (live) => {
  const b = await live.boundingBox()
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, b }
}
const hover = async (page, live) => {
  const { x, y } = await center(live)
  await page.mouse.move(x, y)
}
const pressAt = (where) => async (page, live) => {
  const { x, y, b } = await center(live)
  const at = { center: y, top: b.y + 1, wall: b.y + b.height - 2 }[where]
  await page.mouse.move(x, at)
  await page.mouse.down()
  return async () => {
    await page.mouse.up()
    return { clicks: await page.evaluate(() => window.clicks) }
  }
}
const spaceHeld = async (page, live) => {
  await live.focus()
  await page.keyboard.down(" ")
  // Holding Space puts the page in keyboard mode, so the code rightly draws
  // the focus ring too. Paper's pressed state is a pointer press with no ring,
  // and the ring has its own keyboard-focus states, so it is hidden here.
  await page.addStyleTag({ content: "#live, #live * { outline: none !important }" })
  return async () => {
    await page.keyboard.up(" ")
    return { clicks: await page.evaluate(() => window.clicks) }
  }
}

const v5 = "v5/button.jsx"
export default {
  name: "button",
  live: "button.live.tsx",
  states: [
    { name: "rest", fixture: v5, slot: "rest" },
    { name: "hover", fixture: v5, slot: "hover", drive: hover },
    { name: "pressed", fixture: v5, slot: "pressed", drive: pressAt("center") },
    { name: "pressed-top-edge", fixture: v5, slot: "pressed", drive: pressAt("top") },
    { name: "pressed-on-wall", fixture: v5, slot: "pressed", drive: pressAt("wall") },
    { name: "pressed-space-held", fixture: v5, slot: "pressed", drive: spaceHeld },
    { name: "focus", fixture: v5, slot: "focus", drive: async (page, live) => live.focus() },
    { name: "disabled", fixture: v5, slot: "disabled" },
    { name: "hero-rest", fixture: v5, slot: "hero" },
    { name: "hero-hover", fixture: "states/button-hero-hover.jsx", slot: "hero", drive: hover },
    { name: "hero-pressed", fixture: "states/button-hero-pressed.jsx", slot: "hero", drive: pressAt("center") },
    { name: "hero-disabled", fixture: "states/button-hero-disabled.jsx", slot: "hero", params: { disabled: "1" } },
  ],
}
