// Painted text contrast on the catalogue: each text's own colour, with its
// alpha and every ancestor's opacity, against the pixels painted behind it
// (the page drawn again with all text hidden). Reports the ratio at the
// brightest and at the median background pixel under each text box.
//
//   pnpm build && node tests/contrast.mjs
import { chromium } from "playwright"
import { PNG } from "pngjs"
import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const server = spawn("npx", ["vite", "preview", "--port", "5632", "--strictPort"], { cwd: root, stdio: "ignore" })
await new Promise((r) => setTimeout(r, 2500))
const browser = await chromium.launch()
const page = await (await browser.newContext({ viewport: { width: 1440, height: 1400 }, deviceScaleFactor: 1 })).newPage()
await page.goto("http://localhost:5632/", { waitUntil: "networkidle" })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(500)

const texts = await page.evaluate(() => {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/) || c.match(/color\(srgb ([^)]+)\)/)
    if (!m) return null
    const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    const srgb = c.startsWith("color(")
    const [r, g, b] = srgb ? parts.slice(0, 3).map((v) => v * 255) : parts.slice(0, 3)
    return { r, g, b, a: parts[3] ?? 1 }
  }
  const out = []
  for (const el of document.querySelectorAll("body *")) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (!own || el.closest("[hidden]")) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === "hidden" || cs.display === "none") continue
    // Text for assistive technology only, clipped to nothing.
    if (cs.clipPath === "inset(50%)") continue
    const color = parse(cs.color)
    if (!color || color.a === 0) continue
    let opacity = 1
    for (let e = el; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity)
    const r = el.getBoundingClientRect()
    if (r.width === 0 || opacity === 0) continue
    const disabled = !!el.closest('[data-disabled],[disabled],[aria-disabled="true"]')
    const decorative = !!el.closest('[aria-hidden="true"]')
    out.push({ text: el.textContent.trim().slice(0, 18), color, alpha: color.a * opacity, box: [r.x, r.y, r.width, r.height], size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight), disabled, decorative })
  }
  return out
})
await page.addStyleTag({ content: "* { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; }" })
await page.waitForTimeout(200)
const bg = PNG.sync.read(await page.screenshot({ fullPage: true }))
await browser.close()
server.kill()

const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
const rows = []
for (const t of texts) {
  const [x, y, w, h] = t.box.map(Math.round)
  const ratios = []
  for (let j = Math.max(0, y); j < Math.min(bg.height, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(bg.width, x + w); i++) {
      const k = (j * bg.width + i) * 4
      const [br, bgG, bb] = [bg.data[k], bg.data[k + 1], bg.data[k + 2]]
      const a = t.alpha
      const fr = a * t.color.r + (1 - a) * br, fg = a * t.color.g + (1 - a) * bgG, fb = a * t.color.b + (1 - a) * bb
      ratios.push(ratio(lum(fr, fg, fb), lum(br, bgG, bb)))
    }
  if (!ratios.length) continue
  ratios.sort((p, q) => p - q)
  const large = t.size >= 24 || (t.size >= 18.66 && t.weight >= 700)
  rows.push({ ...t, worst: ratios[0], median: ratios[Math.floor(ratios.length / 2)], need: large ? 3 : 4.5 })
}
const fails = rows.filter((r) => r.median < r.need)
for (const r of rows.sort((p, q) => p.median - q.median).slice(0, 40))
  console.log(`${r.median < r.need ? "LOW " : "ok  "} ${r.median.toFixed(2).padStart(6)} median ${r.worst.toFixed(2).padStart(6)} worst  need ${r.need}  ${r.text.padEnd(18)} ${r.size}px${r.disabled ? " disabled" : ""}${r.decorative ? " decorative" : ""}`)
console.log(`${rows.length} texts measured; ${fails.length} below their minimum at the median pixel (${fails.filter((f) => !f.disabled && !f.decorative).length} not disabled or decorative)`)
