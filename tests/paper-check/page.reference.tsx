import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/ibm-plex-mono/600.css"
import Header from "../fixtures/paper/states/mute-key-on.jsx"
import Button from "../fixtures/paper/v5/button.jsx"
import Knob from "../fixtures/paper/v5/knob.jsx"
import Pagination from "../fixtures/paper/v5/pagination.jsx"
import Segmented from "../fixtures/paper/v5/segmented.jsx"
import Select from "../fixtures/paper/v5/select.jsx"
import SlideSwitch from "../fixtures/paper/v5/slide-switch.jsx"
import Slider from "../fixtures/paper/v5/slider.jsx"
import Switch from "../fixtures/paper/v5/switch.jsx"

// Paper's v5 page, composed from its frozen panels in the artboard's own
// layout (`Core · Holo pilot · v5 · 3D`: 1440 wide, padding 32 40 40, two
// banks with a 1 px rule under each), under the approved mute-key header.
const rule = "1px solid #1D2C38"
export default function Page() {
  return (
    <div style={{ boxSizing: "border-box", display: "flex", flexDirection: "column", width: 1440, padding: "32px 40px 40px", background: "#030B12" }}>
      <Header />
      <div style={{ display: "flex", width: "100%", borderBottom: rule }}>
        <Knob />
        <div style={{ display: "flex", flexDirection: "column", width: 720, flexShrink: 0 }}>
          <Slider />
          <Button />
        </div>
      </div>
      <div style={{ display: "flex", width: "100%", borderBottom: rule }}>
        <div style={{ display: "flex", flexDirection: "column", width: 760, flexShrink: 0 }}>
          <div style={{ display: "flex", width: "100%" }}>
            <Select />
            <Switch />
          </div>
          <Pagination />
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: 600, flexShrink: 0 }}>
          <SlideSwitch />
          <Segmented />
        </div>
      </div>
    </div>
  )
}
