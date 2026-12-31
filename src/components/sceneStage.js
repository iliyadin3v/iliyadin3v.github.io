// The stage the small 3D scenes play on: parts that are drafted, built and pressed, a clock that runs
// only while something moves, and the visitor's pointer. pillarScenes.js ("What I do") and
// projectScenes.js (the project pages) say what stands on it; sceneKit.js draws it.
import { BUILT, RZ, SKETCH, busy, clamp, createPainter, outQuart, rect, settle, smooth, spring, step, tone } from './sceneKit.js';

const RAD = Math.PI / 180;

// ---------- Turns ----------
// Side by side, the scenes are built together but tell their stories one at a time, so there is
// one thing to follow. A scene gives up its turn when its story ends or it leaves the screen.
const turns = { now: null, waiting: [] };
const takeTurn = (who, run) => {
  turns.waiting.push({ who, run });
  nextTurn();
};
const nextTurn = () => {
  if (turns.now || !turns.waiting.length) return;
  const { who, run } = turns.waiting.shift();
  turns.now = who;
  run();
};
const endTurn = (who) => {
  if (turns.now !== who) return;
  turns.now = null;
  nextTurn();
};

// ---------- The stage ----------
export function createStage({ canvas, panel, kind, scenes, onEnd }) {
  const P = createPainter(canvas);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hue = getComputedStyle(panel).getPropertyValue('--t-hue').trim() || '295';
  const ink = (l, c, a = 1) => `oklch(${l}% ${c} ${hue} / ${a})`;
  const wallsOfName = [ink(80, 0.1), ink(58, 0.16), ink(43, 0.15)];
  const C = { ink: 'oklch(95% 0.006 85)', night: 'oklch(19% 0.012 270)', light: ink(81, 0.1), hair: ink(81, 0.1, 0.6), well: ink(81, 0.1, 0.07) };
  const T = {
    white: { face: C.ink, walls: wallsOfName },
    screen: { face: 'oklch(14% 0.012 270)', walls: [ink(66, 0.12), ink(44, 0.13), ink(32, 0.11)] },
    dim: { face: ink(29, 0.035), walls: [ink(52, 0.08), ink(38, 0.08), ink(28, 0.07)] },
    light: tone(0.81, 0.1, hue),
    mid: tone(0.62, 0.17, hue),
    tokens: [tone(0.94, 0.03, hue), tone(0.81, 0.1, hue), tone(0.54, 0.2, hue), tone(0.41, 0.155, hue)],
  };
  Object.assign(P.colors, { floor: 'oklch(19% 0.012 270)', line: ink(81, 0.1, 0.2), fine: ink(81, 0.1, 0.08), edge: ink(81, 0.1, 0.85) });

  const solids = [];
  const springs = [];
  const blocks = [];
  const piles = [];
  let tweens = [];
  let queue = [];
  let clock = 0;
  let last = 0;
  let raf = 0;
  let live = false;
  let dirty = true;
  let grid = 0;
  let intro = null;
  let begun = false;
  let done = false; // built and standing
  let wanted = false; // asked for before it was built
  let touched = false; // the visitor has pressed something, so the first run leaves it alone
  let hover = null;
  let held = null;
  const ptr = [0, 0];
  const track = (s) => (springs.push(s), s);
  const view = { rx: track(spring(BUILT.rx, 7)), rz: track(spring(RZ, 7)), scale: track(spring(1, 7)) };
  let pose = BUILT;

  const after = (t, run) => (reduce.matches ? run() : queue.push({ t: clock + t, run }));
  const tween = (o, key, to, dur, ease = outQuart) => {
    tweens = tweens.filter((w) => w.o !== o || w.key !== key);
    if (reduce.matches) o[key] = to;
    else tweens.push({ o, key, a: o[key], b: to, t: 0, dur, ease });
  };

  // ---------- Parts ----------
  const height = (o) => o.h * o.rise.x * o.grow * o.size * (o.up3 ? 1 : 1 - clamp(o.press.x, -0.25, 0.85));
  const lift = (o) => o.dz + (o.arc ? 4 * o.arc * o.t * (1 - o.t) : 0) + (o.up3 ? 0.12 * o.press.x : 0);
  const base = (o) => (o.on ? base(o.on) + height(o.on) : 0) + (o.follow ? o.follow()[2] : 0) + lift(o) * o.rise.x;
  const topOf = (o) => base(o) + height(o);
  const middle = (o) => {
    if (o.mark) return [0, 0];
    const p = o.up3 || o.p;
    const mid = (k) => {
      let [lo, hi] = [Infinity, -Infinity];
      for (let i = k; i < p.length; i += 2) [lo, hi] = [Math.min(lo, p[i]), Math.max(hi, p[i])];
      return (lo + hi) / 2;
    };
    return [mid(0), o.up3 ? o.y - o.deep / 2 : mid(1)];
  };
  // Where a part stands now. A part with a carrier (g) moves and turns with it.
  const still = [0, 0];
  const placed = (o) => {
    const g = o.g || o;
    const [fx, fy] = g.follow ? g.follow() : still;
    return { dx: g.dx + fx, dy: g.dy + fy, turn: g.turn * RAD, c: g.c };
  };
  const plan = (o, p) => {
    const { dx, dy, turn, c } = placed(o);
    if (!dx && !dy && !turn && o.size === 1) return p;
    const [cs, sn, out] = [Math.cos(turn), Math.sin(turn), new Array(p.length)];
    for (let i = 0; i < p.length; i += 2) {
      const [x, y] = [o.c[0] + (p[i] - o.c[0]) * o.size - c[0], o.c[1] + (p[i + 1] - o.c[1]) * o.size - c[1]];
      out[i] = c[0] + x * cs - y * sn + dx;
      out[i + 1] = c[1] + x * sn + y * cs + dy;
    }
    return out;
  };
  // An upright part: an outline of x and height on its front, as deep as it is thick
  const upright = (o, p = o.up3, z0 = base(o)) => {
    const { dx, dy, turn, c } = placed(o);
    const [cs, sn] = [Math.cos(turn), Math.sin(turn)];
    const far = cs < 0; // turned round: the other side is the front
    const rock = o.rock ? Math.tan(o.rock.x * RAD) : 0;
    const [s, cast] = [[], []];
    const spot = (px, py) => {
      const [x, y] = [o.c[0] + (px - o.c[0]) * o.size - c[0], py - c[1]];
      return [c[0] + x * cs - y * sn + dx, c[1] + x * sn + y * cs + dy];
    };
    for (let i = 0; i < p.length; i += 2) {
      const h = p[i + 1] * o.rise.x * o.grow * o.size;
      const [x, y] = spot(p[i] + rock * h, far ? o.y - o.deep : o.y);
      s.push(P.X(x, y), P.Y(x, y, z0 + h));
      cast.push(x + 0.18 * h, y + 0.6 * h);
    }
    const k = (far ? 1 : -1) * o.deep;
    const d = [(-P.m.a * sn + P.m.c * cs) * k, (-P.m.b * sn + P.m.d * cs) * k];
    return { s, d, cast };
  };
  const solid = (o) => {
    Object.assign(o, { line: 0, up: false, down: 0, tap: 0, dx: o.dx || 0, dy: 0, dz: o.dz || 0, turn: 0, size: o.size ?? 1, grow: o.grow ?? 1, arc: 0, t: 1, c: middle(o), tones: [{ tone: o.tone, mix: 1 }], fill: track(spring(0, 22)), rise: track(spring(0, 11)), press: track(spring(0, 24, 0.75)) });
    if (o.lean) track(o.lean);
    if (o.rock) track(o.rock);
    o.rank = o.order ?? solids.length;
    solids.push(o);
    return o;
  };
  const api = {
    T, C, solid, after, tween,
    spring: (...a) => track(spring(...a)),
    still: () => reduce.matches,
    end: (stage) => {
      onEnd?.(stage);
      endTurn(canvas);
    },
    touched: () => touched,
    kick: (o, v) => {
      if (!reduce.matches) o.press.v += v;
    },
    // Take a part to a point: { x, y } on a part (on) or at a height (z). With an arc it hops.
    fly(o, q, dur, arc = 0) {
      const top = (k) => (k ? top(k.on) + (k.dz || 0) + k.h * k.grow : 0);
      const ease = arc ? (t) => t : smooth;
      o.arc = arc;
      o.t = 0;
      tween(o, 't', 1, dur, (t) => t);
      tween(o, 'dx', q.x - o.c[0], dur, ease);
      tween(o, 'dy', q.y - o.c[1], dur, ease);
      tween(o, 'dz', (q.on ? top(q.on) : (q.z ?? 0)) - top(o.on), dur, ease);
    },
    // Put it there at once
    place(o, q) {
      api.fly(o, q, 1);
      tweens = tweens.filter((w) => {
        if (w.o !== o || !['t', 'dx', 'dy', 'dz'].includes(w.key)) return true;
        o[w.key] = w.b;
        return false;
      });
    },
    // Up and back down where it stands
    toss(o, arc = 0.5, dur = 0.55) {
      if (reduce.matches || o.t < 1) return;
      o.arc = arc;
      o.t = 0;
      tween(o, 't', 1, dur, (t) => t);
    },
    dye(o, to, dur) {
      if (o.tones[o.tones.length - 1].tone === to) return;
      const next = { tone: to, mix: 0 };
      o.tones = [...o.tones.slice(-2), next];
      tween(next, 'mix', 1, dur, smooth);
    },
    // A loose part that hops and slides between places: { x, y, on } or { x, y, z() }
    block(o) {
      Object.assign(o, { p: rect(0, 0, o.w, o.d, o.r ?? 0.04), size: 0, sq: 1, at: null, to: null });
      const level = (q) => (q.z ? q.z() : topOf(q.on));
      Object.assign(o, {
        put: (q) => Object.assign(o, { at: q, to: null, size: 1 }),
        hide: () => Object.assign(o, { size: 0, to: null }),
        appear: (q, dur) => (Object.assign(o, { at: q, to: null, size: 0 }), tween(o, 'size', 1, dur)),
        vanish: (dur) => {
          o.land = null; // a landing it was on its way to no longer counts
          tween(o, 'size', 0, dur);
        },
        hop: (q, dur, arc, land) => Object.assign(o, { from: o.at, to: q, t: 0, dur, arc, land }),
        slide: (q, dur) => Object.assign(o, { from: o.at, to: q, t: 0, dur, arc: 0, land: null }),
        where() {
          if (!o.at) return null;
          if (!o.to) return [o.at.x, o.at.y, level(o.at), 0];
          const e = o.arc ? o.t : smooth(o.t);
          const mix = (a, b) => a + (b - a) * e;
          return [mix(o.from.x, o.to.x), mix(o.from.y, o.to.y), mix(level(o.from), level(o.to)), o.arc * 4 * o.t * (1 - o.t)];
        },
      });
      blocks.push(o);
      return o;
    },
    // Posts stacked on the floor; a new one pushes the pile down by its own height
    pile(o) {
      // each post lies a little off the one below, and stays where it landed
      const offs = [0, 0.03, -0.018, 0.02];
      let n = 0;
      const lay = (t) => ({ tone: t, off: offs[n++ % offs.length] });
      Object.assign(o, { sunk: 0, sq: 1, list: o.tones.map(lay), up: spring(0, 11), nextOff: () => offs[n % offs.length] });
      track(o.up);
      o.top = () => (o.list.length - o.sunk) * o.h * o.up.x;
      o.add = (t) => {
        o.list.push(lay(t));
        o.sunk = 0;
        if (reduce.matches) o.list.shift();
        else {
          o.sq = 0.88;
          tween(o, 'sunk', 1, 0.3);
        }
      };
      piles.push(o);
      return o;
    },
  };
  const scene = scenes[kind](api);

  // ---------- Drawing ----------
  // A sign's face: its outline on a plane that turns about its foot, from lying flat to standing
  const signAt = (o, lean = o.lean.x, mark = o.mark) => {
    const th = clamp(o.stand.x, 0, 1.2) * 90 * RAD + lean * RAD * o.stand.x;
    const [cs, sn] = [Math.cos(th), Math.sin(th)];
    const deep = o.deep * o.rise.x;
    const zb = topOf(o.foot) * clamp(o.stand.x);
    const pts = [];
    const cast = [];
    for (let i = 0; i < mark.length; i += 2) {
      const v = (294.4 - mark[i + 1]) * o.u;
      const x = o.x + mark[i] * o.u;
      const y = o.y + 0.02 - v * cs + sn * deep;
      const z = zb + v * sn + cs * deep;
      pts.push(P.X(x, y), P.Y(x, y, z));
      cast.push(P.X(x + 0.18 * z, y + 0.6 * z), P.Y(x + 0.18 * z, y + 0.6 * z));
    }
    const d = [-(P.m.c * sn * deep), -(P.m.d * sn * deep) + cs * deep * P.m.k];
    return { s: pts, d, cast, castBy: [-(P.m.c * sn * deep), -(P.m.d * sn * deep)] };
  };
  const faceOf = (o) => {
    if (o.mark) return signAt(o);
    if (o.up3) return upright(o);
    const h = height(o);
    return { s: P.map(plan(o, o.p), base(o) + h), d: [0, h * P.m.k] };
  };
  const drawBlock = (o) => {
    const q = o.where();
    if (!q || o.size <= 0.01) return;
    const [x, y, z, lift] = q;
    const g = smooth(clamp(o.size));
    const [w, d] = [o.w * (0.6 + 0.4 * g) * (2 - o.sq), o.d * (0.6 + 0.4 * g) * (2 - o.sq)];
    const p = rect(x - w / 2, y - d / 2, w, d, o.r ?? 0.04);
    const h = o.h * o.sq * g;
    P.mark(P.map(p, z, 0.03 + lift * 0.1, 0.05 + lift * 0.3), { fill: '#000', alpha: 0.28 * g * (1 - clamp(lift * 0.9)) });
    P.solid(P.map(p, z + lift + h), [0, h * P.m.k], [{ tone: o.tone, mix: 1 }], { fill: clamp(o.size * 2) });
    if (o.mark) stamp(x, y, z + lift + h, w, o.tone, clamp(o.size));
  };
  // What a post shows: a picture and a line, enough to read as a post
  const stamp = (x, y, z, s, t, alpha) => {
    const dark = t === T.mid ? C.ink : C.night;
    P.mark(P.map(rect(x - s * 0.34, y - s * 0.34, s * 0.68, s * 0.4, s * 0.05), z), { fill: dark, alpha: 0.22 * alpha });
    P.mark(P.map(rect(x - s * 0.34, y + s * 0.18, s * 0.5, s * 0.1, s * 0.05), z), { fill: dark, alpha: 0.6 * alpha });
  };
  const drawPile = (o) => {
    const up = o.up.x;
    if (up <= 0.01) return;
    o.list.forEach(({ tone: t, off }, i) => {
      const last = i === o.list.length - 1;
      const sq = last ? o.sq : 1; // the squash of the landing
      const h = o.h * up * (i === 0 ? 1 - o.sunk : 1) * sq;
      if (h <= 0.002) return;
      const z = Math.max(0, i - o.sunk) * o.h * up;
      const s = o.s * (2 - sq);
      const [x, y] = [o.x + off + o.s / 2, o.y - off + o.s / 2];
      P.solid(P.map(rect(x - s / 2, y - s / 2, s, s, 0.06), z + h), [0, h * P.m.k], [{ tone: t, mix: 1 }], { fill: clamp(up * 3) });
      if (last) stamp(x, y, z + h, s, t, clamp(up * 2 - 1));
    });
  };

  // Back to front as listed. A part in the air comes last, and one that walks about says what it is behind.
  const inOrder = () => {
    const flying = (o) => (o.g ? flying(o.g) : o.arc && o.t < 1) || o.air;
    const list = solids.filter((o) => !flying(o) && !o.behind);
    for (const o of solids) {
      const at = !flying(o) && o.behind ? list.indexOf(o.behind()) : -1;
      if (flying(o) || (o.behind && at < 0)) list.push(o);
      else if (o.behind) list.splice(at, 0, o);
    }
    return list;
  };
  // Shadows on parts: whatever stands on a part, plus what the scene says passes over it
  if (scene.casts) for (const o of solids) if (o.on && !o.flat) (o.on.catches ||= []).push(o);

  function draw() {
    if (!P.W) return;
    P.clear();
    P.aim(view.rx.x, view.rz.x, view.scale.x);
    P.grid(grid);
    const faces = new Map(solids.map((o) => [o, faceOf(o)]));
    const falls = [];
    for (const o of solids) {
      if (o.on || o.rise.x < 0.02 || o.size < 0.02) continue;
      const alpha = clamp(o.rise.x);
      const z = base(o);
      if (o.up3) falls.push({ s: P.map(faces.get(o).cast, 0, 0.18 * z, 0.6 * z), d: faces.get(o).d, alpha });
      else if (o.mark) falls.push({ s: faces.get(o).cast, d: faces.get(o).castBy, alpha });
      else falls.push({ s: P.map(plan(o, o.p), 0, 0.18 * z, 0.6 * z), d: P.fall(height(o) * 1.6), alpha: alpha * (1 - 0.3 * clamp(z)) });
    }
    for (const o of piles) if (o.up.x > 0.02) falls.push({ s: P.map(rect(o.x, o.y, o.s, o.s, 0.06), 0), d: P.fall(o.top() * 1.4), alpha: clamp(o.up.x) });
    P.shadows(falls);
    const drafting = 1 - solids.reduce((t, o) => t + clamp(o.fill.x), 0) / solids.length;
    if (scene.guides) P.dashes(scene.guides, drafting * smooth(clamp(grid * 2 - 1)));
    for (const o of inOrder()) {
      if (o.size < 0.02) continue;
      const { s, d } = faces.get(o);
      const fill = clamp(o.fill.x);
      P.solid(s, d, o.tones, { fill, line: o.line, edge: o.edge, under: P.colors.floor, anchors: o.anchors });
      if (o.marks && fill > 0.5)
        for (const k of o.marks) {
          const a = (k.alpha ?? 1) * (fill * 2 - 1);
          if (a > 0.01) P.mark(o.up3 ? upright(o, k.p).s : P.map(plan(o, k.p), topOf(o)), { fill: k.fill, stroke: k.stroke, alpha: a });
        }
      // what stands on this part, or passes over it, throws its shadow on it
      for (const k of o.catches || [])
        if (k.size > 0.02 && k.rise.x > 0.02) {
          const z = Math.max(0, base(k) - topOf(o));
          const own = k.up3 ? faces.get(k).cast : plan(k, k.p);
          P.cast(s, P.map(own, topOf(o), 0.18 * z, 0.6 * z), k.up3 ? faces.get(k).d : P.fall(height(k)), 0.4 * clamp(k.rise.x) * (1 - 0.4 * clamp(z)));
        }
    }
    piles.forEach(drawPile);
    blocks.forEach(drawBlock);
  }

  // ---------- Time ----------
  const wake = () => {
    if (raf || !live || document.hidden || reduce.matches) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  function tick(now) {
    raf = 0;
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    clock += dt;
    let moving = dirty;
    dirty = false;
    const due = queue.filter((q) => q.t <= clock);
    if (due.length) {
      queue = queue.filter((q) => q.t > clock);
      due.forEach((q) => q.run());
      moving = true;
    }
    if (intro !== null) {
      intro += dt;
      moving = true;
      grid = clamp(intro / 0.6);
      solids.forEach((o) => (o.line = clamp((intro - 0.08 - Math.min(o.rank, 14) * 0.03) / 0.45)));
      if (intro > 1.1) intro = null;
    }
    if (tweens.length) {
      moving = true;
      for (const w of tweens) {
        w.t = Math.min(1, w.t + dt / w.dur);
        w.o[w.key] = w.a + (w.b - w.a) * w.ease(w.t);
        // the bottom post is all the way in: take it off the list
        if (w.t === 1 && w.key === 'sunk') {
          w.o.list.shift();
          w.o.sunk = 0;
        }
      }
      tweens = tweens.filter((w) => w.t < 1);
      // once a colour has fully arrived, the ones under it go, or their edges would show
      for (const o of solids) {
        const i = o.tones.findLastIndex((t) => t.mix >= 1);
        if (i > 0) o.tones = o.tones.slice(i);
      }
    }
    for (const o of piles)
      if (Math.abs(1 - o.sq) > 0.002) {
        moving = true;
        o.sq += (1 - o.sq) * Math.min(1, dt * 14);
      }
    for (const o of blocks) {
      if (o.to) {
        moving = true;
        o.t = Math.min(1, o.t + dt / o.dur);
        o.sq = o.arc ? 1 + 0.08 * Math.sin(Math.PI * o.t) : 1;
        if (o.t === 1) {
          o.at = o.to;
          o.to = null;
          if (o.arc) o.sq = 0.72;
          o.land?.();
        }
      } else if (Math.abs(1 - o.sq) > 0.002) {
        moving = true;
        o.sq += (1 - o.sq) * Math.min(1, dt * 14);
      }
    }
    view.rx.to = pose.rx - (done ? ptr[1] * 2.4 : 0);
    view.rz.to = RZ + (done ? ptr[0] * 2.6 : 0);
    for (const o of solids) {
      o.fill.to = o.up ? 1 : 0;
      o.rise.to = o.up && o.fill.x > 0.9 ? 1 : 0;
      const push = o === held || clock < o.tap ? 0.62 : o === hover ? 0.3 : 0;
      if (clock < o.tap) moving = true;
      if (o.rock) o.rock.to = push * 5;
      if (o.lean) o.lean.to = push * -30;
      else o.press.to = Math.max(o.down, push);
    }
    for (const s of springs) if (step(s, dt)) moving = true;
    if (moving) draw();
    // a story started above may have asked for the next frame already: one loop only
    if ((moving || queue.length) && !raf && live) raf = requestAnimationFrame(tick);
  }
  // Reduced motion and return visits: straight to the finished scene
  const finish = () => {
    queue.splice(0).forEach((q) => q.run());
    tweens.splice(0).forEach((w) => (w.o[w.key] = w.b));
    intro = null;
    grid = 1;
    solids.forEach((o) => {
      Object.assign(o, { line: 1, up: true });
      o.fill.to = o.rise.to = 1;
      if (!o.lean) o.press.to = o.down;
      o.tones = [{ tone: o.tones[o.tones.length - 1].tone, mix: 1 }];
    });
    piles.forEach((o) => (o.up.to = 1));
    scene.solid?.();
    springs.forEach(settle);
    draw();
  };

  // ---------- Life ----------
  function begin(seen) {
    if (begun) return;
    begun = true;
    if (seen || reduce.matches) {
      finish();
      scene.ready?.(true);
      finish();
      done = true;
      return;
    }
    intro = 0;
    pose = SKETCH;
    view.rx.x = view.rx.to = SKETCH.rx;
    view.scale.x = view.scale.to = SKETCH.scale;
    const most = Math.max(...solids.map((o) => Math.min(o.rank, 14)));
    solids.forEach((o) => after(0.6 + Math.min(o.rank, 14) * 0.035, () => (o.up = true)));
    after(0.6, () => {
      pose = BUILT;
      view.scale.to = 1;
    });
    const end = 0.6 + most * 0.035 + 0.35;
    after(end - 0.2, () => piles.forEach((o) => (o.up.to = 1)));
    after(end, () => {
      done = true;
      scene.up?.();
      scene.ready?.();
      if (wanted) after(scene.up ? 0.75 : 0.1, play);
      else if (scene.autoplay) after(scene.autoplay + 0.35, () => touched || takeTurn(canvas, () => (touched ? endTurn(canvas) : (scene.play(true), wake()))));
    });
    wake();
  }
  function measure() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    P.size(r.width, r.height, Math.min(2, window.devicePixelRatio || 1));
    // on a wide panel the scene stands clear of the button in the corner; on a narrow one it stops above it
    P.fit(scene.show, scene.pad ?? (scene.cap && r.width > 720 ? [20, 24, 24, 24] : [18, 18, 54, 18]), scene.cap ?? 96);
    dirty = true;
    if (reduce.matches && begun) finish();
    else {
      draw();
      wake();
    }
  }

  // ---------- Pointer ----------
  const within = (s, x, y) => {
    let n = false;
    for (let i = 0, j = s.length - 2; i < s.length; j = i, i += 2) if (s[i + 1] > y !== s[j + 1] > y && x < ((s[j] - s[i]) * (y - s[i + 1])) / (s[j + 1] - s[i + 1]) + s[i]) n = !n;
    return n;
  };
  // front to back, against the part at rest, so one that sinks stays under the pointer
  const hit = (x, y) => {
    for (let i = solids.length - 1; i >= 0; i--) {
      const o = solids[i];
      if (!o.action || o.size < 0.5) continue;
      if (o.mark ? within(signAt(o, 0, o.reach).s, x, y) : o.up3 ? within(upright(o, o.reach || o.up3).s, x, y) : within(P.map(plan(o, o.p), base(o) + o.h * o.grow), x, y) || within(P.map(plan(o, o.p), base(o)), x, y)) return o;
    }
    return null;
  };
  const spot = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r];
  };
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    const [x, y, r] = spot(e);
    if (reduce.matches) {
      panel.style.cursor = done && !e.target.closest('button') && hit(x, y) ? 'pointer' : '';
      return;
    }
    ptr[0] = clamp((x / r.width) * 2 - 1, -1, 1);
    ptr[1] = clamp((y / r.height) * 2 - 1, -1, 1);
    hover = done && !e.target.closest('button') ? hit(x, y) : null;
    if (held && held !== hover) held = null;
    panel.style.cursor = hover ? 'pointer' : '';
    wake();
  };
  const onLeave = () => {
    ptr[0] = ptr[1] = 0;
    hover = held = null;
    panel.style.cursor = '';
    wake();
  };
  const onDown = (e) => {
    if (e.pointerType !== 'touch') held = hover;
    wake();
  };
  const onUp = () => {
    held = null;
    wake();
  };
  const play = () => {
    if (!begun) begin(true);
    if (!done) {
      wanted = true; // it plays as soon as it stands
      return;
    }
    touched = true;
    // a new story replaces the one that is playing
    if (scene.restarts) queue = [];
    scene.play();
    dirty = true;
    if (reduce.matches) finish();
    else wake();
  };
  const onClick = (e) => {
    if (!done || e.target.closest('button')) return;
    const o = hit(...spot(e));
    if (!o) return;
    touched = true;
    o.tap = clock + 0.16;
    if (o.action === 'play') play();
    else o.action(o);
    dirty = true;
    if (reduce.matches) finish();
    else wake();
  };
  const ro = new ResizeObserver(measure);
  ro.observe(canvas);
  const onReduce = () => {
    if (reduce.matches && begun) finish();
    wake();
  };
  const listen = [[panel, 'pointermove', onMove], [panel, 'pointerleave', onLeave], [panel, 'pointerdown', onDown], [window, 'pointerup', onUp], [panel, 'click', onClick], [document, 'visibilitychange', wake], [reduce, 'change', onReduce]];
  listen.forEach(([t, n, f]) => t.addEventListener(n, f));
  measure();

  return {
    begin,
    play,
    setLive(on) {
      live = on;
      if (on) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        endTurn(canvas);
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      turns.waiting = turns.waiting.filter((w) => w.who !== canvas);
      endTurn(canvas);
      ro.disconnect();
      listen.forEach(([t, n, f]) => t.removeEventListener(n, f));
    },
  };
}
