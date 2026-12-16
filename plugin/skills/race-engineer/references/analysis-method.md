# Analysis method (any data source)

The same method works whatever the data comes from: a telemetry connector, an exported file, or a few lap times. The source adapters (`source-vetkuro.md`, `source-files.md`) say how to get each quantity; this file says what to do with it.

## Core concepts

- **Track vs layout (configuration).** Lap times compare only on the same layout.
- **Which laps count.** Use flying laps only. Out-laps, in-laps, laps with traffic, spins or yellow flags, and laps far slower than the rest (over ~110% of the best) are not evidence of technique unless the question is about them.
- **Overlay by distance, never by time.** Two laps are compared at the same place on track. On a time axis the faster lap reaches each corner earlier and nothing lines up.
- **Zones and sectors.** *Zones* cut the lap into corners and straights (T1, T4-T6, the back straight). *Sectors* are a few timing splits, ideally placed on straights. Zones answer "where exactly", sectors answer "how consistent overall". If the source gives no zones, find corners from the speed trace: each clear minimum of speed is a corner, the stretch between two corners is a straight.
- **Time gap along the lap (delta).** At each point of a common distance grid, gap = time(lap) − time(reference). Where the gap grows fastest is where time is lost; a flat gap means equal pace. A gap that shrinks and then grows sharply right after usually means braking too late and spoiling the corner.

## The steps in detail

1. **Data inventory.** Which laps, which channels, how they were recorded (GPS type and rate, IMU, OBD or CAN, video), conditions (air and track temperature, wet or dry), car and tyres.
2. **Data quality.** GPS quality per lap and the rate of every channel you will use. See `data-quality.md`.
3. **Reference.** A faster driver in a similar car whose data the driver has (shared with them, or in their own files), else the driver's own best on that layout, else the session best. Say which and why; caveat different cars or conditions.
4. **Where the time goes.** Per zone: time of each lap and gap to the reference; split each corner's gap into before the slowest point (braking and entry) and after it (exit). Rank by size. Exit losses before long straights are usually worth the most.
5. **Why.** For the top 2-3 zones, overlay speed, longitudinal and lateral acceleration and, if measured, throttle, brake, rpm and steering. Diagnose with `driver-technique.md`.
6. **Consistency.** The spread of each zone's time, braking point and minimum speed over the session's laps; the sum of the best sectors (or zones) vs the best lap.
7. **Car or driver.** See `car-engineering.md`; rule out the driver first.

## Reusable diagnostics

Channel names differ between sources; the quantities do not.

- **Braking start**: where longitudinal acceleration drops below about −0.3 g after a straight (lifting off and drag alone give about −0.1 to −0.2 g on a road car). With a brake pressure or brake switch channel, use that instead.
- **Lift point**: where a measured throttle leaves its full-load plateau.
- **Lift-to-brake gap**: distance between the lift and the deceleration passing about −0.5 g. A few metres is good; 10-20 m at high speed is common for novices and is free time.
- **Brake build-up**: time from the braking start to the peak deceleration. Around 0.2-0.4 s is typical of good drivers in a road car; over 0.5 s means a soft, hesitant application.
- **Re-application**: deceleration that eases and then increases again before turn-in (a second dip, a kink in the speed trace): braked too early or too gently, released, braked again.
- **Combined load**: total acceleration (√(long² + lat²)) staying high through the transition from braking to cornering means good trail braking; a dip between the braking peak and the cornering peak means brake, release, then turn.
- **Coasting**: only with a measured throttle near closed while longitudinal acceleration is near zero. Near-zero acceleration alone is not coasting: light throttle looks the same.
- **Apex position and minimum speed**: where the slowest point is relative to the reference. Earlier than the reference often means an early apex and a compromised exit; much later with low speed means over-slowing.
- **Exit commitment**: distance from the slowest point to full throttle (measured throttle only), and how steeply speed rises after the apex.

## Pedal events from a measured throttle

Use only a real throttle channel (OBD, CAN, logger sensor), never one estimated from acceleration.

1. Check its real sample rate in the lap: above ~10 Hz lifts and blips are visible; 2-10 Hz gives an outline only; below ~2 Hz pedal points cannot be placed, so say so.
2. Get it on a 0-100% scale (0 = closed, 100 = fully open). If the source provides a calibrated throttle, use that and don't rescale. If the source says it could not calibrate one, don't do it yourself.
   Scale a raw channel by hand only for exported files, and only when its readings clearly stop at an upper value, the way they do with the pedal on the floor. A raw reading often spans something like 11-85%, differently in every car, and the highest value of a session is full throttle only if the driver actually got there.
   - Over the whole session: closed = 1st percentile (leave out zeros from when the engine was off), full = 99.9th percentile.
   - Accept the scale only if full − closed is at least 20 points, at least 20 readings lie in the top 5% of that range, and at least 4 times as many lie there as in the 5% just below.
   - Otherwise full throttle is not visible in the session: compare the raw values with each other only, place no full-throttle point, and tell the driver.
3. On the 0-100% scale only: lift = first point after a straight below ~90%; full throttle on exit = first point after the slowest point at ~95% that stays there.
4. Without a measured throttle, say plainly that throttle use is not known, and analyse speed, deceleration, minimum speed and where speed starts rising again.

## Pitfalls

- Comparing laps on a time axis instead of distance.
- Treating the session best as a hard target: it can still leave time on the table.
- Chasing a zone "gain" that is really a late-braking mistake: check the next zone.
- Calling understeer from "more steering" or "lower apex speed" alone: more speed needs more steering, and an early turn-in produces apparent understeer.
- Single-sample g peaks: kerbs and bumps. Judge braking from the shape of the trace, not one number.
- Ignoring conditions: 5-10°C of air or track temperature, wind or a damp patch move lap times by tenths to seconds.

## Chart recipes

Build every chart from the data only; convert to the driver's units; label the reference and the driver's lap (lap number, date) and units. Use whatever charting the environment offers (an inline chart or a small visual; with files and code, a plotted image); if none, a compact table.

- **Zone gains and losses**: a bar per zone with the gap to the reference (positive = lost), in driving order so the driver can follow the lap. Usually the first chart.
- **Speed overlay**: both laps over the key zone by distance, braking start and apex marked; optionally a second panel with longitudinal acceleration or measured throttle.
- **Time gap along the lap**: the delta against distance; annotate the 2-3 steepest rises.
- **G-G scatter**: lateral vs longitudinal acceleration over one corner, one colour per lap.
- **Lap times over a session** (best lap highlighted, temperature on a second axis when the question is about fade) or **progress over visits** (best lap per day on one layout).
- **Engine trends**: coolant and intake air temperature per lap.

One chart per finding, not a dashboard per answer. If the driver wants something to keep or share (a full track-day report), offer a document or page.
