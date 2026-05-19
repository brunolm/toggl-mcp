import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveWorkspaceId, toggl } from "../toggl/client.js";
import { jsonResult } from "./helpers.js";

export function registerTagTools(server: McpServer) {
  server.registerTool(
    "list_tags",
    {
      title: "List tags",
      description: "Lists tags in a workspace.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
      },
    },
    async ({ workspace_id }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(await toggl(`/workspaces/${wid}/tags`));
    },
  );

  server.registerTool(
    "create_tag",
    {
      title: "Create tag",
      description: "Creates a tag in a workspace.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        name: z.string(),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ workspace_id, name }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(await toggl(`/workspaces/${wid}/tags`, { method: "POST", body: { name } }));
    },
  );
}
