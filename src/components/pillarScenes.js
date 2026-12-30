// The three scenes of "What I do". Each one sketches itself and is built when it comes into view
// (once per visit), plays its story once, one scene at a time, and then answers the visitor: parts sink under the
// pointer like keys, the board turns a little, and the panel's button plays the story again.
//   product  one order goes from the guest's phone, across the kitchen board, to the waiter's table
//   systems  the colour tokens are keys; the components take on the pressed one, nearest first
//   brand    the Valora mark is drawn flat, gains its thickness and stands up as a sign; a phone
//            publishes posts onto a pile
import { BUILT, RZ, SKETCH, busy, clamp, createPainter, disc, outQuart, rect, settle, smooth, spring, step, tone } from './sceneKit.js';

const RAD = Math.PI / 180;
// The AV mark's own outlines, in a 432 by 294.4 box
const MARK = [
  [150, 10.5, 250.1, 294.4, 201.5, 294.4, 125.1, 63.7, 48.6, 294.4, 0, 294.4, 100.2, 10.5, 101.9, 7, 104.5, 4.2, 107.8, 2, 111.5, 0.6, 115.6, 0.1, 134.5, 0.1, 138.6, 0.6, 142.4, 2, 145.6, 4.2, 148.2, 7],
  [282.1, 283.9, 182, 0, 230.6, 0, 307, 230.7, 383.4, 0, 432, 0, 331.9, 283.9, 330.1, 287.4, 327.5, 290.2, 324.3, 292.4, 320.5, 293.8, 316.4, 294.3, 297.5, 294.3, 293.4, 293.8, 289.7, 292.4, 286.4, 290.2, 283.9, 287.4],
];
// The area that takes a press: the letter with its opening filled in
const MARK_REACH = [[100, 0, 150, 0, 250, 294.4, 0, 294.4], [182, 0, 432, 0, 332, 294.4, 282, 294.4]];
const MARK_ANCHORS = [[0, 1, 2, 3, 4, 5, 6, 11], [0, 1, 2, 3, 4, 5, 6, 11]];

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

// ---------- What each scene is made of ----------
// api: solid() adds a part (list them back to front), T is the set of tones, plus after, tween, kick
const SCENES = {
  product(api) {
    const { solid, T, C, tween, after, kick } = api;
    const device = (x, y, w, d, marks) => solid({ p: rect(x, y, w, d, 0.12), h: 0.17, tone: T.screen, edge: C.hair, marks });
    const line = (x, y, w, d = 0.07, alpha = 0.5) => ({ p: rect(x, y, w, d, d / 2), fill: C.ink, alpha });

    // right to left: what stands on the left is in front
    const wx = 4.55;
    const waiter = device(wx, 0.1, 1.25, 2.5, [line(wx + 0.16, 0.28, 0.5, 0.09, 0.85)]);
    const tables = [0, 1, 2, 3, 4, 5].map((i) => {
      const [cx, cy] = [wx + 0.36 + (i % 2) * 0.53, 0.68 + Math.floor(i / 2) * 0.5];
      return { cx, cy, i };
    });
    const seats = tables
      .slice()
      .sort((a, b) => a.cy - b.cy || b.cx - a.cx)
      .map(({ cx, cy, i }) => ({ i, cx, cy, o: solid({ p: disc(cx, cy, 0.225), h: 0.07, on: waiter, tone: T.dim }) }));
    const seat = seats.find((s) => s.i === 2);
    const ready = solid({ p: rect(wx + 0.16, 2.1, 0.93, 0.32, 0.07), h: 0.06, on: waiter, tone: T.dim, marks: [line(wx + 0.28, 2.225, 0.5, 0.07, 0.6)] });

    const bx = 1.5;
    const col = (k) => bx + 0.14 + k * 0.86;
    const heads = [{ on: 0 }, { on: 0 }, { on: 0 }];
    const board = device(bx, 0.2, 2.72, 2.3, [
      ...[0, 1, 2].flatMap((k) => [
        { p: rect(col(k), 0.74, 0.74, 1.6, 0.07), fill: C.well },
        { p: rect(col(k), 0.4, 0.74, 0.2, 0.05), stroke: C.hair },
        { p: rect(col(k), 0.4, 0.74, 0.2, 0.05), fill: C.light, get alpha() { return heads[k].on; } },
      ]),
    ]);
    for (const [k, y] of [[2, 1.44], [1, 1.44], [1, 1.88], [0, 1.44]])
      solid({ p: rect(col(k) + 0.08, y, 0.58, 0.34, 0.05), h: 0.05, on: board, tone: T.dim, marks: [line(col(k) + 0.17, y + 0.1, 0.3, 0.06, 0.5), line(col(k) + 0.17, y + 0.2, 0.2, 0.05, 0.3)] });

    const guest = device(0, 0.1, 1.25, 2.5, [
      line(0.16, 0.28, 0.6, 0.09, 0.85),
      ...[0, 1, 2].flatMap((k) => [line(0.6, 0.63 + k * 0.48, 0.46, 0.07, 0.6), line(0.6, 0.77 + k * 0.48, 0.3, 0.06, 0.3)]),
    ]);
    [T.white, T.light, T.mid].forEach((t, k) => solid({ p: rect(0.16, 0.54 + k * 0.48, 0.34, 0.34, 0.07), h: 0.07, on: guest, tone: t, action: 'play' }));
    const send = solid({ p: rect(0.16, 2.06, 0.93, 0.36, 0.08), h: 0.1, on: guest, tone: T.light, action: 'play', marks: [{ p: rect(0.4, 2.2, 0.45, 0.08, 0.04), fill: C.night, alpha: 0.85 }] });

    const order = api.block({ w: 0.34, d: 0.26, h: 0.16, tone: T.white });
    const stops = [0, 1, 2].map((k) => ({ x: col(k) + 0.37, y: 0.98, on: board }));
    const table = { x: seat.cx, y: seat.cy, on: seat.o };
    const light = (k) => heads.forEach((h, i) => tween(h, 'on', i === k ? 1 : 0, 0.25));
    const serve = (on) => {
      api.dye(seat.o, on ? T.light : T.dim, 0.3);
      api.dye(ready, on ? T.light : T.dim, 0.3);
    };
    let stage = 1;
    return {
      show: [[0, 0.1, 0.27], [0, 2.6, 0], [5.8, 0.1, 0.27], [5.8, 2.6, 0], [1.5, 2.5, 0]],
      autoplay: 0.1,
      ready(seen) {
        if (!api.still()) {
          if (!seen) return;
          order.put(table);
          return serve(true);
        }
        order.put(stops[stage]);
        heads[stage].on = 1;
      },
      play() {
        if (api.still()) {
          // no movement: every press takes the order one step further
          stage = (stage + 1) % 4;
          heads.forEach((h, i) => (h.on = i === stage ? 1 : 0));
          order.put(stage < 3 ? stops[stage] : table);
          serve(stage === 3);
          return api.end(stage);
        }
        kick(send, 9);
        serve(false);
        light(-1);
        order.vanish(0.12);
        after(0.16, () => {
          order.appear({ x: 0.62, y: 2.24, on: send }, 0.2);
        });
        after(0.42, () => order.hop(stops[0], 0.62, 0.75, () => (light(0), kick(board, 2.4))));
        after(1.5, () => (order.slide(stops[1], 0.42), light(1)));
        after(2.5, () => (order.slide(stops[2], 0.42), light(2)));
        after(3.2, () => (order.hop(table, 0.62, 0.8, () => (serve(true), kick(seat.o, 6), kick(waiter, 2.4), api.end())), light(-1)));
      },
    };
  },

  systems(api) {
    const { solid, T, C, tween, after, kick } = api;
    const keys = [3, 2, 1, 0]
      .map((k) => ({ k, o: solid({ p: rect(0.05 + k * 0.76, 0, 0.62, 0.62, 0.1), h: 0.36, tone: T.tokens[k], action: () => choose(k) }) }))
      .sort((a, b) => a.k - b.k)
      .map((x) => x.o);
    const [x0, y0] = [0, 0.98];
    const board = solid({ p: rect(x0, y0, 3.02, 2.2, 0.14), h: 0.17, tone: T.screen, edge: C.hair, marks: [
      { p: rect(x0 + 1.86, y0 + 1.14, 0.9, 0.08, 0.04), fill: C.ink, alpha: 0.22 },
    ] });
    const line = (x, y, w, d = 0.07, alpha = 0.5) => ({ p: rect(x0 + x, y0 + y, w, d, d / 2), fill: C.ink, alpha });
    // back to front
    let on = 1;
    const track = solid({ p: rect(x0 + 1.86, y0 + 0.24, 0.72, 0.38, 0.19), h: 0.05, on: board, tone: T.dim, action: () => flip() });
    const knob = solid({ p: disc(x0 + 2.05, y0 + 0.43, 0.15), h: 0.12, on: track, tone: T.tokens[2], action: () => flip() });
    knob.dx = 0.34;
    const flip = () => {
      on = 1 - on;
      tween(knob, 'dx', on * 0.34, 0.26);
    };
    const press = solid({ p: rect(x0 + 0.22, y0 + 0.22, 1.32, 0.42, 0.1), h: 0.13, on: board, tone: T.tokens[2], action: () => {}, marks: [{ p: rect(x0 + 0.56, y0 + 0.39, 0.64, 0.08, 0.04), fill: C.night, alpha: 0.75 }] });
    const slide = solid({ p: disc(x0 + 2.0, y0 + 1.18, 0.14), h: 0.12, on: board, tone: T.tokens[2], action: () => nudge() });
    let at = 1;
    slide.dx = 0.3;
    const nudge = () => {
      at = (at + 1) % 3;
      tween(slide, 'dx', at * 0.3, 0.26);
    };
    const card = solid({ p: rect(x0 + 0.22, y0 + 0.86, 1.32, 1.12, 0.1), h: 0.07, on: board, tone: T.dim, marks: [line(0.36, 1.5, 0.94, 0.07, 0.6), line(0.36, 1.68, 0.66, 0.06, 0.35)] });
    const seg = [2, 1, 0].map((k) => solid({ p: rect(x0 + 1.86 + k * 0.32, y0 + 1.62, 0.28, 0.32, 0.06), h: 0.07, on: board, tone: k === 0 ? T.tokens[2] : T.dim, action: () => tab(k) })).reverse();
    const bar = solid({ p: rect(x0 + 0.36, y0 + 1.0, 1.04, 0.34, 0.06), h: 0.06, on: card, tone: T.tokens[2] });
    let current = 2;
    let tabOn = 0;
    const tab = (k) => {
      tabOn = k;
      seg.forEach((o, i) => api.dye(o, i === k ? T.tokens[current] : T.dim, 0.2));
    };
    const choose = (k) => {
      current = k;
      keys.forEach((o, i) => (o.down = i === k ? 0.62 : 0));
      // the change travels outwards from the keys
      [[press, 0.06], [knob, 0.12], [bar, 0.2], [slide, 0.26], [() => seg[tabOn], 0.34]].forEach(([part, t]) =>
        after(t, () => {
          // the open tab is whichever one is open when the change reaches it
          const o = typeof part === 'function' ? part() : part;
          api.dye(o, T.tokens[current], 0.28);
          kick(o, 5);
        }),
      );
    };
    return {
      show: [[0, 0, 0.36], [2.95, 0, 0.36], [0, 0.98, 0.2], [0, 3.18, 0], [3.02, 3.18, 0], [3.02, 0.98, 0.2]],
      autoplay: 0.9,
      ready(seen) {
        keys[current].down = 0.62;
        if (seen && !api.still()) choose(1);
      },
      play(auto) {
        if (auto) {
          choose(0);
          after(1.3, () => api.touched() || choose(1));
          after(2, api.end);
          return;
        }
        choose((current + 1) % 4);
        api.end();
      },
    };
  },

  brand(api) {
    const { solid, T, C, tween, after, kick } = api;
    const [mw, mx, my, deep] = [2.75, 0.14, 1.06, 0.26];
    const u = mw / 432;
    const plinth = solid({ p: rect(0, my - 0.06, 3.03, deep + 0.14, 0.05), h: 0.13, tone: T.dim, edge: C.hair });
    const stand = api.spring(0, 8.5, 0.86);
    const signs = [1, 0].map((i) =>
      solid({ mark: MARK[i], reach: MARK_REACH[i], anchors: MARK_ANCHORS[i], u, x: mx, y: my, deep, stand, lean: api.spring(0, 13, 0.32), foot: plinth, h: 0, tone: T.white, order: 1 + i, action: (o) => (o.lean.v -= 340) }),
    );
    const px = 2.35;
    const phone = solid({ p: rect(px, 2.0, 1.02, 1.75, 0.12), h: 0.17, tone: T.screen, edge: C.hair, marks: [
      { p: rect(px + 0.14, 2.14, 0.4, 0.08, 0.04), fill: C.ink, alpha: 0.85 },
      { p: rect(px + 0.14, 2.34, 0.74, 0.74, 0.07), fill: C.well },
    ] });
    const share = solid({ p: rect(px + 0.14, 3.24, 0.74, 0.3, 0.07), h: 0.09, on: phone, tone: T.light, action: 'play', marks: [{ p: rect(px + 0.32, 3.355, 0.38, 0.07, 0.035), fill: C.night, alpha: 0.85 }] });
    const looks = [T.white, T.light, T.mid, T.tokens[0]];
    let n = 3;
    const [fx, fy, fs, fh] = [1.02, 2.35, 0.66, 0.1];
    const pile = api.pile({ x: fx, y: fy, s: fs, h: fh, tones: [looks[2], looks[1], looks[0]] });
    const draft = { x: px + 0.51, y: 2.71, on: phone };
    const post = api.block({ w: fs, d: fs, h: fh, r: 0.06, tone: looks[2], mark: true });
    return {
      show: [[0, 1, 0.13], [0, 1.4, 0], [mx, my, 1.95], [mx + mw, my, 1.95], [px + 1.02, 2, 0.17], [px + 1.02, 3.75, 0], [px, 3.75, 0], [fx, fy + fs, 0]],
      ready() {
        post.put(draft);
      },
      up() {
        after(0.42, () => (stand.to = 1));
      },
      solid: () => (stand.to = 1),
      play() {
        kick(share, 9);
        if (post.flying) return;
        const next = looks[n++ % looks.length];
        if (api.still()) {
          pile.add(post.tone);
          post.tone = next;
          return api.end();
        }
        post.flying = true;
        const off = pile.nextOff();
        after(0.12, () =>
          post.hop({ x: fx + fs / 2 + off, y: fy + fs / 2 - off, z: () => pile.top() }, 0.68, 0.7, () => {
            pile.add(post.tone);
            kick(plinth, 1.2);
            signs.forEach((s) => (s.lean.v -= 60));
            post.tone = next;
            post.hide();
            after(0.2, () => {
              post.appear(draft, 0.3);
              post.flying = false;
            });
            api.end();
          }),
        );
      },
    };
  },
};

// ---------- The stage ----------
export function createPillarScene({ canvas, panel, kind, onEnd }) {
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
  const height = (o) => o.h * o.rise.x * (1 - clamp(o.press.x, -0.25, 0.85));
  const base = (o) => (o.on ? base(o.on) + height(o.on) : 0);
  const topOf = (o) => base(o) + height(o);
  const solid = (o) => {
    Object.assign(o, { line: 0, up: false, down: 0, tap: 0, dx: o.dx || 0, tones: [{ tone: o.tone, mix: 1 }], fill: track(spring(0, 22)), rise: track(spring(0, 11)), press: track(spring(0, 24, 0.75)) });
    if (o.lean) track(o.lean);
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
          o.sq = 0.72;
          tween(o, 'sunk', 1, 0.3);
        }
      };
      piles.push(o);
      return o;
    },
  };
  const scene = SCENES[kind](api);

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
    const h = height(o);
    return { s: P.map(o.p, base(o) + h, o.dx), d: [0, h * P.m.k] };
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

  function draw() {
    if (!P.W) return;
    P.clear();
    P.aim(view.rx.x, view.rz.x, view.scale.x);
    P.grid(grid);
    const faces = new Map(solids.map((o) => [o, faceOf(o)]));
    const falls = [];
    for (const o of solids) {
      if (o.on || o.rise.x < 0.02) continue;
      const alpha = clamp(o.rise.x);
      if (o.mark) falls.push({ s: faces.get(o).cast, d: faces.get(o).castBy, alpha });
      else falls.push({ s: P.map(o.p, 0, o.dx), d: P.fall(height(o) * 1.6), alpha });
    }
    for (const o of piles) if (o.up.x > 0.02) falls.push({ s: P.map(rect(o.x, o.y, o.s, o.s, 0.06), 0), d: P.fall(o.top() * 1.4), alpha: clamp(o.up.x) });
    P.shadows(falls);
    const drafting = 1 - solids.reduce((t, o) => t + clamp(o.fill.x), 0) / solids.length;
    if (scene.guides) P.dashes(scene.guides, drafting * smooth(clamp(grid * 2 - 1)));
    for (const o of solids) {
      const { s, d } = faces.get(o);
      const fill = clamp(o.fill.x);
      P.solid(s, d, o.tones, { fill, line: o.line, edge: o.edge, under: P.colors.floor, anchors: o.anchors });
      if (o.marks && fill > 0.5)
        for (const k of o.marks) {
          const a = (k.alpha ?? 1) * (fill * 2 - 1);
          if (a > 0.01) P.mark(P.map(k.p, topOf(o), o.dx), { fill: k.fill, stroke: k.stroke, alpha: a });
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
    P.fit(scene.show, [18, 18, 54, 18], 96);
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
      if (!o.action) continue;
      if (o.mark ? within(signAt(o, 0, o.reach).s, x, y) : within(P.map(o.p, base(o) + o.h, o.dx), x, y) || within(P.map(o.p, base(o), o.dx), x, y)) return o;
    }
    return null;
  };
  const spot = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r];
  };
  const onMove = (e) => {
    if (e.pointerType === 'touch' || reduce.matches) return;
    const [x, y, r] = spot(e);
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
    if (kind === 'product') queue = [];
    scene.play();
    dirty = true;
    if (reduce.matches) finish();
    else wake();
  };
  const onClick = (e) => {
    if (reduce.matches || !done || e.target.closest('button')) return;
    const o = hit(...spot(e));
    if (!o) return;
    touched = true;
    o.tap = clock + 0.16;
    if (o.action === 'play') play();
    else o.action(o);
    dirty = true;
    wake();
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
