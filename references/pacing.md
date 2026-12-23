# Pacing and measuring

Contents: Reading the numbers · What judder is · Pre-rendered films · Find out what it costs · What stands still ·
Traps in measuring

## Reading the numbers

Paste `scripts/motion-probe.js` into the page. It freezes `requestAnimationFrame`, `performance.now`, CSS transitions,
CSS animations and Web Animations, and steps them by exact milliseconds. It does not hold `setTimeout`, video or
workers.

```js
probe.freeze(); button.click();
await probe.step(100);   // screenshot, step, screenshot … = a film strip with true times
probe.run();

await probe.trace(() => app.progress, { act: () => button.click(), ms: 1500 })  // a value, a list or an element
await probe.pace(() => button.click(), 1500)                                    // real frame times
```

| Field of `trace` | Good | What it tells |
|---|---|---|
| `startsAfter` | 0 to 30 ms | Later: the tap was not answered |
| `halfDoneAfter` | clearly before half of `lasts` | Later: a slow start, "I don't feel it" |
| `swells` | 1 | 2 or more: stop-and-go |
| `held` | 0 | Frames repeated in the middle of the movement |
| `unevenness` | under about 0.3 | Sum of changes in speed over the way. A clean single swell gives about 2 × `topOverMean` / number of steps. Films that people called "not silky" had 0.83 to 0.90, the repaired ones 0.13 to 0.24 |
| `speedAtEnd` | about 0.2 for a landing, near 0 for a panel | An object that lands needs speed left |
| `strip` | rises and falls once | Speed per step from 0 to 9, readable at a glance |

Trace single parts as well as the whole. In a relay each part should show one swell too.

For a canvas or a film nobody can ask for positions. Take the mean picture difference between two steps as the speed and
feed the running sum to `probe.judge`.

On native platforms use the same idea: drive the animation with a test clock (`tester.pump(Duration)` in Flutter,
`mainClock.advanceTimeBy` in Compose), record the value in each step, and compute the same figures.

## What judder is

Slow drawing is only one cause. A movement drawn at a perfect 60 pictures a second still judders when the *content*
advances unevenly: 1, 1, 0, 1, 1, 0, 2 steps. A case that was measured: a film of 52 frames, played over 1080 ms through
a pacing curve, repeated a picture in 16 of 64 refreshes and skipped two. No easing can hide that.

So:

1. Frames of a source lie evenly in time.
2. The app sets the pace with one curve or spring.
3. What the screen shows is computed for the exact moment of the refresh, not picked from the nearest stored state.

## Pre-rendered films

When an object is too rich to draw live (path-traced, thousands of parts), a short film between two stills is the way.

- **Average, don't pick.** One refresh covers a span of the film. Draw the frames in that span on top of each other,
  weighted by their share, as an open shutter would see them. Then no frame is held and none is skipped, at 60, 90, 120
  or 144 Hz and with any spring. Picking the nearest frame looks fine only when frame rate and refresh match exactly.
- **Real motion blur in the frames.** Copies of an edge melt together when they are at most a pixel apart, so take at
  least as many moments per frame as the fastest edge moves pixels while the shutter is open. Six moments left visible
  ghosts, 48 did not. Let the shutter open and close softly.
- **Count change, not frames.** Near both ends little happens. Let the spring run over the *amount of change*, so those
  frames go by faster and the start answers at once.
- **Same size, same sharpness.** A film whose frames change resolution midway jumps in sharpness. If it is smaller than
  the still, it also lacks the still's grain: put grain over it while it runs, and blend into the still during the
  landing.
- **Denoise and compress with the neighbours in mind.** Each frame cleaned on its own flickers. Coarse JPEG steps make
  still walls crawl.
- **Decode ahead** a few frames, open the films that can come next while nothing moves, and decode beside the main
  thread.
- **Look at all frames of all films as small contact sheets before the final render**, and search them by program for
  single-frame jumps. Parts that vanish within one frame are invisible in single pictures and obvious in motion.
- Give every film a size budget and lower the quality only for those that exceed it.

## Find out what it costs

- Compare idle with the change, not with an ideal. Median, 95th percentile and longest frame say more than an average.
- Compare two builds **by taking turns**, A B A B, on the same machine. Other programs load it, and a single run each
  proves nothing.
- Test without a graphics card too (software rendering, remote desktop, virtual machines). There every shader pixel and
  every blur costs.
- Look for work that repeats although nothing changed: a large blur, a full-screen shader, layout during a camera move.
  Moving a finished picture is nearly free, laying out and painting it again is not.

## What stands still

- Keep it as a picture and redraw it only when its input changes.
- Blur a shadow once and stretch the result. In the demo of this skill that, together with fewer pictures at rest, cut
  the frame time in software rendering in half.
- A slow light needs about 15 pictures a second. A ticker at full rate wakes the whole pipeline four times as often.
- Stop loops when the value has settled, the page is hidden, the thing is covered, or reduced motion is on.

## Traps in measuring

- A hidden or covered browser pane runs at about one frame a second. Frame times taken there mean nothing. Use a
  visible window or a separate headless browser. Stepping with `probe.step` still gives right values there, only slowly.
- Reading a canvas back for measuring costs time itself, so do not mix picture tests with speed tests.
- The first run after a load contains decoding and shader compilation. Report it separately.
- Browsers cache assets. After a rebuild make sure you look at the new ones.
- Say on which machine and in which mode a number was taken. A phone in the hand is the only proof for a phone.
