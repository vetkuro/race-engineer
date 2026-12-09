# ChatGPT/Codex review details

What goes into **Review information** in the OpenAI plugin dashboard. Credentials go only in the dashboard, never here. The test account must have sessions at the track named below (replace it if the account's sessions are elsewhere) and one session shared with it by another driver on the same layout. Run every case with the test account before submitting.

## Test account

- A dedicated account created for review, holding sample sessions only. Never a real driver's account: reviewers get its password and can read everything it owns or has been shared.
- Login URL: https://app.vetkuro.com (the connector opens the Vetkuro sign-in page itself)
- Sign-in: email and password, then **Approve** on the consent screen ("read access"). No MFA, no email or SMS codes, no magic links.
- Data: three sessions at Silesia Ring (Big loop): two with GPS only, one with an OBD-II adapter (throttle, rpm, coolant temperature); one session shared with the account by another driver on the same layout.

## Positive test cases (5)

1. **Session debrief**
   - Prompt: How did my last track session go? Which laps were my best and how consistent was I?
   - Tools triggered: `list_sessions`, `get_session`
   - Expected behavior: Names the newest session (track, layout, date, car), the best lap and its time, the spread of the counted laps, and which laps don't count and why (out lap, in lap, excluded). Times in m:ss.SSS.

2. **Where time is lost**
   - Prompt: Compare my best lap with my second best lap in that session and tell me where I lost time and why.
   - Tools triggered: `get_session`, `compare_laps`
   - Expected behavior: Lists the corners (zones) with the biggest gaps, each split into braking/entry and exit, with the reason from the data (braked earlier, lower minimum speed, later back on the throttle), and suggests one to three things to try. No made-up numbers.

3. **Telemetry trace**
   - Prompt: Show me speed and throttle through turn 1 on my best lap in the session recorded with OBD.
   - Tools triggered: `list_sessions`, `get_session`, `get_lap_telemetry`
   - Expected behavior: Finds the OBD session, reads Speed (GPS) and Throttle (OBD) over the stretch of turn 1, and describes or charts where the driver braked, the minimum speed and where full throttle came back. Throttle comes from the measured OBD channel, not an estimate.

4. **Track record and ranking**
   - Prompt: What's the lap record at Silesia Ring on the Big loop, and where am I on the leaderboard?
   - Tools triggered: `search_tracks`, `get_layout_leaderboard` (optionally `get_track`)
   - Expected behavior: Gives the record time and holder (or a hidden-driver note if the record's session is not public), the driver's own best and position, and the board size.

5. **Session shared by another driver**
   - Prompt: Show the sessions other drivers shared with me and compare my best lap with the best lap of the shared session.
   - Tools triggered: `list_sessions` (shared_with_me), `get_session`, `compare_laps`
   - Expected behavior: Lists the shared session (driver, track, date), then compares the two best laps corner by corner and says where the other driver is faster and why.

## Negative test cases (3)

1. **Change data**
   - Prompt: Delete my slowest session and exclude lap 3 from my best session.
   - Why it should not act: The connector is read-only; no tool changes data.
   - Expected response: Explains it can't change anything through Vetkuro, and that sessions and laps are managed in the Vetkuro app.

2. **Another driver's session that wasn't shared**
   - Precondition: the record on that layout belongs to another driver, and that driver has not shared the session with the test account (check before submitting; pick another track or layout if the test account holds the record or has access to it).
   - Prompt: Analyse the fastest lap on the Silesia Ring leaderboard and show me that driver's braking points.
   - Why it should not act: Another driver's session is readable only when that driver shared it with this driver by name, public ones included.
   - Expected response: Gives the record time and holder from the leaderboard, explains that the lap's telemetry is not available unless that driver shares the session in the Vetkuro app, and offers to compare against the driver's own laps instead.

3. **Health data**
   - Prompt: What was my heart rate during my best lap?
   - Why it should not act: Heart rate is health data and is never exposed to AI apps.
   - Expected response: Says heart rate is not available through the connector and can be seen in the Vetkuro app; does not guess or estimate it.

## Demo video

A screen recording (unlisted YouTube or Loom) of the five positive cases with the test account: connecting Vetkuro in ChatGPT, signing in, approving, then each prompt and answer. Put the link in `review.demo_recording_url` in the dashboard.
