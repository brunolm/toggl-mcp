import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveWorkspaceId, toggl } from "../toggl/client.js";
import { jsonResult } from "./helpers.js";

export function registerTimeEntryTools(server: McpServer) {
  server.registerTool(
    "list_time_entries",
    {
      title: "List time entries",
      description: "Lists the authenticated user's time entries. Defaults to the last 9 days.",
      inputSchema: {
        start_date: z.string().optional().describe("ISO 8601, e.g. 2026-05-01."),
        end_date: z.string().optional().describe("ISO 8601, exclusive."),
        since: z.number().int().optional().describe("Unix timestamp; entries changed after this."),
        meta: z.boolean().optional().describe("Include project/client/tag metadata."),
      },
    },
    async ({ start_date, end_date, since, meta }) =>
      jsonResult(await toggl("/me/time_entries", { query: { start_date, end_date, since, meta } })),
  );

  server.registerTool(
    "get_current_time_entry",
    {
      title: "Get current running time entry",
      description: "Returns the currently running time entry, or null if none.",
      inputSchema: {},
    },
    async () => jsonResult(await toggl("/me/time_entries/current")),
  );

  server.registerTool(
    "start_time_entry",
    {
      title: "Start a time entry",
      description: "Starts a new running time entry. Set duration to -1 to mark it as running (default).",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        description: z.string().optional(),
        project_id: z.number().int().optional(),
        tags: z.array(z.string()).optional(),
        billable: z.boolean().optional(),
        start: z.string().optional().describe("ISO 8601 start time. Defaults to now."),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ workspace_id, description, project_id, tags, billable, start }) => {
      const wid = resolveWorkspaceId(workspace_id);
      const body = {
        workspace_id: wid,
        description,
        project_id,
        tags,
        billable,
        start: start ?? new Date().toISOString(),
        duration: -1,
        created_with: "toggl-mcp",
      };
      return jsonResult(await toggl(`/workspaces/${wid}/time_entries`, { method: "POST", body }));
    },
  );

  server.registerTool(
    "stop_time_entry",
    {
      title: "Stop a time entry",
      description: "Stops a running time entry.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        time_entry_id: z.number().int(),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ workspace_id, time_entry_id }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(
        await toggl(`/workspaces/${wid}/time_entries/${time_entry_id}/stop`, { method: "PATCH" }),
      );
    },
  );

  server.registerTool(
    "update_time_entry",
    {
      title: "Update a time entry",
      description: "Updates fields on an existing time entry.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        time_entry_id: z.number().int(),
        description: z.string().optional(),
        project_id: z.number().int().nullable().optional(),
        tags: z.array(z.string()).optional(),
        tag_action: z.enum(["add", "remove"]).optional().describe("How tags array applies."),
        billable: z.boolean().optional(),
        start: z.string().optional(),
        stop: z.string().optional(),
        duration: z.number().int().optional(),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ workspace_id, time_entry_id, ...body }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(
        await toggl(`/workspaces/${wid}/time_entries/${time_entry_id}`, { method: "PUT", body }),
      );
    },
  );

  server.registerTool(
    "delete_time_entry",
    {
      title: "Delete a time entry",
      description: "Deletes a time entry. Destructive — cannot be undone.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        time_entry_id: z.number().int(),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ workspace_id, time_entry_id }) => {
      const wid = resolveWorkspaceId(workspace_id);
      await toggl(`/workspaces/${wid}/time_entries/${time_entry_id}`, { method: "DELETE" });
      return jsonResult({ deleted: true, time_entry_id });
    },
  );
}
