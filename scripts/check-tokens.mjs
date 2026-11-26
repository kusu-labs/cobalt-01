// Keeps components on the skin's role variables.
//
// Components, the catalogue and SVGs may only paint with roles (--c01-*).
// They fail on a literal colour (a hex value, or a colour function such as
// rgb(61 155 234)) and on a palette variable (--p-*), which belongs to the
// token sheet alone. Inside the token sheet, only --p-* declarations hold
// literal paint; every other declaration there aliases a primitive.
//
// Allowed everywhere: currentColor, none, url(#fragment), and the relative
// form with a role as its source, such as rgb(from var(--c01-rim) r g b / 0.4).
//
// SPEC-01's own files are listed in scripts/token-check-legacy.txt until the
// COBALT-01 skin replaces them. They are counted, not checked. Remove a file
// from that list when it is replaced.
//
//   node scripts/check-tokens.mjs              check the sources
//   node scripts/check-tokens.mjs --self-test  prove the rules on samples

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const tokenSheet = "registry/hardware/ui/hardware/tokens.css"
const scanned = ["registry", "src"]
const extensions = [".css", ".ts", ".tsx", ".svg"]

const hex = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g
const colourFunction = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*(?!from\s+var\(--c01-)/gi
const primitive = /var\(\s*--p-[\w-]+/g

// Paint values only: drop comments, url(...) references and selectors.
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1")
const stripUrls = (text) => text.replace(/url\([^)]*\)/gi, "url()")

function literalsIn(value) {
  const found = []
  for (const m of value.matchAll(hex)) found.push(m[0])
  for (const m of value.matchAll(colourFunction)) found.push(m[0].trim() + "…")
  return found
}

// CSS declarations as [name, value, line].
function declarations(css) {
  const out = []
  const clean = stripComments(css)
  const re = /([-\w]+)\s*:\s*([^;{}]+)(?=[;}])/g
  for (const m of clean.matchAll(re)) {
    const line = clean.slice(0, m.index).split("\n").length
    out.push([m[1], m[2], line])
  }
  return out
}

function checkCss(file, css, problems) {
  const isSheet = file === tokenSheet
  for (const [name, raw, line] of declarations(css)) {
    const value = stripUrls(raw)
    const literals = literalsIn(value)
    if (isSheet) {
      if (!name.startsWith("--p-") && literals.length) problems.push(`${file}:${line} ${name} holds ${literals.join(", ")}; alias a --p-* primitive`)
    } else {
      if (literals.length) problems.push(`${file}:${line} ${name} holds ${literals.join(", ")}; use a --c01-* role`)
      if (primitive.test(value)) problems.push(`${file}:${line} ${name} uses a --p-* primitive; use a --c01-* role`)
      primitive.lastIndex = 0
    }
  }
}

// Scripts and SVG: any string, attribute or style that carries paint.
function checkMarkup(file, text, problems) {
  const clean = stripUrls(file.endsWith(".svg") ? text.replace(/<!--[\s\S]*?-->/g, " ") : stripComments(text))
  clean.split("\n").forEach((lineText, i) => {
    const literals = literalsIn(lineText)
    if (literals.length) problems.push(`${file}:${i + 1} holds ${literals.join(", ")}; use a --c01-* role`)
    if (primitive.test(lineText)) problems.push(`${file}:${i + 1} uses a --p-* primitive; use a --c01-* role`)
    primitive.lastIndex = 0
  })
}

function check(file, text, problems) {
  if (file.endsWith(".css")) checkCss(file, text, problems)
  else checkMarkup(file, text, problems)
}

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, files)
    else if (extensions.some((e) => name.endsWith(e))) files.push(relative(root, path))
  }
  return files
}

function legacy() {
  const path = join(root, "scripts/token-check-legacy.txt")
  if (!existsSync(path)) return new Set()
  return new Set(
    readFileSync(path, "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#")),
  )
}

function selfTest() {
  const cases = [
    ["registry/hardware/ui/hardware/key.css", ".k { background: linear-gradient(#143A5E 0%, var(--c01-wall) 100%); }", false, "a literal in a gradient stop"],
    ["registry/hardware/ui/hardware/key.css", ".k { color: var(--p-ink-1000); }", false, "a primitive in a component"],
    ["registry/hardware/ui/hardware/key.css", ".k { color: rgb(61 155 234); }", false, "a literal colour function"],
    ["registry/hardware/ui/hardware/key.css", ".k { color: var(--c01-content); border-color: var(--c01-rim); }", true, "roles"],
    ["registry/hardware/ui/hardware/key.css", ".k { box-shadow: rgb(from var(--c01-relief-shadow) r g b / 0.7) 0 3px 8px; }", true, "relative alpha from a role"],
    ["registry/hardware/ui/hardware/key.css", "#face .k { fill: url(#grad); color: currentColor; }", true, "an id selector, url(#fragment) and currentColor"],
    [tokenSheet, '[data-skin="cobalt-01"] { --p-ink-1000: #030B12; --c01-surface: var(--p-ink-1000); }', true, "a primitive and a role alias in the token sheet"],
    [tokenSheet, '[data-skin="cobalt-01"] { --c01-surface: #030B12; }', false, "a literal on a role in the token sheet"],
    ["registry/hardware/ui/button.tsx", 'const s = { color: "#3D9BEA" }', false, "a literal in a component's inline style"],
    ["registry/hardware/ui/button.tsx", 'const s = { color: "var(--c01-accent)" } // was #3D9BEA', true, "a role, with a hex in a comment"],
    ["registry/hardware/ui/icon.svg", '<path stroke="#3D9BEA" d="M0 0"/>', false, "a literal SVG stroke"],
  ]
  let failed = 0
  for (const [file, text, shouldPass, label] of cases) {
    const problems = []
    check(file, text, problems)
    const passed = problems.length === 0
    const ok = passed === shouldPass
    if (!ok) failed++
    console.log(`${ok ? "ok  " : "FAIL"} ${shouldPass ? "passes" : "fails "} on ${label}${problems.length ? `: ${problems[0]}` : ""}`)
  }
  console.log(failed ? `${failed} self-test case(s) wrong` : `all ${cases.length} self-test cases right`)
  process.exit(failed ? 1 : 0)
}

if (process.argv.includes("--self-test")) selfTest()

const skip = legacy()
const files = scanned.flatMap((d) => walk(join(root, d))).sort()
const problems = []
let pending = 0
for (const file of files) {
  if (skip.has(file)) {
    pending++
    continue
  }
  check(file, readFileSync(join(root, file), "utf8"), problems)
}
for (const p of problems) console.error(p)
console.log(`${files.length - pending} file(s) checked, ${pending} SPEC-01 file(s) still to replace, ${problems.length} problem(s)`)
process.exit(problems.length ? 1 : 0)
