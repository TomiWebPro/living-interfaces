// Motion for interfaces that feel like things. No dependencies.
//
// Works as a classic script (`<script src="motion.js">`) and as a module
// (`import "./motion.js"`). Both give `globalThis.LivingMotion`.
//
// Everything here is a plain function of time in seconds, or keeps its own
// time with `tick(dt)`. Nothing starts a loop by itself, so it fits any
// framework, and a frozen clock can step through it.
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  /// A spring whose answer is known for every moment. Answers to several pushes
  /// can simply be added up, so nothing jumps when another push comes.
  /// `response` is one free swing in seconds, `damping` lies between 0 and 1.
  function swing(response, damping) {
    if (!(response > 0 && damping > 0 && damping < 1)) {
      throw new RangeError('response > 0 and 0 < damping < 1');
    }
    const pace = TAU / response;
    const turn = pace * Math.sqrt(1 - damping * damping);
    const raw = t => Math.exp(-damping * pace * t) * Math.sin(turn * t);
    const top = raw(Math.acos(damping) / turn);
    return {
      /// The way from 0 to 1, t seconds after it was let go.
      step: t => t <= 0 ? 0 : 1 - Math.exp(-damping * pace * t) *
        (Math.cos(turn * t) + damping * pace / turn * Math.sin(turn * t)),
      /// The answer to a blow at 0: it gives way by 1 at most and comes back.
      kick: t => t <= 0 ? 0 : raw(t) / top,
    };
  }

  /// The way of something that a spring pulls along and that stops where it
  /// hits. Up to there it is the spring, so it is off with a tug and still on
  /// the move when it arrives. Something that eases out to nothing never
  /// arrives, and then there is nothing to feel.
  ///
  /// `duration` (one free swing) and `bounce` (1 - damping) are the pair that
  /// SwiftUI and Flutter use. `velocity` is in units a second: hand over the
  /// present one when the target changes, and there is no jerk.
  function arrival({ from = 0, to = 1, velocity = 0, duration = 1.35, bounce = 0.3 } = {}) {
    if (!(bounce > 0 && bounce < 1)) throw new RangeError('0 < bounce < 1');
    const damping = 1 - bounce, pace = TAU / duration;
    const turn = pace * Math.sqrt(1 - damping * damping);
    const a = from - to, b = (velocity + damping * pace * a) / turn;
    let phase = Math.atan2(-a, b);
    while (phase <= 1e-9) phase += Math.PI;
    while (phase > Math.PI + 1e-9) phase -= Math.PI;
    const hits = a === 0 && velocity === 0 ? 0 : phase / turn;
    const free = t => {
      const fade = Math.exp(-damping * pace * t);
      const c = Math.cos(turn * t), s = Math.sin(turn * t);
      return [
        to + fade * (a * c + b * s),
        fade * ((b * turn - damping * pace * a) * c - (a * turn + damping * pace * b) * s),
      ];
    };
    return {
      hits,
      at: t => t >= hits ? to : t <= 0 ? from : free(t)[0],
      velocity: t => t >= hits ? 0 : free(Math.max(0, t))[1],
      /// How fast it is when it hits. This is what the landing is made of.
      impact: hits === 0 ? 0 : Math.abs(free(hits)[1]),
    };
  }

  /// What a hand and the ground do to a thing: pressed while a finger is on it,
  /// a little stretched on its way, and a blow when it lands. All pushes add up.
  /// `body()` is 1 at the height of a landing, `limb()` is the same for what
  /// hangs on a joint: later, and it swings longer.
  class Give {
    constructor({ pressed = 0.7, risen = -0.5 } = {}) {
      this.pressed = pressed;
      this.risen = risen;
      this._now = 0;
      this._held = 0;
      this._lasting = 0;
      this._pushes = [];
      this.landedAt = -Infinity;
    }

    static lean = swing(0.18, 0.78);
    static blow = swing(0.27, 0.5);
    static limbLean = swing(0.36, 0.5);
    static limbBlow = swing(0.4, 0.34);

    press() { this._hold(this.pressed); }
    rise() { this._hold(this.risen); }
    rest() { this._hold(0); }

    land(force = 1) {
      this.rest();
      this._pushes.push({ at: this._now, size: force, stays: false });
      this.landedAt = this._now;
    }

    /// Goes on by dt seconds. True as long as something still moves.
    tick(dt) {
      this._now += dt;
      this._pushes = this._pushes.filter(p => {
        if (this._now - p.at < 1.1) return true;
        if (p.stays) this._lasting += p.size;
        return false;
      });
      if (!this._pushes.length) this._lasting = this._held;
      return this._pushes.length > 0;
    }

    /// `height` runs from 0 at the ground to 1 at the top: a blow takes 35 ms
    /// to climb.
    body(height = 0) { return this._sum(Give.lean, Give.blow, 0.035 * clamp(height, 0, 1)); }
    limb() { return this._sum(Give.limbLean, Give.limbBlow, 0.05); }
    get sinceLanding() { return this._now - this.landedAt; }

    _hold(size) {
      if (size === this._held) return;
      this._pushes.push({ at: this._now, size: size - this._held, stays: true });
      this._held = size;
    }

    _sum(lean, blow, late) {
      return this._pushes.reduce((sum, p) => {
        const t = this._now - p.at - late;
        return sum + p.size * (p.stays ? lean.step(t) : blow.kick(t));
      }, this._lasting);
    }
  }

  /// From where somebody looks through the screen, from -1 to 1 to the right
  /// and down. A phone turns it, on a desk the mouse does. What is held for a
  /// while becomes the new straight ahead, however the phone lies in the hand.
  class Gaze {
    constructor({ reach = 0.42, forgets = 5 } = {}) {
      this.reach = reach; // radians until the eye goes no further
      this.forgets = forgets; // seconds until two thirds of a turn are forgotten
      this.x = 0; this.y = 0;
      this._gx = 0; this._gy = 0; this._vx = 0; this._vy = 0;
      this._held = false;
    }

    /// The phone has turned by so many radians about its upright axis and about
    /// the one that lies across. The eye goes round the phone the other way.
    turn(upright, across) {
      this._held = false;
      let x = this._gx - upright / this.reach, y = this._gy - across / this.reach;
      const far = Math.hypot(x, y);
      if (far > 1) { x /= far; y /= far; }
      this._gx = x; this._gy = y;
    }

    /// The mouse is at x, y, from -1 to 1 on the screen.
    follow(x, y) {
      const soft = v => Math.sin(clamp(v, -1, 1) * Math.PI / 2) * 0.85;
      this._held = true;
      this._gx = soft(x); this._gy = soft(y);
    }

    rest() { this._held = true; this._gx = this._gy = 0; }

    /// Goes on by dt seconds. True as long as something still moves; stop the
    /// loop when it is false.
    tick(dt) {
      dt = Math.min(dt, 0.05);
      if (!this._held) {
        const keep = Math.exp(-dt / this.forgets);
        this._gx *= keep; this._gy *= keep;
      }
      // A mouse is quick and has to be calmed, a hand is not.
      const pull = this._held ? 60 : 190;
      const drag = 2 * Math.sqrt(pull) * (this._held ? 1 : 0.8);
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        this._vx += ((this._gx - this.x) * pull - this._vx * drag) * h;
        this._vy += ((this._gy - this.y) * pull - this._vy * drag) * h;
        this.x += this._vx * h; this.y += this._vy * h;
      }
      const left = Math.hypot(this._gx - this.x, this._gy - this.y);
      const small = Math.hypot(this._gx, this._gy) < 0.0045;
      if (left < 0.0015 && Math.hypot(this._vx, this._vy) < 0.01 && (this._held || small)) {
        if (small) this._gx = this._gy = 0;
        this.x = this._gx; this.y = this._gy; this._vx = this._vy = 0;
        return false;
      }
      return true;
    }
  }

  /// Where the edge of a layer goes, as a share of the way of the eye, against
  /// it. `before` is how far the layer stands before the plane that keeps still,
  /// `eye` how far the eye is from that plane. Negative behind the plane: what
  /// lies behind a window goes along with the eye.
  const parallax = (before, eye) => before / (eye - before);

  /// Calls onTurn(upright, across) in radians while a phone turns. Returns a
  /// function that stops it. Needs https; Safari on a phone has to be asked in
  /// answer to a tap, so the first click asks.
  function watchTilt(onTurn, win = globalThis) {
    const Motion = win.DeviceMotionEvent;
    if (!Motion || !win.matchMedia('(pointer: coarse)').matches) return () => {};
    const rad = Math.PI / 180;
    const move = event => {
      const rate = event.rotationRate;
      if (!rate) return;
      const x = rate.alpha || 0, y = rate.beta || 0;
      const angle = ((win.screen.orientation?.angle ?? win.orientation ?? 0) + 360) % 360;
      const [upright, across] = angle === 90 ? [x, -y] : angle === 180 ? [-y, -x]
        : angle === 270 ? [-x, y] : [y, x];
      if (Math.hypot(upright, across) * rad < 0.012) return; // noise of the sensor
      // The interval is milliseconds by the book, and seconds in some browsers.
      const raw = event.interval || 0;
      const dt = clamp(raw > 1 ? raw / 1000 : raw, 0, 0.1);
      onTurn(upright * rad * dt, across * rad * dt);
    };
    const ask = () => {
      win.removeEventListener('click', ask);
      Motion.requestPermission().catch(() => { /* refused: it stays still */ });
    };
    if (typeof Motion.requestPermission === 'function') win.addEventListener('click', ask);
    win.addEventListener('devicemotion', move);
    return () => {
      win.removeEventListener('click', ask);
      win.removeEventListener('devicemotion', move);
    };
  }

  /// How much of its light a lamp holds back after so many seconds, from 0 to 1.
  /// Calm breaths from the full lamp, never equally deep twice in a row.
  const breath = (seconds, period = 7.6) =>
    (0.5 - 0.5 * Math.cos(TAU * seconds / period)) * (0.8 + 0.2 * Math.sin(TAU * seconds / 31));

  /// A way for parts of a rendered film: starts and stops without a jump in
  /// acceleration, is fastest at 44 % of the time, and also looks right backwards.
  const heavy = t => {
    t = clamp(t, 0, 1);
    return t * t * t * (15 + t * (-30 + t * (21 - 5 * t)));
  };

  /// When each of `count` parts starts and stops, as shares of the whole. Parts
  /// overlap, the gaps between starts shrink, and the last one lands alone.
  function relay(count, { length = 0.55 } = {}) {
    if (count === 1) return [[0, 1]];
    return Array.from({ length: count }, (_, i) => {
      const from = (1 - length) * Math.pow(i / (count - 1), 0.85);
      return [from, from + length];
    });
  }

  globalThis.LivingMotion = {
    swing, arrival, Give, Gaze, parallax, watchTilt, breath, heavy, relay, clamp,
  };
})();
