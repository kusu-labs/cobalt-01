import * as React from "react"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/ibm-plex-mono/600.css"
import { installHardware } from "@/registry/hardware/lib/install"
import "@/registry/hardware/ui/hardware/cobalt.css"

// The root of the COBALT-01 skin: everything inside it is styled by the
// skin, in the holographic theme (DECISIONS 0016 in the project: no theme
// switch until a flat theme is designed). The page-wide behaviors (haptics,
// sounds, keyboard modality, Safari's Tab order) are installed once.
function Cobalt(props: React.ComponentProps<"div">) {
  React.useEffect(installHardware, [])
  return <div data-skin="cobalt-01" data-theme="holo" {...props} />
}

export { Cobalt }
