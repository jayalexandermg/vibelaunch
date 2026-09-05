# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Project Is

VibeLaunch is a CLI tool that turns a plain-English project description into a fully scaffolded, dependency-installed, health-checked dev environment. It uses the Anthropic API for its interview and stack-selection steps.

## Commands

```bash
npm run dev          # Run CLI in development mode (via tsx, no build needed)
npm run build        # Compile TypeScript to dist/
npm run typecheck    # Type-check without emitting

# Run directly during development:
npx tsx bin/vibelaunch.ts init
npx tsx bin/vibelaunch.ts init --template web-app --name my-project
```

There are no tests. TypeScript strict mode (`tsc --noEmit`) is the primary correctness check.

## Architecture

The CLI is orchestrated in `bin/vibelaunch.ts`, which runs a 6-phase pipeline:

1. **Interview** (`src/interview.ts`) — Prompts the user for a project description, then calls the LLM up to 3 rounds to extract a structured `InterviewResult` (project name, needs, suggested template, confidence score).
2. **Stack selection** (`src/stack-selector.ts`) — If LLM confidence ≥ 0.7, auto-selects from `TEMPLATE_CATALOG`; otherwise presents an interactive prompt. `TEMPLATE_CATALOG` is the single source of truth for all supported templates and their metadata.
3. **Scaffold** (`src/scaffolder.ts`) — Copies files from `src/templates/<name>/files/` into a new directory in the user's CWD. Variable substitution (`{{projectName}}`, etc.) runs on both file contents and file names via `src/utils/file-utils.ts`.
4. **Context files** — `src/vibe-rules.ts` writes `.vibe-rules` (AI coding context for the generated project). `src/readme-generator.ts` writes `README.md`. Both are static string templates keyed by template name.
5. **Install** (`src/installer.ts`) — Runs `npm install` or `pip install -r requirements.txt` in the new project dir using `execSync`.
6. **Validate** (`src/validator.ts`) — Starts the project with a timeout, watching stdout/stderr for success patterns (e.g. `ready`, `listening`, `compiled`). A failed health check is non-fatal.

### Key conventions

- **LLM calls** all go through `src/utils/llm.ts`. `ask()` returns raw text; `askJSON<T>()` strips markdown fences and parses JSON. The Anthropic client is lazily initialized and validated on first use. API key resolution order: env var → `.env` file → interactive prompt.
- **Logging** is centralized in `src/utils/logger.ts` — always use its exports (`logger.info`, `logger.step`, `logger.spinner`, etc.) rather than `console.log` directly.
- **Templates** live under `src/templates/<name>/files/`. The `tsconfig.json` excludes `src/templates` from compilation so template files aren't type-checked. Each template directory also has a `template.json` with display metadata (not used at runtime — `TEMPLATE_CATALOG` in `stack-selector.ts` is authoritative).
- **ESM throughout** — `"type": "module"` in `package.json`. All imports must use `.js` extensions (even for `.ts` source files), per NodeNext module resolution.
- **`--template` bypass flag** — skips the LLM interview entirely and synthesizes an `InterviewResult` directly, useful for testing specific templates without API calls.
