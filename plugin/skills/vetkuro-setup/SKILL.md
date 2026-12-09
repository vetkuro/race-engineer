---
name: vetkuro-setup
description: >
  Connects the AI app or coding agent to the driver's Vetkuro account (the Vetkuro MCP server) and checks
  that it works. Use when the driver wants to connect Vetkuro, asks why their Vetkuro sessions are not visible,
  when the Vetkuro tools (list_sessions, get_session, compare_laps) are missing or answer an authorisation
  error, or right after the race-engineer plugin was installed. Works in any language.
metadata:
  version: "0.7.5"
  author: "Vetkuro"
---

# Connect Vetkuro

Vetkuro is a lap timer and telemetry app for track days (cars, motorcycles, karts). Its MCP server gives this agent read-only access to the driver's own sessions, laps and telemetry, the sessions other drivers shared with them, and public tracks, layouts and leaderboards. Nothing can be changed through it.

- **Server URL:** `https://mcp.vetkuro.com/mcp` (Streamable HTTP)
- **Sign-in:** OAuth 2.1 with the driver's Vetkuro account, read-only scope. No API key, nothing to paste. The app or agent registers itself on first use.

Talk to the driver in their language and keep it short: they want to see their laps, not learn about MCP.

## 1. Check whether it already works

Look for the Vetkuro tools (`list_sessions`, `get_session`, `compare_laps`, `get_lap_telemetry`, `get_driver_stats`). If they are there, call `list_sessions` with no arguments:

- **Sessions come back:** say it's connected, name the newest session (track, date, best lap) and offer to analyse it. Done.
- **An empty list:** connected, but the account has no sessions yet. Go to step 4.
- **An authorisation error (401, "unauthorized", "sign in"):** the sign-in expired or was revoked. Ask the driver to reconnect Vetkuro in their app's connector settings (or run the login command for their agent, below) and try again.

If the tools are not there, go to step 2.

## 2. Find out where the driver is

Work out the host from the tools you have and the conversation; ask only if it's unclear. Then give the one matching set of steps below. Menu names differ between versions of each app: describe where to go in plain words and don't invent exact menu paths you can't see.

## 3. Connect

**Chat apps.** The driver adds a custom connector (some apps call it an app or connected app) with the server URL above, then signs in to Vetkuro in the window that opens and approves read access.

- **Claude (claude.ai, desktop, mobile):** installing this plugin adds the Vetkuro connector; the driver only signs in when Claude asks. Without the plugin: add a custom connector with the server URL in Claude's connector settings (on Team and Enterprise plans an owner may have to add it).
- **ChatGPT:** add Vetkuro as an app/connector with the server URL (custom connectors may need developer mode, depending on the plan), then sign in.
- **Gemini app:** add a custom connected app with the server URL in the Gemini web app (gemini.google.com); once added it also works in the mobile app. Google currently offers custom connected apps only in English.

**Coding agents and CLIs:**

| Agent | Command |
|---|---|
| Claude Code | `claude mcp add --transport http vetkuro https://mcp.vetkuro.com/mcp`, then `/mcp` and choose Authenticate |
| Codex | `codex mcp add vetkuro --url https://mcp.vetkuro.com/mcp`, then `codex mcp login vetkuro` |
| Gemini CLI | `gemini mcp add --transport http vetkuro https://mcp.vetkuro.com/mcp`, then `/mcp auth vetkuro` |
| Cursor, VS Code, others | Add a remote (HTTP) MCP server named `vetkuro` with the server URL in the agent's MCP settings; it opens the Vetkuro sign-in on first use |

Installing this repository as a plugin or extension in Claude Code, Codex, Copilot or Gemini CLI already declares the server; the driver only has to sign in.

After connecting, go back to step 1 and call `list_sessions`.

## 4. No sessions yet

Explain how data gets into Vetkuro, in two lines:

- **Record:** the Vetkuro app for iOS and Android records sessions with the phone's GPS; a Bluetooth GPS receiver, an OBD-II adapter or a GoPro adds channels.
- **Import:** files from other loggers (RaceChrono, AiM, VBOX) can be uploaded in the web app at app.vetkuro.com.

Until then, the race-engineer skill also works on files the driver attaches here, or on lap times alone.

## What the connection can and cannot see

Say these only when they come up:

- Another driver's session, public ones included, is readable only when that driver shared it with this driver by name (sharing is in the Vetkuro app). Leaderboards and track records show names and times only.
- Heart rate is never available to AI apps; the driver can see it in the Vetkuro app.
- The driver can disconnect an AI app at any time in their Vetkuro account (connected AI apps); changing the Vetkuro password disconnects all of them.
- Step-by-step guides per assistant, the tools and data access: https://docs.vetkuro.com/mcp
- Privacy policy: https://vetkuro.com/privacy-policy
