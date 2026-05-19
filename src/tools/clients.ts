import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveWorkspaceId, toggl } from "../toggl/client.js";
import { jsonResult } from "./helpers.js";

export function registerClientTools(server: McpServer) {
  server.registerTool(
    "list_clients",
    {
      title: "List clients",
      description: "Lists clients in a workspace.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
      },
    },
    async ({ workspace_id }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(await toggl(`/workspaces/${wid}/clients`));
    },
  );

  server.registerTool(
    "create_client",
    {
      title: "Create client",
      description: "Creates a client in a workspace.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        name: z.string(),
        notes: z.string().optional(),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ workspace_id, ...body }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(await toggl(`/workspaces/${wid}/clients`, { method: "POST", body }));
    },
  );
}
