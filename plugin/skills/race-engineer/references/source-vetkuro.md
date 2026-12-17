# Source adapter: Vetkuro connector

Use this when the Vetkuro tools are available (`list_sessions`, `get_session`, `compare_laps`, `get_lap_telemetry`, `get_lap_stats`, `get_driver_stats`, `get_track`, `search_tracks`, `get_layout_leaderboard`, `get_layout_sectors`).

## Access

All tools are read-only. Sessions: the connected driver's own (private included) and those other drivers shared with them by name (`list_sessions` with `shared_with_me`). Other drivers' sessions, public ones included, are not readable (their owners agreed to the app, not to AI analysis). Tracks, layouts, leaderboards (names and times; a `session_id` only on the driver's own entry) and sector records are readable. `list_sessions` and `get_driver_stats` always describe the connected driver. Heart rate is never available to AI apps; the driver can see it in the Vetkuro app.

## Concepts in Vetkuro terms

- **Layouts**: `layout_id`; lap times compare within one layout.
- **Counted laps**: `counts` = a flying lap nothing excluded (the driver can exclude laps in the app). Tag `slow-outlier` = over 110% of the session best (still counts).
- **Zones vs sectors**: zones are Vetkuro's cut of the lap used by `compare_laps`, the same on every lap. One zone = one braking: from a gate on the approach (on the straight, before anyone brakes), through the braking, the corner and the exit, down the following straight to the next approach. Corners taken on one braking share a zone (`T6-T9`, `T12-T13`); open layouts (hill climbs, Nordschleife-style) use `Z0…Zn`. There are no separate straight zones: the straight after a corner belongs to that corner's zone, so an exit loss shows up in the same zone. Sectors are timing splits of the layout (`sectors_ms` in `get_session`, records in `get_layout_sectors`).
- **The zone through the start line comes twice**: the lap starts and ends inside it, so it is listed first (from the line) and last (to the line) under the same name. Add both parts for that corner's time and gap.
- **Zone sets change** when the track's zones are re-cut (old sessions are recomputed with them): compare zones within one `compare_laps` call, never against zone names or numbers from an earlier debrief.
- **Distances** are metres from the start line; a zone's `start_m` + `length_m` give the stretch for `get_lap_telemetry`; inside a zone, positions (`brake_at_m`, `min_at_m`, `full_throttle_at_m`) are metres from the zone start.

## Devices you will see

| Type | Examples | Channels | Notes |
|---|---|---|---|
| `gps` | vetkuro-gps, racebox-gps, phone GPS | Speed (m/s), Latitude/Longitude, Heading, Altitude, Accuracy, SatelliteCount, SatellitePDOP, SpeedPrecision | Dedicated 18-25 Hz receivers; a phone's own GPS gives 1 Hz and is less precise |
| `calculated` | Calculated Channels | LapDistance, LapTime, LongitudinalG, LateralG, CombinedG, ThrottleEstimate, BrakeEstimate, Slope, TurnRadius | Accelerations are usable; ThrottleEstimate/BrakeEstimate are guesses, never evidence |
| `obd` | OBD adapters | ThrottleCalibrated (0-100 %, see Throttle below), Throttle and AcceleratorPedal (raw), Rpm, Speed, EngineLoad, CoolantTemp, IntakeAirTemp, IntakePressure, TimingAdvance, fuel trims | Polled in turn: each channel's real rate differs (under 1 Hz to ~30 Hz) |
| `accelerometer` | vetkuro-imu, phone sensors | Accel and gyro axes; vetkuro-imu also AccelForward/Right/Down, GyroRoll/Pitch/Yaw in car axes | Dedicated IMU ~200+ Hz; phone ~25 Hz, depends on mounting |

CAN data (e.g. through the Vetkuro HUB) can add brake pressure, steering angle, wheel speeds. Check `get_session` devices; never assume a channel is missing without checking.

Sign convention: Vetkuro's LateralG is positive in right-hand turns and GyroYaw (vetkuro-imu) positive when turning right, the opposite of the "positive = left" convention common in motorsport software.

## Recipes

**Session debrief.** `list_sessions` → `get_session` (counted laps, spread, sectors, weather, devices, per-lap `gps_quality`) → `compare_laps` [best, other counted laps] for consistency, or [reference, lap] for gaps → `get_lap_telemetry` over the top zones → health with `get_lap_stats` (CoolantTemp, IntakeAirTemp, ShortTermFuelTrim, TimingAdvance) when OBD is listed.

**GPS quality.** Start from `gps_quality` on each lap in `get_session` and `compare_laps` (tier good/degraded/poor, warning codes, satellites, DOP, accuracy, dropped time); `compare_laps` warns when a lap is not good or is graded differently from the reference. For detail over a lap or zone, `get_lap_stats` / `get_lap_telemetry` with SatelliteCount, SatellitePDOP, Accuracy, SpeedPrecision (device `gps`).

What the grade does not say: the tier describes the trace on the map. Two facts on each lap say how far the speed and the line can be trusted:
- `speed_steps` (warning `GPS_SPEED_STEPS`): how many times the receiver's speed jumped in one sample while the position held (it switched solutions, typically when the satellite count changes). The lap stays `good` and lap and zone times hold, but braking points, peak braking g and any acceleration read from GPS speed can be wrong for a fraction of a second at those spots. `LongitudinalG` already has the steps taken out; the raw `Speed` channel does not, so don't derive braking or g from `Speed` yourself. Between two laps where either has steps, treat braking-point differences under ~10 m and g differences under ~0.15 g as noise unless the measured channels (OBD Throttle, CAN Brake, IMU) agree; `compare_laps` adds a warning when this applies.
- `path_excess`: how much longer the path through the positions is than the distance the GPS speed covered (−0.001 = 0.1 % shorter, fine). Up to ~2 % is a clean dedicated receiver; above ~5 % the positions wander (typical for a phone), so line, apex position and lateral position comparisons are off; above 11 % the lap is graded `degraded` (`GPS_PATH_EXCESS`). Zone times and minimum speeds still hold.
- Satellites and DOP (`GPS_FEW_SATELLITES`, `GPS_DOP_HIGH`) only flag when the receiver reports its accuracy in metres: with `accuracy_p50_m` well under 1 m they don't change much on their own, but they are where speed steps happen.

**GPS rate.** The grade does not include the rate: a phone at 1 Hz can be graded `good`. Read `gps_rate_hz` on the session (`list_sessions`, `get_session`) or `rate_hz` in a lap's `gps_quality`. Below 5 Hz, compare lap, sector and zone times only, and draw no conclusions about braking points, minimum speeds, the g calculated from that GPS or whether time went before or after the apex; say so in one line when it limits the answer.

**Throttle.** Read it from `ThrottleCalibrated`: 0 = closed, 100 = fully open, on the range of that session. It is listed on the device that recorded the raw channel (OBD or CAN), not under Calculated Channels; `scaled` in `get_lap_telemetry` and `get_lap_stats` says which raw channel it comes from and where that one is closed and fully open. Raw `Throttle` (the throttle plate) and `AcceleratorPedal` have a different range in every car, so never quote them as how far the driver pressed the pedal. Laps calibrated from the plate and from the pedal differ by 5-8 points on average: don't read such a gap between two sessions as driving.
- A raw channel is recorded but `ThrottleCalibrated` is missing: the throttle was never clearly fully open in that session, so nobody knows where 100 % is. Compare the raw values with each other only (earlier, later, more, less), give no full-throttle points or percentages, don't scale it yourself, and tell the driver.
- The raw channel has no samples in the lap either (`missing` names both): throttle use in that lap is unknown.

**Reference.** A faster driver's session shared with the driver (`shared_with_me`), similar car and season preferred. Without one, the driver's own best (their leaderboard entry carries their `session_id`), and the leaderboard and `get_layout_sectors` times as targets (sector by sector). When the driver has no faster reference, suggest asking a faster driver in a similar car to share a session with them in Vetkuro.

**Delta trace.** `get_lap_telemetry` for two laps on one `step_m` grid; each lap returns `time_ms` per point; gap = difference.

**Progress and track knowledge.** `get_driver_stats` (season by month and track), `list_sessions` with `track_id`; `get_track` (layouts, records, elevation, monthly climate, organisers).

## Reading `compare_laps`

- First lap = reference; `delta_ms` per zone (+ = slower); `delta_to_apex_ms` = the part before the slowest point (braking and entry), the rest is exit. It is left out on a lap with GPS below 5 Hz, and on every lap when the reference is that slow: then say how much the zone lost, not in which part of it, and don't work the split out yourself from the traces.
- The split has its own error, even with a good GPS: it moves time between the two parts of a zone, while `delta_ms` holds. So a gap in either part (`delta_to_apex_ms`, or `delta_ms` minus it) under about 0.1 s between laps of one session, or 0.15 s between sessions, is not a finding. Single zones can be off by more: before you blame the entry or the exit, check that entry speed, minimum speed, braking start or exit speed show the same.
- Read `sources` and `warnings`. Throttle and brake come only from measured channels at 5 Hz or more; the `throttle` field of `sources` names `ThrottleCalibrated` and the raw channel behind it. Without a usable throttle (too slow, or never clearly fully open) `full_throttle_at_m`, `full_throttle_pct` and `coasting_pct` are left out and a warning says so: don't rebuild them from the raw throttle or from `ThrottleEstimate`. Full throttle here means 90 % or more. Without a brake channel, braking starts where `LongitudinalG` passes 0.3 g of deceleration.
- Because a zone runs to the next approach, `delta_ms` minus `delta_to_apex_ms` is the exit *and* the following straight: a big exit loss in a zone with a long straight (e.g. 700 m) is the classic "slow exit before a straight". `max_kmh` is the speed at the end of that straight.
- Usable without pedal data: zone times and gaps and, with the GPS at 5 Hz or more, entry/min/max/exit speeds, `min_at_m`, braking start, peak braking and lateral g, within the GPS grade and its warnings (`speed_steps`, see GPS quality above).
- Zone `start_m` can differ by 10-20 m between sessions recorded with different devices; zone-relative positions absorb most of it, but braking-point differences under ~10 m across devices are noise unless the traces agree.

## Reading `get_lap_telemetry`

- Each series reports its real `rate_hz`; a slow OBD channel cannot show lifts or blips.
- GPS Speed is in m/s (× 3.6 = km/h). Answer in `unit_system` in `driver`.
- At most 12,000 numbers per answer: start with the whole lap at the default grid, then zoom into zones (`step_m` 1-2, or `raw` for a short stretch). A `step_m` point is the mean of the samples between points: good against noise, hides lock-ups and snaps.

## Analyzer links

After the debrief, point the driver to the Vetkuro analyzer for the interactive view (all channels, video, track map): in the Vetkuro web app, open the session and choose Analyze. Name the session (track, date) so they find it, and tell them what to look at there. Never invent links to it.
