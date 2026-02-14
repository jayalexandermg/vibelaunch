# VibeLaunch

**Idea to code in under 2 minutes.** Describe what you want to build in plain English, and VibeLaunch creates a fully configured, ready-to-code development environment. Zero Stack Overflow. Zero config hell.

> Submission for the [BridgeMind Vibeathon 2026](https://vibeathon.bridgemind.com)

<!-- ![VibeLaunch Demo](demo/demo.gif) -->

## Quick Start

```bash
npx vibelaunch init
```

That's it. No global install needed.

## How It Works

1. **Describe your project** — "I want to build a SaaS dashboard with user auth"
2. **AI asks smart follow-ups** — 2-3 clarifying questions to nail the details
3. **Stack is selected** — AI picks from 6 vetted templates and explains why
4. **Project scaffolds** — All files, config, and boilerplate created
5. **Dependencies install** — Automatically runs `npm install` or `pip install`
6. **Health check** — Validates the project starts without errors
7. **AI context file** — `.vibe-rules` generated so Cursor, Claude, etc. understand your project
8. **Start building** — `cd your-project && npm run dev`

## Supported Templates

| Template | Stack | Best For |
|----------|-------|----------|
| **Web App** | Next.js 14 + TypeScript + Tailwind + Prisma + SQLite | SaaS, dashboards, web apps |
| **API Server** | Express 4 + TypeScript + Prisma + SQLite | REST APIs, backends, webhooks |
| **MCP Server** | TypeScript + MCP SDK + Zod | AI tools, Claude integrations |
| **CLI Tool** | Node.js + TypeScript + Commander + Inquirer | Command-line utilities |
| **Python API** | FastAPI + SQLAlchemy + SQLite + Pydantic | Python backends, ML projects |
| **Mobile App** | React Native + Expo SDK 50 + TypeScript | iOS, Android, cross-platform |

All templates use **pinned dependency versions** and **SQLite** by default — no Docker required.

## Configuration

VibeLaunch uses the Anthropic API (Claude) for the interview and stack selection.

Set your API key via any of these methods:
1. Environment variable: `export ANTHROPIC_API_KEY=sk-ant-...`
2. `.env` file in your working directory
3. Interactive prompt (VibeLaunch will ask if no key is found)

## What Gets Generated

Every scaffolded project includes:
- Complete project structure with all config files
- Pinned dependencies (no version surprises)
- `.vibe-rules` — context file for AI coding tools
- `README.md` — auto-generated documentation
- Working starter code that actually runs

## Development

```bash
git clone https://github.com/jayalexandermg/vibelaunch.git
cd vibelaunch
npm install
npx tsx bin/vibelaunch.ts init
```

## License

MIT
