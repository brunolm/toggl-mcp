# toggl-mcp

MCP server for [Toggl Track](https://track.toggl.com). Exposes time entries, workspaces, projects, clients, tags, reports, and user info to MCP clients (Claude Code, Claude Desktop, etc.) over stdio.

## Prerequisites

- [mise](https://mise.jdx.dev/) (manages node + bun versions via `.mise.toml`)
- A Toggl Track API token — [get it here](https://track.toggl.com/profile)

## Setup

```powershell
mise install
bun install
cp .env.example .env
# edit .env and set TOGGL_API_TOKEN
```

## Run

```powershell
bun run dev      # watch mode
bun run start    # one-shot
```

## Hook into Claude Code

Add to your Claude Code MCP config (`claude_desktop_config.json` or equivalent). Replace `<path-to-toggl-mcp>` with the absolute path where you cloned this repo (use forward slashes even on Windows):

```json
{
  "mcpServers": {
    "toggl": {
      "command": "bun",
      "args": ["run", "<path-to-toggl-mcp>/src/index.ts"]
    }
  }
}
```

Or register it via the Claude Code CLI from inside the project directory:

```sh
claude mcp add toggl --scope user -- bun run "$(pwd)/src/index.ts"
```

The `.env` file in the project root is loaded automatically.

## Tools exposed

| Area         | Tools |
|--------------|-------|
| Users        | `me` |
| Workspaces   | `list_workspaces` |
| Projects     | `list_projects`, `create_project` |
| Clients      | `list_clients`, `create_client` |
| Tags         | `list_tags`, `create_tag` |
| Time entries | `list_time_entries`, `get_current_time_entry`, `start_time_entry`, `stop_time_entry`, `update_time_entry`, `delete_time_entry` |
| Reports      | `summary_report`, `detailed_report`, `weekly_report` |

## Toggl API references

- v9 API: https://engineering.toggl.com/docs/
- Reports v3: https://engineering.toggl.com/docs/reports_start
