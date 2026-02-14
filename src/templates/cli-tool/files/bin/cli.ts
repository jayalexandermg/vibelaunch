#!/usr/bin/env node
import { Command } from "commander";
import { greet } from "../src/commands/greet.js";

const program = new Command();

program
  .name("{{projectName}}")
  .description("{{description}}")
  .version("1.0.0");

program
  .command("greet")
  .description("Say hello")
  .argument("[name]", "Name to greet", "world")
  .action((name: string) => {
    greet(name);
  });

program.parse();
