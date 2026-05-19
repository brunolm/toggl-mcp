import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveWorkspaceId, toggl } from "../toggl/client.js";
import { jsonResult } from "./helpers.js";

const dateRange = {
  start_date: z.string().describe("ISO date, e.g. 2026-05-01."),
  end_date: z.string().describe("ISO date, inclusive."),
};

export function registerReportTools(server: McpServer) {
  server.registerTool(
    "summary_report",
    {
      title: "Summary report",
      description: "Aggregated time totals grouped by project/user/etc.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        ...dateRange,
        grouping: z.enum(["projects", "clients", "users", "tags", "tasks"]).optional(),
        sub_grouping: z.enum(["time_entries", "tasks", "users", "tags"]).optional(),
      },
    },
    async ({ workspace_id, ...body }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(
        await toggl(`/workspace/${wid}/summary/time_entries`, {
          base: "reports",
          method: "POST",
          body,
        }),
      );
    },
  );

  server.registerTool(
    "detailed_report",
    {
      title: "Detailed report",
      description: "Per-entry breakdown for a date range. Paginated by the Toggl Reports API.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        ...dateRange,
        page_size: z.number().int().min(1).max(50).optional(),
        first_row_number: z.number().int().optional().describe("For pagination (from x-next-row-number header)."),
      },
    },
    async ({ workspace_id, ...body }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(
        await toggl(`/workspace/${wid}/search/time_entries`, {
          base: "reports",
          method: "POST",
          body,
        }),
      );
    },
  );

  server.registerTool(
    "weekly_report",
    {
      title: "Weekly report",
      description: "Weekly aggregated report.",
      inputSchema: {
        workspace_id: z.number().int().optional(),
        ...dateRange,
        grouping: z.enum(["projects", "users"]).optional(),
      },
    },
    async ({ workspace_id, ...body }) => {
      const wid = resolveWorkspaceId(workspace_id);
      return jsonResult(
        await toggl(`/workspace/${wid}/weekly/time_entries`, {
          base: "reports",
          method: "POST",
          body,
        }),
      );
    },
  );
}
