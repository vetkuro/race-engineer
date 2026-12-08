# AGENTS.md

Rules for anyone (person or agent) changing this repository.

## What this is

Agent Skills for track-day telemetry coaching, packaged for several clients from one source:

| File | Read by |
|---|---|
| `skills/*/SKILL.md` + `references/` | Every client (Agent Skills standard) |
| `skills/*/agents/openai.yaml` | Codex skill picker (display name, short description) |
| `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `.mcp.json` | Claude Code and Claude apps; Codex and Copilot fall back to them |
| `plugin.json`, `mcp.json` | Agent Plugins 1.0 clients (ChatGPT, Codex, Cursor, Copilot, VS Code) |
| `gemini-extension.json` | Gemini CLI |

The skills are the product; the manifests only package them. Never let a manifest say something the skills don't.

## Writing the skills

- English only. The skill answers in the driver's language; never put language-specific content (Polish terms, local units) in the skill.
- Client-neutral. No client names, tool names or UI paths of one assistant in `race-engineer` (Claude, ChatGPT, artifacts, widgets). Say "use whatever charting the environment offers". Vetkuro tool names belong in `references/source-vetkuro.md` only.
- Source-neutral. `SKILL.md` and the method references work for any data source; everything specific to one source lives in its adapter (`references/source-*.md`).
- Coaching, not a data log: see `references/coaching-language.md` before changing how results are presented.
- No invented facts. Anything about the Vetkuro connector must match the server (api-huma `internal/mcp`); thresholds must come from data or a cited source.
- `description` in the frontmatter: third person, trigger phrases, no XML-like tags (`<...>` fails Claude's validation), under 1024 characters. Keep `SKILL.md` lean and move detail to `references/`.
- Cross-skill calls: "call the Skill tool with `vetkuro-setup`", not a path into another skill's folder.

## Versions and releases

- One version everywhere: `node scripts/set-version.mjs X.Y.Z`, then add `## X.Y.Z` to `CHANGELOG.md`.
- Raise the version with every change users should get: Claude and Codex update installed plugins only when it changes.
- Tag `vX.Y.Z` on `main` to release: the Release workflow checks, builds `dist/` (`scripts/build.sh`) and attaches the files to a GitHub release.

## Before every commit

```bash
node scripts/check.mjs
claude plugin validate . --profile directory   # if Claude Code is installed
```

Both run in CI (`.github/workflows/check.yml`).

## Directory constraints (Claude, ChatGPT)

- No `.DS_Store`, `Thumbs.db`, `desktop.ini`, `__MACOSX`; no symlinks, submodules or Git LFS.
- Every file under 256 KiB; only text files and PNG/JPEG/GIF/WebP images.
- No `export-ignore`, `export-subst` or `filter` in `.gitattributes`.
- The MCP server stays remote (`https://`), OAuth only: no API keys or tokens in any file.
- The plugin `name` (`vetkuro-race-engineer`) is set at the first directory submission; don't rename it.
