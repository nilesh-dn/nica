import fs from "node:fs/promises";
import nodePath from "node:path";
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export function registerFileTools(server: McpServer): void {
  server.registerTool(
    "read_file",
    {
      description:
        "Read the contents of a file. Returns text (utf8) or a base64 string for binary files.",
      inputSchema: {
        path: z.string().describe("Absolute or relative path to the file"),
        encoding: z
          .enum(["utf8", "base64"])
          .default("utf8")
          .describe("Return encoding — utf8 (default) or base64 for binary files"),
      },
    },
    async ({ path: filePath, encoding }) => {
      try {
        if (encoding === "base64") {
          const buf = await fs.readFile(filePath);
          return { content: [{ type: "text" as const, text: buf.toString("base64") }] };
        }
        const text = await fs.readFile(filePath, "utf8");
        return { content: [{ type: "text" as const, text }] };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text" as const, text: `Error reading file: ${(err as NodeJS.ErrnoException).message}` }],
        };
      }
    }
  );

  server.registerTool(
    "write_file",
    {
      description:
        "Write text content to a file, creating it and any missing parent directories.",
      inputSchema: {
        path: z.string().describe("Absolute or relative path to the target file"),
        content: z.string().describe("UTF-8 text content to write"),
        create_dirs: z
          .boolean()
          .default(true)
          .describe("Create parent directories if they do not exist (default: true)"),
      },
    },
    async ({ path: filePath, content, create_dirs }) => {
      try {
        if (create_dirs) {
          await fs.mkdir(nodePath.dirname(nodePath.resolve(filePath)), {
            recursive: true,
          });
        }
        await fs.writeFile(filePath, content, "utf8");
        const { size } = await fs.stat(filePath);
        return {
          content: [
            { type: "text" as const, text: `Wrote ${size} bytes to ${filePath}` },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text" as const, text: `Error writing file: ${(err as NodeJS.ErrnoException).message}` }],
        };
      }
    }
  );

  server.registerTool(
    "list_directory",
    {
      description: "List the contents of a directory, with optional recursive expansion.",
      inputSchema: {
        path: z.string().describe("Absolute or relative path to the directory"),
        recursive: z
          .boolean()
          .default(false)
          .describe("Recursively list subdirectories (default: false)"),
      },
    },
    async ({ path: dirPath, recursive }) => {
      try {
        const lines = await walkDir(dirPath, recursive, "");
        return {
          content: [
            { type: "text" as const, text: lines.length > 0 ? lines.join("\n") : "(empty)" },
          ],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: "text" as const, text: `Error listing directory: ${(err as NodeJS.ErrnoException).message}` }],
        };
      }
    }
  );
}

async function walkDir(
  base: string,
  recursive: boolean,
  prefix: string
): Promise<string[]> {
  const entries = await fs.readdir(base, { withFileTypes: true });
  const lines: string[] = [];
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    lines.push(`[${entry.isDirectory() ? "dir" : "file"}] ${rel}`);
    if (recursive && entry.isDirectory()) {
      const sub = await walkDir(nodePath.join(base, entry.name), true, rel);
      lines.push(...sub);
    }
  }
  return lines;
}
