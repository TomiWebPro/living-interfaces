---
name: living-interfaces
description: Build and polish front ends that feel alive and physical. Real part-by-part transformations instead of cross-fades, spring motion that answers the finger and lands with weight, even frame pacing, depth that follows phone tilt or mouse, light that breathes and turns, and materials that do not look like plastic. Includes strict review briefs, a probe that measures motion in numbers, and a complete 1999 style (a lamp-lit vintage room, paper and print, night and day). Use this whenever someone works on UI animation, transitions, micro-interactions, parallax, glow, lighting or texture, or says an interface feels stiff, cheap, flat, laggy, plastic, lifeless or "not smooth", even if they never say "animation". Also for "make it stunning", "commercial-grade motion", "more tactile", "1999 style", "vintage", "retro paper", and in Chinese 1999风格, 复古, 丝滑, 动效, 过渡动画, 没有实感, 质感, 塑料感, 视差, 呼吸灯, 惊艳, 高级感. Works for web, Flutter, SwiftUI, Compose and games.
---

# Living interfaces

A way of working on front ends that are meant to stun people and still be good tools. It comes from one long
collaboration in which nearly every rule here was first broken, then noticed by the person or a strict reviewer, then
measured and fixed. Numbers are starting points that worked, not laws. Where a number was only judged by eye, the
reference says so.

## Hear the complaint behind the words

People describe a feeling. Each feeling has its own cause, and the cures differ or even contradict each other, so name
the cause before you touch a curve.

| They say | Usual cause | Read |
|---|---|---|
| "It just changes", "I can't see it turn into the other" | A cross-fade or swap where a transformation was expected | [motion.md](references/motion.md), *Transform, don't replace* |
| "Not silky", "stutters", "a bit rough" | Uneven frames, dead time between two moves, jumps in acceleration | [pacing.md](references/pacing.md), then *Choreography* in motion.md |
| "I don't feel it", "no substance", "weightless" | No answer on touch-down, a slow start, an end that eases out to nothing | [motion.md](references/motion.md), *Answer, travel, land* |
| "Flat", "like a wallpaper" | One plane, light and shadow that ignore the viewer | [depth-and-light.md](references/depth-and-light.md) |
| "Plastic", "looks generated" | One grain over everything, even wear, no true darks, metal without reflections | [materials.md](references/materials.md) |
| "Make it 1999", "vintage", "like an old study" | They want a whole look, not one effect | [style-1999.md](references/style-1999.md) |
| "It's slow" | Real cost, or a late first frame that only feels slow | [pacing.md](references/pacing.md), *Find out what it costs* |

"Not silky" and "I don't feel it" look alike and are not. Curing the first with softer, longer easing makes the second
worse. Do pacing first, weight second.

## Work in this order

1. **Look and measure before changing anything.** Run the real thing and capture the present state: pictures at full
   size, and the curve of the movement with [`scripts/motion-probe.js`](scripts/motion-probe.js). Without a "before"
   nobody can tell whether the "after" is better, you included.
2. **Say what becomes what.** For a transition, write a list that pairs every part of the old state with a part of the
   new one. If a part has no partner, decide where it comes from or goes to. This list is the design; curves are the
   finish.
3. **Make it hold together at rest.** First and last frame must equal the resting states in position, brightness and
   sharpness. A beautiful middle with a pop at the end reads as a bug.
4. **Fix pacing, then add weight, then add life.** Even frames, then press, spring and landing, then depth, light and
   breathing. In this order each step can be judged on its own.
5. **Show it early.** Send pictures or a running build after the first believable version, not at the end. Taste
   cannot be guessed from a description.
6. **Have it judged by someone strict, once or twice.** Use the briefs in [review.md](references/review.md), fix by
   weight, then stop.
7. **Check what must not break:** reduced motion, interruption, keyboard, contrast, small screens, cost at rest.

Before anything expensive (long renders, large rewrites), look at a cheap version of all of it: small, few samples,
every frame on one sheet. Faults found after the expensive step cost the whole step again.

## Rules that carry most of the weight

**Transform, don't replace.** Every part of A grows into a part of B, one after the other, and what carries weight stays
in contact with what carries it. If the objects share a light, the light travels and never goes out. Keep a plain fade
only as the fallback for when assets are missing.

**Answer, travel, land.** The thing gives way in the next frame after touch-*down*, not after the click. It leaves with
a tug. It is still moving when it arrives, and the arrival is passed on: squash of 1 to 3 %, shadow tightens, a few
grains of dust, a light haptic tap. Rigid things show weight through contact, shadow and late-moving loose parts. Twice
the squash turns wood into rubber.

**One swell of speed.** The whole change speeds up once and slows down once. Parts overlap, the next starts while the
last is still under way, and nobody stands still in the middle. Starts are not evenly spaced, and the last part lands
alone.

**No frame held, none skipped.** Let the motion live in an evenly timed source and the app set the pace. Showing the
nearest frame of a pre-rendered film is what judder is; average the frames that went by.

**Interruptible at any moment.** A new target takes over the present position *and speed*. Never block input during an
animation, and never play a landing for a change that was interrupted.

**Depth from geometry.** Give each layer a true distance and let the viewer's position decide where it goes. Hand-picked
speeds drift apart as soon as a layer is added. What is held for a while becomes the new neutral pose.

**Light belongs to the world.** The lamp hangs in the room, not in the phone. When the viewer turns, pool, shadow and
highlight move accordingly. Ambient breathing stays near the edge of notice: about a tenth, once in seven or eight
seconds.

**Materials differ in how they answer light.** Wear only on edges and where hands go, grain in several sizes, relief
that fades at grazing angles, metal that shows dark beside bright, true blacks. One noise layer over everything is the
quickest way to plastic.

**What stands still costs nothing.** Keep it as a picture. Slow light needs about 15 pictures a second. With reduced
motion, in the background, or covered, nothing runs and no sensor is read.

**It is still a tool.** Text never lies on a busy picture without a quiet ground, content arrives without waiting for
the show, and the spectacular object takes its time beside the work, not in front of it.

## What is in the box

| File | Use it for |
|---|---|
| [`scripts/motion.js`](scripts/motion.js) | Springs with closed-form answers, an arrival that hits, press and landing, gaze from tilt or mouse, breathing light. Plain functions of time, no dependencies. Port the formulas for other platforms |
| [`scripts/motion-probe.js`](scripts/motion-probe.js) | Paste into a page: freezes time, steps it by exact milliseconds, and turns a movement into numbers |
| [`examples/demo.html`](examples/demo.html) | Books that become drawers, with every rule above in one file, and a plain cross-fade to compare with. Serve the folder or just open the file |
| [`examples/1999/`](examples/1999/index.html) | The 1999 style as a working page: rendered room, filmed transformation, night and day. Take `1999.css` for the look, `room.js` for playing films without judder. Do not read `media/film_*.js`, they are a megabyte of base64 each |

Quick check of any web transition:

```js
// after pasting scripts/motion-probe.js into the page
await probe.trace(document.querySelector('.card'), { act: () => button.click(), ms: 1200 })
// { startsAfter: 0, lasts: 717, halfDoneAfter: 317, swells: 1, held: 0, unevenness: 0.07, speedAtEnd: 0.24, strip: "123456778899…" }
```

`swells` above 1 means stop-and-go, `held` above 0 means a frame stood still in the middle, a large `startsAfter` means
the tap was not answered. How to read the rest is in [pacing.md](references/pacing.md).

## Working with the person

This kind of work lives from the exchange, and most of the time goes into waiting. [collaboration.md](references/collaboration.md)
covers what kept it going: how to report, how to estimate long jobs, how to speed them up without throwing away finished
work, and when to stop polishing. Read it when a job takes longer than a few minutes or the person sounds impatient.
