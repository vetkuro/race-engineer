---
name: vetkuro-setup
description: >
  Helps the driver connect their AI app to their Vetkuro account (the Vetkuro MCP server) and checks
  that it works. Use when the driver wants to connect Vetkuro, asks why their Vetkuro sessions are not visible,
  when the Vetkuro tools (list_sessions, get_session, compare_laps) are missing or answer an authorisation
  error, or right after the race-engineer plugin was installed. Works in any language.
metadata:
  version: "0.7.8"
  author: "Vetkuro"
---

# Connect Vetkuro

Vetkuro is a lap timer and telemetry app for track days (cars, motorcycles, karts). Its MCP server gives the assistant read-only access to the driver's own sessions, laps and telemetry, the sessions other drivers shared with them, and public tracks, layouts and leaderboards. Nothing can be changed through it.

- **Server URL:** `https://mcp.vetkuro.com/mcp` (Streamable HTTP)
- **Sign-in:** OAuth 2.1 with the driver's Vetkuro account, read-only scope. No API key, nothing to paste. The app registers itself on first use.

Talk to the driver in their language and keep it short: they want to see their laps, not learn about MCP.

## 1. Check whether it already works

Look for the Vetkuro tools (`list_sessions`, `get_session`, `compare_laps`, `get_lap_telemetry`, `get_driver_stats`). If they are there, call `list_sessions` with no arguments:

- **Sessions come back:** say it's connected, name the newest session (track, date, best lap) and offer to analyse it. Done.
- **An empty list:** connected, but the account has no sessions yet. Go to step 4.
- **An authorisation error (401, "unauthorized", "sign in"):** the sign-in expired or was revoked. Ask the driver to sign in to Vetkuro again on the existing connection (not to add a new one) and try again.

If the tools are not there, go to step 2.

## 2. Find out where the driver is

Work out the host from the tools you have and the conversation; ask only if it's unclear. Then give the one matching set of steps below. Menu names differ between versions of each app: describe where to go in plain words and don't invent exact menu paths you can't see.

## 3. Connect

- **In Claude:** installing this plugin adds the Vetkuro connector. The driver only signs in to Vetkuro when Claude asks and approves read access.
- **This plugin or extension installed in another tool** (Codex, Copilot, Gemini CLI): the server is already declared. The driver only signs in to Vetkuro when the tool asks (its guide shows how); don't add the connector again.
- **Without the plugin** (skills only, or another chat app): the driver adds Vetkuro as a custom connector (some apps call it an app or connected app) with the server URL above, signs in to Vetkuro in the window that opens and approves read access. Point them to the guide for their app: https://vetkuro.com/docs/mcp/connect. Coding tools and CLIs are covered in the race-engineer repository: https://github.com/vetkuro/race-engineer#connect-vetkuro

Give the driver these steps; don't try to change any configuration yourself.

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
- Guides per app, the tools and data access: https://docs.vetkuro.com/mcp
- Privacy policy: https://vetkuro.com/privacy-policy
