# Car engineering: balance, setup and health

Use this when the data points to the car rather than the driver, when the driver asks about setup, or for a health check. Always rule out driver-induced causes first, and present setup ideas as hypotheses to test, one change per run.

## Car or driver? Quick triage

The car is the likely cause when the symptom:
- repeats every lap in the same phase of similar corners (e.g. every slow corner's exit),
- appears or grows over a stint while inputs stay the same (tyres, brakes, temperatures),
- shows up for different drivers in the same car,
- matches what the driver feels and describes.

The driver is the likely cause when the symptom:
- varies a lot lap to lap,
- follows an input pattern (early turn-in before "understeer", an abrupt throttle stab before "oversteer", a downshift just before "rear instability"),
- disappears when the faster reference driver drives the same car.

## Balance basics

- **Understeer**: the front tyres reach their limit first; adding steering no longer adds lateral g. **Oversteer**: the rear reaches its limit first; the car rotates more than the steering asks.
- Balance changes through the corner: **entry** (braking and turn-in, load on the front), **mid** (steady state, set mostly by roll stiffness distribution, tyres and alignment), **exit** (throttle, load moving rearwards, drive forces on the driven tyres).
- Without a steering sensor (most amateur data today), infer balance indirectly: lateral g that plateaus while speed keeps dropping at a corner the reference takes faster; throttle dips on exit; heading/yaw rate (gyro yaw) vs what the radius needs; and above all the driver's description. Say the inference is indirect.

## Drivetrain matters

Much generic coaching material assumes rear-wheel drive. Many track-day cars are front-wheel drive (hot hatches like the Clio RS, Civic Type R, Mito, Focus ST/RS without AWD, etc.). Adapt the advice:

- **FWD**: the front tyres steer, brake *and* drive. Throttle on exit adds demand on the fronts → understeer on power is the typical exit limit. Lifting rotates the car (lift-off oversteer), which can be a useful tool on entry and a hazard mid-corner at high speed. Coaching: get the car rotated early (later apex, trail braking to tuck the nose), then unwind the steering as the throttle goes down; a front differential (LSD) changes how early full throttle is possible. Inside-front wheelspin out of slow corners shows as Rpm rising faster than speed.
- **RWD**: the rear tyres drive. Too much throttle too early → power oversteer; understeer earlier in the corner often provokes the driver into an exit snap. Smooth throttle, straighten the wheel before full power. Downshifts without rev-matching can lock the rear and destabilise entry.
- **AWD**: often understeer at entry and mid; strong exits. Many AWD systems reward getting on the throttle earlier to let the rear help rotate the car.

Rpm vs speed tells about wheelspin even without wheel speed sensors: in a fixed gear, the Rpm/speed ratio is constant; a jump in Rpm without a matching speed rise is wheelspin (or a clutch slip).

## Setup levers (hypotheses, not prescriptions)

| Symptom | Things that usually help (pick one per run) |
|---|---|
| Mid-corner understeer | Softer front anti-roll bar or stiffer rear; more front negative camber; lower front hot pressure if it is above the tyre's window; check front tyre temperature (overheated fronts understeer more) |
| Mid-corner oversteer | The opposite: stiffer front / softer rear roll stiffness; check rear pressures and camber |
| Entry instability (rear light under braking) | Brake bias more to the front (if adjustable); smoother downshifts; less rear rebound damping or softer rear bar; check rear tyre condition |
| Entry understeer | Later turn-in first (driver); then more rear brake bias, softer front, more front camber |
| Exit understeer (FWD) | LSD if fitted or considered; more rear roll stiffness; driver: rotate earlier, straighter exit |
| Exit oversteer (RWD) | Softer rear, LSD settings, smoother throttle; check rear pressures |
| Car nervous over bumps and kerbs | Less damping (especially high-speed), softer springs, avoid the worst kerbs |

Principles: springs and anti-roll bars control *how far* the body moves (roll, pitch); dampers control *how fast*. Roll stiffness distribution (front vs rear) is the main tool for steady-state balance. Without damper position sensors, damper tuning stays at the level of driver feel; do not invent damper analysis from GPS data.

Change one thing per run and log it (a note on the session in the driver's logging app works), otherwise nobody knows what made the difference.

## Tyres

- **Pressures**: what matters is the *hot* pressure after a few hard laps, not the cold one. Each tyre has a window where it grips best; above it the contact patch shrinks and the car slides; below it the tyre squirms, overheats inside and wears the shoulders. Pressure rises during the first laps; check it straight after coming in and adjust cold pressures for the next run. Ask the tyre manufacturer or importer for the hot target; do not quote numbers from memory.
- **Temperatures across the tread** (pyrometer after the run, measured quickly): with sensible negative camber, the inside edge runs somewhat hotter than the outside at mid-corner. Much hotter inside means too much camber or toe; outside hotter than inside means too little camber; a hot centre means pressure too high; hot edges with a cool centre mean pressure too low. A pyrometer reading taken in the pits is a late snapshot: heat has already spread out.
- **Warm-up and fade**: the first flying lap on cold tyres (especially at 0-10°C) is not representative. Lap times that fall then rise again over a run point to tyres overheating; the driven axle overheats first.
- **Track temperature and season**: a cold track can cost seconds on semi-slicks and street tyres. Compare like with like (`weather` in session data) before judging progress.

## Brakes

- **Fade** shows as the same pedal (or same braking point) giving less deceleration as the run goes on, or the driver braking earlier each lap. Compare the peak deceleration in the biggest stop across laps.
- Pads and discs have a temperature window; road pads overheat on track, race pads can be weak when cold. Bedding new pads and discs is part of the job. A gentle cool-down lap before parking avoids hot spots and pad imprints; avoid holding the brake pedal hard with hot brakes when stationary.
- **Fluid**: boiled fluid gives a long, soft pedal. High-temperature fluid and fresh fluid before track days are basic safety.
- **Bias** (when adjustable): too much rear bias makes the car loose on entry and can lock the rears; too much front bias gives early front lock-up (inside front at turn-in) and entry understeer. Most road cars have fixed bias plus electronic distribution.

## Gearing and shifting

- Shift at the rpm where the next gear gives more drive force, which on most engines is near or slightly above peak power, not at peak torque. Use known power curves when available.
- Rpm at the end of the main straight close to the rev limiter suggests the gearing is short for that track; the driver may be on the limiter before braking.
- Corner gear: the gear where the engine sits in its strong band at the apex is usually right. Compare apex Rpm with the reference.

## Engine and car health from OBD

OBD logging typically includes coolant temperature, intake air temperature, rpm, throttle, engine load, intake pressure, ignition timing and short- and long-term fuel trims (depending on the car and logger). Summarise them per lap (min, mean, max) and look for trends.

- **Coolant**: modern road cars normally run around 85-105°C on track, depending on the thermostat and the system; many OEM systems are designed to run above 100°C under pressure. The useful signal is the *trend*: temperature climbing lap after lap without stabilising, or well above what this car normally shows, means cut the run short and cool down. (Old advice of "worry above 100°C" comes from older or race-prepared engines and is too conservative for many modern cars.)
- **Intake air temperature**: rising IAT over a run (heat soak, especially turbo cars and in summer) costs power: speed at the end of the straight falls while technique is unchanged. A long cool-down lap or shorter runs help.
- **Timing advance**: ignition timing pulled back under full load compared with earlier laps suggests knock control (heat, fuel quality). Repeated retard plus high IAT is a reason to cool the car and check fuel.
- **Fuel trims**: a large positive short-term fuel trim spike in long or hard corners, or under braking, can indicate fuel starvation (low fuel sloshing away from the pickup). Run with more fuel, and check where it happens on the lap. Treat OBD trims as hints, not a lambda measurement.
- **Oil pressure and temperature** are usually *not* available over standard OBD. Oil starvation in long corners is the most common engine killer on track for road cars with a wet sump; if the car has no oil pressure gauge or logging, say so and suggest it for long-corner tracks.
- **Voltage**, when logged: system voltage normally sits around 13.5-14.5 V with the engine running; a drop that worsens lap after lap points to charging problems.
- **Ignore pit-lane spikes**: temperatures always peak when the car stands still after a run (heat soak). Judge health on the flying laps.

When a reading looks wrong (coolant at ambient while driving, throttle never above 30%), suspect the sensor or the OBD readout before the engine. See `data-quality.md`.

## Engineering cautions

- Setup changes are never free: a change that cures one corner can hurt another. Judge on the whole lap and on driver feedback.
- Aero, damper and ride-height analysis need sensors that most track-day cars do not have (damper potentiometers, ride-height lasers, load cells). Explain concepts if asked, but do not pretend to measure them from GPS and IMU data.
- Safety: low pressures plus high camber and sustained high speed raise tyre failure risk; brakes and tyres are not places to save margin.
