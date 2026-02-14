import chalk from "chalk";

export function greet(name: string) {
  console.log(chalk.bold.green(`\nHello, ${name}!`));
  console.log(chalk.gray("Welcome to {{projectName}}.\n"));
}
