# nica

A general-purpose MCP (Model Context Protocol) server providing file operations, HTTP fetch, and system information tools.

## Tools

| Tool | Description |
|---|---|
| `read_file` | Read a file's contents (utf8 or base64 encoding) |
| `write_file` | Write text content to a file, auto-creating parent directories |
| `list_directory` | List directory contents, optionally recursive |
| `fetch_url` | HTTP GET a URL; returns status, content-type, and body (capped at 512 KB) |
| `get_system_info` | Live host info: platform, CPU, memory, uptime, Node.js version |

## Resources

| URI | Description |
|---|---|
| `system://info` | Live JSON snapshot of host system information |

## Usage

### Install and build

```bash
npm install
npm run build
```

### Run

```bash
node dist/index.js
```

### Add to Claude Desktop

Add the following to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "nica": {
      "command": "node",
      "args": ["/absolute/path/to/nica/dist/index.js"]
    }
  }
}
```

## Requirements

- Node.js >= 18.0.0
