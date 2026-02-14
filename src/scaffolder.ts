import { existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { rm } from "node:fs/promises";
import type { StackSelection } from "./stack-selector.js";
import { copyTemplate, ensureDir } from "./utils/file-utils.js";
import * as logger from "./utils/logger.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export interface ScaffoldResult {
  projectDir: string;
  filesCreated: string[];
}

export async function scaffold(
  selection: StackSelection
): Promise<ScaffoldResult> {
  logger.step(3, "Scaffolding your project\n");

  const { template, interviewResult } = selection;
  const projectDir = resolve(process.cwd(), interviewResult.projectName);

  if (existsSync(projectDir)) {
    throw new Error(
      `Directory "${interviewResult.projectName}" already exists. Pick a different name or remove it.`
    );
  }

  const templateDir = join(__dirname, "templates", template.name, "files");

  if (!existsSync(templateDir)) {
    throw new Error(
      `Template "${template.name}" not found at ${templateDir}. This is a bug.`
    );
  }

  const spin = logger.spinner(
    `Creating ${interviewResult.projectName}...`
  );

  const variables: Record<string, string> = {
    projectName: interviewResult.projectName,
    description: interviewResult.description,
    coreFeature: interviewResult.coreFeature,
    targetUser: interviewResult.targetUser,
    primaryWorkflow: interviewResult.primaryWorkflow,
  };

  try {
    await ensureDir(projectDir);
    const filesCreated = await copyTemplate(templateDir, projectDir, variables);
    spin.succeed(`Created ${filesCreated.length} files`);
    return { projectDir, filesCreated };
  } catch (err) {
    spin.fail("Scaffolding failed");
    // Clean up partial directory
    try {
      await rm(projectDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
    throw err;
  }
}
