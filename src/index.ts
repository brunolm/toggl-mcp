#!/usr/bin/env bun
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { readPortFlag, serveHttp } from "./http.js";
import { registerClientTools } from "./tools/clients.js";
import { registerProjectTools } from "./tools/projects.js";
import { registerReportTools } from "./tools/reports.js";
import { registerTagTools } from "./tools/tags.js";
import { registerTimeEntryTools } from "./tools/time-entries.js";
import { registerUserTools } from "./tools/users.js";
import { registerWorkspaceTools } from "./tools/workspaces.js";

const INSTRUCTIONS = `This server provides access to Toggl Track (time tracking).

INVOCATION POLICY: Only invoke tools from this server when the user has explicitly mentioned "Toggl" (or "toggl") by name in their current request.

Do NOT use these tools for generic phrasings like "start a timer", "track my time", "log my work", "what did I work on", or similar — even if they sound time-tracking related — unless the user has also named Toggl.

If the user's intent is ambiguous, ask whether they want to use Toggl before calling any tool here.`;

async function main() {
  const port = readPortFlag(process.argv);
  if (port) {
    serveHttp("toggl-mcp", createServer, port);
    return;
  }

  await createServer().connect(new StdioServerTransport());
}

function createServer(): McpServer {
  const server = new McpServer(
    {
      name: "toggl-mcp",
      version: "0.1.0",
    },
    {
      instructions: INSTRUCTIONS,
    },
  );

  registerUserTools(server);
  registerWorkspaceTools(server);
  registerProjectTools(server);
  registerClientTools(server);
  registerTagTools(server);
  registerTimeEntryTools(server);
  registerReportTools(server);

  return server;
}

main().catch((err) => {
  console.error("toggl-mcp failed to start:", err);
  process.exit(1);
});
