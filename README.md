![Vetkuro](assets/vetkuro-wordmark.svg#gh-light-mode-only)
![Vetkuro](assets/vetkuro-wordmark-dark.svg#gh-dark-mode-only)

# Vetkuro Race Engineer

[![skills.sh](https://skills.sh/b/vetkuro/race-engineer)](https://skills.sh/vetkuro/race-engineer)

A race engineer and driving coach for your AI assistant. Give it your track-day data and it tells you where the time goes, why, and what to try next session: 1-3 concrete, testable changes, explained in plain language and adapted to your level, from first track day to experienced racer.

It is a set of open [Agent Skills](https://agentskills.io), so it runs in Claude, ChatGPT and Codex, Gemini, GitHub Copilot, Cursor and any other agent that reads `SKILL.md`. It works with any data: your [Vetkuro](https://vetkuro.com) sessions through the Vetkuro connector, files exported from other lap timers and loggers (RaceChrono, AiM, MoTeC, VBOX, CSV), or just a list of lap times.

**The skills are free and open source, forever** (Apache-2.0). The Vetkuro connector (MCP server) is free during the public beta and may become part of Vetkuro Premium afterwards.

## What it does

- **Session debrief:** where you lose time against your best lap or a faster driver in a similar car, corner by corner, split into braking and entry versus exit.
- **Why:** reads the traces behind each loss: braking point and how hard you brake, coasting, minimum speed, when you are back on the throttle, how much of the grip you use.
- **What to try next session:** a few changes with a place on track, what to do and how you will know it worked. No lecture, no wall of numbers.
- **Consistency and progress:** spread over a session, theoretical best lap, progress over a season.
- **Data quality first:** judges the GPS recording and which channels were measured rather than estimated before drawing a conclusion, so it doesn't coach you on noise.
- **The car, when the data points to it:** balance, tyres and brakes, and engine health from OBD (temperatures, timing, fuel trims).
- **Track-day planning:** goals, a run plan, a routine between sessions and a review afterwards.
- **Charts** where they help: time lost per corner, speed overlays, the gap along the lap.

It answers in your language and your units.

## What is Vetkuro

[Vetkuro](https://vetkuro.com) is a lap timer and telemetry platform for track days, for cars, motorcycles and karts.

- **Record on your phone.** The Vetkuro app for [iOS](https://apps.apple.com/app/id6504601960) and [Android](https://play.google.com/store/apps/details?id=com.vetkuro.telemetry) times your laps automatically, with a live delta to a reference lap. Phone GPS works on day one; add a Bluetooth GPS receiver, an OBD-II adapter or a GoPro and the same session records more channels (throttle, rpm, engine temperatures, video).
- **Analyse on the web.** The analyzer at [app.vetkuro.com](https://app.vetkuro.com) overlays laps along the track, shows where you gain and lose time corner by corner, builds your theoretical best lap and syncs video to the data. A track database, leaderboards and session sharing come with it.
- **Import from other loggers.** Upload files from RaceChrono, AiM or VBOX in the web app and analyse them the same way.
- **Connect your AI assistant.** The read-only Vetkuro connector lets this skill read your sessions, laps and telemetry directly, so you don't export anything.

Recording is free, with no lap limit.

## Install

Pick one route per app; installing two gives you every skill twice. See [Updates](#updates) for how each route stays current.

<details>
<summary><strong>Claude Code</strong></summary>

```bash
claude plugin install vetkuro-race-engineer --marketplace vetkuro/race-engineer
```

Adds the `race-engineer` skill and the Vetkuro connector; sign in to Vetkuro when asked (`/mcp`). Turn on auto-update for the `vetkuro` marketplace in `/plugin` → Marketplaces (it's off for marketplaces outside the official ones).

</details>

<details>
<summary><strong>Claude apps</strong> (claude.ai, desktop, mobile)</summary>

Open [Vetkuro Race Engineer in the Claude directory](https://claude.ai/customize/plugins/id/f7a926d8-ebff-4853-9ada-43b547a7900b%40anthropic-plugin-directory?via=directory) and click **Add**. It installs the `race-engineer` skill and the Vetkuro connector; Claude asks you to sign in to Vetkuro the first time it needs your data.

Only want the connector? Add [Vetkuro from the Claude directory](https://claude.ai/directory/vetkuro).

</details>

<details>
<summary><strong>Codex</strong></summary>

```bash
codex plugin marketplace add vetkuro/race-engineer
codex plugin add vetkuro-race-engineer@vetkuro
```

Then `codex mcp login vetkuro` to sign in.

</details>

<details>
<summary><strong>ChatGPT</strong></summary>

A listing in the ChatGPT plugin directory is on its way (the package is `vetkuro-race-engineer-X.Y.Z-chatgpt.zip` in each release). Until then, connect Vetkuro as a custom connector (see [Connect Vetkuro](#connect-vetkuro)) and, where your plan supports custom skills, upload `race-engineer-X.Y.Z.zip` from [Releases](https://github.com/vetkuro/race-engineer/releases).

</details>

<details>
<summary><strong>Gemini CLI</strong></summary>

```bash
gemini extensions install https://github.com/vetkuro/race-engineer --auto-update
```

Then `/mcp auth vetkuro` to sign in.

</details>

<details>
<summary><strong>Gemini app</strong></summary>

Add Vetkuro as a custom connected app at [gemini.google.com](https://gemini.google.com) (see [Connect Vetkuro](#connect-vetkuro); Google offers custom connected apps in English only for now). Gemini's own skills are created in the app: paste the contents of [`plugin/skills/race-engineer/SKILL.md`](plugin/skills/race-engineer/SKILL.md) into a new skill.

</details>

<details>
<summary><strong>GitHub Copilot</strong> (CLI and VS Code)</summary>

```bash
copilot plugin marketplace add vetkuro/race-engineer
copilot plugin install vetkuro-race-engineer@vetkuro
```

</details>

<details>
<summary><strong>Any other agent</strong> (Cursor, OpenCode, Windsurf, ...)</summary>

```bash
npx skills@latest add vetkuro/race-engineer
```

Copies the skills into your agent; run `npx skills update` to update. Add the Vetkuro connector separately if you want it.

</details>

## Updates

Every release raises one version number in all manifests ([CHANGELOG](CHANGELOG.md)); clients that update compare it with the installed one.

| Route                                        | Updates                                                                                                                                      |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude directory (Claude apps, Claude Code)  | Automatically, once the directory has published the new version                                                                              |
| Claude Code, `vetkuro` marketplace           | Automatically after you turn on auto-update for the marketplace in `/plugin`; otherwise `claude plugin update vetkuro-race-engineer@vetkuro` |
| `.plugin` file or skill ZIP uploaded by hand | No: upload the new release                                                                                                                   |
| Codex                                        | Automatically at startup                                                                                                                     |
| GitHub Copilot                               | Automatically after a one-time `autoUpdate: true` in its settings                                                                            |
| Gemini CLI                                   | Automatically when installed with `--auto-update`; otherwise `gemini extensions update vetkuro-race-engineer`                                |
| Gemini app (pasted skill)                    | No: paste the new `SKILL.md`                                                                                                                 |
| skills.sh                                    | `npx skills update`                                                                                                                          |

The Vetkuro connector itself is a server: its changes reach every route at once, with nothing to update.

## Connect Vetkuro

The connector is optional: without it the skill works on files you attach and on lap times.

- **Server:** `https://mcp.vetkuro.com/mcp` (Streamable HTTP)
- **Sign-in:** OAuth with your Vetkuro account, read-only. No API key.

| App or agent            | How                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| Claude                  | Add [Vetkuro from the Claude directory](https://claude.ai/directory/vetkuro), then sign in to Vetkuro |
| ChatGPT, Gemini app     | Add a custom connector (app) with the server URL in the app's settings, then sign in to Vetkuro       |
| Claude Code             | `claude mcp add --transport http vetkuro https://mcp.vetkuro.com/mcp`, then `/mcp`                    |
| Codex                   | `codex mcp add vetkuro --url https://mcp.vetkuro.com/mcp`, then `codex mcp login vetkuro`             |
| Gemini CLI              | `gemini mcp add --transport http vetkuro https://mcp.vetkuro.com/mcp`, then `/mcp auth vetkuro`       |
| Cursor, VS Code, others | Add a remote HTTP MCP server with the server URL                                                      |

Full documentation: [vetkuro.com/docs/mcp](https://vetkuro.com/docs/mcp) (connecting each assistant, tools, security and data access, troubleshooting).

Installed as a plugin or extension, the connector is already declared; you only sign in. The `vetkuro-setup` skill walks you through it in ChatGPT, Codex, Gemini CLI and with `npx skills` (in Claude, the plugin's connector asks you to sign in): ask "connect my Vetkuro account".

## Try it

- "How did my last session at Silesia Ring go?"
- "Where am I losing time against my best lap?"
- "Compare my best lap with the session my friend shared with me."
- "Here's my RaceChrono export from Saturday. What should I work on?"
- "Show me on a chart where I lose time in turn 1."
- "Coolant looked high in the last session. Is my car OK?"
- "Plan my track day at Autodrom Most next month."

Any language works.

## What's inside

Everything an app installs lives in [`plugin/`](plugin); the rest of the repository is tooling.

| Path                                                                               | What it is                                                                                                                                                                   |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`plugin/skills/race-engineer`](plugin/skills/race-engineer/SKILL.md)              | The coach: analysis loop, reading the driver's level, debrief format, charts                                                                                                 |
| [`plugin/skills/race-engineer/references`](plugin/skills/race-engineer/references) | Coaching language, analysis method, driver technique, car engineering, data quality, track-day planning, and one adapter per data source (Vetkuro connector, exported files) |
| [`clients/skills/vetkuro-setup`](clients/skills/vetkuro-setup/SKILL.md)            | Connects your app or agent to Vetkuro and checks it works (every package except the Claude directory's)                                                                      |
| `plugin/.claude-plugin/plugin.json`, `plugin/.mcp.json`                            | Claude plugin manifest and connector (also read by Codex and Copilot)                                                                                                        |
| `clients/agent-plugins/plugin.json`, `clients/agent-plugins/mcp.json`              | [Agent Plugins 1.0](https://agent-plugins.org) manifests (ChatGPT, Codex and other clients), added to the release packages                                                   |
| `clients/gemini/gemini-extension.json`                                             | Gemini CLI extension manifest, added to the release archives Gemini CLI installs from                                                                                        |
| `openai/`                                                                          | OAuth settings and release notes added to the ChatGPT/Codex package                                                                                                          |
| `.claude-plugin/marketplace.json`                                                  | The `vetkuro` marketplace for Claude Code, Codex and Copilot                                                                                                                 |
| `scripts/`, `.github/`                                                             | Checks, version bump, release build and CI                                                                                                                                   |

## Privacy and data

- The skills are instructions only: they run no code of their own and send nothing anywhere.
- The only remote service is the Vetkuro connector at `mcp.vetkuro.com`, and only when you connect it. It is read-only: your sessions, laps and telemetry, sessions other drivers shared with you by name, and public tracks, layouts and leaderboards. Other drivers' sessions, public ones included, stay closed unless they share them with you. Heart rate never reaches AI apps.
- Files you attach are analysed by your AI app like any other attachment; this repository does not upload them anywhere.
- Disconnect an AI app at any time in your Vetkuro account; changing your Vetkuro password disconnects all of them.
- [Vetkuro privacy policy](https://vetkuro.com/privacy-policy)

## Contributing

Corrections from drivers, coaches and engineers are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache-2.0](LICENSE). "Vetkuro" and the Vetkuro logo are trademarks of Vetkuro sp. z o.o.; see [NOTICE](NOTICE).
