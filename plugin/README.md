# Vetkuro Race Engineer

A race engineer for drivers who don't have one on their pit wall. It reads your laps, finds where the time goes corner by corner, and explains why from the data: where you braked, how hard, how much speed you carried through the corner, when you were back on the throttle. Then it gives you one to three things to try next session, each with a place on track and a way to tell whether it worked.

It works with your [Vetkuro](https://vetkuro.com) sessions through the read-only Vetkuro connector, with files exported from RaceChrono, AiM, MoTeC or VBOX, or with plain lap times. It checks the data before it draws conclusions: it tells measured channels from estimated ones, grades the GPS recording, and says so when the data is too rough to tell. It adapts to your level, from first track day to experienced racer, and answers in your language and units.

## What's inside

- **`race-engineer` skill:** session debriefs, where the time goes and why, coaching adapted to the driver's level, car balance and engine health from OBD, track-day planning, charts.
- **`vetkuro-setup` skill:** connects your Vetkuro account and checks that it works.
- **Vetkuro connector:** the remote MCP server `https://mcp.vetkuro.com/mcp`, read-only, OAuth sign-in with your Vetkuro account. Optional: without it the skill works on files you attach and on lap times.

## Install

In Claude Code: `/plugin install vetkuro-race-engineer --marketplace vetkuro/race-engineer`. In the Claude apps, add it from the directory. Then sign in to Vetkuro when asked.

## Try it

- "How did my last session at Silesia Ring go?"
- "Where am I losing time against my best lap?"
- "Here's my RaceChrono export from Saturday. What should I work on?"
- "Plan my track day at Autodrom Most next month."

## Privacy and data

- The skills are instructions only: they run no code and send nothing anywhere.
- The only remote service is the Vetkuro connector at `mcp.vetkuro.com`, and only after you sign in. It reads your own sessions, laps and telemetry, sessions other drivers shared with you by name, and public tracks, layouts and leaderboards. It cannot change anything. Heart rate never reaches AI apps.
- Files you attach are analysed by your AI app like any other attachment; the plugin uploads them nowhere.
- Links: after a debrief the skill may point you to your own session in the Vetkuro web app (`app.vetkuro.com/drivers/<you>/sessions/<id>`). It opens nothing by itself.
- Commands: the `vetkuro-setup` skill shows the command each other AI agent documents for adding a remote MCP server (Claude Code, Codex, Gemini CLI). It shows them to you and runs none of them.
- Other apps' files: `plugin.json`, `mcp.json` and `gemini-extension.json` are the same plugin for ChatGPT, Codex, Cursor, Copilot and Gemini CLI. They hold only the connector URL above and the links in this README; Claude doesn't read them.
- Disconnect the app at any time in your Vetkuro account; changing your Vetkuro password disconnects every AI app.
- Privacy policy: https://vetkuro.com/privacy-policy
- Connector documentation: https://docs.vetkuro.com/mcp

## More

Source, other AI apps and agents (ChatGPT, Codex, Gemini, Copilot, Cursor) and contributing: https://github.com/vetkuro/race-engineer

## License

Apache-2.0 (see LICENSE). The skills are free and open source, forever; the Vetkuro connector is free during the public beta and may become part of Vetkuro Premium afterwards. "Vetkuro" and the Vetkuro logo are trademarks of Vetkuro sp. z o.o. and are not licensed for other use.
