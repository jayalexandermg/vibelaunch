import { select } from "@inquirer/prompts";
import type { InterviewResult } from "./interview.js";
import * as logger from "./utils/logger.js";

export interface TemplateConfig {
  name: string;
  displayName: string;
  description: string;
  stack: string[];
  devCommand: string;
  installCommand: string;
  language: "typescript" | "python";
}

export interface StackSelection {
  template: TemplateConfig;
  interviewResult: InterviewResult;
}

export const TEMPLATE_CATALOG: Record<string, TemplateConfig> = {
  "web-app": {
    name: "web-app",
    displayName: "Web App",
    description: "Next.js 14 + TypeScript + Tailwind CSS + Prisma + SQLite",
    stack: ["Next.js 14", "TypeScript", "Tailwind CSS 3", "Prisma", "SQLite"],
    devCommand: "npm run dev",
    installCommand: "npm install",
    language: "typescript",
  },
  "api-server": {
    name: "api-server",
    displayName: "API Server",
    description: "Express 4 + TypeScript + Prisma + SQLite",
    stack: ["Express 4", "TypeScript", "Prisma", "SQLite"],
    devCommand: "npm run dev",
    installCommand: "npm install",
    language: "typescript",
  },
  "mcp-server": {
    name: "mcp-server",
    displayName: "MCP Server",
    description: "TypeScript + @modelcontextprotocol/sdk",
    stack: ["TypeScript", "MCP SDK", "Zod"],
    devCommand: "npm run dev",
    installCommand: "npm install",
    language: "typescript",
  },
  "cli-tool": {
    name: "cli-tool",
    displayName: "CLI Tool",
    description: "Node.js + TypeScript + Commander.js + Inquirer.js",
    stack: ["Node.js", "TypeScript", "Commander.js", "Inquirer.js"],
    devCommand: "npm run dev",
    installCommand: "npm install",
    language: "typescript",
  },
  "python-api": {
    name: "python-api",
    displayName: "Python API",
    description: "FastAPI + Python 3.11+ + SQLAlchemy + SQLite + Pydantic",
    stack: ["FastAPI", "Python 3.11+", "SQLAlchemy", "SQLite", "Pydantic"],
    devCommand: "make dev",
    installCommand: "pip install -r requirements.txt",
    language: "python",
  },
  "mobile-app": {
    name: "mobile-app",
    displayName: "Mobile App",
    description: "React Native + Expo SDK 50 + TypeScript + expo-router",
    stack: [
      "React Native",
      "Expo SDK 50",
      "TypeScript",
      "expo-router",
      "expo-sqlite",
    ],
    devCommand: "npx expo start --web",
    installCommand: "npm install",
    language: "typescript",
  },
};

export async function selectStack(
  interview: InterviewResult
): Promise<StackSelection> {
  logger.step(2, "Selecting your stack\n");

  const suggested = TEMPLATE_CATALOG[interview.suggestedTemplate];

  if (!suggested) {
    throw new Error(
      `Unknown template: ${interview.suggestedTemplate}. This shouldn't happen.`
    );
  }

  if (interview.confidence >= 0.7) {
    // High confidence — auto-select with explanation
    logger.success(`Going with ${suggested.displayName}\n`);
    logger.info(`Stack: ${suggested.stack.join(" + ")}`);
    logger.info(
      `Why: Best match for "${interview.coreFeature}" targeting ${interview.targetUser}.`
    );
    logger.nl();

    return { template: suggested, interviewResult: interview };
  }

  // Low confidence — let user choose
  logger.warn("I have a few options that could work:\n");

  const templateNames = Object.keys(TEMPLATE_CATALOG);
  // Sort so the suggested one is first
  const sorted = [
    interview.suggestedTemplate,
    ...templateNames.filter((t) => t !== interview.suggestedTemplate),
  ];

  const chosen = await select({
    message: "Which template fits best?",
    choices: sorted.map((name) => {
      const t = TEMPLATE_CATALOG[name];
      return {
        name: `${t.displayName} — ${t.description}`,
        value: name,
      };
    }),
  });

  const template = TEMPLATE_CATALOG[chosen];
  logger.nl();
  logger.success(`Going with ${template.displayName}`);
  logger.info(`Stack: ${template.stack.join(" + ")}`);
  logger.nl();

  return { template, interviewResult: interview };
}
