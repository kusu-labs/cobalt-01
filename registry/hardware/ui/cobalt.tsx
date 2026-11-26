import * as React from "react"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/ibm-plex-mono/600.css"
import { installHardware } from "@/registry/hardware/lib/install"
import "@/registry/hardware/ui/hardware/cobalt.css"

// The root of the COBALT-01 skin. Everything inside it is styled by the
// skin; SPEC-01's own skin, scoped to [data-skin="hardware"], never applies
// here. The site opens in the holographic theme with no switch until a flat
// theme is designed (DECISIONS 0016). The page-wide behaviors (haptics,
// sounds, the block caret) are installed once.
function Cobalt(props: React.ComponentProps<"div">) {
  React.useEffect(installHardware, [])
  return <div data-skin="cobalt-01" data-theme="holo" {...props} />
}

export { Cobalt }
