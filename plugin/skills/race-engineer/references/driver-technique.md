# Driver technique: diagnosis and coaching

Most track-day time is in the driver, and in the same few places: braking, the transition into the corner, and getting back to full throttle. Diagnose from the data, then give a small, safe, testable change.

## How time is lost: the three big ones

1. **Braking too early and/or not hard enough.** The most common and the cheapest fix.
2. **Not carrying enough speed through the middle of the corner** (over-slowing, coasting, a straight-line approach instead of combined braking and turning).
3. **Late or hesitant throttle on the exit**, which costs time all the way down the next straight.

Rank them by where the reference gap grows fastest. Exit losses before long straights are usually worth the most. Fixing entry at the cost of exit is a net loss on a corner before a long straight.

## Braking

A good stop at the end of a straight, in data:

- **Short lift-to-brake transition.** At 200 km/h a car covers about 55 m every second, so a 0.3 s gap between leaving the throttle and building brake force costs about 17 m. In the data, the gap is the distance between a measured throttle leaving full load and the deceleration reaching about −0.5 g.
- **Fast build-up to peak deceleration.** Good drivers reach near-peak deceleration within a few tenths of a second. A slow ramp means the driver "squeezes" the brakes; the speed trace curves gently instead of dropping steeply.
- **Peak at the start, then a progressive release.** On a car with little or no aero, deceleration can stay near the peak for most of the straight-line part of the stop, then the driver releases progressively as they turn in. With significant downforce, pressure must come off as speed (and downforce) falls.
- **No re-application.** Braking, easing off, then braking again before turn-in means the first part was too early or too soft. It also unsettles the car (the nose rises and drops again).
- **Smooth release into the corner (trail braking).** As steering goes in, brake force should go out roughly in proportion, so the tyre trades longitudinal grip for lateral grip instead of wasting it. In data: deceleration decays smoothly while lateral acceleration rises, total acceleration stays high through the transition.

What "the limit" means: the tyre gives its maximum braking force at a small amount of slip, *before* the wheel locks. A locked tyre brakes less and cannot steer. Most track-day cars run road ABS: braking hard enough to feel the ABS start working in a straight line is a sign of using the available grip; living in ABS through the turn-in is not. Do not advise drivers to disable ABS.

Diagnosis from the data:

| Pattern | Likely cause | Coaching |
|---|---|---|
| Braking starts earlier than reference (deceleration trace), similar peak g | Braking point too early | Move the marker 5-10 m later per run, keep the same pressure |
| Similar braking point, lower peak g or slow g build-up | Not braking hard enough or soft application | "Hit the brakes harder and faster in the first 0.5 s, then ease off" |
| Two dips in deceleration, kink in speed trace | Braked too early, released, re-applied | Brake later *and* harder so you don't have to release; one smooth stop |
| Lower min speed, braking ends well before apex, low LatG at entry | Over-slowing, straight-line approach | Release brakes later and more gradually while turning in; carry 2-3 km/h more min speed |
| Faster in braking zone, slower after apex (gain then loss) | Braking too late, missed the apex, compromised exit | Brake slightly earlier, prioritise the exit |
| Peak g varies a lot lap to lap in the same zone | Inconsistent markers or confidence | Pick a fixed visual marker; same marker, same pressure every lap |

Building braking confidence safely, the method to give drivers: pick a conservative marker; at that marker, brake *as hard as the car allows* (that is the part to commit to); you will arrive too slow, which is fine and safe; then move the marker 5-10 m later per run while keeping full pressure; review the data after every short run. Hard braking at a safe point builds the feel for the limit; late but soft braking only adds risk.

Small stops between corners (no downshift, car already loaded laterally) need a different shape: gentle, symmetric application and release so the car stays settled. Judge them by smoothness, not peak g.

## Turn-in and entry

- **Early turn-in** makes the second half of the corner tighter. The driver must slow more or add steering late, which looks like understeer but is driver-induced. In GPS data: the slowest point earlier in the corner than on the reference, a lower minimum speed, and a later point where the car can go flat. Coaching: turn in a little later, which allows a later apex, a straighter exit and earlier throttle.
- **Entry speed vs exit**: more entry speed is only good if the exit does not suffer. Check the next straight.
- **Confidence lifts** in fast corners: a short lift where the reference stays flat or nearly flat. Lateral g below the car's demonstrated maximum at that point means the lift was not needed for grip. Coach progressively ("lift less, then a shorter lift, then just a breath").

## Mid-corner

- **Coasting** (neither braking nor accelerating) through the middle of a corner usually comes from braking too early or not trusting the lateral grip. A light, steady throttle once the car is turned stabilises it and carries speed. Only claim coasting from a measured throttle near closed; without one, near-zero acceleration could equally be light throttle, so talk about speed instead.
- **Minimum speed** is the clearest single number: compare it with the reference. A few km/h of apex speed is often worth tenths, because it carries along the following straight.
- **Lateral g vs capability**: the session's sustained peak lateral g (not a single spike) is a rough guide to what the car can do. A corner taken well below it on similar camber and speed has margin. Banked corners, crests and dips change what is possible locally.

## Exit

- **Throttle application**: once the car is pointed, go to full throttle as early and as decisively as grip allows. In data: the full-throttle point from the measured throttle later than the reference, a slow ramp or a ramp with a dip; without one, a later and flatter rise of speed after the apex.
- **On-off-on throttle on exit** (a dip after the first application): either the car pushes wide and the driver lifts to tuck the nose in (understeer, typical for FWD), or the rear steps out (oversteer, typical for RWD with too much throttle). In both cases the fix is usually earlier in the corner: a slower entry or a later apex so the car is straighter when the throttle goes down.
- **Gear choice**: a higher gear than needed in slow corners feels safer but gives less drive. Rpm at the apex compared with the reference shows this.
- **Shift points**: upshifting well before the engine's best power point on the main straight costs speed. Compare the rpm at shifts with the reference or the engine's known power curve (rpm at full resolution on the main straight).

## The G-G picture

Plot lateral vs longitudinal acceleration (zone by zone, never a whole lap at once). A good driver's points follow a curve joining maximum braking to maximum cornering to acceleration; a novice's points cut straight across from the braking peak to the lateral peak, leaving the combined area empty. Real cars brake much harder than they accelerate, so the envelope is egg-shaped, not round. Use it to show the driver *where* in the corner they leave grip unused, then link it to the traces.

## Lines

GPS lines from a good receiver are good for comparing apex position and where the car tracks out. They are not precise enough to judge a 0.5 m difference in kerb usage. Use them to support conclusions from speed and g, not as the main evidence. Video helps here if the driver has it.

## Consistency

- **Measure it**: spread of counted lap times, per-zone spread of time, braking point and min speed (over several laps of a session).
- **Theoretical best vs best lap**: if the sum of best sectors is far below the best lap, the speed is already there, just not on the same lap. Coach the zones where the best sector differs most from the typical one.
- **What it tells about the level**: beginners have both large spread and large gaps to a reference; intermediate drivers are consistent but consistently slow in specific phases; advanced drivers have small spread and small, specific gaps.

## Coaching principles

- **One to three things at a time**, ranked by time. A driver can focus on a couple of corners per run; more instructions mean none get done.
- **Make every instruction measurable**: "brake at the 100 m board instead of 120 m; next session your braking start in T4 should move 10 m later and min speed stay the same or rise".
- **Progress in small steps**, check the data after each short run (2-3 flying laps), cool-down lap before the pits.
- **Explain the why** in one sentence; drivers keep what they understand.
- **Name what is good.** If a zone is already at or ahead of the reference, say so.
- **Conditions and traffic first.** Before calling a slow lap a technique issue, check weather, temperature, whether the lap was slowed by traffic and whether lap time recovered on the next lap.

## Common advice that is wrong or needs nuance

- *"Brake at the point of wheel lock."* No: peak braking is just before lock. With ABS, brake to the point where ABS starts to work in a straight line.
- *"Always trail brake all the way to the apex."* It depends on the corner, the car and the tyre. Heavy trail braking suits some cars and corners; in fast sweepers and on some FWD cars, a shorter trail works better.
- *"More full-throttle time means faster."* Usually, but a driver who over-slows the entry can go flat earlier and still be slower. Judge by speed and time, not by throttle share alone.
- *"More steering means understeer."* More speed needs more steering. Understeer is when more steering stops producing more lateral g.
- *"Left-foot braking is always faster."* Only for drivers who have trained it; for most amateurs, right-foot braking with good feel is faster.
- *"Copy the fastest lap exactly."* A faster driver in a different car (more power, aero, other tyres) brakes and turns differently. Copy the *principles* and the relative patterns, not absolute braking points, unless the car is the same.
