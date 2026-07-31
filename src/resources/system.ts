import os from "node:os";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerSystemResource(server: McpServer): void {
  server.registerResource(
    "system-info",
    "system://info",
    {
      title: "System Information",
      description:
        "Live host system snapshot: platform, memory, CPU count, uptime, and Node.js runtime details.",
      mimeType: "application/json",
    },
    async (uri) => {
      const total = os.totalmem();
      const free = os.freemem();

      const info = {
        platform: os.platform(),
        arch: os.arch(),
        os_release: os.release(),
        hostname: os.hostname(),
        cpu_count: os.cpus().length,
        cpu_model: os.cpus()[0]?.model ?? "unknown",
        memory: {
          total_mb: Math.round(total / 1024 / 1024),
          free_mb: Math.round(free / 1024 / 1024),
          used_pct: Math.round(((total - free) / total) * 100),
        },
        uptime_hours: Math.round((os.uptime() / 3600) * 10) / 10,
        node_version: process.version,
        timestamp: new Date().toISOString(),
      };

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(info, null, 2),
          },
        ],
      };
    }
  );
}
