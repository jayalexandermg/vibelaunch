import { execSync } from "node:child_process";
import type { StackSelection } from "./stack-selector.js";
import * as logger from "./utils/logger.js";

export async function installDependencies(
  projectDir: string,
  selection: StackSelection
): Promise<boolean> {
  logger.step(5, "Installing dependencies\n");

  const { template } = selection;
  const spin = logger.spinner(`Running ${template.installCommand}...`);

  try {
    if (template.language === "python") {
      // Check if python/pip is available
      try {
        execSync("python --version", { stdio: "pipe" });
      } catch {
        try {
          execSync("python3 --version", { stdio: "pipe" });
        } catch {
          spin.fail("Python not found");
          logger.warn(
            "Install Python 3.11+ and run: pip install -r requirements.txt"
          );
          return false;
        }
      }
      execSync("pip install -r requirements.txt", {
        cwd: projectDir,
        stdio: "pipe",
        timeout: 120_000,
      });
    } else {
      execSync("npm install", {
        cwd: projectDir,
        stdio: "pipe",
        timeout: 120_000,
      });
    }

    spin.succeed("Dependencies installed");
    return true;
  } catch (err) {
    spin.fail("Install failed");
    const msg = err instanceof Error ? err.message : String(err);
    logger.error(msg.slice(0, 200));
    logger.nl();
    logger.info(`Try manually: cd ${selection.interviewResult.projectName} && ${template.installCommand}`);
    return false;
  }
}
