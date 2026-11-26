// The page check: the whole catalogue against Paper's v5 page, composed
// from the frozen panels (page.reference.tsx), in one Chromium at 2x.
// Every differing pixel counts; it reports and writes a diff image.
//
//   node tests/paper-check/page.mjs

import { build } from "esbuild"
import { chromium } from "playwright"
import { PNG } from "pngjs"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = fileURLToPath(new URL("../..", import.meta.url))
const out = join(root, "tests/paper-check/out/page")
mkdirSync(out, { recursive: true })

async function page(name, entry, htmlAttrs) {
  await build({
    stdin: { contents: entry, resolveDir: root, loader: "tsx" },
    bundle: true, outdir: out, entryNames: name, format: "iife", jsx: "automatic", target: "chrome120",
    loader: { ".woff2": "file", ".woff": "file" }, tsconfig: join(root, "tsconfig.json"), logLevel: "error",
  })
  writeFileSync(join(out, `${name}.html`), `<!doctype html><html ${htmlAttrs}><meta charset="utf-8"><link rel="stylesheet" href="${name}.css"><style>html,body{margin:0}</style><body><div id="root"></div><script src="${name}.js"></script>`)
  return pathToFileURL(join(out, `${name}.html`)).href
}

const ref = await page("reference", `import * as React from "react"; import { createRoot } from "react-dom/client"; import Page from "./tests/paper-check/page.reference.tsx"; createRoot(document.getElementById("root")).render(React.createElement(Page))`, `style="background:#030B12"`)
const live = await page("live", `import * as React from "react"; import { createRoot } from "react-dom/client"; import { Catalog } from "./src/cobalt/Catalog"; import "./src/cobalt/catalog.css"; createRoot(document.getElementById("root")).render(React.createElement(Catalog))`, `data-skin="cobalt-01" data-theme="holo"`)

const browser = await chromium.launch()
const tab = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1440, height: 1000 } })
const shot = async (url) => {
  await tab.goto(url)
  await tab.waitForTimeout(300)
  await tab.evaluate(async () => {
    for (const w of [400, 500, 600]) await document.fonts.load(`${w} 16px "IBM Plex Mono"`, "0")
    await document.fonts.ready
  })
  await tab.mouse.move(0, 0)
  await tab.waitForTimeout(700)
  return PNG.sync.read(await tab.locator("#root > *").first().screenshot({ animations: "disabled" }))
}
const a = await shot(ref)
const b = await shot(live)
await browser.close()
if (a.width !== b.width || a.height !== b.height) {
  console.log(`size differs: Paper ${a.width}x${a.height}, code ${b.width}x${b.height}`)
  process.exit(1)
}
const diff = new PNG({ width: a.width, height: a.height })
let pixels = 0
for (let i = 0; i < a.data.length; i += 4) {
  const same = a.data[i] === b.data[i] && a.data[i + 1] === b.data[i + 1] && a.data[i + 2] === b.data[i + 2] && a.data[i + 3] === b.data[i + 3]
  if (!same) pixels++
  diff.data[i] = same ? a.data[i] >> 2 : 255
  diff.data[i + 1] = same ? a.data[i + 1] >> 2 : 0
  diff.data[i + 2] = same ? a.data[i + 2] >> 2 : 64
  diff.data[i + 3] = 255
}
writeFileSync(join(out, "page.diff.png"), PNG.sync.write(diff))
writeFileSync(join(out, "live.png"), PNG.sync.write(b))
console.log(`${pixels} differing pixels across the page (${a.width}x${a.height} device pixels)`)
process.exit(pixels ? 1 : 0)
