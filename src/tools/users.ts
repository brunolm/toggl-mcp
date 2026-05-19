import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { toggl } from "../toggl/client.js";
import { jsonResult } from "./helpers.js";

export function registerUserTools(server: McpServer) {
  server.registerTool(
    "me",
    {
      title: "Get current user",
      description: "Returns the authenticated Toggl user (id, email, default workspace, timezone, etc.).",
      inputSchema: {},
    },
    async () => jsonResult(await toggl("/me")),
  );
}
