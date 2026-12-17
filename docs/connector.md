# Vetkuro connector (MCP server)

> The published documentation is at [vetkuro.com/docs/mcp](https://vetkuro.com/docs/mcp). This file is the technical summary kept next to the plugin.

The Vetkuro connector lets an AI app or agent read a driver's track-day data from [Vetkuro](https://vetkuro.com): sessions, laps, telemetry, tracks and leaderboards. It is a remote [Model Context Protocol](https://modelcontextprotocol.io) server. It only reads; nothing can be changed through it.

|                |                                                                            |
| -------------- | -------------------------------------------------------------------------- |
| Server URL     | `https://mcp.vetkuro.com/mcp`                                              |
| Transport      | Streamable HTTP, stateless JSON responses                                  |
| Authentication | OAuth 2.1 with the driver's Vetkuro account                                |
| Scope          | `read` (the only scope)                                                    |
| Tools          | 10, all read-only                                                          |
| Price          | Free during the public beta; may become part of Vetkuro Premium afterwards |

## Connect

The connector works in any MCP client that supports remote servers with OAuth.

| Client                              | How                                                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Claude (claude.ai, desktop, mobile) | Add [Vetkuro from the Claude directory](https://claude.ai/directory/vetkuro), or add a custom connector with the server URL |
| ChatGPT                             | Add a custom app/connector with the server URL (may need developer mode, depending on the plan)                             |
| Gemini app                          | Add a custom connected app with the server URL at gemini.google.com (English only for now)                                  |
| Claude Code                         | `claude mcp add --transport http vetkuro https://mcp.vetkuro.com/mcp`, then `/mcp`                                          |
| Codex                               | `codex mcp add vetkuro --url https://mcp.vetkuro.com/mcp`, then `codex mcp login vetkuro`                                   |
| Gemini CLI                          | `gemini mcp add --transport http vetkuro https://mcp.vetkuro.com/mcp`, then `/mcp auth vetkuro`                             |
| Cursor, VS Code, others             | Add a remote HTTP MCP server with the server URL                                                                            |

On first use the client opens the Vetkuro sign-in; the driver signs in and approves read access. For coaching on top of the data, install the [Vetkuro Race Engineer](../README.md) plugin, which also declares the connector.

## Authentication

- OAuth 2.1 authorization code flow with PKCE (S256 required). The authorization server metadata is at `https://mcp.vetkuro.com/.well-known/oauth-authorization-server`, the protected resource metadata at `https://mcp.vetkuro.com/.well-known/oauth-protected-resource/mcp`.
- Clients register themselves: Dynamic Client Registration (`/oauth/register`) or a Client ID Metadata Document (an `https` `client_id`). Every client is public; there are no client secrets and no API keys.
- Access tokens last 15 minutes and are valid only for this server. Refresh tokens last 90 days and rotate on every use; reusing an old one after a short grace period revokes the connection.
- A request without a valid token gets `401` with a `WWW-Authenticate` header pointing at the resource metadata, which starts the sign-in in the client.

## What it can read

- **The driver's own sessions**, private ones included, and **sessions other drivers shared with them by name** in the Vetkuro app.
- **Public reference data:** tracks, layouts, track records, leaderboards and best sectors, with driver names and times as shown on vetkuro.com.

What it cannot read:

- **Another driver's session, even a public one**, unless that driver shared it with the connected driver. Their consent covers the Vetkuro app, not AI analysis; sharing by name is that consent.
- **Heart rate.** It is health data and never reaches AI apps; drivers see it in the Vetkuro app.
- Account details beyond the driver's username and preferred units.

## Tools

All tools are read-only and idempotent (`readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false`). Times come in milliseconds with a formatted copy (`m:ss.SSS`), speeds in km/h, distances in metres or km, temperatures in °C; telemetry channels come in their own units. `list_sessions` returns the driver's preferred unit system so the client can convert.

### Sessions and the driver

| Tool               | What it returns                                                                                                                                                                                            | Main inputs                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `list_sessions`    | The driver's sessions, newest first, or those shared with them: track, layout, vehicle, counted laps, best lap, GPS quality and rate (`gps_rate_hz`), weather                                              | `shared_with_me`, `track_id`, `date_from`, `date_to`, `search`, `page` |
| `get_session`      | One session with every lap: lap time, whether it counts and why not, delta to the best, sector times, GPS speeds, GPS recording quality and rate; the devices that recorded it with every channel and unit | `session_id`, `channel_descriptions`                                   |
| `get_driver_stats` | The driver's totals (sessions, tracks, distance, vehicles, events) and one year by month and by track                                                                                                      | `year`                                                                 |

### Analysis and telemetry

| Tool                | What it returns                                                                                                                                                                                                                                                                                                                                 | Main inputs                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `compare_laps`      | 1-10 laps of one layout against the first: per zone (one braking each, e.g. `T4`, `T8-T10`; `Z0…Zn` on point-to-point stages) the time and the gap split into braking/entry and exit, entry, minimum and exit speed, braking point, peak deceleration, back on the throttle; GPS quality per lap and warnings when a comparison is less certain | `laps` (`session_id`, `lap`)                                                           |
| `get_lap_telemetry` | Recorded channels of 1-4 laps on a distance grid (`step_m`), a time grid (`rate_hz`) or every sample (`raw`), over the whole lap or a stretch; each series with its real sample rate                                                                                                                                                            | `laps`, `channels` (`device`, `channel`), `from_m`, `to_m`, `step_m`, `rate_hz`, `raw` |
| `get_lap_stats`     | Per lap of a session: min, mean, max and last value of 1-8 channels (e.g. coolant temperature against lap time)                                                                                                                                                                                                                                 | `session_id`, `channels`                                                               |

Throttle and brake are reported only from measured channels (OBD, CAN). `ThrottleEstimate` and `BrakeEstimate` are calculated from acceleration and are labelled as estimates; braking points come from longitudinal deceleration.

**Throttle scale.** `ThrottleCalibrated` is the throttle as 0 (closed) to 100 % (fully open) of the session's own range. The raw channels it is computed from, `Throttle` (the throttle plate) or `AcceleratorPedal`, stay available as recorded; they usually rest above 0 % and end below 100 %, differently in every car. `get_lap_telemetry` and `get_lap_stats` add `scaled` (`from`, `closed`, `full`): the raw channel and its values at 0 and 100 %. When the throttle was never clearly fully open in a session (or hardly recorded at all), its 100 % is unknown: `ThrottleCalibrated` is absent, and `compare_laps` leaves out full-throttle points and the full-throttle and coasting shares.

**GPS rate.** `gps_rate_hz` (sessions) and `gps_quality.rate_hz` (laps) give the fixes per second of the GPS the laps were timed on. The quality grade does not include it: a phone's own GPS at 1 Hz can be graded `good`. Below 5 Hz lap, sector and zone times hold, but braking points, minimum speeds, the g calculated from that GPS and the split of a zone's gap at the apex do not; `compare_laps` leaves them out of its zones. When the reference lap is below 5 Hz, no lap has the split, because the place to split at is the reference's.

### Tracks and leaderboards

| Tool                     | What it returns                                                                                                                                | Main inputs                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `search_tracks`          | Tracks by name or country with their layouts, records and how much they are driven                                                             | `name`, `country`, `sort`, `page`                   |
| `get_track`              | One track: description, layouts with record holder and elevation profile, track-day organisers, noise limit, monthly climate                   | `track_id`                                          |
| `get_layout_leaderboard` | Best lap per driver on a layout, all-time or one day, optionally only drivers the driver follows or one nationality; the driver's own position | `layout_id`, `date`, `following`, `country`, `page` |
| `get_layout_sectors`     | Best time of each sector and who drove it, and the theoretical best lap                                                                        | `layout_id`                                         |

## Limits

| Limit                | Value                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------- |
| Requests             | 60 per minute per driver, across all their connected apps (`429` with `Retry-After` above it) |
| Tool call time       | 60 s                                                                                          |
| Telemetry per answer | 12,000 numbers; the answer says what to cut when a request is larger                          |
| Laps per call        | `compare_laps` 10, `get_lap_telemetry` 4                                                      |
| Request body         | 64 KB; JSON-RPC batches are not accepted                                                      |

## Disconnect and data

- Drivers disconnect an app at any time in their Vetkuro account (connected AI apps). Changing the Vetkuro password disconnects every app; deleting the account deletes every connection.
- A disconnect takes effect on the next request, not when the 15-minute token expires.
- Vetkuro logs each tool call (tool, driver, duration) for operation and abuse prevention. What the AI app does with the answers is governed by that app's own terms.
- Privacy policy: https://vetkuro.com/privacy-policy

## Troubleshooting

| Symptom                               | Cause and fix                                                                                                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The app asks to sign in again         | The connection was revoked (disconnect, password change) or unused for 90 days. Reconnect.                                                              |
| No sessions                           | The account has none yet. Record with the Vetkuro app (iOS, Android) or import RaceChrono, AiM or VBOX files at app.vetkuro.com.                        |
| A friend's session is missing         | They need to share it with you by name in the Vetkuro app.                                                                                              |
| No throttle data                      | The session has no measured throttle; it comes from an OBD-II adapter or CAN.                                                                           |
| Throttle without `ThrottleCalibrated` | The throttle was never clearly fully open in the session, or hardly recorded, so its 0-100 % scale is unknown. Raw values compare only with each other. |
| `429 Too Many Requests`               | More than 60 requests in a minute; the client retries after `Retry-After`.                                                                              |

## Support

https://vetkuro.com/contact
