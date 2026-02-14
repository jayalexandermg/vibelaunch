#!/usr/bin/env node
import { Command } from "commander";
import { confirm } from "@inquirer/prompts";
import * as logger from "../src/utils/logger.js";
import { runInterview } from "../src/interview.js";
import type { InterviewResult } from "../src/interview.js";
import { selectStack, TEMPLATE_CATALOG } from "../src/stack-selector.js";
import type { StackSelection } from "../src/stack-selector.js";
import { scaffold } from "../src/scaffolder.js";
import { installDependencies } from "../src/installer.js";
import { validate } from "../src/validator.js";
import { generateVibeRules } from "../src/vibe-rules.js";
import { generateReadme } from "../src/readme-generator.js";

const program = new Command();

program
  .name("vibelaunch")
  .description(
    "Turn a plain English project description into a ready-to-code dev environment"
  )
  .version("1.0.0");

program
  .command("init")
  .description("Create a new project from a natural language description")
  .option("-t, --template <name>", "Skip interview, use template directly")
  .option("-n, --name <name>", "Project name (used with --template)")
  .action(async (opts: { template?: string; name?: string }) => {
    try {
      banner();

      if (opts.template) {
        // Bypass mode: skip interview & stack selection
        const templateKey = opts.template;
        const template = TEMPLATE_CATALOG[templateKey];
        if (!template) {
          const valid = Object.keys(TEMPLATE_CATALOG).join(", ");
          throw new Error(
            `Unknown template "${templateKey}". Valid templates: ${valid}`
          );
        }

        const projectName = opts.name ?? templateKey;

        const interview: InterviewResult = {
          projectName,
          description: `A ${template.displayName} project`,
          coreFeature: template.description,
          targetUser: "developers",
          primaryWorkflow: "development",
          needsDatabase: template.stack.includes("Prisma") || template.stack.includes("SQLAlchemy"),
          needsAuth: false,
          needsExternalAPIs: [],
          suggestedTemplate: templateKey as InterviewResult["suggestedTemplate"],
          confidence: 1.0,
        };

        const selection: StackSelection = { template, interviewResult: interview };

        logger.success(`Using template: ${template.displayName}`);
        logger.info(`Stack: ${template.stack.join(" + ")}`);
        logger.nl();

        await runPipeline(selection);
      } else {
        // Interactive mode: full interview flow
        // Phase 1: Interview
        const interview = await runInterview();

        // Phase 2: Stack selection
        const selection = await selectStack(interview);

        // Confirm before scaffolding
        const ready = await confirm({
          message: `Scaffold "${interview.projectName}" with ${selection.template.displayName}?`,
          default: true,
        });

        if (!ready) {
          logger.info("No worries. Run vibelaunch init again when you're ready.");
          return;
        }

        logger.nl();

        await runPipeline(selection);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      logger.nl();
      logger.error(msg);
      process.exit(1);
    }
  });

async function runPipeline(selection: StackSelection): Promise<void> {
  const projectName = selection.interviewResult.projectName;

  // Phase 3: Scaffold
  const { projectDir } = await scaffold(selection);

  // Phase 4: Generate context files
  logger.step(4, "Generating project files\n");
  const genSpin = logger.spinner("Writing .vibe-rules and README...");
  await generateVibeRules(projectDir, selection);
  await generateReadme(projectDir, selection);
  genSpin.succeed("Generated .vibe-rules and README.md");

  // Phase 5: Install dependencies
  await installDependencies(projectDir, selection);

  // Phase 6: Validate
  await validate(projectDir, selection);

  // Done!
  logger.summary([
    `Your project is ready at ./${projectName}`,
    "",
    "Next steps:",
    `  cd ${projectName}`,
    `  ${selection.template.devCommand}`,
    "",
    "Your .vibe-rules file is ready — AI coding tools will understand your project.",
    "Happy vibing! 🚀",
  ]);
}

function banner() {
  logger.banner();
}

program.parse();
