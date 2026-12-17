# Changelog

All notable changes to this project. Versions follow [Semantic Versioning](https://semver.org); the version is the same in every manifest and skill (`node scripts/set-version.mjs X.Y.Z`).

## 0.8.7

- `race-engineer` no longer reads a small difference before or after the apex as a finding: under about 0.1 s between laps of one session, or 0.15 s between sessions, it is within the error of the split itself. Bigger ones are checked against the speeds and the braking start first.

## 0.8.6

- `race-engineer` no longer says whether time went before or after the apex when a lap or the reference lap has GPS below 5 Hz. The connector leaves `to_apex_ms` and `delta_to_apex_ms` out there: with a phone at 1 Hz the split was up to 0.5 s off.
- `docs/connector.md` says the same.

## 0.8.5

- The Claude directory held 0.8.4 with "Names a new web address" again. The one left: 0.8.2 added `analysis-method.md` to `references/data-quality.md`, which named no file before; `.md` is a country domain, so the check reads a file name as an address. It now says "Pedal events in the analysis method reference".

## 0.8.4

- The Claude directory held 0.8.3 with "Names a new web address": an update may not add an address the live version doesn't have, and the check read `sources.throttle` in `references/source-vetkuro.md` as one. It and `driver.unit_system` are written as "the `throttle` field of `sources`" and "`unit_system` in `driver`".
- `scripts/check.mjs` refuses dotted names in the plugin's text (file names ending in .md aside).

## 0.8.3

- The Claude directory held 0.8.2 with "Text changed in a plugin with commands": once a plugin is live, an update that changes its text needs a person when the plugin has a code block, or when its text names the files and fields where web addresses may stay. So:
  - `references/source-files.md`: the Python example became a short description of the same steps.
  - `race-engineer`: without the connector, it points to Vetkuro's help pages instead of the plugin's README.
- `scripts/check.mjs` refuses code blocks and the names README, LICENSE, CHANGELOG and homepage in the plugin's text.

## 0.8.2

- `race-engineer` reads the throttle from the connector's `ThrottleCalibrated` (0 = closed, 100 = fully open) instead of treating the session's highest reading as full throttle, which made half throttle look like full when the driver never pressed it to the floor. When a session has no calibrated throttle, it compares raw values only with each other and says so.
- Throttle from exported files is scaled by hand only when the readings clearly stop at an upper value (`references/analysis-method.md` has the test).
- `race-engineer` checks `gps_rate_hz`: below 5 Hz (a phone's own GPS gives 1) it compares lap, sector and zone times and draws no conclusions about braking points, minimum speeds or g from that GPS.
- `docs/connector.md` describes the calibrated throttle and the GPS rate.

## 0.8.1

- `vetkuro-setup` is no longer in the Claude plugin: the Claude directory's policy refuses setup and install steps in plain words, which is what the skill is. In Claude the plugin's connector asks the driver to sign in by itself. The skill moved to `clients/skills/` and still ships in the ChatGPT/Codex package, the Gemini CLI archives, the `.plugin` file, its own ZIP and `npx skills`.
- `race-engineer`: calls `vetkuro-setup` only when it's available; otherwise says the connector isn't connected and points to the plugin's README.

## 0.8.0

- Plugin text follows the Claude directory's "Commands or web addresses in the plugin's text" policy, which refused 0.7.8 and earlier versions: no web addresses, domains, setup commands, command-line options, variables or settings-file names in the skills, the references or the manifests' text. They stay only in the plugin's README and the Claude manifests' link fields.
  - `vetkuro-setup`: no server URL, guide links or code spans; it points to the plugin's README and Vetkuro's help pages.
  - `race-engineer` (`references/source-vetkuro.md`): the analyzer is named (open the session in the Vetkuro web app, choose Analyze) instead of linked with a URL pattern.
  - `plugin/README.md`: no install command with options and no manifest file names.
- The Agent Plugins manifests (`plugin.json`, `mcp.json`) and the Gemini CLI manifest moved from `plugin/` to `clients/`; the release build adds them to the ChatGPT/Codex package, the Gemini CLI archives and the `.plugin` file. Installing from this repository's marketplace in Codex or Copilot keeps working through the Claude manifests.
- `scripts/check.mjs` enforces the policy.

## 0.7.8

- `vetkuro-setup`: no setup commands or configuration steps for coding tools in the skill. It gives the steps for chat apps and links to the guides (vetkuro.com/docs/mcp/connect, and the repository README for coding tools and CLIs), and changes no configuration itself. The Claude directory's automatic policy refused 0.7.7 for this file ("settings, credentials, hooks, or agents"). The commands stay in the repository README and `docs/connector.md`.

## 0.7.7

- Listing README (`plugin/README.md`), Privacy and data: discloses the link to the driver's session page in the Vetkuro web app, the setup commands `vetkuro-setup` shows for other agents (it runs none), and what the other apps' manifests in the folder hold.

## 0.7.6

- The icon is no longer in `plugin/`: the Claude directory's automatic check refuses any image a live version doesn't already have, and the plugin has no live version. It moved to `assets/vetkuro-icon.png`; the directory listing icon is uploaded in the dashboard, and the ChatGPT/Codex package still carries it (`interface.composerIcon`, `logo`). `scripts/check.mjs` now refuses images in `plugin/`.

## 0.7.5

- ChatGPT/Codex package: review test cases (five positive, three negative) in `extensions.com.openai.review`, from `openai/review.json`. OpenAI reads them from the ZIP; the dashboard can't take them. `scripts/check.mjs` enforces the counts, the required fields and the tool names.

## 0.7.4

- ChatGPT/Codex package: `vetkuro-race-engineer-X.Y.Z-chatgpt.zip` in each release, with the OAuth settings OpenAI requires in `mcp.json` (kept out of `plugin/`, where the Claude directory refuses them) and release notes from this changelog.
- ChatGPT listing: subtitle within 30 characters, support URL, dark-mode brand colour, a fuller description.

## 0.7.3

- Listing links for the Claude directory: `supportUrl`, `documentationUrl` (docs.vetkuro.com/mcp) and `termsOfServiceUrl` in `plugin/.claude-plugin/plugin.json`; terms of service also in the ChatGPT/Codex interface.

## 0.7.2

- MCP entries in `plugin/mcp.json` and `plugin/gemini-extension.json` are plain remote servers (URL only): the Claude directory refuses another tool's MCP list that carries OAuth settings. ChatGPT and Gemini CLI discover OAuth from the server's metadata.
- The icon moved to `plugin/.claude-plugin/icon.png`, where the Claude directory looks for it.

## 0.7.1

- The plugin moved to `plugin/`, so the Claude directory scans only what clients install; tooling stays at the repository root. Install commands are unchanged.
- Gemini CLI installs from release archives (`{platform}.vetkuro-race-engineer.zip`) with `gemini-extension.json` at their root.
- `plugin/README.md` is the directory listing; `scripts/check.mjs` enforces the directory's file allow-list inside `plugin/`.

## 0.7.0

First public release.

- `race-engineer` skill: session debriefs, time-loss analysis, driver coaching adapted to the driver's level, car engineering and health, data-quality rules, track-day planning. Works with the Vetkuro connector, exported logger files or lap times alone.
- `vetkuro-setup` skill: connects Claude, ChatGPT, Gemini and coding agents to the Vetkuro MCP server and checks the connection.
- GPS quality: grades recordings by accuracy and trace behaviour rather than satellite count; reads `speed_steps` and `path_excess` from the Vetkuro connector.
- Zones follow the Vetkuro zone sets introduced in zone-engine 0.13.0: one zone per braking, including the following straight.
- Manifests for Claude (plugin and marketplace), Agent Plugins 1.0 (ChatGPT, Codex), Gemini CLI and Copilot.
