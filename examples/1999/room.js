// The room of the specimen: two rendered stills, the film between them, and
// what is alive in it. Needs scripts/motion.js.
(() => {
  'use strict';

  const { arrival, swing, Give, Gaze, watchTilt, breath, clamp } = LivingMotion;
  const W = 1920, H = 1080; // the stills; all places below are their pixels
  const STAGE = { x: 633.6, y: 54, w: 633.6, h: 723.6 }; // where the film plays
  const THINGS = [{ base: 655, top: 382, squash: 0.034 }, { base: 665, top: 325, squash: 0.026 }];
  const WARP = { x: 660, w: 480 }; // what gives way; it ends before the window
  const POOL = { x: 933, y: 462, rim: 207, reach: 273, tall: 1.14 };
  const PANES = { left: 1160, right: 1480, top: 82, bottom: 505, spring: 245,
    down: [1315, 1326], across: [[239, 249], [332, 340], [427, 435]] };
  const CLOCK = { x: 1405.5, y: 317.5, r: 20.8 };

  const canvas = document.getElementById('room'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement, mark = document.getElementById('mark');
  const pages = [document.getElementById('house'), document.getElementById('catalogue')];

  // ---- The film --------------------------------------------------------------

  /// Reads the frames, and keeps only the next few of them decoded.
  class Strip {
    constructor(text) {
      const raw = Uint8Array.from(atob(text), c => c.charCodeAt(0));
      const view = new DataView(raw.buffer);
      if (view.getUint32(0, true) !== 0x46393952) throw new Error('Not a film');
      this.length = view.getUint16(4, true);
      let at = 6 + 4 * this.length;
      this._pieces = Array.from({ length: this.length }, (_, i) => {
        const from = at;
        at += view.getUint32(6 + 4 * i, true);
        return raw.subarray(from, at);
      });
      this._frames = new Map();
      this._busy = new Set();
    }

    /// Makes sure of the frames from `at` on, in the direction of `way`.
    ready(at, way, count = 14) {
      const first = Math.round(at) - way * 5, last = Math.round(at) + way * count;
      for (const [i, frame] of this._frames) {
        if ((i - first) * way < 0 || (i - last) * way > 0) { frame.close(); this._frames.delete(i); }
      }
      const wanted = [];
      for (let i = Math.round(at) - way; (last - i) * way >= 0 && this._busy.size + wanted.length < 4; i += way) {
        if (i >= 0 && i < this.length && !this._frames.has(i) && !this._busy.has(i)) wanted.push(i);
      }
      return Promise.all(wanted.map(async i => {
        this._busy.add(i);
        try {
          this._frames.set(i, await createImageBitmap(new Blob([this._pieces[i]], { type: 'image/jpeg' })));
        } finally { this._busy.delete(i); }
      }));
    }

    async warm(at, way) {
      for (let i = 0; i < 4; i++) await this.ready(at, way, 9);
    }

    /// Everything that went by between two moments, each frame with its share,
    /// as an open shutter sees it. So none is held and none is skipped.
    between(from, to) {
      let low = Math.min(from, to), high = Math.max(from, to);
      if (high - low < 1) { const middle = (low + high) / 2; low = middle - 0.5; high = middle + 0.5; }
      const seen = [];
      for (let i = Math.floor(low + 0.5); i - 0.5 < high; i++) {
        const share = Math.min(high, i + 0.5) - Math.max(low, i - 0.5);
        const frame = this._frames.get(clamp(i, 0, this.length - 1));
        if (share > 1e-6 && frame) seen.push([frame, share]);
      }
      if (!seen.length) {
        const near = [...this._frames.keys()].sort((a, b) => Math.abs(a - to) - Math.abs(b - to))[0];
        if (near !== undefined) seen.push([this._frames.get(near), 1]);
      }
      return seen;
    }
  }

  /// Which place of the film shows so much of the whole change. Little happens
  /// in its first and last frames, and they have to go by faster, or the start
  /// seems late.
  const placeOf = (() => {
    const changed = t => { const x = Math.min(1, t / 0.85); return 0.2 * t + 0.8 * x * x * (3 - 2 * x); };
    const places = Array.from({ length: 257 }, (_, i) => {
      let low = 0, high = 1;
      for (let k = 0; k < 30; k++) { const m = (low + high) / 2; if (changed(m) < i / 256) low = m; else high = m; }
      return (low + high) / 2;
    });
    places[256] = 1;
    return x => { const at = clamp(x, 0, 1) * 256, i = Math.min(255, Math.floor(at)); return places[i] + (places[i + 1] - places[i]) * (at - i); };
  })();

  const load = src => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });
  const script = src => new Promise((done, fail) => { const s = document.createElement('script'); s.onload = done; s.onerror = fail; s.src = src; document.head.append(s); });

  const lights = {};
  const light = name => lights[name] ??= (async () => {
    const [house, catalogue] = await Promise.all([load(`media/house_${name}.jpg`), load(`media/catalogue_${name}.jpg`)]);
    const it = { name, stills: [house, catalogue], strip: null };
    // The room is there without the film; until then a change is a plain one.
    script(`media/film_${name}.js`).then(async () => {
      const strip = new Strip(globalThis.LivingFilms[name]);
      await strip.warm(goal * (strip.length - 1), goal ? -1 : 1);
      it.strip = strip;
    }).catch(error => console.warn('No film, a change stays plain', error));
    return it;
  })();

  // ---- Small pictures that are made once -------------------------------------

  const sheet = (w, h, paint) => {
    const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h);
    if (paint) paint(c.getContext('2d'), c.width, c.height);
    return c;
  };
  const soft = (left, right, top, bottom) => (g, w, h) => {
    for (const [dx, dy, a, b] of [[w, 0, left, right], [0, h, top, bottom]]) {
      const fade = g.createLinearGradient(0, 0, dx, dy);
      fade.addColorStop(0, '#0000'); fade.addColorStop(a, '#000'); fade.addColorStop(1 - b, '#000'); fade.addColorStop(1, '#0000');
      g.fillStyle = fade; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-in';
    }
  };
  const stageMask = sheet(STAGE.w, STAGE.h, soft(0.09, 0.09, 0.06, 0.06));
  const warpMask = sheet(WARP.w, STAGE.h, soft(0.08, 0.07, 0.06, 0.06));
  const stage = sheet(STAGE.w, STAGE.h), warped = sheet(WARP.w, STAGE.h);
  // The frames are smaller than the stills and lose their grain. Without it a
  // thing seems to go out of focus as soon as it moves.
  const grain = sheet(256, 256, (g, w, h) => {
    const im = g.createImageData(w, h);
    let seed = 1999;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < im.data.length; i += 4) {
      const n = Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next());
      if (n > 0) im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
      im.data[i + 3] = Math.floor(Math.abs(n) * (n < 0 ? 5.2 : 1.4) + next());
    }
    g.putImageData(im, 0, 0);
  });

  const glass = new Path2D(), arch = new Path2D();
  {
    const { left, right, top, bottom, spring, down, across } = PANES, middle = (left + right) / 2;
    arch.moveTo(left, bottom); arch.lineTo(left, spring);
    arch.ellipse(middle, spring, (right - left) / 2, spring - top, 0, Math.PI, 2 * Math.PI);
    arch.lineTo(right, bottom); arch.closePath();
    let y = top;
    for (const [from, to] of [...across, [bottom, bottom]]) {
      glass.rect(left, y, down[0] - left, from - y); glass.rect(down[1], y, right - down[1], from - y);
      y = to;
    }
  }
  const drops = Array.from({ length: 70 }, (_, i) => ({
    x: (i * 0.61803) % 1, y: (i * 0.38197 * 1.7) % 1, near: i % 3,
  }));

  // ---- What moves --------------------------------------------------------------

  const give = new Give(), gaze = new Gaze();
  const roll = swing(0.26, 0.72); // the mark in the navigation: free, so it goes too far
  const pull = t => 1 - Math.exp(-7.6 * t) * (1 + 7.6 * t); // the camera: never too far
  let now = null, goal = 0, way = null, since = 0, here = 0, seen = 0, pace = 0, forward = true;
  let camera = { from: 0, to: 0, t: 9 }, marked = { from: 0, to: 0, t: 9 };
  let clock = 0, last = 0, rested = 1, moved = true, landed = 9, plain = null, shown = '';

  const film = () => now?.strip;
  const eased = x => { x = clamp((x - 0.1) / 0.8, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  const place = x => forward ? placeOf(x) : 1 - placeOf(1 - x);
  const glide = c => c.from + (c.to - c.from) * pull(c.t);
  const mark_ = m => m.from + (m.to - m.from) * roll.step(m.t);

  let turning = 0;
  /// Exactly one page is there at any time, however quickly one taps.
  function turnPage(to) {
    const old = pages[1 - to], page = pages[to];
    for (const b of document.querySelectorAll('nav button')) {
      if (Number(b.dataset.to) === to) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    }
    clearTimeout(turning);
    if (!page.hidden) { page.classList.remove('leaves'); return; } // turned back before it was gone
    const show = () => {
      const inside = old.contains(document.activeElement);
      old.hidden = true; old.classList.remove('leaves');
      page.hidden = false; page.classList.toggle('comes', !still.matches);
      // What was pressed is gone now, so the keyboard goes on at the new title.
      if (inside) { const title = page.querySelector('h1'); title.tabIndex = -1; title.focus({ preventScroll: true }); }
    };
    if (still.matches) { show(); return; }
    old.classList.remove('comes'); old.classList.add('leaves');
    page.style.setProperty('--wait', to ? '240ms' : '340ms');
    turning = setTimeout(show, 140);
  }

  function go(to) {
    if (to === goal) { give.rest(); return; }
    camera = { from: glide(camera), to, t: 0 };
    marked = { from: mark_(marked), to, t: 0 };
    goal = to;
    turnPage(to);
    if (still.matches) { way = null; here = seen = to; camera.t = marked.t = 9; give.rest(); return; }
    if (!film()) { way = null; plain = { t: 0 }; here = seen = to; give.rest(); return; }
    // From rest the film is laid in from this side. Turned round in the middle
    // it keeps its side, and the way goes on with the speed it has.
    if (!way) forward = to === 1;
    way = arrival({ from: here, to, velocity: pace });
    since = 0; landed = 9;
    give.rise();
  }

  for (const b of document.querySelectorAll('[data-to]')) {
    b.addEventListener('pointerdown', () => { if (!still.matches) give.press(); });
    b.addEventListener('click', event => { event.preventDefault(); go(Number(b.dataset.to)); });
  }
  addEventListener('pointerup', () => { if (!way) give.rest(); });
  addEventListener('pointercancel', () => give.rest());
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && !still.matches) gaze.follow(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
  });
  root.addEventListener('pointerleave', () => gaze.rest());
  watchTilt((upright, across) => { if (!still.matches) gaze.turn(upright, across); });

  const toggle = document.getElementById('light');
  async function setLight(name) {
    const next = await light(name);
    now = next; root.dataset.light = name; toggle.textContent = name === 'night' ? 'Day' : 'Night';
    if (next.strip) next.strip.warm(goal * (next.strip.length - 1), goal ? -1 : 1);
    shown = '';
  }
  toggle.addEventListener('click', () => setLight(now.name === 'night' ? 'day' : 'night'));

  const rows = document.querySelectorAll('.ledger button');
  for (const row of rows) row.addEventListener('click', () => {
    for (const other of rows) other.removeAttribute('aria-current');
    row.setAttribute('aria-current', 'true');
  });

  const today = new Date();
  document.getElementById('day').textContent = today.getDate();
  document.getElementById('month').textContent = today.toLocaleDateString(root.lang, { weekday: 'long' }) + ' \u00b7 ' + today.toLocaleDateString(root.lang, { month: 'long' });

  // ---- The picture -------------------------------------------------------------

  /// Where the stills lie on the screen, for the cover (0) and the sheet (1).
  function views(w, h) {
    const wide = w >= 820, over = 1.026;
    const cover = Math.max(w / W, h / H) * over;
    const x = wide ? (w - W * cover) / 2 : w / 2 - 925 * cover;
    const strip = wide ? h / H * 1.1 : Math.max(w / 700, h * 0.42 / 760);
    return [
      { s: cover, x, y: (h - H * cover) / 2 },
      wide ? { s: strip, x: w * 0.275 - 925 * strip, y: h * 0.5 - 560 * strip }
        : { s: strip, x: w / 2 - 925 * strip, y: h * 0.42 - 760 * strip },
    ];
  }

  function paintStage(t) {
    const g = stage.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const crop = (image, alpha) => { g.globalAlpha = alpha; g.drawImage(image, STAGE.x, STAGE.y, STAGE.w, STAGE.h, 0, 0, stage.width, stage.height); g.globalAlpha = 1; };
    if (way || landed < 0.16) {
      const strip = film(), end = strip.length - 1;
      let sum = 0;
      for (const [frame, share] of strip.between(place(seen) * end, place(here) * end)) {
        // Each frame over the mean of those before it.
        sum += share; g.globalAlpha = share / sum;
        g.drawImage(frame, 0, 0, stage.width, stage.height);
      }
      g.globalAlpha = 1; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, stage.width, stage.height);
      if (!way) crop(now.stills[goal], landed / 0.16);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(stageMask, 0, 0);
      ctx.drawImage(stage, STAGE.x, STAGE.y, STAGE.w, STAGE.h);
      g.globalCompositeOperation = 'source-over';
    } else crop(now.stills[goal], 1);

    // It is pressed together between its foot and its top. The wall above it
    // takes up the difference, and the plinth keeps still.
    const a = THINGS[0], b = THINGS[1], mix = k => a[k] + (b[k] - a[k]) * t;
    const down = mix('squash') * give.body(0.6);
    if (Math.abs(down) < 0.0004) return;
    const v = warped.getContext('2d'), base = mix('base') - STAGE.y, top = mix('top') - STAGE.y, x = WARP.x - STAGE.x;
    const drop = top + (base - top) * down;
    v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, warped.width, warped.height);
    for (const [from, to, f, u] of [[0, top, 0, drop], [top, base, drop, base], [base, stage.height, base, stage.height]]) {
      v.drawImage(stage, x, from, WARP.w, to - from, 0, f, WARP.w, u - f + 0.5);
    }
    v.globalCompositeOperation = 'destination-in'; v.drawImage(warpMask, 0, 0);
    ctx.drawImage(warped, WARP.x, STAGE.y, WARP.w, STAGE.h);
  }

  /// With `calm`, nothing has moved but the rain and the light, and only the
  /// places where they are get painted again.
  function draw(calm) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    const style = getComputedStyle(root), ground = style.getPropertyValue('--ground').trim(), clear = style.getPropertyValue('--ground-clear').trim();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = glide(camera), [a, b] = views(w, h), mix = (x, y) => x + (y - x) * k;
    const s = a.s * Math.pow(b.s / a.s, k), sway = 0.0115 * W * s;
    const ox = mix(a.x, b.x) + gaze.x * sway, oy = mix(a.y, b.y) + gaze.y * sway * 0.6;
    ctx.save();
    if (calm) {
      const alive = new Path2D(), add = (x0, y0, x1, y1) => {
        const l = Math.floor(ox + x0 * s), t = Math.floor(oy + y0 * s);
        alive.rect(l, t, Math.ceil(ox + x1 * s) - l, Math.ceil(oy + y1 * s) - t);
      };
      add(PANES.left, PANES.top, PANES.right, PANES.bottom);
      if (now.name === 'night') add(POOL.x - POOL.reach, POOL.y - POOL.reach * POOL.tall, PANES.left, POOL.y + POOL.reach * POOL.tall);
      ctx.clip(alive);
    }
    ctx.fillStyle = ground; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
    // On the move nobody sees the difference, but a processor feels it.
    ctx.imageSmoothingQuality = way ? 'low' : 'high';

    const t = way || landed < 0.16 ? place(here) : goal, lit = eased(t);
    let second = way || landed < 0.16 ? lit : goal;
    if (plain) second = goal ? clamp(plain.t / 0.3, 0, 1) : 1 - clamp(plain.t / 0.3, 0, 1);
    if (second < 1) ctx.drawImage(now.stills[0], 0, 0);
    if (second > 0) { ctx.globalAlpha = second; ctx.drawImage(now.stills[1], 0, 0); ctx.globalAlpha = 1; }
    if (!plain) paintStage(t);

    const night = now.name === 'night';
    if (night && !still.matches) {
      // The lamp gives a little less and comes back. The window has its own light.
      const lost = breath(clock) - 0.6 * Math.exp(-landed * 6), tone = x => `rgb(${[0.88, 1, 1.16].map(c => Math.round(255 * clamp(1 - x * c, 0, 1))).join()})`;
      if (lost > 0) {
        ctx.save();
        const out = new Path2D(); out.rect(0, 0, W, H); out.addPath(arch); ctx.clip(out, 'evenodd');
        ctx.translate(POOL.x, POOL.y); ctx.scale(1, POOL.tall); ctx.globalCompositeOperation = 'multiply';
        const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, POOL.reach);
        pool.addColorStop(0, tone(lost * 0.1)); pool.addColorStop(0.42, tone(lost * 0.13)); pool.addColorStop(POOL.rim / POOL.reach, tone(lost * 0.24)); pool.addColorStop(1, tone(0));
        ctx.fillStyle = pool; ctx.fillRect(-POOL.reach, -POOL.reach, 2 * POOL.reach, 2 * POOL.reach);
        ctx.restore();
      }
    }

    // Behind the bars: the time on the tower, and rain that rises.
    ctx.save(); ctx.clip(arch); ctx.clip(glass);
    const time = new Date(), hour = (time.getHours() % 12 + time.getMinutes() / 60) / 12, minute = time.getMinutes() / 60;
    ctx.strokeStyle = night ? '#3a2f24' : '#5d5346'; ctx.lineCap = 'round';
    for (const [turn, long, width] of [[hour, 0.52, 3.6], [minute, 0.84, 2.6]]) {
      const angle = turn * 2 * Math.PI;
      ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(CLOCK.x, CLOCK.y);
      ctx.lineTo(CLOCK.x + Math.sin(angle) * CLOCK.r * long, CLOCK.y - Math.cos(angle) * CLOCK.r * long); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    const high = PANES.bottom - PANES.top, broad = PANES.right - PANES.left;
    for (const near of [0, 1, 2]) {
      ctx.strokeStyle = night ? '#c9d8e2' : '#6b7f86'; ctx.globalAlpha = [0.12, 0.2, 0.32][near]; ctx.lineWidth = [0.8, 1.1, 1.5][near];
      ctx.beginPath();
      for (const drop of drops) {
        if (drop.near !== near) continue;
        const phase = drop.y - clock * [0.1, 0.16, 0.24][near], y = PANES.top + ((phase % 1) + 1) % 1 * high * 1.2 - high * 0.1;
        const x = PANES.left + drop.x * broad * 1.2 - (y - PANES.top) * 0.18, long = [12, 20, 32][near];
        ctx.moveTo(x, y); ctx.lineTo(x - long * 0.18, y + long);
      }
      ctx.stroke();
    }
    ctx.restore(); ctx.restore();

    // The ground comes up where there is something to read.
    const wide = w >= 820;
    const veil = (x0, y0, x1, y1, alpha, hold = 0) => {
      if (alpha <= 0) return;
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(hold, ground); g.addColorStop(1, clear);
      ctx.globalAlpha = alpha; ctx.fillStyle = g;
      if (x0 !== x1) ctx.fillRect(0, 0, x1, h); else ctx.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0));
      ctx.globalAlpha = 1;
    };
    if (wide) {
      // The night wall is dark enough for light text. The day wall is neither
      // dark nor light, so there the ground has to hold out as far as the words.
      if (night) veil(0, 0, w * 0.42, 0, 0.62 * (1 - k)); else veil(0, 0, w * 0.46, 0, 0.66 * (1 - k), 0.45);
      veil(0, h, 0, h * 0.68, 0.7 * (1 - k));
      const edge = w * (0.46 + 0.62 * (1 - k));
      ctx.fillStyle = ground; ctx.fillRect(edge, 0, Math.max(0, w - edge), h);
      const g = ctx.createLinearGradient(edge - 90, 0, edge + 1, 0); g.addColorStop(0, clear); g.addColorStop(1, ground);
      ctx.fillStyle = g; ctx.fillRect(edge - 90, 0, 91, h);
      veil(0, 0, 210, 0, (night ? 0.7 : 0.85) * k, night ? 0 : 0.6);
    } else {
      veil(0, 0, 0, h * 0.36, 0.7 * (1 - k)); veil(0, h, 0, h * 0.7, 0.8 * (1 - k));
      const edge = h * (0.42 + 0.7 * (1 - k)), g = ctx.createLinearGradient(0, edge - 40, 0, edge);
      ctx.fillStyle = ground; ctx.fillRect(0, edge, w, Math.max(0, h - edge));
      g.addColorStop(0, clear); g.addColorStop(1, ground); ctx.fillStyle = g; ctx.fillRect(0, edge - 40, w, 41);
    }
    ctx.restore();

    const buttons = document.querySelectorAll('nav button'), at = mark_(marked), [m, n] = buttons;
    mark.style.transform = `translate(${m.offsetLeft + (n.offsetLeft - m.offsetLeft) * at}px, ${m.offsetTop + (n.offsetTop - m.offsetTop) * at}px) rotate(${45 + 90 * at}deg)`;
  }

  function frame(time) {
    requestAnimationFrame(frame);
    const dt = last ? Math.min(0.1, (time - last) / 1000) : 0; last = time;
    if (!now) return;
    clock += dt; camera.t += dt; marked.t += dt; landed += dt; rested += dt;
    if (way) {
      since += dt; seen = here;
      here = way.at(since); pace = way.velocity(since);
      const strip = film();
      strip.ready(place(here) * (strip.length - 1), goal ? 1 : -1);
      if (since >= way.hits) {
        here = seen = goal; pace = 0; way = null; landed = 0; give.land();
        if (navigator.vibrate && matchMedia('(pointer: coarse)').matches) navigator.vibrate(8);
      }
    } else if (landed > 0.3 && landed - dt <= 0.3) {
      // Nothing moves now: get the way back ready.
      film()?.warm(goal * (film().length - 1), goal ? -1 : 1);
    }
    if (plain && (plain.t += dt) >= 0.3) plain = null;
    const moves = [give.tick(dt), gaze.tick(dt), way, plain, camera.t < 1.6, marked.t < 1.2, landed < 0.4].some(Boolean);
    const news = [innerWidth, innerHeight, now.name, goal, new Date().getMinutes()].join();
    // Rain and lamp are slow: 20 pictures a second will do. With reduced motion
    // one is drawn only when there is something new to see.
    if (moves || moved || news !== shown || !still.matches && rested > 0.048) { draw(!moves && !moved && news === shown); rested = 0; }
    moved = moves; shown = news;
  }

  // The room is meant to be met by night; ?light=day opens it in the morning.
  setLight(new URLSearchParams(location.search).get('light') === 'day' ? 'day' : 'night').then(() => {
    pages[0].classList.toggle('comes', !still.matches); pages[0].style.setProperty('--wait', '120ms');
    requestAnimationFrame(frame);
  });

  // For measuring.
  window.room = { go, setLight, get here() { return here; }, get place() { return place(here); }, get film() { return !!film(); },
    get blow() { return give.body(); }, get camera() { return glide(camera); }, get mark() { return mark_(marked); } };
})();
