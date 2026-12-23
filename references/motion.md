# Motion

Contents: Transform, don't replace · Answer, travel, land · Springs · Choreography · Interruption · Numbers that worked ·
What to avoid · Porting · Sources

Marks: **[S]** stated in a source listed at the end, **[M]** measured or computed, **[J]** judged by eye in real use.

## Transform, don't replace

A change between two things is convincing when the viewer can point at a part and say where it came from.

1. List the parts of both sides and pair them by role, position and size: book ↔ drawer, spine label ↔ handle, roof ↔
   lid, bookend ↔ side panel. Pairs with a shared meaning (tip ↔ shade, lantern ↔ bulb) are the ones people remember.
2. Unequal numbers: let one part split, or let two merge while they touch. Extra parts come out of a neighbour or from
   behind, never out of the air.
3. **Keep contact.** What stands on something is carried by it during the whole move. Compute the stack from the ground
   up in every frame instead of moving each part on its own path. Floating parts are the most frequent fault a strict
   reviewer finds.
4. **Carry the light.** Whatever shines in A travels to the place where B shines. If it goes out for even 60 ms, the
   whole picture blinks. Overlap both by a few frames.
5. Change geometry and colour together on one clock where parts touch. Different clocks for position and size open gaps.
6. Do not dissolve materials into each other over a long time. Let the change of colour or material start after the part
   has begun to move and end before it stops.
7. Going back may be the same thing backwards. Building from the ground up reads well as taking down from the top.
8. The last frame must equal the resting state in position, brightness, grain and sharpness. Compare numbers, not
   impressions: mean brightness of the area and an edge measure.

Ways to do it, cheapest first: CSS/SVG or canvas geometry you interpolate yourself, shared-element or layout animation,
Lottie/Rive, real-time 3D, a pre-rendered film (see pacing.md). For a film, one per pair of objects is enough if the way
back is the same film in reverse: n objects need n·(n−1)/2 films.

## Answer, travel, land

"Silky" and "substantial" are different. A long symmetric ease is silky and weightless. Weight comes from three moments:

**Answer (finger down).** In the next frame the object gives way by 1 to 2 % of its height **[J]**. Wire it to
pointer-down. Keep it pressed while the next page is being built: a long frame there then goes unnoticed. If the
finger lifts on the tab that is already open, let it come back up.

**Travel (finger up).** Off with a tug, then slower the nearer it comes. 100 ms after the start a spring of 0.6 s has
covered about 30 % of the way and the long one used below about 9 %, an ease-in-out of 0.8 s only 1 to 4 % **[M]**.
That difference is the "I felt nothing".

**Land.** The object still has about a fifth of its top speed when it reaches the target **[M]**, and the ground takes
it: squash of 1 to 3 % from the ground up, one rebound, quiet after about a third of a second **[J]**. At the same
moment the contact shadow tightens, a few grains of dust leave, a lamp brightens by a few per cent, a phone gives a light
impact. The haptic must not come before the picture **[S]**.

How a thing takes a blow depends on what it is. A stack of books is pressed together, a chest hardly at all, a jointed
lamp nods, a tall glass rocks. What hangs on a joint comes about 50 ms later and swings longer. Rigid things show
weight by contact, shadow and late loose parts, not by squash **[S: Lasseter]**.

`Give` in `scripts/motion.js` does this: `press()`, `rise()`, `land()`; read `body(height)` and `limb()` in each frame.

## Springs

Use springs that have a closed form, x(t) = 1 − e^(−ζωt)·(cos ω_d t + (ζω/ω_d)·sin ω_d t), with ω = 2π / duration,
ζ = 1 − bounce and ω_d = ω·√(1−ζ²). Then every moment is known, answers to several pushes can be added up, tests need
no simulation, and a frozen clock can step through it.

| ζ (1 − bounce) | Overshoot | Reads as |
|---|---|---|
| 1.0 | 0 | calm, for colour, opacity, panels |
| 0.85 | 0.6 % | brisk |
| 0.8 | 1.5 % | alive |
| 0.7 | 4.6 % | noticeably springy |
| 0.6 | 9.5 % | the limit before it turns into a toy **[J]** |

Overshoot computed as e^(−πζ/√(1−ζ²)) **[M]**.

- **Stop where it hits.** A solid thing on a solid ground cannot pass its resting point. Take the spring only up to the
  first time it reaches the target and hand the remaining speed to the landing (`arrival()`). Real overshoot is for
  things that are free to swing: a tilt, a lamp head, a marker in a navigation bar.
- Never overshoot opacity or colour **[S: M3 uses damping 1 for effects]**.
- Sources disagree on overshoot after a tap. Apple gives a tap 100 % damping because it carries no momentum **[S]**,
  and M3 Expressive uses 0.8 **[S]**. In our work a stiff object with a landing beat both the plain overshoot and the
  overdamped version **[J]**.

For a rendered film the frames themselves should not contain the spring. Render the parts on a bell curve, let the live
spring play the film. A curve that starts and stops without a jump in acceleration and also looks right backwards:
`t³·(15 − 30t + 21t² − 5t³)`, fastest at 44 % of the time, 1.93 times the mean **[M]** (`heavy()`). Any cubic-bezier that
starts at (x, 0) jumps to an acceleration of 2/(3x²) at once **[M]**, which one sees on large slow objects.

## Choreography

- **One velocity envelope for the group.** Add up the speed of all parts over time. One hump is right. Two humps mean
  that one half of the change waits for the other. `probe.trace` counts them as `swells`.
- **A part lasts 45 to 60 % of the whole [J].** Shorter parts look mechanical.
- **Overlap two phases of one part by about a third**, so it never drops below half its top speed between them. A gap
  of 100 ms between "becomes a box" and "slides open" was the clearest single cause of "not silky" **[M]**.
- **Ease the stagger.** Gaps between starts shrink, for example from 115 to 65 ms. Equal beats sound like a machine.
- **Three beats are enough for the eye:** the base leads, the middle follows, the top or a loose part settles last and
  alone.
- **Do not let all parts peak or stop together.** If more than half of them are above 80 % of their own top speed at
  once, it is a mush.
- **Whole window:** old text out first (about 140 ms), then camera and object on the same beat, new content while the
  object is still finishing, caption last. Two texts never overlap.
- **Camera:** starts on the same beat, peaks a little before the object, settles inside the object's tail.
- **One beat for everything.** Wait briefly (up to about 150 ms) until the assets of the next state are ready, then let
  everything go together. Pieces that start when they happen to be loaded look broken.

## Interruption

- **Never hang the next state on an "animation ended" event.** An interrupted animation does not send one, and then the
  object is at home while the page is still away. Use one timer that a new tap cancels, and try every order of quick taps
  at several gaps.
- New target during a change: start the new spring from the present position **with the present speed**. Going back then
  brakes first and turns round, as a thing would.
- A third target in a sequence of quick taps: let a shorter spring finish or reverse the current pair, without landing,
  then go on. Collapse a burst of taps into one change to the last target.
- Never disable buttons for the length of an animation.
- Test at 20 %, 50 % and 85 % of the way, plus a burst of three taps within 300 ms.

## Numbers that worked

For a large still-life object that changes with the main navigation. Smaller things are quicker.

| What | Value |
|---|---|
| Press | visible in the next frame, 1 to 2 % |
| Old page out | 140 ms |
| Object | spring duration 1.35 s, bounce 0.3: half done after about 310 ms, hits at 706 ms |
| Landing | from 706 ms, quiet after about 350 ms, body squash 1 to 3 % |
| New page in | from 380 to 840 ms |
| Navigation marker | spring, 90 % of the way after 130 ms, then a little too far |
| Button feedback | within 110 ms |
| Selection, toggle | within 220 ms |
| Ordinary page | in within 600 ms, out in about a quarter of that |

## What to avoid

- Overshoot on every part, or below ζ 0.6: rubber.
- Squash of more than 3 % on wood, brass or glass.
- A separate wind-up before the change. The press is the anticipation.
- Freeze frames ("hit stop") on smooth motion: they read as a stutter.
- Screen shake, sparkles, white flashes, repeated bounces, success haptics for navigation.
- Curves made for panels on heavy things: M3 emphasized reaches ten times its mean speed at 17 % of the time **[M]**.
- Warping time at playback over a film with fixed frames (see pacing.md).

## Porting

`duration` and `bounce` mean the same in SwiftUI (`.spring(duration:bounce:)`), Flutter
(`SpringDescription.withDurationAndBounce`) and here. For Compose or anything with stiffness at mass 1: stiffness =
(2π / duration)², damping ratio = 1 − bounce. In React with Motion, pass `stiffness` and
`damping = 2·(1 − bounce)·√stiffness`.

## Sources

- Apple, Designing Fluid Interfaces: <https://developer.apple.com/videos/play/wwdc2018/803/>
- Apple, Animate with springs: <https://developer.apple.com/videos/play/wwdc2023/10158/>
- Material 3 Expressive motion tokens:
  <https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt>
- Lasseter 1987, Principles of Traditional Animation Applied to 3D:
  <https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf>
- Chang and Ungar 1993, Animation: From Cartoons to the User Interface:
  <https://bibliography.selflanguage.org/_static/animation.pdf>
- Heer and Robertson 2007, Animated Transitions in Statistical Data Graphics:
  <https://homes.cs.washington.edu/~jheer/files/2007-AnimatedTrans-InfoVis.pdf>
- Haptic and picture timing, Di Luca 2019: <https://aging-touch.netlify.app/publication/di-luca-2019>
