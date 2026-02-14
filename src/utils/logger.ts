import chalk from "chalk";
import ora, { type Ora } from "ora";

export const banner = () => {
  console.log();
  console.log(
    chalk.bold.cyan("  VibeLaunch") + chalk.gray(" — idea to code in minutes")
  );
  console.log(chalk.gray("  ─────────────────────────────────────"));
  console.log();
};

export const info = (msg: string) => console.log(chalk.cyan("  i ") + msg);
export const success = (msg: string) =>
  console.log(chalk.green("  ✓ ") + msg);
export const warn = (msg: string) =>
  console.log(chalk.yellow("  ⚠ ") + msg);
export const error = (msg: string) => console.log(chalk.red("  ✗ ") + msg);

export const step = (num: number, msg: string) =>
  console.log(chalk.bold.white(`  [${num}/6] `) + msg);

export const spinner = (text: string): Ora =>
  ora({ text, indent: 2 }).start();

export const nl = () => console.log();

export const summary = (lines: string[]) => {
  console.log();
  console.log(chalk.bold.green("  ✅ VibeLaunch complete!"));
  console.log();
  for (const line of lines) {
    console.log("  " + line);
  }
  console.log();
};
