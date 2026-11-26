import * as React from "react"
import { createRoot } from "react-dom/client"
import { Button } from "@/registry/hardware/ui/button"
import { Cobalt } from "@/registry/hardware/ui/cobalt"
import { FlatKnob } from "@/registry/hardware/ui/flat-knob"
import { PageWheel } from "@/registry/hardware/ui/page-wheel"
import { Segmented } from "@/registry/hardware/ui/segmented-control"
import { Select } from "@/registry/hardware/ui/select"
import { SlideSwitch } from "@/registry/hardware/ui/slide-switch"
import { Slider } from "@/registry/hardware/ui/slider"
import { Switch } from "@/registry/hardware/ui/switch"

// Worst-case data for every control, to see what breaks.
const many = Array.from({ length: 40 }, (_, i) => ({ value: String(i), label: `${(i * 4.1).toFixed(1)} kHz` }))
const long = [
  { value: "a", label: "192 kHz ULTRA HIGH RESOLUTION" },
  { value: "b", label: "X" },
  { value: "c", label: "96 kHz" },
]
const cell = (title: string, child: React.ReactNode, h = 240) => (
  <div style={{ position: "relative", width: 640, height: h, border: "1px solid #1D2C38", padding: 16, boxSizing: "border-box", overflow: "visible" }}>
    <div style={{ color: "#9FAAB3", font: "11px 'IBM Plex Mono'", marginBottom: 8 }}>{title}</div>
    {child}
  </div>
)
createRoot(document.getElementById("root")!).render(
  <Cobalt style={{ display: "grid", gridTemplateColumns: "640px 640px", gap: 24, padding: 24, background: "#030B12" }}>
    {cell("button: long, one letter, hero long", <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}><Button>EXECUTE SEQUENCE NOW</Button><Button>X</Button><Button tone="primary">INITIATE FULL SHUTDOWN</Button></div>, 260)}
    {cell("knob: 0, 100, long label", <div style={{ display: "flex" }}><FlatKnob label="SPINDLE SPEED OVERRIDE" defaultValue={0} /><FlatKnob label="MAX" defaultValue={100} /></div>, 280)}
    {cell("select: long labels, first chosen", <div style={{ position: "relative", top: 30, left: 100 }}><Select label="SAMPLE RATE" options={long} defaultValue="a" /></div>, 400)}
    {cell("select: 40 options, last chosen", <div style={{ position: "relative", top: 30, left: 100 }}><Select label="RATE" options={many} defaultValue="39" /></div>, 400)}
    {cell("slider: 0 and 100", <div><Slider label="A" defaultValue={0} /><Slider label="B" defaultValue={100} /></div>, 220)}
    {cell("switch: long label, off", <div style={{ position: "relative", left: 150, top: 20 }}><Switch label="MAIN POWER SUPPLY UNIT" /></div>, 200)}
    {cell("slide switch: 5 long options", <div style={{ display: "flex", gap: 40 }}><div style={{ position: "relative", left: 20 }}><SlideSwitch label="MODE" options={["STANDBY", "MANUAL OVERRIDE", "AUTO", "SERVICE", "LOCKED"]} defaultValue="AUTO" /></div></div>, 220)}
    {cell("slide switch: vertical 5 options", <div style={{ position: "relative", left: 40 }}><SlideSwitch label="BAND" options={["LW", "MW", "SW1", "SW2", "FM STEREO WIDE"]} defaultValue="FM STEREO WIDE" orientation="vertical" side="end" /></div>, 360)}
    {cell("segmented: 2 and 6 options, long", <div><Segmented label="AB" options={["A", "B"]} defaultValue="B" /><div style={{ height: 240 }} /><Segmented label="SIX" options={["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX SIX SIX"]} defaultValue="SIX SIX SIX" /></div>, 560)}
    {cell("pagination: 1 page, 999 pages at 500", <div><PageWheel pageCount={1} /><div style={{ height: 30 }} /><PageWheel pageCount={999} defaultPage={500} /></div>, 220)}
  </Cobalt>,
)
