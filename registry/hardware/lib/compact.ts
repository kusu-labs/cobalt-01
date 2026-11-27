import * as React from "react"

// Matches the phone breakpoint in catalog.css and the component stylesheets,
// where wider controls (slider, pagination wheel, segmented control) switch
// to their 390 px Paper geometry (`Core · Holo pilot · phone · v1`).
const COMPACT_QUERY = "(max-width: 767px)"

function subscribe(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {}
  const list = window.matchMedia(COMPACT_QUERY)
  list.addEventListener("change", onChange)
  return () => list.removeEventListener("change", onChange)
}

function snapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false
  return window.matchMedia(COMPACT_QUERY).matches
}

function useCompact(override?: boolean) {
  const narrow = React.useSyncExternalStore(subscribe, snapshot, () => false)
  return override ?? narrow
}

export { COMPACT_QUERY, useCompact }
