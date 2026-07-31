#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerFileTools } from "./tools/files.js";
import { registerFetchTool } from "./tools/fetch.js";
import { registerSystemTool } from "./tools/system.js";
import { registerSystemResource } from "./resources/system.js";

const server = new McpServer(
  { name: "nica", version: "1.0.0" },
  { capabilities: {} }
);

registerFileTools(server);
registerFetchTool(server);
registerSystemTool(server);
registerSystemResource(server);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write("nica MCP server running on stdio\n");
}

main().catch((err: unknown) => {
  process.stderr.write(`Fatal error: ${err}\n`);
  process.exit(1);
});
