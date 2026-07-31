import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

const MAX_BODY_BYTES = 512 * 1024;

export function registerFetchTool(server: McpServer): void {
  server.registerTool(
    "fetch_url",
    {
      description:
        "Fetch the content of a URL via HTTP GET. Returns status, headers, and body text. Body is capped at 512 KB.",
      inputSchema: {
        url: z.string().url().describe("The URL to fetch"),
        headers: z
          .record(z.string())
          .optional()
          .describe("Optional HTTP request headers as key-value pairs"),
        timeout_ms: z
          .number()
          .int()
          .positive()
          .default(10_000)
          .describe("Request timeout in milliseconds (default: 10000)"),
      },
    },
    async ({ url, headers, timeout_ms }) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout_ms);
      try {
        const response = await fetch(url, {
          method: "GET",
          headers: headers as HeadersInit | undefined,
          signal: controller.signal,
        });
        clearTimeout(timer);

        const rawBuffer = await response.arrayBuffer();
        const clipped = rawBuffer.byteLength > MAX_BODY_BYTES;
        const bodyText = new TextDecoder("utf-8", { fatal: false }).decode(
          clipped ? rawBuffer.slice(0, MAX_BODY_BYTES) : rawBuffer
        );

        const lines = [
          `Status: ${response.status} ${response.statusText}`,
          `Content-Type: ${response.headers.get("content-type") ?? "(none)"}`,
          `Body: ${rawBuffer.byteLength} bytes${clipped ? " (output truncated to 512 KB)" : ""}`,
          "",
          bodyText,
        ];
        return { content: [{ type: "text" as const, text: lines.join("\n") }] };
      } catch (err) {
        clearTimeout(timer);
        const msg = controller.signal.aborted
          ? `Request timed out after ${timeout_ms} ms`
          : (err as Error).message;
        return {
          isError: true,
          content: [{ type: "text" as const, text: `Error fetching ${url}: ${msg}` }],
        };
      }
    }
  );
}
