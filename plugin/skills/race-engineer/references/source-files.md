# Source adapter: exported files, other apps, no telemetry

Use this when the driver gives data without a connector: an export from a lap timer or logger app, a spreadsheet of lap times, screenshots, or only a description. Work on a copy of the file with code; never estimate numbers by eye from a large file.

## Common formats (inspect before trusting)

Formats change between app versions and export settings. Always print the first ~40 lines (or the header block), identify the columns and their units, and say which mapping you used.

| Source | What it usually looks like | Watch out for |
|---|---|---|
| RaceChrono CSV export | A few metadata lines, then a header row of channel names with units in the name or in a second row; often a lap number column, timestamp, distance, speed, lat/long, accelerations, and OBD channels if logged | Several header rows; channel names depend on the app version; one row per source update, so channels may be empty on many rows |
| AiM (Race Studio) CSV export | A metadata block (session, vehicle, track, beacon markers), then channel names, then a units row, then data at a fixed rate | Lap boundaries from the beacon markers in the header block; channel names like "GPS Speed", "GPS LatAcc", "GPS LonAcc" |
| MoTeC i2 CSV export | A metadata block, then channel names, units, and data at the export rate | Units row; distance channel may need to be exported explicitly |
| VBOX (.vbo) | Text sections in square brackets (header, column names, data) | Latitude/longitude in minutes rather than degrees, with longitude sign possibly inverted (check against a map); speed in km/h; satellites column |
| Generic CSV / spreadsheet | Anything | Ask nothing you can infer: guess from names and value ranges, then state the guess |
| Lap times only | A list of lap times, maybe sector times | Consistency, theoretical best, progress and planning are still possible; corner-level coaching is not |
| Screenshots of an analysis tool | Charts or tables | Read what is visible, say it is approximate, do not invent values that are not shown |

## Building comparable laps

1. **Load and clean.** Parse numbers, drop empty rows per channel rather than whole rows, convert units (speed to m/s internally, coordinates to decimal degrees, accelerations to g).
2. **Split laps.** Use the file's lap column or beacon markers; otherwise detect start/finish crossings from GPS (the line between two points across the track) or ask which laps to use. Drop out- and in-laps.
3. **Distance.** Use the file's distance if present; else integrate speed over time, or sum GPS point-to-point distances (haversine). Reset at each lap start.
4. **Common grid.** Resample every lap onto the same distance grid (1-2 m for a corner, 5 m for a whole lap), scaling each lap to its own length so features line up. Interpolate speed and time linearly; never interpolate across gaps longer than ~1 s, mark them missing instead.
5. **Zones.** Find corners from the reference lap's speed minima (smooth over ~30 m, keep dips of at least ~5 km/h), cut zones halfway between corners, and place them on every lap at the same fraction of its length.
6. **Quantities.** Delta = time(lap) − time(reference) on the grid; per zone: time, gap, entry/min/exit speed, braking start from longitudinal acceleration (or from the speed trace's slope if no accelerometer: deceleration = −dv/dt), pedal points only from a measured throttle (`analysis-method.md`).

A minimal start, in a dataframe library: inspect the file first to find how many header rows to skip, rename the columns to short names (speed, distance, lap, time), take one lap and drop its rows without speed, distance or time, measure distance from the lap's first sample, then interpolate speed and time onto a 2 m grid of that distance. Adapt the column names to the file.

## GPS and data quality from files

Look for satellites, HDOP/PDOP, accuracy or fix columns and the real update rate (median time between new values of each channel). Grade each lap with `data-quality.md` → GPS quality. A phone GPS at 1 Hz supports lap and sector times, not braking points.

## Without telemetry

With lap times only: consistency (spread, theoretical best from sector times), progress over sessions, conditions, and a plan for the next day. With a description only: coach from technique principles (`driver-technique.md`), say clearly that it is general advice, and suggest what data would make it specific (any GPS lap timer with at least 10 Hz, ideally with OBD throttle).
