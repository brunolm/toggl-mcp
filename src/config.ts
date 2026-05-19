import { config as dotenvConfig } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
dotenvConfig({ path: resolve(here, "..", ".env") });

const token = process.env.TOGGL_API_TOKEN;
if (!token) {
  throw new Error("TOGGL_API_TOKEN is not set. Copy .env.example to .env and fill it in.");
}

const defaultWorkspaceRaw = process.env.TOGGL_DEFAULT_WORKSPACE_ID;
const defaultWorkspaceId = defaultWorkspaceRaw ? Number(defaultWorkspaceRaw) : undefined;
if (defaultWorkspaceRaw && Number.isNaN(defaultWorkspaceId)) {
  throw new Error(`TOGGL_DEFAULT_WORKSPACE_ID must be a number, got "${defaultWorkspaceRaw}"`);
}

export const config = {
  token,
  defaultWorkspaceId,
  apiBase: "https://api.track.toggl.com/api/v9",
  reportsBase: "https://api.track.toggl.com/reports/api/v3",
  userAgent: "toggl-mcp/0.1.0",
};
