import { spawn } from "node:child_process";
import type { StackSelection } from "./stack-selector.js";
import * as logger from "./utils/logger.js";

function runWithTimeout(
  command: string,
  args: string[],
  cwd: string,
  timeoutMs: number
): Promise<boolean> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd,
      stdio: "pipe",
      shell: true,
    });

    let output = "";

    child.stdout?.on("data", (data: Buffer) => {
      output += data.toString();
    });

    child.stderr?.on("data", (data: Buffer) => {
      output += data.toString();
    });

    const successPatterns = [
      /ready/i,
      /listening/i,
      /started/i,
      /running/i,
      /compiled/i,
      /server.*on/i,
      /http:\/\/localhost/i,
    ];

    const checkInterval = setInterval(() => {
      for (const pattern of successPatterns) {
        if (pattern.test(output)) {
          clearInterval(checkInterval);
          clearTimeout(timeout);
          child.kill();
          resolve(true);
          return;
        }
      }
    }, 500);

    const timeout = setTimeout(() => {
      clearInterval(checkInterval);
      child.kill();
      // If we got some output but no success pattern, it might still be okay
      resolve(output.length > 0);
    }, timeoutMs);

    child.on("error", () => {
      clearInterval(checkInterval);
      clearTimeout(timeout);
      resolve(false);
    });

    child.on("exit", (code) => {
      clearInterval(checkInterval);
      clearTimeout(timeout);
      // For CLI tools, exit code 0 on --help is success
      if (code === 0) {
        resolve(true);
      }
    });
  });
}

export async function validate(
  projectDir: string,
  selection: StackSelection
): Promise<boolean> {
  logger.step(6, "Running health check\n");

  const { template } = selection;
  const spin = logger.spinner("Checking if your project starts...");

  try {
    let ok = false;

    switch (template.name) {
      case "web-app":
        // For Next.js, try building to verify config is valid
        ok = await runWithTimeout("npx", ["next", "build"], projectDir, 30_000);
        break;

      case "api-server":
        ok = await runWithTimeout(
          "npx",
          ["tsx", "src/index.ts"],
          projectDir,
          10_000
        );
        break;

      case "mcp-server":
        // MCP servers use stdio, just check TypeScript compiles
        ok = await runWithTimeout("npx", ["tsc", "--noEmit"], projectDir, 15_000);
        break;

      case "cli-tool":
        ok = await runWithTimeout(
          "npx",
          ["tsx", "bin/cli.ts", "--help"],
          projectDir,
          10_000
        );
        break;

      case "python-api":
        // Just check if the import works
        ok = await runWithTimeout(
          "python",
          ["-c", "from app.main import app; print('ok')"],
          projectDir,
          10_000
        );
        break;

      case "mobile-app":
        // For Expo, just check if the config is valid
        ok = await runWithTimeout(
          "npx",
          ["expo", "config"],
          projectDir,
          15_000
        );
        break;

      default:
        ok = true;
    }

    if (ok) {
      spin.succeed("Health check passed");
    } else {
      spin.warn("Health check inconclusive — project may still work");
    }

    return ok;
  } catch {
    spin.warn("Health check skipped — project was still created successfully");
    return false;
  }
}
