import { config } from "../config.js";

const authHeader = "Basic " + Buffer.from(`${config.token}:api_token`).toString("base64");

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: Method;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  base?: "api" | "reports";
}

export async function toggl<T = unknown>(path: string, opts: RequestOptions = {}): Promise<T> {
  const base = opts.base === "reports" ? config.reportsBase : config.apiBase;
  const url = new URL(base + path);
  if (opts.query) {
    for (const [k, v] of Object.entries(opts.query)) {
      if (v === undefined) continue;
      url.searchParams.set(k, String(v));
    }
  }

  const method = opts.method ?? "GET";
  const headers: Record<string, string> = {
    Authorization: authHeader,
    "User-Agent": config.userAgent,
    Accept: "application/json",
  };
  let body: string | undefined;
  if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }

  const res = await fetch(url, { method, headers, body });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Toggl ${method} ${path} failed: ${res.status} ${res.statusText} — ${text}`);
  }

  if (res.status === 204) return undefined as T;

  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return undefined as T;

  return (await res.json()) as T;
}

export function resolveWorkspaceId(provided: number | undefined): number {
  if (provided !== undefined) return provided;
  if (config.defaultWorkspaceId !== undefined) return config.defaultWorkspaceId;
  throw new Error("workspace_id is required (no TOGGL_DEFAULT_WORKSPACE_ID set in .env)");
}
