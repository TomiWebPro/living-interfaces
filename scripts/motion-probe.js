// Stops time in a web page and measures how something moves.
//
// Paste it into the page (console, or the page-script tool of a browser
// driver). It gives `window.probe`:
//
//   probe.freeze()            animations stand still
//   await probe.step(50)      ... and go on by exactly 50 ms. Take a screenshot
//                             after each step: a film strip with true times.
//   probe.run(0.1)            ten times slower; probe.run() is normal again
//   await probe.trace(read, {act, ms, every})
//                             steps through a change and measures the curve of
//                             whatever `read()` gives: a number, a list of
//                             numbers, or an element
//   await probe.pace(act, ms) real time: what the frames cost, at rest and
//                             during the change
//   probe.judge(samples)      the numbers of a curve you already have
//
// It holds requestAnimationFrame, performance.now, CSS transitions, CSS
// animations and the Web Animations API. It does not hold setTimeout, videos,
// or work in a worker.
(() => {
  'use strict';
  if (window.probe) return 'probe is already there';

  const realFrame = window.requestAnimationFrame.bind(window);
  const realNow = performance.now.bind(performance);
  const nap = ms => new Promise(done => setTimeout(done, ms));

  let rate = 1, virtual = realNow(), last = virtual, owed = 0;
  const held = new Map(); // CSS and Web Animations that stand still, and where

  // Goes on once for each real frame, whoever asks first.
  const advance = t => {
    if (t <= last) return;
    const by = (t - last) * rate + owed;
    last = t; owed = 0; virtual += by;
    if (rate === 1 && !held.size) return;
    for (const animation of document.getAnimations()) {
      if (held.has(animation) || animation.playState !== 'running') continue;
      // It began since the last frame, at a moment that was not ours to tell.
      held.set(animation, rate === 1 ? animation.currentTime : 0);
      animation.pause();
      animation.currentTime = held.get(animation);
    }
    for (const [animation, at] of held) {
      if (animation.playState === 'idle') { held.delete(animation); continue; }
      const now = at + by * animation.playbackRate;
      const end = animation.effect?.getComputedTiming().endTime ?? 0;
      if (now >= end) { held.delete(animation); animation.finish(); continue; }
      animation.currentTime = now;
      held.set(animation, now);
    }
  };

  window.requestAnimationFrame = callback => realFrame(t => { advance(t); callback(virtual); });
  performance.now = () => virtual;
  const loop = t => { advance(t); realFrame(loop); };
  realFrame(loop);

  const frames = n => new Promise(done => {
    const next = () => n-- > 0 ? realFrame(next) : done();
    next();
  });

  const freeze = () => {
    for (const animation of document.getAnimations()) {
      if (animation.playState !== 'running' || held.has(animation)) continue;
      const at = animation.currentTime ?? 0;
      held.set(animation, at);
      animation.pause();
      animation.currentTime = at;
    }
    rate = 0;
    return 'frozen';
  };

  const run = (to = 1) => {
    rate = to;
    if (to === 1) {
      for (const animation of held.keys()) animation.play();
      held.clear();
    }
    return `rate ${to}`;
  };

  const step = async ms => { owed += ms; await frames(2); return Math.round(virtual); };

  const numbers = value => {
    if (value instanceof Element) {
      const box = value.getBoundingClientRect();
      return [box.left + box.width / 2, box.top + box.height / 2, box.width, box.height];
    }
    return Array.isArray(value) ? value : [value];
  };

  /// `samples` were taken at even times. `d` is how far it went from each to
  /// the next.
  const judge = (samples, every = 1000 / 60) => {
    const d = [];
    for (let i = 1; i < samples.length; i++) {
      const a = numbers(samples[i - 1]), b = numbers(samples[i]);
      d.push(Math.hypot(...b.map((x, k) => x - a[k])));
    }
    const way = d.reduce((a, b) => a + b, 0), top = Math.max(...d);
    if (!(way > 0)) return { moved: false };
    const still = top * 0.005;
    const first = d.findIndex(x => x > still), end = d.findLastIndex(x => x > still);
    const on = d.slice(first, end + 1);
    let turns = 0;
    for (let i = 1; i < on.length; i++) turns += Math.abs(on[i] - on[i - 1]);
    // A swell counts when it stands out from the dips beside it by a fifth of
    // the highest speed.
    let swells = 0, low = 0, high = 0, rising = true;
    for (const x of on) {
      if (rising) {
        high = Math.max(high, x);
        if (high - x > top * 0.2) { if (high - low > top * 0.2) swells++; rising = false; low = x; }
      } else {
        low = Math.min(low, x);
        if (x - low > top * 0.2) { rising = true; high = x; }
      }
    }
    if (rising && high - low > top * 0.2) swells++;
    let sum = 0, half = 0;
    for (let i = 0; i < on.length; i++) { sum += on[i]; if (sum >= way / 2) { half = i + 1; break; } }
    const ms = n => Math.round(n * every), round = x => Math.round(x * 100) / 100;
    return {
      moved: true,
      startsAfter: ms(first),
      lasts: ms(on.length),
      halfDoneAfter: ms(half),
      fastestAt: round((on.indexOf(top) + 0.5) / on.length),
      topOverMean: round(top / (way / on.length)),
      swells,
      // The same picture shown again in the middle of a movement.
      held: on.filter(x => x <= still).length,
      // 0 is a steady glide; under about 0.3 looks silky, over 0.6 judders.
      unevenness: round(turns / way),
      // What is left of its speed just before it stands. The last step may be cut
      // short by the end, so the faster one of the last two counts.
      speedAtEnd: round(Math.max(...on.slice(-2)) / top),
      strip: on.map(x => Math.round(x / top * 9)).join(''),
    };
  };

  const trace = async (read, { act, ms = 1500, every = 1000 / 60 } = {}) => {
    const before = rate;
    const value = typeof read === 'function' ? read : () => read;
    freeze();
    await frames(2);
    const samples = [numbers(value())];
    if (act) { await act(); await frames(1); }
    for (let t = 0; t < ms; t += every) { await step(every); samples.push(numbers(value())); }
    run(before);
    return { ...judge(samples, every), samples };
  };

  const pace = async (act, ms = 2000) => {
    const collect = async (span, start) => {
      const gaps = [];
      let on = true, before = 0;
      const look = t => { if (before) gaps.push(t - before); before = t; if (on) realFrame(look); };
      realFrame(look);
      if (start) await start();
      await nap(span);
      on = false;
      gaps.sort((a, b) => a - b);
      const at = p => Math.round(gaps[Math.floor((gaps.length - 1) * p)] * 10) / 10;
      const usual = at(0.5);
      return { frames: gaps.length, median: usual, p95: at(0.95), longest: at(1),
        late: gaps.filter(x => x > usual * 1.5).length };
    };
    if (document.hidden) return 'the page is hidden: frame times mean nothing';
    return { atRest: await collect(1000), during: await collect(ms, act) };
  };

  window.probe = { freeze, run, step, trace, pace, judge, get now() { return virtual; } };
  return 'probe is ready';
})();
