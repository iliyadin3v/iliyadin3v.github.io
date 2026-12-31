// The small scenes in the More work list (MoreWork.jsx): one object for each project, close up, on
// the stage the larger scenes use. A row plays its scene when it is pointed at or focused.
//   nike       a sneaker hops and lands in the next colourway
//   amazon     a parcel asks, the headset rings, the answer is a tick
//   triptryst  a plane leaves over the island and comes round again; the hotel lights change
//   luscious   the pan is tossed and everything in it lands one place further
import { coast, curve, disc, lamp, rect, shop, smooth } from './sceneKit.js';
import { createStage } from './sceneStage.js';

const RAD = Math.PI / 180;
const PAD = [10, 12, 10, 12];

const SCENES = {
  nike(api) {
    const { T, C, after, kick, dye } = api;
    const { slab, board } = shop(api);
    slab(0, 0.1, 2.72, 1.16, 0.1, 0.16, T.dim, { edge: C.hair });
    // seen from the side, heel to the left: outlines of x and height, stacked from the far side
    const side = (pts, n = 6) => curve(pts.map(([x, z]) => [x + 0.24, z + 0.1]), n);
    const looks = [
      { upper: T.white, trim: T.tokens[2].face, sole: T.light },
      { upper: T.light, trim: C.night, sole: T.white },
      { upper: T.mid, trim: C.ink, sole: T.white },
    ];
    const look = { trim: looks[0].trim };
    const rock = api.spring(0, 13, 0.3);
    const trim = (p, alpha = 1) => ({ p, alpha, get fill() { return look.trim; } });
    const all = [];
    const layer = (y, deep, pts, tone, more) => {
      const o = board(y, deep, pts, tone, { rock, ...more });
      o.c = [1.36, 0.68];
      all.push(o);
      return o;
    };
    const dark = { face: C.night, walls: ['oklch(24% 0.03 285)', 'oklch(17% 0.02 285)', 'oklch(14% 0.02 285)'] };
    const wall = [[0.05, 0.27], [0.0, 0.5], [0.05, 0.8], [0.1, 0.98], [0.2, 0.98], [0.34, 0.8], [0.55, 0.74], [0.74, 0.83], [0.86, 0.96], [0.98, 0.92], [1.2, 0.72], [1.48, 0.55], [1.76, 0.5], [2.0, 0.42], [2.13, 0.27], [1.9, 0.24], [1.0, 0.24], [0.3, 0.24]];
    const sole = layer(1.1, 0.8, side([[0.06, 0.02], [-0.04, 0.14], [0.0, 0.3], [0.2, 0.3], [0.9, 0.25], [1.6, 0.25], [2.14, 0.3], [2.25, 0.2], [2.1, 0.06], [1.7, 0.0], [0.9, 0.0], [0.3, 0.0]]), T.light, { marks: [
      { p: side([[0.16, 0.08], [0.14, 0.16], [0.22, 0.2], [0.66, 0.18], [0.74, 0.12], [0.66, 0.07]]), fill: C.night, alpha: 0.8 },
      { p: side([[0.95, 0.11], [1.5, 0.11], [2.05, 0.17], [2.05, 0.15], [1.5, 0.085], [0.95, 0.085]]), fill: C.night, alpha: 0.45 },
    ] });
    const far = layer(0.5, 0.1, side(wall), T.white);
    const heel = layer(0.96, 0.5, side([[0.05, 0.27], [0.0, 0.5], [0.05, 0.78], [0.1, 0.9], [0.17, 0.88], [0.18, 0.6], [0.2, 0.27]]), T.white);
    layer(0.9, 0.42, side([[0.16, 0.3], [0.16, 0.6], [0.5, 0.58], [0.95, 0.66], [1.0, 0.3]]), dark);
    const tongue = layer(0.84, 0.28, side([[0.86, 0.5], [0.72, 0.98], [0.76, 1.16], [0.9, 1.14], [1.08, 0.88], [1.4, 0.58], [1.3, 0.4]]), T.white);
    const vamp = layer(0.96, 0.5, side([[1.05, 0.3], [1.0, 0.62], [1.2, 0.64], [1.48, 0.55], [1.76, 0.5], [2.0, 0.42], [2.14, 0.27], [1.6, 0.24]]), T.white);
    [[1.4, 0.6], [1.26, 0.69], [1.12, 0.79], [0.99, 0.9]].forEach(([x, z]) => layer(0.95, 0.42, side([[x - 0.045, z + 0.02], [x, z + 0.055], [x + 0.045, z], [x, z - 0.03]], 3), T.tokens[0], { flat: true }));
    const near = layer(1.02, 0.12, side(wall), T.white, { marks: [
      // toe guard, heel counter, two bands down the side and the eyelets
      trim(side([[1.5, 0.27], [1.62, 0.39], [1.84, 0.41], [2.02, 0.37], [2.09, 0.28], [1.8, 0.26]])),
      trim(side([[0.07, 0.29], [0.03, 0.5], [0.07, 0.68], [0.24, 0.62], [0.42, 0.45], [0.5, 0.28], [0.3, 0.26]])),
      trim([[0.98, 0.84], [1.07, 0.76], [0.86, 0.3], [0.74, 0.3]].flatMap(([x, z]) => [x + 0.24, z + 0.1])),
      trim([[1.17, 0.68], [1.26, 0.61], [1.13, 0.3], [1.01, 0.3]].flatMap(([x, z]) => [x + 0.24, z + 0.1])),
    ] });
    let n = 0;
    let busy = false;
    const wear = (k) => {
      n = k % looks.length;
      const { upper, trim: t, sole: s } = looks[n];
      [far, near, vamp, heel].forEach((o) => dye(o, upper, 0.22));
      dye(tongue, upper === T.white ? T.light : T.white, 0.22);
      dye(sole, s, 0.22);
      look.trim = t;
    };
    dye(tongue, T.light, 0.01);
    return {
      show: [[0.1, 1.2, 0], [2.72, 1.0, 0], [2.6, 0.12, 0.1], [0.24, 0.5, 1.1], [1.1, 0.5, 1.38], [0, 0.3, 0.1]],
      pad: PAD,
      cap: 150,
      casts: true,
      autoplay: 0.1,
      play() {
        if (busy) return;
        busy = true;
        rock.v -= api.still() ? 0 : 90;
        all.forEach((o) => api.toss(o, 0.42, 0.62));
        after(0.26, () => wear(n + 1));
        after(0.62, () => {
          if (!api.still()) rock.v += 70;
          kick(sole, 1);
        });
        after(0.9, () => {
          busy = false;
          api.end();
        });
      },
    };
  },

  amazon(api) {
    const { T, C, tween, after, kick } = api;
    const { slab, board } = shop(api);
    const base = slab(0, 0, 3.2, 1.2, 0.1, 0.16, T.dim, { edge: C.hair });
    // the parcel something went wrong with, and what it says
    const [bx, by] = [2.5, 0.6];
    const parcel = slab(bx - 0.46, by - 0.38, 0.92, 0.76, 0.46, 0.04, T.mid, { on: base, marks: [
      { p: rect(bx - 0.08, by - 0.38, 0.16, 0.76), fill: C.night, alpha: 0.35 },
      { p: rect(bx + 0.18, by + 0.12, 0.2, 0.18, 0.02), fill: C.ink, alpha: 0.75 },
    ] });
    const says = { tick: 0, dots: [{ on: 0 }, { on: 0 }, { on: 0 }] };
    const [l, r, lo, hi] = [bx - 0.52, bx + 0.52, 0.24, 0.82];
    const bubble = board(by + 0.05, 0.1, [...rect(l, lo, r - l, hi - lo, 0.17), bx - 0.2, lo, bx - 0.12, 0.08, bx + 0.02, lo], T.white, { on: parcel, size: 0, marks: [
      ...says.dots.map((o, k) => lamp(disc(bx - 0.24 + k * 0.24, 0.53, 0.068), C.night, { get on() { return o.on * (1 - says.tick); } }, 0.9)),
      { p: [[-0.2, 0.53], [-0.13, 0.6], [-0.04, 0.5], [0.16, 0.71], [0.23, 0.64], [-0.04, 0.36]].flatMap(([x, z]) => [bx + x, z]), fill: T.tokens[2].face, get alpha() { return says.tick; } },
    ] });
    bubble.c = [bx - 0.1, by];
    // the headset
    const [cx, cz] = [0.92, 0.62];
    const arc = (q, from, to, n = 20) => Array.from({ length: n + 1 }, (_, i) => {
      const a = (from + ((to - from) * i) / n) * RAD;
      return [cx + q * Math.cos(a), cz + q * 1.04 * Math.sin(a)];
    });
    const rock = api.spring(0, 12, 0.26);
    const part = (y, deep, up3, tone, more) => {
      const o = board(y, deep, up3, tone, { on: base, rock, ...more });
      o.c = [cx, 0.62];
      return o;
    };
    part(0.7, 0.2, [...arc(0.68, 0, 180), ...arc(0.54, 180, 0)].flat(), T.white);
    part(0.68, 0.16, [...arc(0.54, 40, 140), ...arc(0.47, 140, 40)].flat(), T.tokens[3]);
    for (const s of [1, -1]) {
      const at = (w, h, off) => rect(cx + s * (0.6 + off) - w / 2, 0.56 - h / 2, w, h, Math.min(w, h) * 0.42);
      part(0.86, 0.48, at(0.3, 0.62, 0), T.mid);
      part(0.9, 0.04, at(0.17, 0.4, 0), T.light, { flat: true });
    }
    part(0.98, 0.07, [...arc(0.66, 188, 250), ...arc(0.58, 250, 188)].flat(), T.white);
    part(1.02, 0.12, rect(cx - 0.34, 0.0, 0.3, 0.15, 0.07), T.light);
    let busy = false;
    const answered = () => {
      bubble.size = 1;
      says.tick = 1;
    };
    return {
      show: [[0, 0.3, 0.1], [0.1, 1.2, 0], [3.2, 0.9, 0], [3.15, 0, 0.1], [0.92, 0.5, 1.42], [3.0, 0.6, 1.36]],
      pad: PAD,
      cap: 150,
      casts: true,
      autoplay: 0.1,
      ready: (seen) => seen && answered(),
      play() {
        if (busy) return;
        busy = true;
        tween(bubble, 'size', 0, 0.12);
        after(0.14, () => {
          says.tick = 0;
          says.dots.forEach((o) => (o.on = 0));
          kick(parcel, 7);
          tween(bubble, 'size', 1, 0.3);
        });
        says.dots.forEach((o, k) => after(0.34 + k * 0.13, () => tween(o, 'on', 1, 0.12)));
        [0.5, 0.86].forEach((t) => after(t, () => api.still() || (rock.v += 150)));
        after(1.3, () => {
          tween(says, 'tick', 1, 0.2);
          kick(parcel, 5);
        });
        after(1.55, () => {
          busy = false;
          api.end();
        });
      },
    };
  },

  triptryst(api) {
    const { solid, T, C, tween, after, kick } = api;
    const { puck, board } = shop(api);
    const isle = solid({ p: coast(1.6, 0.95, 1.62, 0.98, 0.4), h: 0.14, tone: T.dim, edge: C.hair, marks: [
      { p: rect(0.45, 1.12, 2.2, 0.36, 0.06), fill: C.night, alpha: 0.75 },
      ...[0, 1, 2, 3, 4, 5, 6].map((k) => ({ p: rect(0.6 + k * 0.28, 1.28, 0.16, 0.04), fill: C.ink, alpha: 0.6 })),
    ] });
    const tree = (x, y, s = 1) => {
      const trunk = puck(x, y, 0.045, 0.1, T.tokens[3], { on: isle, flat: true });
      puck(x, y, 0.12 * s, 0.2 * s, T.mid, { on: trunk, flat: true });
      isle.catches.push(trunk);
    };
    isle.catches = [];
    const lit = { on: 0 };
    const hotel = (x, y, w, floors) => {
      const cols = Math.round(w / 0.19);
      const pane = (i) => rect(x + 0.08 + (i % cols) * ((w - 0.08) / cols), 0.12 + Math.floor(i / cols) * 0.22, (w - 0.08) / cols - 0.07, 0.12, 0.015);
      return board(y, 0.42, rect(x, 0, w, 0.1 + floors * 0.22, 0.03), T.screen, { on: isle, edge: C.hair, marks: Array.from({ length: floors * cols }, (_, i) => [
        { p: pane(i), fill: C.ink, alpha: 0.12 },
        { p: pane(i), fill: C.light, get alpha() { return Math.min(1, Math.max(0, lit.on * floors * cols - i)); } },
      ]).flat() });
    };
    tree(2.75, 0.62);
    hotel(2.02, 0.66, 0.6, 4);
    hotel(1.46, 0.6, 0.48, 2);
    tree(1.2, 0.36, 1.1);
    tree(2.92, 0.98, 0.9);
    // the plane, seen from above, over the runway
    const half = [[0.57, 0], [0.54, 0.04], [0.43, 0.075], [0.18, 0.08], [-0.1, 0.54], [-0.23, 0.54], [-0.1, 0.08], [-0.37, 0.06], [-0.47, 0.22], [-0.56, 0.22], [-0.51, 0.045]];
    const [px, py, k, rest] = [1.25, 1.42, 1.36, 0.42];
    const plane = solid({ p: [...half, ...half.slice(1).reverse().map(([x, y]) => [x, -y])].flatMap(([x, y]) => [px + x * k, py + y * k]), h: 0.13, tone: T.white, dz: rest, marks: [
      { p: [[0.47, -0.045], [0.52, -0.02], [0.52, 0.02], [0.47, 0.045], [0.43, 0.03], [0.43, -0.03]].flatMap(([x, y]) => [px + x * k, py + y * k]), fill: C.night, alpha: 0.85 },
      ...[1, -1].map((s) => ({ p: [[-0.075, 0.47], [-0.1, 0.54], [-0.23, 0.54], [-0.2, 0.47]].flatMap(([x, y]) => [px + x * k, py + s * y * k]), fill: T.tokens[2].face })),
    ] });
    plane.c = [px, py];
    plane.air = true;
    const fin = board(py + 0.03, 0.06, [px - 0.52 * k, 0, px - 0.24 * k, 0, px - 0.45 * k, 0.36, px - 0.55 * k, 0.36], T.mid, { on: plane, g: plane, flat: true });
    fin.air = true;
    isle.catches.push(plane);
    let busy = false;
    return {
      show: [[0.02, 1.2, 0.1], [0.7, 1.85, 0], [2.3, 1.85, 0], [3.2, 0.7, 0.14], [2.5, 0.3, 1.1], [0.5, 1.95, 0.4]],
      pad: PAD,
      cap: 150,
      casts: true,
      autoplay: 0.1,
      ready: (seen) => seen && (lit.on = 1),
      play() {
        if (busy) return;
        busy = true;
        tween(lit, 'on', 0, 0.3, (t) => t);
        // off to the upper right, and in again from the lower left
        tween(plane, 'dx', 3.4, 0.85, (t) => t * t * t);
        tween(plane, 'dz', rest + 1.1, 0.85, (t) => t * t);
        after(0.95, () => {
          if (api.still()) return;
          plane.dx = -3.2;
          plane.dz = rest + 0.9;
        });
        after(1.0, () => {
          tween(plane, 'dx', 0, 1.25);
          tween(plane, 'dz', rest, 1.25);
        });
        after(1.35, () => tween(lit, 'on', 1, 0.8, (t) => t));
        after(2.25, () => {
          kick(plane, 1.5);
          busy = false;
          api.end();
        });
      },
    };
  },

  luscious(api) {
    const { solid, T, C, tween, after, kick, fly } = api;
    const { slab, puck } = shop(api);
    const [px, py] = [1.75, 0.95];
    const flame = { on: 0.35 };
    const stove = slab(0.8, 0.02, 1.9, 1.86, 0.12, 0.16, T.screen, { edge: C.hair, marks: [
      { p: disc(px, py, 0.9), stroke: C.hair },
      lamp(disc(px, py, 0.9), C.light, flame, 0.85),
    ] });
    const pan = puck(px, py, 0.8, 0.22, T.dim, { on: stove, edge: C.hair, marks: [{ p: disc(px, py, 0.71), fill: 'oklch(15% 0.014 275)' }, { p: disc(px, py, 0.6), stroke: C.hair, alpha: 0.5 }] });
    const handle = slab(0.22, py - 0.095, 0.78, 0.19, 0.09, 0.08, T.mid, { on: stove, flat: true, dz: 0.1, marks: [{ p: disc(0.35, py, 0.04), fill: C.night, alpha: 0.8 }] });
    const inPan = { on: pan, flat: true, dz: -0.1 };
    const star = (x, y, r, n = 6) => ({ p: Array.from({ length: n * 2 }, (_, i) => [x + (i % 2 ? r * 0.3 : r) * Math.cos((i * Math.PI) / n), y + (i % 2 ? r * 0.3 : r) * Math.sin((i * Math.PI) / n)]).flat(), fill: C.night, alpha: 0.55 });
    // everything is made at its own first place and then moves on by one place a toss
    const places = [[0.3, -0.24], [-0.27, -0.3], [-0.38, 0.17], [0.02, 0.37], [0.42, 0.2]].map(([x, y]) => [px + x, py + y]);
    const [a, b, c, d, e] = places;
    const egg = solid({ p: coast(a[0], a[1], 0.31, 0.28, 1.4), h: 0.045, tone: T.white, ...inPan });
    const yolk = puck(a[0] - 0.01, a[1], 0.125, 0.07, T.light, { on: egg, g: egg, flat: true });
    const tomato = puck(...b, 0.19, 0.12, T.mid, { ...inPan, marks: [{ p: disc(...b, 0.145), stroke: C.ink, alpha: 0.5 }, star(...b, 0.13)] });
    const stem = puck(...c, 0.08, 0.12, T.white, inPan);
    const cap = puck(...c, 0.18, 0.1, T.light, { on: stem, g: stem, flat: true, marks: [[-0.07, -0.05], [0.06, 0.05], [0.05, -0.09]].map(([x, y]) => ({ p: disc(c[0] + x, c[1] + y, 0.026), fill: C.night, alpha: 0.35 })) });
    const slice = puck(...d, 0.15, 0.08, T.tokens[0], { ...inPan, marks: [{ p: disc(...d, 0.11), fill: T.mid.face, alpha: 0.6 }, star(...d, 0.09)] });
    const leaf = solid({ p: curve([[-0.2, 0.03], [-0.05, -0.1], [0.12, -0.07], [0.2, 0.02], [0.08, 0.09], [-0.08, 0.1]].map(([x, y]) => [e[0] + x, e[1] + y]), 4), h: 0.05, tone: T.tokens[2], ...inPan, marks: [{ p: rect(e[0] - 0.13, e[1] - 0.008, 0.26, 0.018), fill: C.ink, alpha: 0.6 }] });
    const food = [egg, tomato, stem, slice, leaf];
    const tops = [[egg, yolk], [stem, cap]];
    food.forEach((o, i) => (o.c = [...places[i]]));
    tops.forEach(([o, t]) => (t.c = o.c));
    let turn = 0;
    let busy = false;
    return {
      show: [[0.22, py + 0.1, 0.1], [0.9, 1.88, 0], [2.7, 1.8, 0], [2.7, 0.1, 0.12], [1.3, 0.1, 0.42]],
      pad: PAD,
      cap: 150,
      casts: true,
      autoplay: 0.1,
      play() {
        if (busy) return;
        busy = true;
        turn += 1;
        tween(flame, 'on', 1, 0.2);
        kick(pan, 5);
        [pan, handle].forEach((o) => api.toss(o, 0.13, 0.34));
        food.forEach((o, i) => {
          const [x, y] = places[(i + turn) % places.length];
          after(0.1 + i * 0.045, () => fly(o, { x, y, z: 0.24 }, 0.72, 0.46 + (i % 3) * 0.1)); // 0.1 below the rim
        });
        after(1.05, () => {
          kick(pan, 4);
          tween(flame, 'on', 0.35, 0.6);
        });
        after(1.3, () => {
          busy = false;
          api.end();
        });
      },
    };
  },
};

export const createRowScene = (props) => createStage({ ...props, scenes: SCENES });
