#!/usr/bin/env node
// Builds the shadcn/ui registry: writes registry.json from the files under
// registry/hardware, then runs `shadcn build`, which writes public/r/*.json
// for the site to serve.
//
//   pnpm registry:build                      # also runs as part of `pnpm build`
//   REGISTRY_URL=https://example.com pnpm registry:build
//
// Items:
// - cobalt: sets a project up for COBALT-01: the <Cobalt> root, the token
//   sheet and one stylesheet per control, IBM Plex Mono, and the page-wide
//   behaviors (haptics, sounds, focus modality, Safari tabbing). Every
//   control depends on it.
// - one item per control in registry/hardware/ui.
//
// Dependencies are read from each file's imports: npm packages (pinned to the
// versions this site uses) and other registry items (from @/registry imports).
// Structure and build after SPEC-01's (https://github.com/shuding/spec-01).
import { execFileSync } from "node:child_process"
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const base = (process.env.REGISTRY_URL || "https://cobalt-01.vercel.app").replace(/\/$/, "")
const reg = "registry/hardware"
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
const read = (path) => readFileSync(join(root, path), "utf8")
const list = (dir, test = () => true) => readdirSync(join(root, dir)).filter(test).sort()
const itemUrl = (name) => `${base}/r/${name}.json`
const author = "COBALT-01, after Shu Ding's SPEC-01 <https://github.com/shuding/spec-01>"

const controls = {
  button: ["B-04 Button", "A key that never moves under the pointer: its face sinks on press. tone=\"primary\" is the large hero key."],
  "flat-knob": ["B-01 Knob", "A brushed knob with a dashed arc lit to the value and a notch; drag it or type in its readout."],
  slider: ["B-02 Slider", "A disc thumb on a recessed rail of dashes, lit below the value."],
  "page-wheel": ["B-03 Pagination", "A thumbwheel of page numbers between previous and next keys; drag, flick, scroll or step it."],
  "slide-switch": ["B-06 Slide switch", "A ribbed lever in a slot with a labeled detent per option, vertical or horizontal."],
  "segmented-control": ["B-07 Segmented control", "A ribbed key that slides along a recessed track of positions, with a lamp under each."],
  select: ["B-08 Select", "A picker drum: options turn past two marks, and the one between them is chosen."],
  switch: ["B-10 Switch", "A disc thumb in a lit capsule between OFF and ON; click or drag it."],
}

// npm packages and registry items a set of files imports. Every shared file
// (lib/, the skin) belongs to the cobalt root item.
function dependenciesOf(files, self) {
  const npm = new Set()
  const items = new Set()
  for (const file of files) {
    for (const [, spec] of read(file).matchAll(/^import\s[^"]*?"([^"]+)"/gm)) {
      if (spec.startsWith("@/registry/hardware/")) {
        const rest = spec.slice("@/registry/hardware/".length)
        const name = rest.startsWith("lib/") || rest.startsWith("ui/hardware") ? "cobalt" : rest.startsWith("ui/") ? rest.slice(3) : null
        if (!name) throw new Error(`${file}: unexpected import ${spec}`)
        if (name !== self) items.add(name)
      } else if (!spec.startsWith(".") && !spec.startsWith("@/")) {
        const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]
        if (name === "react" || name === "react-dom") continue
        const version = pkg.dependencies[name]
        if (!version) throw new Error(`${file}: ${name} isn't a dependency in package.json`)
        npm.add(`${name}@${version}`)
      }
    }
  }
  return { npm: [...npm].sort(), items: [...items].sort() }
}

function item(name, type, title, description, files, extra = {}) {
  const { npm, items } = dependenciesOf(files.map((f) => f.path), name)
  const deps = [...new Set([...(extra.after ?? []), ...items])].filter((n) => n !== name)
  return {
    name,
    type,
    title,
    description,
    author,
    ...(npm.length && { dependencies: npm }),
    ...(deps.length && { registryDependencies: deps.map(itemUrl) }),
    files,
    ...(extra.docs && { docs: extra.docs }),
    ...(extra.categories && { categories: extra.categories }),
  }
}

const target = (path) => {
  const rest = relative(reg, path)
  if (rest.startsWith("ui/")) return `@ui/${rest.slice(3)}`
  if (rest.startsWith("lib/")) return `@lib/${rest.slice(4)}`
  return `@components/${rest}`
}
const file = (path, type) => ({ path, type, target: target(path) })

const items = [
  item(
    "cobalt",
    "registry:item",
    "COBALT-01",
    "Sets a project up for COBALT-01: the <Cobalt> root, its token sheet and control stylesheets, IBM Plex Mono, and the page-wide behaviors the controls rely on (haptics, interaction sounds, focus modality and Safari's Tab order).",
    [
      file(`${reg}/ui/cobalt.tsx`, "registry:ui"),
      ...list(`${reg}/ui/hardware`, (f) => f.endsWith(".css")).map((f) => file(`${reg}/ui/hardware/${f}`, "registry:file")),
      ...list(`${reg}/lib`, (f) => f.endsWith(".ts")).map((f) => file(`${reg}/lib/${f}`, "registry:lib")),
    ],
    {
      docs: "Wrap your app (or any part of it) in <Cobalt> from @/components/ui/cobalt; everything inside is styled by the COBALT-01 skin, in its holographic theme. Pin @ui-sdk/core and @ui-sdk/react to exactly 0.1.0-beta.13.",
      categories: ["theme"],
    },
  ),
]
for (const f of list(`${reg}/ui`, (f) => f.endsWith(".tsx") && f !== "cobalt.tsx")) {
  const name = f.replace(/\.tsx$/, "")
  const meta = controls[name]
  if (!meta) throw new Error(`no title and description for ui/${f}`)
  items.push(item(name, "registry:ui", meta[0], meta[1], [file(`${reg}/ui/${f}`, "registry:ui")], { after: ["cobalt"] }))
}

writeFileSync(
  join(root, "registry.json"),
  JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "cobalt-01", homepage: base, items }, null, 2) + "\n",
)
console.log(`registry.json: ${items.length} items (${base})`)

// Start clean, so items no longer in the registry are not served.
rmSync(join(root, "public/r"), { recursive: true, force: true })
execFileSync(join(root, "node_modules/.bin/shadcn"), ["build", "--output", "public/r"], { cwd: root, stdio: "inherit" })
