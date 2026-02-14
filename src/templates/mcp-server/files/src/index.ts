#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "{{projectName}}",
  version: "1.0.0",
});

// Example tool
server.tool(
  "hello",
  "Says hello to the given name",
  { name: z.string().describe("Name to greet") },
  async ({ name }) => ({
    content: [{ type: "text", text: `Hello, ${name}! Welcome to {{projectName}}.` }],
  })
);

// Example resource
server.resource(
  "info",
  "info://server",
  async () => ({
    contents: [
      {
        uri: "info://server",
        text: JSON.stringify({
          name: "{{projectName}}",
          description: "{{description}}",
          version: "1.0.0",
        }),
      },
    ],
  })
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("{{projectName}} MCP server running on stdio");
}

main().catch(console.error);
