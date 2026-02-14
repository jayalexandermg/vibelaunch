import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { StackSelection } from "./stack-selector.js";

const SCRIPTS_BY_TEMPLATE: Record<string, string> = {
  "web-app": `| Command | Description |
|---------|-------------|
| \`npm run dev\` | Start development server |
| \`npm run build\` | Build for production |
| \`npm start\` | Start production server |
| \`npm run db:push\` | Push schema changes to database |
| \`npm run db:studio\` | Open Prisma Studio |`,

  "api-server": `| Command | Description |
|---------|-------------|
| \`npm run dev\` | Start development server with hot reload |
| \`npm run build\` | Build for production |
| \`npm start\` | Start production server |
| \`npm run db:push\` | Push schema changes to database |
| \`npm run db:studio\` | Open Prisma Studio |`,

  "mcp-server": `| Command | Description |
|---------|-------------|
| \`npm run dev\` | Start development server |
| \`npm run build\` | Build for production |
| \`npm start\` | Start production server |`,

  "cli-tool": `| Command | Description |
|---------|-------------|
| \`npm run dev\` | Run CLI in development mode |
| \`npm run build\` | Build for production |
| \`npm start\` | Run built CLI |`,

  "python-api": `| Command | Description |
|---------|-------------|
| \`make install\` | Install dependencies |
| \`make dev\` | Start development server |
| \`make test\` | Run tests |`,

  "mobile-app": `| Command | Description |
|---------|-------------|
| \`npm start\` | Start Expo dev server |
| \`npm run web\` | Start web version |
| \`npm run android\` | Start Android version |
| \`npm run ios\` | Start iOS version |`,
};

export async function generateReadme(
  projectDir: string,
  selection: StackSelection
): Promise<void> {
  const { template, interviewResult } = selection;
  const scripts = SCRIPTS_BY_TEMPLATE[template.name] || "";

  const content = `# ${interviewResult.projectName}

${interviewResult.description}

## Tech Stack

${template.stack.map((s) => `- **${s}**`).join("\n")}

## Getting Started

\`\`\`bash
cd ${interviewResult.projectName}
${template.installCommand}
${template.devCommand}
\`\`\`

## Available Scripts

${scripts}

## Project Structure

This project was scaffolded with [VibeLaunch](https://github.com/your-username/vibelaunch).

## License

MIT
`;

  await writeFile(join(projectDir, "README.md"), content, "utf-8");
}
