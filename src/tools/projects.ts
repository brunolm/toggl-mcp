import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveWorkspaceId, toggl } from "../toggl/client.js";
import { jsonResult } from "./helpers.js";

export function registerProjectTools(server: McpServer) {
  server.registerTool(
    "list_projects",
    {
      title: "List projects",
      description: "Lists projects in a workspace.",
      inputSchema: {
        workspace_id: z.number().int().optional().describe("Workspace ID. Falls back to TOGGL_DEFAULT_WORKSPACE_ID."),
        active: z.boolean().optional().describe("Filter by active status."),
      },
    },
    async ({ workspace_id, active }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(await toggl(`/workspaces/${wid}/projects`, { query: { active } }));
    },
  );

  server.registerTool(
    "create_project",
    {
      title: "Create project",
      description: "Creates a new project in a workspace.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        name: z.string().describe("Project name."),
        client_id: z.number().int().optional().describe("Client ID to associate."),
        color: z.string().optional().describe("Hex color, e.g. '#06aaf5'."),
        is_private: z.boolean().optional(),
        active: z.boolean().optional(),
        billable: z.boolean().optional(),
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
      return jsonResult(await toggl(`/workspaces/${wid}/projects`, { method: "POST", body }));
    },
  );
}
