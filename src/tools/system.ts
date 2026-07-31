import os from "node:os";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerSystemTool(server: McpServer): void {
  server.registerTool(
    "get_system_info",
    {
      description:
        "Return live information about the host: OS platform, architecture, CPU count and model, memory usage, system uptime, and Node.js version.",
    },
    async () => {
      const total = os.totalmem();
      const free = os.freemem();
      const used = total - free;
      const cpus = os.cpus();

      const info = {
        platform: os.platform(),
        arch: os.arch(),
        os_release: os.release(),
        hostname: os.hostname(),
        cpus: {
          count: cpus.length,
          model: cpus[0]?.model ?? "unknown",
        },
        memory: {
          total_mb: Math.round(total / 1024 / 1024),
          free_mb: Math.round(free / 1024 / 1024),
          used_mb: Math.round(used / 1024 / 1024),
          used_pct: Math.round((used / total) * 100),
        },
        uptime_hours: Math.round((os.uptime() / 3600) * 10) / 10,
        node_version: process.version,
        pid: process.pid,
      };

      return {
        content: [{ type: "text" as const, text: JSON.stringify(info, null, 2) }],
      };
    }
  );
}
