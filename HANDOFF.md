# Session Handoff

Written 2026-09-05. Purpose: let a fresh agent (or human) resume this work with full context, using only this file plus the repo.

---

## 1. What this project is

**VibeLaunch** — a CLI that turns a plain-English project description into a scaffolded, dependency-installed, health-checked dev environment. Built as a submission for the BridgeMind Vibeathon 2026.

- Repo: `jayalexandermg/vibelaunch` (private), default branch `master`
- Entry point: `bin/vibelaunch.ts`, run via `npx tsx bin/vibelaunch.ts init`
- Uses the Anthropic API for its interview + stack-selection steps

`CLAUDE.md` at repo root has the full architecture writeup. Read it first — this file does not duplicate it.

---

## 2. Where we are right now

**Branch:** `claude/add-claude-documentation-j9nBE` — pushed, 1 commit ahead of `master`.

| | |
|---|---|
| `master` HEAD | `958297f` Add .claude/ to .gitignore |
| Working branch HEAD | `b8e468f` Add CLAUDE.md with codebase guidance |
| Working tree | clean (before this handoff commit) |
| Open PRs | **none** — repo has never had a PR |

**Last thing done:** authored `CLAUDE.md` from a full read of the codebase, committed, pushed. That is the only code change this session.

**Loose end:** a draft PR for this branch was intended but not opened before this handoff was written. If no PR exists when you pick this up, open one against `master`.

---

## 3. The strategic conversation (the important part)

After the CLAUDE.md work, the user raised a product concern that reframes the whole project. Capturing it in full, because it is not recoverable from the repo.

### The user's diagnosis

VibeLaunch's core premise may be obsolete. People increasingly work inside agent interfaces (Claude Desktop, Claude Code web) where natural language handles scaffolding directly. A CLI that copies template files is solving a problem that no longer costs anything.

**I agreed, and sharpened it:** Claude Code can generate a better-customized Next.js + Prisma setup in ~30 seconds than a static template directory can, and templates rot the moment a framework ships a major version. `src/templates/`, `scaffolder.ts`, `installer.ts`, and `validator.ts` are commodity now.

### The one asset worth keeping

`src/vibe-rules.ts` — the `.vibe-rules` context-file generator. Currently an afterthought (a static string map keyed by template name). It is the only part of the codebase with durable leverage.

### The gap the user proposed attacking

A web app that takes a product idea + specifics from a **non-technical** user and outputs the tech stack and details they wouldn't know to ask for — which, handed to their coding agent, materially improves the result.

### My refinement of that idea

The bottleneck isn't "how do I get files on disk." It's that a non-technical founder **doesn't know what to ask for**, so they can't tell when an agent quietly makes a decision that costs a rewrite months later.

Say "build me a SaaS with user accounts" and the agent ships something that works — and that also:
- is single-tenant, so adding teams later is a schema rewrite
- uses sequential integer IDs, leaking customer count in every URL
- stores money as a float
- trusts its own DB for subscription state instead of Stripe
- has no audit trail, no soft deletes, no rate limiting
- puts an API key in a `NEXT_PUBLIC_` env var

Each is nearly free on day 0 and brutal at month 6.

**Key insight — tech stack is the *least* valuable output.** Agents already pick fine defaults. The value is in the constraints, especially the **negative** ones. "Do NOT do X" is disproportionately powerful on an agent; it's what stops it confidently building the wrong thing.

**Product shape:** elicit → decide → emit *files*, not advice. A `CLAUDE.md`, a starting schema, and a build order the user pastes into their repo. Build order matters more than expected: auth and tenancy must land first because everything takes a dependency on them.

**Why it's more than a prompt:** the elicitation is the hard part. Users won't volunteer "we'll need SOC 2 eventually" or "my cofounder wants to sell to hospitals." A structured interview drags it out — the reason requirements gathering is a job.

### Honest risks I flagged

- It's a wrapper around one very good prompt plus a curated decision corpus. Easy to clone. The moat is corpus quality and **currency** — which is also the only place it beats the base model, since a model's training cutoff misses last quarter's breaking changes.
- **Distribution is the harder problem.** Non-technical founders don't know they need this until it's too late to use it.
- **Suggested wedge:** invert it. Point the tool at an *existing* repo and produce an audit — "here are the 9 landmines your agent already built in." Demonstrable in a way the greenfield pitch isn't, same engine underneath.

### If the pivot happens, what survives

Keep: `src/interview.ts` (elicitation loop, becomes the core), `src/utils/llm.ts`, `src/utils/logger.ts`, and `src/vibe-rules.ts` promoted from afterthought to main product.
Delete: `src/templates/`, `src/scaffolder.ts`, `src/installer.ts`, `src/validator.ts`, `src/readme-generator.ts`, `src/stack-selector.ts`.

---

## 4. Decision status — read before acting

**The pivot is PROPOSED, NOT APPROVED.** The user has not committed to it. Do not start deleting templates or restructuring on the assumption it's decided.

The concrete next step I offered, which the user has **not yet responded to**:

> Take one real product idea, hand-generate the technical brief for it, then run a coding agent with and without the brief and compare output. Validates or kills the thesis in an afternoon instead of a month.

If the user picks this up, that experiment is the next action. Otherwise ask which direction they want before writing code.

---

## 5. Technical debt found while reading the code

Noted but **not fixed** — none of these were in scope this session.

1. **`src/utils/llm.ts` — model ID is duplicated and the constant is dead.** `MODEL` is declared at line 7 and used in `getClient()`, but `ask()` at line 81 re-hardcodes the same string inline. Changing `MODEL` would not change actual inference calls. Fix by referencing the constant in both places.
2. **The pinned model ID is stale.** `claude-sonnet-4-5-20250514` predates the current model lineup. Should be updated when touched.
3. **`getClient()` burns a live API call on every cold start** purely to validate the key. Costs latency and tokens on every run.
4. **`src/validator.ts` — nonzero exits hang.** The `child.on("exit")` handler only resolves when `code === 0`. A process exiting nonzero never resolves the promise and waits out the full timeout instead of failing fast.
5. **`src/readme-generator.ts` line 77** ships a placeholder URL, `github.com/your-username/vibelaunch`, into every generated project's README.
6. **`template.json` files are decorative.** Each template dir has one, but nothing reads it at runtime — `TEMPLATE_CATALOG` in `stack-selector.ts` is authoritative. They drift silently.

---

## 6. Working conventions for this repo

- Develop on `claude/add-claude-documentation-j9nBE`; push with `git push -u origin <branch>`; open PRs as **drafts** against `master`.
- ESM throughout — all relative imports need `.js` extensions even for `.ts` sources (NodeNext).
- No tests exist. `npm run typecheck` (`tsc --noEmit`) is the only correctness gate.
- `src/templates/` is excluded from compilation in `tsconfig.json`, so template files are never type-checked.
- Use `src/utils/logger.ts` exports rather than `console.log`.
- `--template <name>` bypasses the LLM interview entirely — the way to test scaffolding without burning API calls.
