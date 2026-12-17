# AGENTS.md

Rules for anyone (person or agent) changing this repository.

## What this is

Agent Skills for track-day telemetry coaching, packaged for several clients from one source. Everything a client installs lives in `plugin/`; the repository root holds the tooling.

| File                                                                    | Read by                                                                                                                                |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `plugin/skills/*/SKILL.md` + `references/`                              | Every client (Agent Skills standard); `clients/skills/vetkuro-setup` every client except the Claude directory, added by the build      |
| `plugin/skills/*/agents/openai.yaml`                                    | Codex skill picker (display name, short description)                                                                                   |
| `plugin/.claude-plugin/plugin.json`, `plugin/.mcp.json`                 | Claude Code and Claude apps; Codex and Copilot fall back to them                                                                       |
| `clients/agent-plugins/plugin.json`, `clients/agent-plugins/mcp.json`   | Agent Plugins 1.0 clients (ChatGPT, Codex, Cursor, Copilot, VS Code), added by the build to the ChatGPT package and the `.plugin` file |
| `clients/gemini/gemini-extension.json`                                  | Gemini CLI, added by the build to the `{platform}.vetkuro-race-engineer.zip` release archives                                          |
| `plugin/README.md`                                                      | The Claude directory listing text                                                                                                      |
| `skills.sh.json`                                                        | `npx skills` (skills.sh), which doesn't look in `plugin/skills` on its own                                                             |
| `.claude-plugin/marketplace.json`                                       | The `vetkuro` marketplace (Claude Code, Codex, Copilot), pointing at `./plugin`                                                        |
| `openai/mcp-auth.json`, `openai/release-notes.md`, `openai/review.json` | Added to the ChatGPT/Codex package by `scripts/build-chatgpt.mjs` (OAuth block, driver-facing release notes, review test cases)        |

Why the split: the Claude directory scans only the plugin folder, and from an organisation that isn't Verified it refuses anything but Markdown, text, JSON, YAML, images and LICENSE (and holds back any image for a person until a version is live, so `plugin/` has none), and refuses CLAUDE.md and AGENTS.md. Scripts, CI and editor config therefore stay outside `plugin/`; `scripts/check.mjs` enforces the allow-list.

The ChatGPT/Codex directory needs the opposite for one file: OAuth settings in `mcp.json` and exactly one MCP server in the package. `clients/agent-plugins/mcp.json` stays a plain URL; `scripts/build-chatgpt.mjs` builds `vetkuro-race-engineer-X.Y.Z-chatgpt.zip` from `plugin/` and `clients/agent-plugins/` with `openai/mcp-auth.json` added, the icon from `assets/` added, the Claude manifests left out, `publication.release_notes` from `openai/release-notes.md` and `review` (test cases, demo video) from `openai/review.json`. Add a section there for every version you submit to OpenAI.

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

- One version everywhere: `node scripts/set-version.mjs X.Y.Z`, then add `## X.Y.Z` to `CHANGELOG.md` (its text becomes the release notes).
- Raise the version with every change users should get: Claude, Codex and Gemini CLI update installed copies only when it changes. CI warns on a pull request that changes `plugin/` without a new version.
- Releasing is merging: when `main` carries a version that has no tag yet, the Release workflow checks, builds `dist/` (`scripts/build.sh`), tags `vX.Y.Z` and publishes a GitHub release with the files. Don't tag by hand.
- The Claude directory follows `main` on its own once the plugin is listed.

## Before every commit

```bash
node scripts/check.mjs
npx prettier@3.10.2 --write .                 # formatting (skill Markdown is excluded: padding costs tokens)
claude plugin validate plugin --profile directory  # if Claude Code is installed
```

All three run in CI (`.github/workflows/check.yml`), with a test build of the release files. A weekly job checks the links in the Markdown files and opens an issue when one breaks.

There is no `package.json` and no test suite: `scripts/check.mjs` (no dependencies) is the test. `sh scripts/build.sh` builds the release files into `dist/` locally; `node scripts/build-chatgpt.mjs out.zip` builds the ChatGPT/Codex package alone. Prettier skips `plugin/skills/**/*.md` (`.prettierignore`), so format those by hand.

## Before every pull request

Two reviews of the whole diff, before you push the branch or open the pull request, and again before you push a later change to it:

1. **Self-review.** Read the diff together with the text around it, and check every fact against its source. Fix what you find.
2. **Codex review** of the result. Check each finding before you act on it, then fix the real ones.

One after the other, never in parallel: the second review must see the fixes from the first. If a review changes the text, run the checks above again. Say in the pull request what each review found.

## Things that change together

`scripts/check.mjs` fails when these drift apart:

- **Version**: `plugin/.claude-plugin/plugin.json`, `clients/agent-plugins/plugin.json`, `clients/gemini/gemini-extension.json` and `metadata.version` in every `SKILL.md`, plus a `## X.Y.Z` section in `CHANGELOG.md` (the check fails between `set-version.mjs` and that entry).
- **Connector URL** (`https://mcp.vetkuro.com/mcp`): `plugin/.mcp.json` (`type: http`), `clients/agent-plugins/mcp.json` (`type: streamable-http`), `clients/gemini/gemini-extension.json` (`httpUrl`); none of them may carry OAuth or `${...}`.
- **Vetkuro tool names**: when the server (api-huma `internal/mcp`) adds or renames a tool, update `references/source-vetkuro.md`, the `tools` set in `scripts/check.mjs` and `tools_triggered` in `openai/review.json` (exactly five positive and three negative cases).

## Directory constraints (Claude, ChatGPT)

- In `plugin/`: only Markdown, text, JSON, YAML and LICENSE (no images: the directory's automatic check refuses any image a live version doesn't already have; the listing icon is uploaded in the directory dashboard, and `scripts/build-chatgpt.mjs` adds `assets/vetkuro-icon.png` to the ChatGPT package; no SVG, scripts, dotfiles other than `.claude-plugin/` and `.mcp.json`, CLAUDE.md or AGENTS.md).
- No commands or web addresses in the plugin's text (the directory's "Commands or web addresses in the plugin's text" policy, which matches words): no install or shell commands, package manager names, variables such as `$TOKEN`, command-line options, settings or manifest file names (`.mcp.json`, `plugin.json`, `CLAUDE.md`), web addresses, bare domains or e-mail addresses in skills, references or manifest text. They may stay only in `plugin/README.md`, `LICENSE` and the link fields of `plugin/.claude-plugin/plugin.json` and `plugin/.mcp.json`, and `plugin/README.md` must not name those files. The skills point to "the plugin's README" or "Vetkuro's help pages" instead of a link. Other clients' manifests, and the `vetkuro-setup` skill (setup steps in plain words are refused too), live in `clients/` for the same reason. `scripts/check.mjs` enforces this.
- Once the plugin is live, an update that changes its text is held for a person ("Text changed in a plugin with commands") when the plugin has a code block or its text names README, LICENSE, CHANGELOG or `homepage`, the places where web addresses may stay. No code blocks in skills or references: describe the steps in words. An update also may not name an address the live version doesn't have, and the check reads dotted names (`sources.throttle`) and file names ending in `.md` (a country domain) as addresses, per file: don't add a `.md` file name to a file that doesn't already name one, write "the analysis method reference" instead. `scripts/check.mjs` enforces the code blocks and dotted names, not the per-file `.md` rule.
- No `.DS_Store`, `Thumbs.db`, `desktop.ini`, `__MACOSX`; no symlinks, submodules or Git LFS.
- Every file in `plugin/` under 256 KiB.
- No `export-ignore`, `export-subst` or `filter` in `.gitattributes`.
- The MCP server stays remote (`https://`), OAuth only: no API keys or tokens in any file.
- The plugin `name` (`vetkuro-race-engineer`) is set at the first directory submission; don't rename it.
