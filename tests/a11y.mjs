// Accessibility check of the catalogue: axe-core in Chromium, WCAG 2.2 A
// and AA rules, on the built site. Reports every violation; focus-visible
// (2.4.7) is not an axe rule, and is an accepted failure (DECISIONS 0015).
//
//   pnpm build && node tests/a11y.mjs
import { AxeBuilder } from "@axe-core/playwright"
import { chromium } from "playwright"
import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const server = spawn("npx", ["vite", "preview", "--port", "5631", "--strictPort"], { cwd: root, stdio: "ignore" })
await new Promise((r) => setTimeout(r, 2500))
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
const page = await context.newPage()
await page.goto("http://localhost:5631/", { waitUntil: "networkidle" })
const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze()
for (const v of result.violations) {
  console.log(`${v.impact.padEnd(8)} ${v.id}: ${v.help} (${v.nodes.length})`)
  for (const n of v.nodes.slice(0, 4)) console.log(`         ${n.target.join(" ")}`)
}
console.log(`${result.violations.length} rules violated, ${result.passes.length} passed, ${result.incomplete.length} need review`)
for (const v of result.incomplete) console.log(`  review: ${v.id} (${v.nodes.length})`)
await browser.close()
server.kill()
process.exit(result.violations.length ? 1 : 0)
