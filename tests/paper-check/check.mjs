// The Paper check: does a coded control paint exactly what Paper drew?
//
// For each state, the frozen Paper JSX of a panel is rendered twice in the
// same Chromium: once as drawn (the reference), and once with one of its
// drawn controls replaced by the real control, which real input then puts
// in the state. Every differing pixel of the whole panel counts; there is no
// threshold. It reports and never writes a reference
// (docs/references/visual-check.md in the project).
//
//   node tests/paper-check/check.mjs button        one control's states
//   node tests/paper-check/check.mjs --self-test   prove it sees a 1 px slip

import { build } from "esbuild"
import { chromium } from "playwright"
import { PNG } from "pngjs"
import { mkdirSync, writeFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = fileURLToPath(new URL("../..", import.meta.url))
const out = join(root, "tests/paper-check/out")

// Bundle one page that can render any fixture and mount the live control.
async function bundle(spec) {
  const dir = join(out, spec.name)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  const fixtures = [...new Set(spec.states.map((s) => s.fixture))]
  const entry = [
    `import * as React from "react"`,
    `import { createRoot } from "react-dom/client"`,
    `import { flushSync } from "react-dom"`,
    `import { mount } from ${JSON.stringify(join(root, "tests/paper-check", spec.live))}`,
    ...fixtures.map((f, i) => `import F${i} from ${JSON.stringify(join(root, "tests/fixtures/paper", f))}`),
    `const fixtures = {${fixtures.map((f, i) => `${JSON.stringify(f)}: F${i}`).join(", ")}}`,
    `const q = new URLSearchParams(location.search)`,
    `const host = document.getElementById("panel")`,
    `flushSync(() => createRoot(host).render(React.createElement(fixtures[q.get("fixture")])))`,
    `if (q.get("slot")) mount(host.firstElementChild, q.get("slot"), q)`,
    `document.body.dataset.ready = "1"`,
  ].join("\n")
  await build({
    stdin: { contents: entry, resolveDir: root, loader: "tsx" },
    bundle: true,
    outdir: dir,
    entryNames: "page",
    format: "iife",
    jsx: "automatic",
    target: "chrome120",
    loader: { ".woff2": "file", ".woff": "file" },
    tsconfig: join(root, "tsconfig.json"),
    logLevel: "error",
  })
  writeFileSync(
    join(dir, "index.html"),
    `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="page.css">
<style>html,body{margin:0;background:#030B12}#panel{display:inline-block}</style>
<div id="panel"></div><script src="page.js"></script>`,
  )
  return pathToFileURL(join(dir, "index.html")).href
}

function differing(a, b) {
  if (a.width !== b.width || a.height !== b.height) return { pixels: Infinity, size: [a.width, a.height, b.width, b.height] }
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
  return { pixels, diff }
}

// Run every state of a spec. Returns one row per state.
async function run(spec) {
  const url = await bundle(spec)
  const browser = await chromium.launch()
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1600, height: 1200 } })
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  const open = async (params) => {
    await page.mouse.move(0, 0)
    await page.goto(`${url}?${new URLSearchParams(params)}`)
    await page.waitForSelector("body[data-ready]", { state: "attached", timeout: 10000 }).catch(() => {
      throw new Error(`page did not render: ${errors.join("; ") || "no error reported"}`)
    })
    await page.evaluate(async () => {
      for (const w of [400, 500, 600]) await document.fonts.load(`${w} 16px "IBM Plex Mono"`, "EXECUTE")
      await document.fonts.ready
    })
  }
  const shot = async () => {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    await page.waitForTimeout(120) // past the 60 ms press transition
    return PNG.sync.read(await page.locator("#panel > *").first().screenshot({ animations: "disabled" }))
  }
  const references = new Map()
  const rows = []
  for (const state of spec.states) {
    if (!references.has(state.fixture)) {
      await open({ fixture: state.fixture })
      references.set(state.fixture, await shot())
    }
    await open({ fixture: state.fixture, slot: state.slot, ...(state.params ?? {}) })
    const live = page.locator("#live")
    const release = (await state.drive?.(page, live)) ?? (async () => {})
    const result = differing(references.get(state.fixture), await shot())
    const extra = (await release()) ?? {}
    if (result.diff && result.pixels) writeFileSync(join(out, spec.name, `${state.name}.diff.png`), PNG.sync.write(result.diff))
    rows.push({ state: state.name, pixels: result.pixels, ...(result.size && { size: result.size }), ...extra })
  }
  await browser.close()
  return rows
}

async function selfTest() {
  const spec = (await import("./button.spec.mjs")).default
  const slipped = {
    ...spec,
    name: "self-test",
    states: [{ ...spec.states.find((s) => s.name === "rest"), name: "rest-moved-1px", params: { nudge: "1" } }],
  }
  const [row] = await run(slipped)
  const ok = row.pixels > 0
  console.log(`${ok ? "ok" : "FAIL"}: a rest key moved down 1 px differs by ${row.pixels} pixels`)
  process.exit(ok ? 0 : 1)
}

if (process.argv.includes("--self-test")) await selfTest()
else {
  const name = process.argv[2]
  const spec = (await import(`./${name}.spec.mjs`)).default
  const rows = await run(spec)
  for (const r of rows) {
    const { state, pixels, size, ...extra } = r
    const notes = Object.entries(extra).map(([k, v]) => `${k} ${v}`).join(", ")
    console.log(`${String(pixels).padStart(7)}  ${state}${notes ? `  (${notes})` : ""}${size ? `  size ${size}` : ""}`)
  }
  const failed = rows.filter((r) => r.pixels !== 0)
  console.log(failed.length ? `${failed.length} of ${rows.length} states differ from Paper` : `all ${rows.length} states match Paper exactly`)
  process.exit(failed.length ? 1 : 0)
}

export { run }
