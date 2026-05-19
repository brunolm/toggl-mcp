import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { toggl } from "../toggl/client.js";
import { jsonResult } from "./helpers.js";

export function registerWorkspaceTools(server: McpServer) {
  server.registerTool(
    "list_workspaces",
    {
      title: "List workspaces",
      description: "Lists all workspaces the authenticated user belongs to.",
      inputSchema: {},
    },
    async () => jsonResult(await toggl("/workspaces")),
  );
}
