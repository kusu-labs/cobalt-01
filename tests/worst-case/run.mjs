import { build } from "esbuild"
import { chromium } from "playwright"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
const root = fileURLToPath(new URL("../..", import.meta.url))
const out = join(root, "tests/paper-check/out/worst-case")
mkdirSync(out, { recursive: true })
await build({ entryPoints: [join(root, "tests/worst-case/page.tsx")], bundle: true, outdir: out, entryNames: "page", format: "iife", jsx: "automatic", loader: { ".woff2": "file", ".woff": "file" }, tsconfig: join(root, "tsconfig.json"), logLevel: "error" })
writeFileSync(join(out, "index.html"), `<!doctype html><html data-skin="cobalt-01" data-theme="holo"><meta charset="utf-8"><link rel="stylesheet" href="page.css"><style>html,body{margin:0;background:#030B12}</style><body><div id="root"></div><script src="page.js"></script>`)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } })
const errors = []
page.on("pageerror", (e) => errors.push(e.message))
await page.goto(pathToFileURL(join(out, "index.html")).href)
await page.waitForTimeout(800)
await page.screenshot({ path: join(out, "worst-case.png"), fullPage: true })
console.log("errors:", errors.length, errors.slice(0, 3))
await browser.close()
