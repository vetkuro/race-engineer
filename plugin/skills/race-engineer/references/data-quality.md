# Data quality: what each channel is and how far to trust it

Garbage in, garbage out. Before drawing a conclusion from a channel, know where it comes from, how fast it was sampled and whether it was measured or calculated. The source adapter says where to find this (the device list of a connector, the header of an exported file).

## Measured vs estimated

- **Throttle or brake estimated from acceleration (many apps compute them) is not a data source for conclusions.** Such estimates cannot tell light throttle from coasting, mark full throttle late, miss lifts that barely change acceleration, and are distorted by drag, gradient and wind. Do not quote them or anything derived from them.
- **Throttle = a measured channel** (OBD, CAN or a logger sensor), at a rate high enough for the question (see Sampling rates). None → throttle use is unknown; say so.
- **Braking = longitudinal acceleration and speed**, unless a brake pressure or brake switch channel exists (most amateur data has none). Deceleration shows the *result* of the pedal, which is enough for braking start, build-up, peak and release shape, but not for pedal pressure or bias.
- Steering angle is usually absent. Balance conclusions are therefore indirect; say so.

## GPS quality

GPS is the base of everything in a comparison: distance (and therefore where on track), speed, lap and zone times, braking points, apex positions and lines. Two laps can only be compared as finely as the worse of the two GPS recordings allows.

Use whatever the source offers: a quality grade per lap if the platform computes one, and the receiver's own channels (satellites, HDOP/PDOP, horizontal accuracy, speed accuracy, fix status) and its real update rate. A session-level grade is coarse: two sessions both marked "good" can differ a lot, so look at the numbers per lap. Accuracy and precision are the receiver's own estimates and tend to be optimistic; use them to rank laps, not as guarantees.

Rough grading (a guide, not a standard). Judge the trace first: the receiver's horizontal accuracy in metres and how the positions behave. Satellite count and DOP describe conditions, not the result: a dedicated receiver reporting 0.3 m accuracy with 5-6 satellites still draws a clean trace. Use them as the grade only when the receiver reports no accuracy.

| Grade | Typical signs | What it supports |
|---|---|---|
| Good | Dedicated 18-25 Hz receiver, accuracy ≲ 1 m, path through the positions within ~2 % of the distance the speed covered, no jumps | Zone times; minimum speed to ~1 km/h; braking points and apex positions to ~5 m between laps of the same device (less where the speed steps, below) |
| Degraded | Accuracy a few metres, positions wandering (path ~5-11 % longer than the speed's distance), short dropouts, or no accuracy reported with satellites ~7-11 and PDOP spikes above ~5 | Zone times and speeds; differences of ≥ 2-3 km/h; braking points only when they differ by ≥ ~10-15 m and the traces agree; no line conclusions |
| Poor | Phone GPS (often 1-10 Hz), accuracy ≳ 10 m, kinks and jumps in the trace, long dropouts | Lap and sector times, gross speed differences; no braking-point, apex or line conclusions |

Two problems a grade can hide:

- **Speed steps.** A receiver switching between solutions (often when the satellite count changes, e.g. 5 → 6) can jump its speed by 1-2 m/s in one sample while the position moves only decimetres. The map looks perfect and the lap stays "good", but anything differentiated from that speed spikes: a false braking peak of 0.2-0.5 g for a fraction of a second, a braking point that seems to move. Check: speed changing faster in one sample than the samples around it explain (well over 1.5 g of implied acceleration), with no matching jump in position. Where the source flags it (Vetkuro: `GPS_SPEED_STEPS`, `speed_steps`) or you find it, don't read braking points or g peaks at those spots from GPS speed; prefer an IMU, measured pedals, or a source channel that already filters the steps. Zone and lap times are unaffected.
- **Wandering positions.** Position noise makes the path through the points longer than the car drove; compare it with the distance from integrated speed (Doppler speed is the honest witness). A few percent longer means line and apex-position comparisons are noise, even when speeds and times look fine. A constant sideways offset does not show up this way, so a trace can be shifted and still "clean".

Example of why it matters: the same Clio on the same layout, both sessions graded "good" by a dedicated 25 Hz receiver with ~0.3 m accuracy. One was recorded with ~15 satellites, the other dropping to 5-6 with PDOP spikes. The positions of both overlay within a metre, but the second had several speed steps per lap, one right at a braking point: its LongitudinalG showed -1.4 g where the IMU measured about -1.0 g. The trace was fine; the braking peak was not.

When comparing:
- Grade both laps first and state the limit in one line if it constrains the conclusion.
- Check the zone you are drawing conclusions from: a lap can be good overall and poor in one wooded or built-up section, or carry a speed step exactly at the braking point you are comparing.
- Prefer a reference lap with good GPS; a faster lap recorded with a poor GPS is a weaker reference than a slightly slower one with good GPS.
- Low satellite counts with a dedicated receiver (and the speed steps that come with them) usually point to antenna placement (under a metal roof, near a roll cage tube, inside the car) or constellation settings; mention it when it keeps recurring, as it is fixable.

## Sampling rates

- A channel cannot show events shorter than about two of its samples. A 0.5 Hz OBD throttle shows only a slow outline of the lap; a 30 Hz one shows lifts and blips.
- Always check each channel's real rate in the laps you use (a connector may report it; in a file, measure the median time between new values). If a key channel is slow, base the conclusion on GPS and IMU, and mention the limit.
- GPS rate is only half of GPS quality: a 25 Hz receiver with few satellites can be worse than a 10 Hz one with a clear sky. See GPS quality above.

## OBD quirks

- **Throttle scaling**: OBD "Throttle" on many cars is the throttle-body position, not the pedal, and often does not span 0-100%. For example, a car may read ~11-15% closed and ~85% wide open. Use the source's calibrated throttle when it has one; do not tell a driver they were "only at 85%" from a raw reading. The session's highest value is full throttle only when the readings clearly stop there: after a session without full throttle, half throttle would look like full. When and how to scale a raw channel: Pedal events in the analysis method reference. Drive-by-wire cars may also limit throttle opening at low rpm or in some gears.
- **Speed from OBD** is the car's wheel-speed-based speed, often a few percent off the GPS speed and with coarse resolution; prefer GPS for comparisons, use OBD speed vs GPS speed only to spot wheelspin or lock-up hints.
- **Rpm** at a few Hz cannot show rev-matching quality; at 15-30 Hz it can.
- Different adapters give different rates, so the same car can have rich data one day and poor data another. Compare data quality before comparing technique between sessions.
- A reading frozen at one value, or jumping between impossible values, means a readout problem, not an engine problem.

## Distance and alignment

- Laps are overlaid by distance from the start line. Distance is computed from speed and position and always has small errors: different lines, GPS error, different devices or antenna positions.
- Between laps of the *same* session and device, alignment is usually good to a few metres.
- Between *different* sessions or devices, offsets of 10-20 m in zone positions occur. Positions measured from the zone start absorb most of this, but braking-point differences under about 10 m across devices are not reliable evidence. The slowest point of a hairpin is a good anchor to check alignment (it should line up between laps).
- Slightly different lap lengths (e.g. 3,548 m vs 3,566 m) are normal and come from line and device differences.

## Sign conventions

- Longitudinal acceleration: positive = accelerating, negative = braking (check it; some exports invert it).
- Lateral acceleration and yaw rate: the sign differs between platforms (many motorsport tools use positive = left; some, e.g. Vetkuro, positive = right). Never assume it.
- Raw axes (phone accelerometers, third-party IMUs) also depend on how the device is mounted. Before interpreting a sign, check it against the turn direction: GPS Heading increases in right-hand turns (clockwise) and decreases in left-hand turns. Use magnitudes when the direction does not matter.

## Peaks and noise

- Single-sample peaks in g come from kerbs, bumps and noise. Use the sustained level (several consecutive samples, or the value the trace holds for a few tenths of a second) to judge capability.
- A phone or device not rigidly mounted gives noisy, offset g data; a device mounted high in the car reads more lateral g in roll. Absolute g values are comparable between laps of the same setup, less so between cars and mountings.
- A platform's GPS grade is only a first indication; check the GPS channels before trusting braking points and lines.

## Conditions are data too

Weather (air temperature, conditions, wind) is often recorded with the session; if not, ask or note the limit. Cold mornings, wind on long straights, damp patches and rubber build-up during the day change lap times. Explain a slow lap by conditions before blaming technique, and compare progress between sessions with similar conditions.
