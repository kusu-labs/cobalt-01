import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Catalog } from "./cobalt/Catalog"
import "./cobalt/agent"
import "./cobalt/catalog.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Catalog />
  </StrictMode>,
)
