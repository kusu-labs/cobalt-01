# COBALT-01

Eight working controls in a hardware-and-hologram skin: brushed metal caps,
bevelled keys and recessed wells lit in one blue. Every control is built on
[Vercel UI SDK](https://ui-sdk.dev) behaviours, with haptics and synthesized
interaction sounds, and installs from a [shadcn/ui
registry](https://ui.shadcn.com/docs/registry).

| | Control | Built on |
| --- | --- | --- |
| B-01 | Knob | Number input with a scrub area |
| B-02 | Slider | Slider |
| B-03 | Pagination | Pagination, with a thumbwheel of pages |
| B-04 | Button | Button |
| B-06 | Slide switch | Radio group |
| B-07 | Segmented control | Segmented control |
| B-08 | Select | Listbox, as a picker drum |
| B-10 | Switch | Switch |

## Install from the registry

Add the registry and install what you need. The UI SDK packages are still in
beta, so pin them exactly:

```sh
npx shadcn@latest registry add @cobalt-01=https://cobalt-01.vercel.app/r/{name}.json
npx shadcn@latest add @cobalt-01/flat-knob @cobalt-01/select
npm install --save-exact @ui-sdk/core@0.1.0-beta.13 @ui-sdk/react@0.1.0-beta.13
```

Every control depends on `cobalt`, which sets the project up: a `<Cobalt>`
root, the token sheet and one stylesheet per control, IBM Plex Mono, and the
page-wide behaviours the controls rely on. Wrap your app, or any part of it:

```tsx
import { Cobalt } from "@/components/ui/cobalt"
import { FlatKnob } from "@/components/ui/flat-knob"

export function App() {
  return (
    <Cobalt>
      <FlatKnob label="SPEED" defaultValue={69} />
    </Cobalt>
  )
}
```

Components paint only through role variables (`--c01-*`) defined in
`tokens.css`; change a role there to restyle every control that uses it.
Keyboard focus shows a 2 px ice ring (`--c01-focus-ring`) on keyboard
navigation only, never on a click. Every control keeps its name and state for
assistive technology.

## Develop

```sh
pnpm install
pnpm dev              # http://localhost:5610
pnpm build            # builds the registry, then the site
pnpm test             # behaviour tests (Vitest, Testing Library)
pnpm check            # components paint only with role variables
pnpm check:paper knob # one control's states against the Paper design
pnpm check:page       # the whole page against the Paper design
```

The Paper checks render the design's own frozen HTML (`tests/fixtures/paper`)
and the real control in the same Chromium, put the control in each state
with real input, and count every differing pixel.

## Credits

COBALT-01 is built on [SPEC-01](https://github.com/shuding/spec-01) by Shu
Ding (MIT): its registry, its root and behaviours (haptics, sounds, focus
modality, Safari tabbing) and the interaction of every control come from
there; COBALT-01 redraws them. The look grew from studying Nicolas Lopardo's
film interface work; none of his screens are reproduced here.

## License

MIT. See [LICENSE](LICENSE).
