import { createAgent, registerTools } from "@ui-sdk/react/agent"

// The bridge that lets an agent read and use the catalogue's controls,
// created once in the browser. Nothing here needs a person's confirmation,
// and a browser agent (WebMCP) reaches it through registerTools.
const agent = createAgent()
registerTools(agent, { allow: () => true })

export { agent }
