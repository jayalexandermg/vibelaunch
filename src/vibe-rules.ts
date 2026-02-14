import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { StackSelection } from "./stack-selector.js";

const TEMPLATE_RULES: Record<string, string> = {
  "web-app": `## Architecture
- App Router (src/app/)
- Prisma for data layer (prisma/schema.prisma)
- Server components by default
- Tailwind CSS for all styling

## Coding Standards
- TypeScript strict mode — no \`any\` types
- Functional components only
- Use server actions for mutations
- Use Tailwind utility classes, no inline styles

## Key Files
- prisma/schema.prisma — Database schema
- src/app/layout.tsx — Root layout
- src/app/page.tsx — Home page
- src/app/globals.css — Global styles

## Forbidden
- No \`any\` types
- No \`var\` declarations
- No inline styles (use Tailwind)
- No client components unless necessary (prefer server components)`,

  "api-server": `## Architecture
- Express with modular route files (src/routes/)
- Prisma for data layer (prisma/schema.prisma)
- Middleware in src/middleware/
- Environment config via dotenv

## Coding Standards
- TypeScript strict mode — no \`any\` types
- Use async/await for all async operations
- Validate request bodies before processing
- Return consistent JSON response shapes

## Key Files
- src/index.ts — Server entry point
- src/routes/ — Route handlers
- src/middleware/error-handler.ts — Global error handler
- prisma/schema.prisma — Database schema

## Forbidden
- No \`any\` types
- No \`var\` declarations
- No unhandled promise rejections
- No secrets in source code`,

  "mcp-server": `## Architecture
- MCP SDK server with stdio transport
- Tools defined in src/tools/
- Resources defined in src/resources/
- Zod for input validation

## Coding Standards
- TypeScript strict mode — no \`any\` types
- Each tool in its own file
- Use Zod schemas for all tool parameters
- Return structured content arrays

## Key Files
- src/index.ts — Server entry + tool/resource registration
- src/tools/ — Individual tool implementations
- src/resources/ — Resource providers

## Forbidden
- No \`any\` types
- No console.log (use console.error for MCP servers)
- No unvalidated inputs`,

  "cli-tool": `## Architecture
- Commander.js for command routing (bin/cli.ts)
- Commands in src/commands/
- Utilities in src/utils/
- Inquirer.js for interactive prompts

## Coding Standards
- TypeScript strict mode — no \`any\` types
- One command per file in src/commands/
- Use chalk for colored output
- Use ora for spinners/progress

## Key Files
- bin/cli.ts — CLI entry point and command definitions
- src/commands/ — Individual command implementations
- src/utils/ — Shared utilities

## Forbidden
- No \`any\` types
- No \`var\` declarations
- No synchronous file operations in commands
- No process.exit() — throw errors instead`,

  "python-api": `## Architecture
- FastAPI with modular router files (app/routes/)
- SQLAlchemy for data layer (app/database.py)
- Models in app/models/
- Pydantic for request/response schemas

## Coding Standards
- Type hints on all functions
- Use Pydantic models for all request/response bodies
- Use dependency injection for database sessions
- Follow PEP 8 naming conventions

## Key Files
- app/main.py — FastAPI app entry point
- app/database.py — Database connection and session
- app/models/ — SQLAlchemy models
- app/routes/ — Route handlers

## Forbidden
- No raw SQL queries (use SQLAlchemy ORM)
- No global mutable state
- No secrets in source code`,

  "mobile-app": `## Architecture
- Expo Router for file-based navigation (app/)
- React Native components with StyleSheet
- expo-sqlite for local data storage

## Coding Standards
- TypeScript strict mode — no \`any\` types
- Functional components with hooks
- Use StyleSheet.create for all styles
- Keep screens in app/ directory

## Key Files
- app/_layout.tsx — Root navigation layout
- app/index.tsx — Home screen
- app.json — Expo configuration

## Forbidden
- No \`any\` types
- No inline styles (use StyleSheet)
- No platform-specific code without Platform.select()
- No native modules without Expo compatibility check`,
};

export async function generateVibeRules(
  projectDir: string,
  selection: StackSelection
): Promise<void> {
  const { template, interviewResult } = selection;

  const templateRules = TEMPLATE_RULES[template.name] || "";

  const content = `# Project: ${interviewResult.projectName}
# ${interviewResult.description}

## Tech Stack
${template.stack.map((s) => `- ${s}`).join("\n")}

${templateRules}
`;

  await writeFile(join(projectDir, ".vibe-rules"), content, "utf-8");
}
