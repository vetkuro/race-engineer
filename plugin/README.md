# Vetkuro Race Engineer

A race engineer for drivers who don't have one on their pit wall. It reads your laps, finds where the time goes corner by corner, and explains why from the data: where you braked, how hard, how much speed you carried through the corner, when you were back on the throttle. Then it gives you one to three things to try next session, each with a place on track and a way to tell whether it worked.

It works with your [Vetkuro](https://vetkuro.com) sessions through the read-only Vetkuro connector, with files exported from RaceChrono, AiM, MoTeC or VBOX, or with plain lap times. It checks the data before it draws conclusions: it tells measured channels from estimated ones, grades the GPS recording, and says so when the data is too rough to tell. It adapts to your level, from first track day to experienced racer, and answers in your language and units.

## What's inside

- **`race-engineer` skill:** session debriefs, where the time goes and why, coaching adapted to the driver's level, car balance and engine health from OBD, track-day planning, charts.
- **`vetkuro-setup` skill:** connects your Vetkuro account and checks that it works.
- **Vetkuro connector:** the remote MCP server `https://mcp.vetkuro.com/mcp`, read-only, OAuth sign-in with your Vetkuro account. Optional: without it the skill works on files you attach and on lap times.

## Install

In the Claude apps and Claude Code, add it from the plugin directory, then sign in to Vetkuro when asked. Other AI apps and coding tools: see the repository below.

## Try it

- "How did my last session at Silesia Ring go?"
- "Where am I losing time against my best lap?"
- "Here's my RaceChrono export from Saturday. What should I work on?"
- "Plan my track day at Autodrom Most next month."

## Privacy and data

- The skills are instructions only: they run no code and send nothing anywhere.
- The only remote service is the Vetkuro connector at `mcp.vetkuro.com`, and only after you sign in. It reads your own sessions, laps and telemetry, sessions other drivers shared with you by name, and public tracks, layouts and leaderboards. It cannot change anything. Heart rate never reaches AI apps.
- Files you attach are analysed by your AI app like any other attachment; the plugin uploads them nowhere.
- Links: after a debrief the skill may point you to your own session in the Vetkuro web app (app.vetkuro.com). It opens nothing by itself.
- Setup: the `vetkuro-setup` skill tells you how to connect Vetkuro and links to the guides; it changes no settings and runs nothing.
- Disconnect the app at any time in your Vetkuro account; changing your Vetkuro password disconnects every AI app.
- Privacy policy: https://vetkuro.com/privacy-policy
- Connector documentation and how to connect each AI app: https://docs.vetkuro.com/mcp

## More

Source, other AI apps and agents (ChatGPT, Codex, Gemini, Copilot, Cursor) and contributing: https://github.com/vetkuro/race-engineer

## License

Apache-2.0 (see LICENSE). The skills are free and open source, forever; the Vetkuro connector is free during the public beta and may become part of Vetkuro Premium afterwards. "Vetkuro" and the Vetkuro logo are trademarks of Vetkuro sp. z o.o. and are not licensed for other use.
