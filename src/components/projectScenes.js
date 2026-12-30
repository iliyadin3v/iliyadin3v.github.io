// One scene for each project, about what the project is for. They stand on the project pages
// (ProjectScene.jsx) on the same stage as "What I do": built from a sketch on first view, one story,
// then still. Every story leaves something changed, so a press also shows without movement.
//   plater     a table orders, the kitchen cooks, the dish comes to the table
//   triptryst  the search fields fill in, the plane crosses to the other island, the hotel lights up
//   aura       a lap of the track fills the day's bar on the phone
//   vault      a card payment is rounded up and the change drops into the vault
//   nike       a shoe goes into its box and passes the four steps of the checkout
//   amazon     a parcel's question goes to the headset, which opens the right help topic
//   luscious   three ingredients go into the pan and the dish comes out on the plate
import { coast, curve, disc, oval, rect, smooth } from './sceneKit.js';
import { createStage } from './sceneStage.js';

const RAD = Math.PI / 180;

// Short names for the parts most scenes share
const shop = ({ solid, C, T }) => ({
  slab: (x, y, w, d, h, r, tone, more) => solid({ p: rect(x, y, w, d, r), h, tone, ...more }),
  puck: (cx, cy, r, h, tone, more) => solid({ p: disc(cx, cy, r), h, tone, ...more }),
  // an outline standing up: its front is at y, it reaches back by its depth
  board: (y, deep, up3, tone, more) => solid({ up3, y, deep, h: Math.max(...up3.filter((_, i) => i % 2)), tone, ...more }),
  screen: (x, y, w, d, marks, more) => solid({ p: rect(x, y, w, d, 0.12), h: 0.15, tone: T.screen, edge: C.hair, marks, ...more }),
  line: (x, y, w, d = 0.07, alpha = 0.5) => ({ p: rect(x, y, w, d, d / 2), fill: C.ink, alpha }),
  dark: (x, y, w, d = 0.08) => ({ p: rect(x, y, w, d, d / 2), fill: C.night, alpha: 0.8 }),
});
// A mark that is on by degrees: { on: 0 } drives its strength
const lamp = (p, fill, o, k = 1) => ({ p, fill, get alpha() { return o.on * k; } });

const SCENES = {
  plater(api) {
    const { T, C, tween, after, kick, dye, fly, place } = api;
    const { slab, puck, board, line } = shop(api);
    const floor = slab(0, 0, 5.1, 3.05, 0.1, 0.16, T.screen, { edge: C.hair });
    // the kitchen: a counter with the order screen, two burners and the pass
    const hob = { on: 0 };
    const pass = { on: 0 };
    const tickets = { on: 0 };
    const counter = slab(4.05, 0.22, 0.85, 2.6, 0.42, 0.08, T.dim, { on: floor, marks: [
      { p: disc(4.47, 1.12, 0.31), stroke: C.hair },
      lamp(disc(4.47, 1.12, 0.31), C.light, hob, 0.85),
      { p: disc(4.47, 1.76, 0.26), stroke: C.hair },
      { p: rect(4.17, 2.16, 0.61, 0.52, 0.06), fill: C.well },
      lamp(rect(4.17, 2.16, 0.61, 0.52, 0.06), C.light, pass, 0.5),
    ] });
    const orders = board(0.5, 0.08, rect(4.1, 0, 0.75, 0.52, 0.05), T.screen, { on: counter, edge: C.hair, marks: [
      ...[0, 1, 2].map((k) => ({ p: rect(4.17 + k * 0.22, 0.1, 0.17, 0.32, 0.03), fill: C.ink, alpha: 0.16 })),
      lamp(rect(4.17, 0.1, 0.17, 0.32, 0.03), C.light, tickets),
    ] });
    puck(4.47, 1.76, 0.2, 0.2, T.mid, { on: counter });
    const pan = puck(4.47, 1.12, 0.23, 0.09, T.white, { on: counter, action: 'play', marks: [{ p: disc(4.47, 1.12, 0.18), fill: C.night, alpha: 0.85 }] });
    const grip = slab(3.98, 1.085, 0.28, 0.07, 0.06, 0.03, T.white, { on: counter });
    // what cooks in the pan, until it is served
    const cook = puck(4.47, 1.12, 0.12, 0.08, T.mid, { on: pan, size: 0, flat: true });
    cook.air = true;

    // four tables, far ones first; numbered as people would count them, from the front
    const tables = [[2.78, 0.82, 3], [0.98, 0.82, 1], [2.78, 2.2, 2], [0.98, 2.2, 0]].map(([x, y, n]) => {
      const order = () => serve(n);
      const stool = (sx, sy) => puck(sx, sy, 0.13, 0.17, T.dim, { on: floor, edge: C.hair });
      stool(x + 0.6, y);
      if (y < 1.5) stool(x, y - 0.56);
      const leg = puck(x, y, 0.08, 0.26, T.dim, { on: floor, flat: true });
      const top = puck(x, y, 0.38, 0.07, T.dim, { on: leg, edge: C.hair, action: order });
      (floor.catches ||= []).push(top);
      const phone = slab(x - 0.29, y - 0.1, 0.13, 0.22, 0.03, 0.03, T.white, { on: top });
      stool(x - 0.6, y);
      if (y > 1.5) stool(x, y + 0.58);
      return { n, x, y, top, phone };
    });
    const at = (n) => tables.find((t) => t.n === n);
    const ticket = slab(0, 0, 0.22, 0.15, 0.05, 0.02, T.white, { size: 0, flat: true });
    const dish = puck(4.47, 2.42, 0.2, 0.04, T.white, { on: counter, size: 0, flat: true });
    const food = puck(4.47, 2.42, 0.12, 0.08, T.mid, { on: dish, g: dish, size: 0, flat: true });
    const plates = [dish, food];
    // both throw their shadow on whatever they fly over
    [floor, counter, ...tables.map((t) => t.top)].forEach((o) => (o.catches ||= []).push(dish, ticket));
    let last = 3;
    let busy = false;
    const seat = (t) => ({ x: t.x + 0.09, y: t.y, on: t.top });
    const serve = (n) => {
      if (busy) return kick(at(n).top, 5);
      const t = at(n);
      const old = at(last);
      busy = true;
      kick(t.top, 6);
      dye(old.top, T.dim, 0.25);
      plates.forEach((o) => tween(o, 'size', 0, 0.16));
      dye(t.phone, T.light, 0.15);
      // the order goes to the kitchen screen
      after(0.2, () => {
        place(ticket, { x: t.x - 0.22, y: t.y, on: t.top });
        tween(ticket, 'size', 1, 0.16);
      });
      after(0.42, () => fly(ticket, { x: 4.4, y: 0.5, z: 0.98 }, 0.7, 0.5));
      after(1.12, () => {
        tween(ticket, 'size', 0, 0.12);
        tween(tickets, 'on', 1, 0.15);
        tween(hob, 'on', 1, 0.25);
        kick(orders, 2);
        place(cook, { x: 4.47, y: 1.12, on: pan });
        tween(cook, 'size', 1, 0.2);
      });
      [1.4, 1.75].forEach((s) => after(s, () => [pan, grip].forEach((o) => api.toss(o, 0.14, 0.26))));
      after(2.1, () => {
        tween(hob, 'on', 0, 0.3);
        tween(tickets, 'on', 0, 0.2);
        tween(pass, 'on', 1, 0.15);
        place(dish, { x: 4.47, y: 2.42, on: counter });
        tween(dish, 'size', 1, 0.2);
      });
      // out of the pan and onto the plate
      after(2.25, () => fly(cook, { x: 4.47, y: 2.42, z: 0.56 }, 0.36, 0.3));
      after(2.61, () => {
        cook.size = 0;
        food.size = 1;
        kick(dish, 5);
      });
      after(2.8, () => {
        tween(pass, 'on', 0, 0.3);
        fly(dish, seat(t), 0.8, 0.55);
      });
      after(3.6, () => {
        dye(t.top, T.light, 0.25);
        dye(t.phone, T.white, 0.2);
        kick(t.top, 6);
        last = n;
        busy = false;
        api.end(n);
      });
    };
    return {
      show: [[0, 0, 0.1], [0, 3.05, 0], [5.1, 3.05, 0], [5.1, 0, 0.1], [4.1, 0.42, 1.06], [4.85, 0.42, 1.06]],
      cap: 150,
      casts: true,
      autoplay: 0.2,
      ready(seen) {
        if (!seen) return;
        plates.forEach((o) => (o.size = 1));
        place(dish, seat(at(last)));
        dye(at(last).top, T.light, 0.1);
      },
      play: () => serve((last + 1) % 4),
    };
  },

  triptryst(api) {
    const { solid, T, C, tween, after, kick, dye } = api;
    const { slab, puck, board, line } = shop(api);
    const lane = 1.32;
    const strip = (x) => [
      { p: rect(x, lane - 0.17, 1.5, 0.34, 0.05), fill: C.night, alpha: 0.75 },
      ...[0, 1, 2, 3, 4].map((k) => ({ p: rect(x + 0.13 + k * 0.27, lane - 0.018, 0.15, 0.036), fill: C.ink, alpha: 0.6 })),
    ];
    const isle = (cx, cy, rx, ry, seed, x) => solid({ p: coast(cx, cy, rx, ry, seed), h: 0.15, tone: T.dim, edge: C.hair, marks: strip(x) });
    const tree = (x, y, on) => puck(x, y, 0.1, 0.24, T.mid, { on, action: (o) => kick(o, 9) });
    // a hotel with windows that come on one after another
    const hotel = (x, y, w, floors, on) => {
      const cols = Math.round(w / 0.2);
      const lit = { on: 0 };
      const all = floors * cols;
      const pane = (i) => rect(x + 0.09 + (i % cols) * ((w - 0.07) / cols), 0.16 + Math.floor(i / cols) * 0.23, (w - 0.07) / cols - 0.06, 0.12, 0.015);
      const o = board(y, 0.42, rect(x, 0, w, 0.12 + floors * 0.23, 0.03), T.screen, { on, edge: C.hair, action: () => lights(o, lit.want ? 0 : 1), marks: Array.from({ length: all }, (_, i) => [
        { p: pane(i), fill: C.ink, alpha: 0.12 },
        { p: pane(i), fill: C.light, get alpha() { return Math.min(1, Math.max(0, lit.on * all - i)); } },
      ]).flat() });
      o.lit = lit;
      return o;
    };
    const lights = (o, to) => {
      o.lit.want = to;
      tween(o.lit, 'on', to, to ? 0.7 : 0.3, (t) => t);
    };
    const east = isle(4.6, 1.1, 1.18, 1.05, 0.4, 3.95);
    tree(5.42, 0.86, east);
    const grand = hotel(4.35, 0.7, 0.84, 4, east);
    tree(4.12, 0.72, east);
    // clear of the plane as it turns on the runway
    tree(5.3, 1.6, east);
    tree(3.72, 1.5, east);
    const west = isle(1.1, 1.15, 1.18, 1.02, 2.6, 0.35);
    const inn = hotel(0.95, 0.7, 0.66, 2, west);
    tree(0.72, 0.62, west);
    tree(1.75, 1.65, west);
    // the search bar: where from, where to, when, who
    const bar = slab(0.95, 2.72, 3.75, 0.5, 0.13, 0.12, T.screen, { edge: C.hair });
    const fields = [3, 2, 1, 0]
      .map((k) => slab(1.05 + k * 0.76, 2.82, 0.68, 0.3, 0.05, 0.06, T.dim, { on: bar, action: 'play', marks: [line(1.13 + k * 0.76, 2.935, [0.36, 0.42, 0.3, 0.2][k], 0.07, 0.75)] }))
      .reverse();
    const go = slab(4.12, 2.82, 0.48, 0.3, 0.09, 0.06, T.light, { on: bar, action: 'play', marks: [{ p: rect(4.24, 2.935, 0.24, 0.07, 0.035), fill: C.night, alpha: 0.85 }] });
    // the plane, seen from above, nose along the lane
    const half = [[0.57, 0], [0.53, 0.04], [0.42, 0.075], [0.17, 0.08], [-0.1, 0.54], [-0.23, 0.54], [-0.11, 0.08], [-0.37, 0.06], [-0.47, 0.22], [-0.56, 0.22], [-0.51, 0.045]];
    const [px, py] = [1.05, lane];
    const outline = [...half, ...half.slice(1).reverse().map(([x, y]) => [x, -y])].flatMap(([x, y]) => [px + x, py + y]);
    const plane = solid({ p: outline, h: 0.1, tone: T.white, dz: 0.19, action: 'play' });
    plane.c = [px, py];
    const fin = board(py + 0.025, 0.05, [px - 0.52, 0, px - 0.28, 0, px - 0.46, 0.26, px - 0.55, 0.26], T.light, { on: plane, g: plane });
    [east, west, bar].forEach((o) => (o.catches ||= []).push(plane));
    const span = 4.62 - px;
    let there = false;
    let busy = false;
    return {
      show: [[0, 1.2, 0.15], [0.95, 3.22, 0], [4.7, 3.22, 0], [5.8, 1.1, 0.15], [4.35, 0.28, 1.22], [5.19, 0.28, 1.22], [0.2, 0.5, 0.15]],
      cap: 150,
      casts: true,
      autoplay: 0.2,
      ready(seen) {
        if (!seen) return;
        there = true;
        plane.dx = span;
        grand.lit.on = grand.lit.want = 1;
        fields.forEach((f) => dye(f, T.mid, 0.1));
      },
      play() {
        kick(go, 9);
        if (busy) return;
        busy = true;
        const [from, to] = there ? [grand, inn] : [inn, grand];
        const back = there;
        fields.forEach((f, i) => {
          dye(f, T.dim, 0.12);
          after(0.18 + i * 0.16, () => (dye(f, T.mid, 0.15), kick(f, 6)));
        });
        // it always leaves nose first: turned round on the ground, then away
        plane.turn = back ? 0 : plane.turn;
        after(0.75, () => tween(plane, 'turn', back ? 180 : 0, plane.turn === (back ? 180 : 0) ? 0.01 : 0.5, smooth));
        const t0 = plane.turn === (back ? 180 : 0) ? 0.85 : 1.25;
        after(t0, () => {
          lights(from, 0);
          plane.air = true;
          tween(plane, 'dx', back ? 0 : span, 2.1, (t) => t * t * (3 - 2 * t));
          tween(plane, 'dz', 1.15, 0.95, smooth);
        });
        after(t0 + 1.15, () => tween(plane, 'dz', 0.19, 0.9, smooth));
        after(t0 + 2.1, () => {
          plane.air = false;
          kick(plane, 3);
          there = !there;
          lights(to, 1);
        });
        after(t0 + 2.5, () => {
          busy = false;
          api.end(there ? 0 : 1);
        });
      },
    };
  },

  aura(api) {
    const { solid, T, C, tween, after, kick, dye, fly } = api;
    const { slab, puck, board, screen, line } = shop(api);
    // the phone: how you feel, and the week
    const [sx, sy] = [4.0, 0.25];
    const phone = screen(sx, sy, 1.35, 2.65, [line(sx + 0.17, sy + 0.18, 0.5, 0.08, 0.85), line(sx + 0.17, sy + 1.2, 0.62, 0.07, 0.6), line(sx + 0.17, sy + 1.35, 0.4, 0.06, 0.3)]);
    const mood = { smile: 1 };
    const [mx, my] = [sx + 0.67, sy + 0.74];
    const mouth = () => {
      const top = Array.from({ length: 9 }, (_, i) => -0.13 + (i * 0.26) / 8);
      const y = (x) => my + 0.06 + mood.smile * (0.08 - x * x * 4.8);
      return [...top.flatMap((x) => [mx + x, y(x)]), ...top.reverse().flatMap((x) => [mx + x, y(x) + 0.035])];
    };
    const face = puck(mx, my, 0.29, 0.1, T.light, { on: phone, action: (o) => (kick(o, 8), tween(mood, 'smile', mood.smile > 0.5 ? -0.6 : 1, 0.3)), marks: [
      { p: disc(mx - 0.1, my - 0.07, 0.032), fill: C.night, alpha: 0.9 },
      { p: disc(mx + 0.1, my - 0.07, 0.032), fill: C.night, alpha: 0.9 },
      { get p() { return mouth(); }, fill: C.night, alpha: 0.9 },
    ] });
    const goal = [0.3, 0.44, 0.24, 0.38, 0.52, 0.34, 0.46];
    const bars = [6, 5, 4, 3, 2, 1, 0]
      .map((k) => slab(sx + 0.17 + k * 0.148, sy + 2.28, 0.108, 0.14, goal[k], 0.03, T.mid, { on: phone, grow: 0.08, action: (o) => kick(o, 6) }))
      .reverse();

    // the track, with the lap that lights up behind the runner
    const [tw, td, lane] = [3.55, 2.3, 0.27];
    const ty = 0.45;
    const track = solid({ p: oval(0, ty, tw, td), h: 0.1, tone: T.dim, edge: C.hair, marks: [] });
    const r = td / 2 - lane;
    const flat = tw - td;
    const round = Math.PI * r;
    const whole = 2 * flat + 2 * round;
    // a point on the lane, from the middle of the near side, anticlockwise as on a real track
    const spot = (u, out = 0) => {
      const q = r + out;
      let d = (((u % 1) + 1) % 1) * whole;
      const [l, m, cy] = [td / 2, td / 2 + flat, ty + td / 2];
      if (d < flat / 2) return [l + flat / 2 + d, cy + q];
      d -= flat / 2;
      if (d < round) return [m + q * Math.sin(d / r), cy + q * Math.cos(d / r)];
      d -= round;
      if (d < flat) return [m - d, cy - q];
      d -= flat;
      if (d < round) return [l - q * Math.sin(d / r), cy - q * Math.cos(d / r)];
      return [l + d - round, cy + q];
    };
    const run = { u: 0, trail: 0, step: 0 };
    track.marks.push(
      { p: oval(2 * lane, ty + 2 * lane, tw - 4 * lane, td - 4 * lane), fill: C.night, alpha: 0.6 },
      { p: oval(2 * lane, ty + 2 * lane, tw - 4 * lane, td - 4 * lane), stroke: C.hair },
      { p: oval(lane, ty + lane, tw - 2 * lane, td - 2 * lane), stroke: C.hair, alpha: 0.6 },
      {
        // one band from the start to the runner
        get p() {
          const n = Math.max(1, Math.ceil(run.u * 64));
          const us = Array.from({ length: n + 1 }, (_, i) => (run.u * i) / n);
          return [...us.flatMap((u) => spot(u, -0.045)), ...us.reverse().flatMap((u) => spot(u, 0.045))];
        },
        fill: C.light,
        get alpha() { return run.u > 0.002 ? run.trail : 0; },
      },
    );
    // a dumbbell in the middle, far end first: it lies along the track
    const [bx, by, bz] = [tw / 2, ty + td / 2 - 0.13, 0.27];
    const plate = (x, w, h, deep, tone) => board(by + deep / 2, deep, rect(bx + x - w / 2, bz - h / 2, w, h, Math.min(w, h) * 0.34), tone, { on: track, action: () => heave() });
    const bell = [plate(0.52, 0.12, 0.34, 0.34, T.mid), plate(0.37, 0.16, 0.54, 0.5, T.white), plate(0, 0.6, 0.11, 0.11, T.light), plate(-0.37, 0.16, 0.54, 0.5, T.white), plate(-0.52, 0.12, 0.34, 0.34, T.mid)];
    const heave = () => bell.forEach((o) => api.toss(o, 0.45, 0.62));
    const [x0, y0] = spot(0);
    const stride = () => {
      const [x, y] = spot(run.u);
      return [x - x0, y - y0, run.step * 0.07 * Math.abs(Math.sin(run.u * 44))];
    };
    const legs = puck(x0, y0, 0.11, 0.27, T.light, { on: track, follow: stride, behind: () => (spot(run.u)[1] < ty + td / 2 ? bell[0] : null) });
    puck(x0, y0, 0.085, 0.15, T.white, { on: legs, g: legs, flat: true, behind: () => (spot(run.u)[1] < ty + td / 2 ? bell[0] : null) });
    let day = 0;
    let busy = false;
    const fill = (k) => bars.forEach((o, i) => ((o.grow = i <= k ? 1 : 0.08), dye(o, i === k ? T.light : T.mid, 0.1)));
    return {
      show: [[0, 1.4, 0.1], [0.4, 2.75, 0], [sx, 2.9, 0], [sx + 1.35, 2.9, 0], [sx + 1.35, 0.25, 0.25], [3.4, 0.6, 0.1]],
      cap: 150,
      casts: true,
      autoplay: 0.2,
      up: () => bars.forEach((o, i) => i < day && tween(o, 'grow', 1, 0.4 + i * 0.05)),
      ready(seen) {
        if (seen) fill(day);
        else day = -1;
      },
      play() {
        if (busy) return kick(legs, 4);
        busy = true;
        day += 1;
        if (day > 6) {
          day = 0;
          bars.forEach((o) => tween(o, 'grow', 0.08, 0.3));
        }
        const today = bars[day];
        bars.forEach((o) => o !== today && dye(o, T.mid, 0.3));
        dye(today, T.light, 0.2);
        tween(mood, 'smile', 0, 0.3);
        dye(face, T.mid, 0.3);
        run.u = 0;
        run.trail = 1;
        tween(run, 'step', 1, 0.3);
        tween(run, 'u', 1, 3, (t) => t + (Math.sin(2 * Math.PI * (t - 0.5)) / (2 * Math.PI)) * 0.55);
        after(0.25, () => tween(today, 'grow', 1, 2.6, (t) => t));
        after(2.7, () => tween(run, 'step', 0, 0.3));
        after(3, () => {
          tween(run, 'trail', 0, 0.6);
          tween(mood, 'smile', 1, 0.35);
          dye(face, T.light, 0.25);
          kick(face, 7);
          kick(phone, 1.6);
          busy = false;
          api.end();
        });
      },
    };
  },

  vault(api) {
    const { solid, T, C, tween, after, kick, dye, fly, place } = api;
    const { slab, puck, board, screen, line, dark } = shop(api);
    // the vault: its body, a door with five lamps, and the wheel
    const [vx, vy, vw, vh] = [2.85, 1.25, 1.85, 1.5];
    const level = [0, 1, 2, 3, 4].map(() => ({ on: 0 }));
    const body = board(vy, 1.05, rect(vx, 0, vw, vh, 0.09), T.screen, { edge: C.hair });
    const slot = slab(vx + 0.62, vy - 0.62, 0.6, 0.16, 0.03, 0.03, T.light, { on: body, flat: true, marks: [{ p: rect(vx + 0.68, vy - 0.575, 0.48, 0.07, 0.03), fill: C.night, alpha: 0.9 }] });
    const door = board(vy + 0.09, 0.09, rect(vx + 0.16, 0.14, vw - 0.32, vh - 0.28, 0.07), T.dim, { edge: C.hair, marks: level.flatMap((o, k) => {
      const p = rect(vx + 0.32 + k * 0.26, 0.25, 0.18, 0.09, 0.03);
      return [{ p, fill: C.ink, alpha: 0.14 }, lamp(p, C.light, o)];
    }) });
    const [cx, cz, cr] = [vx + vw / 2, 0.87, 0.36];
    const wheel = { a: 0 };
    const spin = (o) => {
      wheel.to = (wheel.to || 0) + 90;
      tween(wheel, 'a', wheel.to, 0.7);
      kick(o || dial, 3);
    };
    const spoke = (k) => ({
      get p() {
        const a = (wheel.a + k * 45) * RAD;
        const [c, s, l, w] = [Math.cos(a), Math.sin(a), 0.26, 0.026];
        return [[-l, -w], [l, -w], [l, w], [-l, w]].flatMap(([x, z]) => [cx + x * c - z * s, cz + x * s + z * c]);
      },
      fill: C.night,
      alpha: 0.8,
    });
    const dial = board(vy + 0.24, 0.15, disc(cx, cz, cr), T.light, { action: spin, marks: [0, 1, 2, 3].map(spoke) });
    board(vy + 0.275, 0.035, disc(cx, cz, 0.1), T.white, { on: dial, g: dial, flat: true, action: () => spin(), h: 0 }).on = null;

    // the phone that pays, the card, and some coins already saved
    const pay = { on: 0 };
    const phone = screen(0, 0.85, 1.25, 2.25, [
      line(0.16, 1.03, 0.55, 0.09, 0.85),
      line(0.16, 2.35, 0.93, 0.07, 0.5),
      line(0.16, 2.51, 0.62, 0.06, 0.3),
      { p: disc(0.625, 1.72, 0.36), stroke: C.hair },
      lamp(disc(0.625, 1.72, 0.36), C.light, pay, 0.55),
      { p: disc(0.625, 1.72, 0.2), stroke: C.hair },
    ]);
    const home = { x: 2.12, y: 2.55 };
    const card = slab(home.x - 0.5, home.y - 0.32, 1.0, 0.64, 0.06, 0.07, T.light, { action: 'play', marks: [
      { p: rect(home.x - 0.38, home.y - 0.2, 0.2, 0.15, 0.03), fill: C.night, alpha: 0.7 },
      dark(home.x - 0.38, home.y + 0.1, 0.5, 0.07),
      { p: disc(home.x + 0.3, home.y + 0.13, 0.08), fill: C.night, alpha: 0.45 },
    ] });
    const pile = (x, y, tones) => {
      let under = null;
      const all = tones.map((t) => (under = puck(x, y, 0.2, 0.08, t, { on: under, action: () => api.toss(all.at(-1), 0.4, 0.5), marks: [{ p: disc(x, y, 0.13), stroke: C.night, alpha: 0.35 }] })));
      return all;
    };
    pile(4.0, 2.28, [T.mid, T.light, T.white]);
    pile(3.4, 2.62, [T.light, T.mid]);
    // the change: a coin on its edge, which sinks into the slot
    const sink = { by: 0 };
    const edge = (r) => disc(0.625, 0.18, r).map((v, i) => (i % 2 ? Math.max(0, v - sink.by) : v));
    const coin = board(1.745, 0.05, disc(0.625, 0.18, 0.18), T.white, { size: 0, marks: [{ get p() { return edge(0.12); }, stroke: C.night, alpha: 0.4 }] });
    Object.defineProperty(coin, 'up3', { get: () => edge(0.18) });
    (phone.catches ||= []).push(coin);
    let saved = 2;
    let busy = false;
    return {
      show: [[0, 0.85, 0.15], [0, 3.1, 0], [3.4, 2.9, 0], [vx + vw, 1.5, 0], [vx, 0.2, vh], [vx + vw, 0.2, vh]],
      cap: 150,
      casts: true,
      autoplay: 0.2,
      ready(seen) {
        level.forEach((o, k) => tween(o, 'on', k < saved + (seen ? 1 : 0) ? 1 : 0, 0.3));
        if (seen) saved += 1;
      },
      play() {
        if (busy) return kick(card, 6);
        busy = true;
        // a full row starts over with this payment
        if (saved >= 5) {
          saved = 0;
          level.forEach((o) => tween(o, 'on', 0, 0.3));
        }
        // pay by card
        fly(card, { x: 0.7, y: 1.8, z: 0.36 }, 0.5, 0.25);
        card.air = true;
        after(0.5, () => {
          tween(pay, 'on', 1, 0.12);
          kick(phone, 3);
        });
        after(0.72, () => fly(card, home, 0.55, 0.2));
        after(1.27, () => {
          card.air = false;
          kick(card, 4);
        });
        // the change comes out of the phone and goes into the vault
        after(1.0, () => {
          sink.by = 0;
          place(coin, { x: 0.625, y: 1.72, on: phone });
          tween(coin, 'size', 1, 0.18);
        });
        after(1.35, () => {
          tween(pay, 'on', 0, 0.4);
          fly(coin, { x: vx + 0.92, y: vy - 0.54, z: vh + 0.03 }, 0.8, 0.55);
        });
        after(2.15, () => {
          coin.air = true;
          tween(sink, 'by', 0.36, 0.24, (t) => t * t);
          kick(slot, 6);
        });
        after(2.39, () => {
          coin.size = 0;
          spin();
        });
        after(2.55, () => {
          saved += 1;
          level.forEach((o, k) => tween(o, 'on', k < saved ? 1 : 0, 0.25));
          coin.air = false;
          busy = false;
          api.end();
        });
      },
    };
  },

  nike(api) {
    const { solid, T, C, tween, after, kick, dye, fly, place } = api;
    const { slab, line, dark } = shop(api);
    // the way to a paid order: a place for the box, then the four steps
    const way = slab(0, 0.35, 5.35, 1.05, 0.12, 0.12, T.screen, { edge: C.hair, marks: [{ p: rect(0.12, 0.47, 1.16, 0.81, 0.07), fill: C.well }] });
    const steps = [3, 2, 1, 0]
      .map((k) => slab(1.44 + k * 0.96, 0.47, 0.86, 0.81, 0.05, 0.07, T.dim, { on: way, action: (o) => kick(o, 6), marks: [line(1.54 + k * 0.96, 1.12, [0.5, 0.42, 0.36, 0.46][k], 0.06, 0.7)] }))
      .reverse();
    const lid = { open: 1, paid: 0 };
    const bx = 0.7;
    const by = 0.875;
    const box = slab(bx - 0.5, by - 0.29, 1.0, 0.58, 0.34, 0.04, T.mid, { on: way, action: 'play', marks: [{ p: rect(bx - 0.45, by - 0.24, 0.9, 0.48, 0.03), fill: C.night, get alpha() { return 0.9 * lid.open; } }] });
    const cover = slab(bx - 0.53, by - 0.32, 1.06, 0.64, 0.11, 0.05, T.light, { on: box, g: box, size: 0, flat: true, marks: [
      { p: [[-0.13, 0.0], [-0.08, -0.06], [-0.02, 0.01], [0.12, -0.14], [0.17, -0.08], [-0.02, 0.12]].flatMap(([x, y]) => [bx + x, by + y]), fill: C.night, get alpha() { return lid.paid; } },
    ] });
    // two ways in, the same size
    const [ky, kw] = [2.15, 1.12];
    const guest = slab(3.2, ky, kw, 0.46, 0.15, 0.09, T.screen, { edge: C.hair, action: () => go(true), marks: [line(3.45, ky + 0.19, 0.62, 0.08, 0.9)] });
    const member = slab(1.92, ky, kw, 0.46, 0.15, 0.09, T.white, { action: () => go(false), marks: [dark(2.12, ky + 0.19, 0.72)] });
    // the shoe on its stand
    const stand = slab(0.02, 1.95, 1.4, 0.92, 0.12, 0.1, T.dim, { edge: C.hair });
    // built in layers from above, toe to the right: the sole, the upper, the collar with its opening
    const [hx, hy] = [0.72, 2.41];
    const shoe = (pts) => curve(pts.map(([x, y]) => [hx + x, hy + y]), 6);
    const print = [[-0.56, 0], [-0.5, -0.17], [-0.28, -0.2], [0.0, -0.17], [0.28, -0.23], [0.5, -0.18], [0.59, 0.0], [0.5, 0.17], [0.26, 0.21], [0.0, 0.19], [-0.28, 0.2], [-0.5, 0.17]];
    const colours = [T.light, T.mid, T.tokens[0]];
    const hop = () => pair.forEach((o) => api.toss(o, 0.4, 0.5));
    const sole = solid({ p: shoe(print), h: 0.1, tone: T.white, on: stand, action: hop });
    const upper = solid({ p: shoe(print.map(([x, y]) => [x * 0.93 - 0.01, y * 0.86])), h: 0.13, tone: T.light, on: sole, g: sole, flat: true, action: hop, marks: [
      { p: shoe([[0.33, -0.17], [0.4, 0.0], [0.33, 0.16], [0.3, 0.16], [0.36, 0.0], [0.3, -0.17]]), fill: C.night, alpha: 0.3 },
      ...[0.06, 0.15, 0.24].map((x) => ({ p: rect(hx + x, hy - 0.1, 0.045, 0.2, 0.02), fill: C.night, alpha: 0.75 })),
    ] });
    const collar = solid({ p: shoe([[-0.52, 0], [-0.46, -0.14], [-0.26, -0.165], [-0.06, -0.13], [0.03, 0.0], [-0.06, 0.13], [-0.26, 0.165], [-0.46, 0.14]]), h: 0.15, tone: T.light, on: upper, g: sole, flat: true, action: hop, marks: [
      { p: shoe([[-0.43, 0], [-0.39, -0.09], [-0.24, -0.11], [-0.09, -0.08], [-0.04, 0.0], [-0.09, 0.08], [-0.24, 0.11], [-0.39, 0.09]]), fill: C.night, alpha: 0.9 },
    ] });
    const pair = [sole];
    const layers = [sole, upper, collar];
    upper.c = collar.c = sole.c; // they shrink and grow as one
    let boxed = false;
    let fresh = true; // the first box stands open and empty already
    layers.forEach((o) => (o.behind = () => (boxed ? cover : null)));
    box.catches = [sole];
    way.catches = [];
    let n = 0;
    let busy = false;
    const choose = (asGuest) => {
      guest.down = asGuest ? 0.6 : 0;
      member.down = asGuest ? 0 : 0.6;
    };
    const go = (asGuest) => {
      if (busy) return kick(asGuest ? guest : member, 5);
      busy = true;
      choose(asGuest);
      steps.forEach((o) => dye(o, T.dim, 0.2));
      // the last order leaves; an empty box takes its place
      const s = fresh ? -0.33 : 0;
      if (!fresh) {
        [box, cover].forEach((o) => tween(o, 'size', 0, 0.15));
        after(0.18, () => {
          place(box, { x: bx, y: by, on: way });
          lid.open = 1;
          lid.paid = 0;
          tween(box, 'size', 1, 0.2);
        });
      }
      fresh = false;
      // small enough for the box by the time it gets there, then down into it
      after(0.45 + s, () => {
        pair.forEach((o) => fly(o, { x: bx, y: by, on: box }, 0.6, 0.62));
        layers.forEach((o) => tween(o, 'size', 0.74, 0.6, (t) => t));
      });
      after(1.05 + s, () => {
        boxed = true;
        layers.forEach((o) => tween(o, 'grow', 0.2, 0.2, smooth));
        kick(box, 5);
      });
      after(1.22 + s, () => {
        cover.dz = 0.5;
        cover.size = 0.86;
        tween(cover, 'size', 1, 0.14);
        tween(cover, 'dz', 0, 0.28, (t) => t * t);
      });
      after(1.5 + s, () => {
        layers.forEach((o) => (o.size = 0));
        lid.open = 0;
        kick(box, 6);
      });
      steps.forEach((o, k) => {
        after(1.6 + s + k * 0.52, () => fly(box, { x: 1.87 + k * 0.96, y: by, on: way }, 0.36));
        after(1.85 + s + k * 0.52, () => (dye(o, T.light, 0.2), kick(o, 5)));
      });
      after(3.6 + s, () => {
        tween(lid, 'paid', 0.9, 0.2);
        kick(box, 4);
        // the next pair, in another colour
        n = (n + 1) % colours.length;
        pair.forEach((o) => {
          place(o, { x: o.c[0], y: o.c[1], on: stand });
        });
        boxed = false;
        layers.forEach((o) => {
          o.grow = 1;
          tween(o, 'size', 1, 0.3);
        });
        [upper, collar].forEach((o) => (o.tones = [{ tone: colours[n], mix: 1 }]));
      });
      after(3.85 + s, () => {
        busy = false;
        api.end(asGuest ? 0 : 1);
      });
    };
    return {
      show: [[0, 0.35, 0.46], [0.02, 2.87, 0], [4.3, 2.61, 0], [5.35, 1.4, 0], [5.35, 0.35, 0.3]],
      cap: 150,
      casts: true,
      autoplay: 0.2,
      ready(seen) {
        if (!seen) return;
        fresh = false;
        choose(true);
        cover.size = 1;
        lid.open = 0;
        lid.paid = 0.9;
        place(box, { x: 4.75, y: by, on: way });
        steps.forEach((o) => dye(o, T.light, 0.1));
      },
      play: () => go(true),
    };
  },

  amazon(api) {
    const { solid, T, C, tween, after, kick, dye, fly, place } = api;
    const { slab, puck, board, screen, line, dark } = shop(api);
    // the headset, on its stand
    const plinth = slab(4.05, 0.35, 1.6, 0.72, 0.12, 0.1, T.dim, { edge: C.hair });
    const [cx, cz] = [4.85, 0.62];
    const arc = (r, from, to, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
      const a = (from + ((to - from) * i) / n) * RAD;
      return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
    });
    const rock = api.spring(0, 12, 0.28);
    const ringing = () => (rock.v += 150);
    const part = (y, deep, up3, tone, more) => {
      const o = board(y, deep, up3, tone, { on: plinth, rock, action: ringing, ...more });
      o.c = [cx, y - deep / 2];
      return o;
    };
    part(0.78, 0.16, [...arc(0.6, 0, 180), ...arc(0.47, 180, 0)].flat(), T.white, { reach: [...arc(0.6, 0, 180), [cx - 0.6, 0.2], [cx + 0.6, 0.2]].flat() });
    part(0.87, 0.34, rect(cx + 0.38, 0.28, 0.27, 0.52, 0.12), T.mid);
    part(0.87, 0.34, rect(cx - 0.65, 0.28, 0.27, 0.52, 0.12), T.mid);
    part(0.93, 0.06, [...arc(0.6, 184, 246), ...arc(0.53, 246, 184)].flat(), T.white);
    part(0.96, 0.1, rect(cx - 0.32, 0.03, 0.24, 0.13, 0.06), T.light);

    // the page: header with the search bar and the new icon, help topics below
    const page = screen(0, 0.5, 3.85, 2.55, [line(0.18, 0.79, 0.4, 0.1, 0.85), line(3.42, 0.8, 0.26, 0.08, 0.5), { p: rect(0.14, 1.12, 3.57, 0.012), fill: C.ink, alpha: 0.3 }]);
    const key = slab(2.92, 0.66, 0.36, 0.36, 0.13, 0.08, T.light, { on: page, action: 'play', marks: [
      { p: [...Array.from({ length: 11 }, (_, i) => [0.115 * Math.cos(Math.PI + (i * Math.PI) / 10), 0.115 * Math.sin(Math.PI + (i * Math.PI) / 10)]), ...Array.from({ length: 11 }, (_, i) => [0.08 * Math.cos((-i * Math.PI) / 10), 0.08 * Math.sin((-i * Math.PI) / 10)])].flatMap(([x, y]) => [3.1 + x, 0.85 + y]), fill: C.night, alpha: 0.9 },
      { p: rect(2.975, 0.84, 0.06, 0.1, 0.025), fill: C.night, alpha: 0.9 },
      { p: rect(3.165, 0.84, 0.06, 0.1, 0.025), fill: C.night, alpha: 0.9 },
    ] });
    slab(0.76, 0.69, 2.02, 0.3, 0.05, 0.07, T.dim, { on: page, marks: [line(0.88, 0.805, 0.9, 0.07, 0.45)] });
    const topics = [2, 1, 0].flatMap((c) => [0, 1, 2].map((r) => ({ c, r }))).sort((a, b) => a.r - b.r || b.c - a.c).map(({ c, r }) => {
      const [x, y] = [0.18 + c * 1.18, 1.28 + r * 0.56];
      const i = r * 3 + c;
      return { i, c, r, x: x + 0.555, y: y + 0.22, o: slab(x, y, 1.11, 0.45, 0.07, 0.06, T.dim, { on: page, action: () => open(i), marks: [line(x + 0.12, y + 0.13, [0.6, 0.5, 0.68][(c + r) % 3], 0.07, 0.75), line(x + 0.12, y + 0.26, 0.42, 0.05, 0.35)] }) };
    });
    const wave = (t) => 0.02 + Math.hypot(t.x - 3.1, t.y - 0.84) * 0.12;
    const topic = (i) => topics.find((t) => t.i === i);
    // the parcel something went wrong with
    const [bx, by] = [4.8, 2.42];
    const tape = { on: 0 };
    const parcel = slab(bx - 0.46, by - 0.42, 0.92, 0.84, 0.52, 0.04, T.mid, { action: 'play', marks: [
      { p: rect(bx - 0.08, by - 0.42, 0.16, 0.84), fill: C.night, alpha: 0.35 },
      { p: rect(bx + 0.16, by + 0.12, 0.22, 0.2, 0.02), fill: C.ink, alpha: 0.75 },
      { p: [[-0.2, 0.0], [-0.13, -0.08], [-0.04, 0.02], [0.15, -0.2], [0.22, -0.13], [-0.04, 0.16]].flatMap(([x, y]) => [bx + x, by - 0.05 + y]), fill: C.ink, get alpha() { return tape.on; } },
    ] });
    const note = puck(bx, by, 0.16, 0.08, T.white, { size: 0, flat: true, marks: [{ p: disc(bx - 0.06, by, 0.022), fill: C.night }, { p: disc(bx, by, 0.022), fill: C.night }, { p: disc(bx + 0.06, by, 0.022), fill: C.night }] });
    const order = [0, 4, 2, 7, 5, 3, 8, 1, 6];
    let turn = 0;
    let opened = 0;
    let busy = false;
    const open = (i) => {
      topics.forEach((t) => dye(t.o, t.i === i ? T.light : T.dim, 0.22));
      kick(topic(i).o, 7);
      opened = i;
    };
    return {
      show: [[0, 0.5, 0.15], [0, 3.05, 0], [3.85, 3.05, 0], [5.26, 2.84, 0], [4.34, 2.84, 0], [5.65, 0.7, 0.1], [4.5, 0.7, 1.3], [5.2, 0.7, 1.34]],
      cap: 150,
      casts: true,
      autoplay: 0.2,
      ready(seen) {
        if (!seen) return;
        open(order[turn++]);
        tape.on = 1;
      },
      play() {
        if (busy) return kick(parcel, 4);
        busy = true;
        const next = topic(order[turn++ % 9]);
        tween(tape, 'on', 0, 0.15);
        dye(topic(opened).o, T.dim, 0.2);
        kick(parcel, 6);
        after(0.15, () => {
          place(note, { x: bx, y: by, on: parcel });
          tween(note, 'size', 1, 0.16);
        });
        after(0.4, () => fly(note, { x: 3.1, y: 0.84, on: key }, 0.72, 0.22));
        after(1.12, () => {
          tween(note, 'size', 0, 0.14);
          kick(key, 10);
          if (!api.still()) ringing();
          // the help page opens outwards from the icon
          topics.forEach((t) => after(wave(t), () => api.toss(t.o, 0.12, 0.34)));
        });
        const at = 1.12 + wave(next) + 0.2;
        after(at, () => open(next.i));
        after(at + 0.22, () => {
          place(note, { x: next.x, y: next.y, on: next.o });
          tween(note, 'size', 1, 0.16);
        });
        after(at + 0.45, () => fly(note, { x: bx, y: by, on: parcel }, 0.7, 0.4));
        after(at + 1.15, () => {
          tween(note, 'size', 0, 0.14);
          kick(parcel, 6);
          tween(tape, 'on', 1, 0.2);
          busy = false;
          api.end();
        });
      },
    };
  },

  luscious(api) {
    const { solid, T, C, tween, after, kick, dye, fly, place } = api;
    const { slab, puck, board, line } = shop(api);
    const plate = puck(5.02, 1.5, 0.56, 0.07, T.white, { action: 'play', marks: [{ p: disc(5.02, 1.5, 0.4), stroke: C.night, alpha: 0.25 }] });
    // the stove and the pan
    const [px, py] = [3.2, 1.25];
    const hob = { on: 0 };
    const sauce = { on: 0 };
    const stove = slab(2.3, 0.35, 1.8, 2.05, 0.2, 0.12, T.screen, { edge: C.hair, marks: [
      { p: disc(px, py, 0.74), stroke: C.hair },
      lamp(disc(px, py, 0.74), C.light, hob, 0.8),
    ] });
    const knobs = [1, 0].map((k) => puck(2.62 + k * 0.36, 2.2, 0.1, 0.08, k ? T.dim : T.light, { on: stove, action: (o) => (kick(o, 8), tween(hob, 'on', hob.on > 0.5 ? 0 : 1, 0.25)) }));
    const pan = puck(px, py, 0.62, 0.2, T.dim, { on: stove, edge: C.hair, action: () => shake(), marks: [
      { p: disc(px, py, 0.54), fill: C.night, alpha: 0.9 },
      lamp(disc(px, py, 0.47), C.light, sauce, 0.9),
      ...[[-0.2, -0.1], [0.15, -0.2], [0.22, 0.14], [-0.08, 0.2], [0, 0]].map(([x, y]) => lamp(disc(px + x, py + y, 0.07), C.night, sauce, 0.5)),
    ] });
    const handle = slab(px + 0.6, py - 0.07, 0.56, 0.14, 0.07, 0.06, T.mid, { on: stove, dz: 0.09, flat: true });
    const shake = () => [pan, handle].forEach((o) => api.toss(o, 0.16, 0.3));

    // the recipe, standing behind the board
    const ticks = [0, 1, 2].map(() => ({ on: 0 }));
    board(0.5, 0.08, rect(0.35, 0, 1.15, 1.02, 0.07), T.screen, { edge: C.hair, marks: [
      line(0.5, 0.8, 0.6, 0.09, 0.85),
      ...ticks.flatMap((o, k) => [
        { p: rect(0.5, 0.56 - k * 0.19, 0.11, 0.11, 0.03), fill: C.ink, alpha: 0.2 },
        lamp(rect(0.5, 0.56 - k * 0.19, 0.11, 0.11, 0.03), C.light, o),
        line(0.69, 0.585 - k * 0.19, [0.6, 0.46, 0.54][k], 0.06, 0.5),
      ]),
    ] });
    // the board and what is on it, far to near
    const chop = slab(0, 0.95, 2.0, 1.75, 0.1, 0.12, T.dim, { edge: C.hair });
    const food = (parts) => {
      const f = parts;
      f.forEach((o) => (o.action = () => f.forEach((q) => api.toss(q, 0.45, 0.5))));
      return f;
    };
    const star = (x, y, r) => ({ p: Array.from({ length: 10 }, (_, i) => [x + (i % 2 ? r * 0.35 : r) * Math.cos((i * Math.PI) / 5), y + (i % 2 ? r * 0.35 : r) * Math.sin((i * Math.PI) / 5)]).flat(), fill: C.night, alpha: 0.6 });
    const cheese = food([solid({ p: [1.3, 1.12, 1.82, 1.3, 1.32, 1.6], h: 0.2, tone: T.white, on: chop, marks: [{ p: disc(1.44, 1.3, 0.05), fill: C.night, alpha: 0.25 }, { p: disc(1.56, 1.36, 0.035), fill: C.night, alpha: 0.25 }] })]);
    const stem = puck(0.95, 1.36, 0.09, 0.15, T.white, { on: chop });
    const mushroom = food([stem, puck(0.95, 1.36, 0.2, 0.1, T.light, { on: stem, g: stem, flat: true })]);
    const tomato = food([puck(0.42, 1.36, 0.2, 0.22, T.mid, { on: chop, marks: [star(0.42, 1.36, 0.12)] })]);
    const carrot = food([solid({ p: curve([[1.02, 2.08], [1.1, 1.98], [1.4, 2.02], [1.82, 2.12], [1.4, 2.2], [1.1, 2.22]], 4), h: 0.13, tone: T.mid, on: chop, marks: [0, 1, 2].map((k) => ({ p: rect(1.2 + k * 0.14, 2.06, 0.02, 0.09), fill: C.night, alpha: 0.4 })) })]);
    const lemon = food([puck(0.5, 2.12, 0.19, 0.08, T.light, { on: chop, marks: [{ p: disc(0.5, 2.12, 0.14), stroke: C.night, alpha: 0.5 }, star(0.5, 2.12, 0.13)] })]);
    const dish = puck(5.02, 1.5, 0.34, 0.1, T.mid, { on: plate, size: 0, marks: [
      { p: disc(5.02, 1.5, 0.27), stroke: C.night, alpha: 0.4 },
      // herbs on top
      ...[[-0.12, 0.06, 20], [0.1, 0.09, -35], [0.02, -0.13, 75]].map(([x, y, a]) => {
        const [c, s] = [Math.cos(a * RAD), Math.sin(a * RAD)];
        return { p: [[-0.09, 0], [-0.03, -0.04], [0.09, 0], [-0.03, 0.04]].flatMap(([u, v]) => [5.02 + x + u * c - v * s, 1.5 + y + u * s + v * c]), fill: C.night, alpha: 0.6 };
      }),
    ] });
    const recipes = [
      { from: [tomato, mushroom, cheese], tone: T.mid },
      { from: [carrot, lemon, tomato], tone: T.light },
      { from: [mushroom, carrot, cheese], tone: T.tokens[3] },
    ];
    let next = 0;
    let busy = false;
    const spots = [[-0.18, -0.08], [0.16, -0.12], [0.02, 0.18]];
    return {
      show: [[0, 0.95, 0.1], [0, 2.7, 0], [2.3, 2.7, 0], [4.7, 2.2, 0], [5.5, 1.6, 0.05], [5.1, 0.95, 0.1], [0.35, 0.45, 1.02], [4.1, 0.35, 0.2]],
      cap: 150,
      casts: true,
      autoplay: 0.2,
      ready(seen) {
        if (!seen) return;
        dish.size = 1;
        ticks.forEach((o) => (o.on = 1));
        next = 1;
      },
      play() {
        if (busy) return shake();
        busy = true;
        const { from, tone } = recipes[next % recipes.length];
        const no = next % recipes.length;
        next += 1;
        tween(dish, 'size', 0, 0.18);
        ticks.forEach((o) => tween(o, 'on', 0, 0.2));
        tween(hob, 'on', 1, 0.3);
        from.forEach((parts, i) => {
          const [x, y] = spots[i];
          after(0.25 + i * 0.42, () => parts.forEach((o) => o.g || fly(o, { x: px + x, y: py + y, z: 0.4 }, 0.6, 0.6)));
          after(0.85 + i * 0.42, () => {
            parts.forEach((o) => {
              o.air = true;
              tween(o, 'size', 0, 0.16);
            });
            kick(pan, 3);
            tween(sauce, 'on', (i + 1) / 3, 0.25);
            tween(ticks[i], 'on', 1, 0.15);
          });
        });
        after(2.0, shake);
        after(2.35, shake);
        after(2.7, () => {
          dish.tones = [{ tone, mix: 1 }];
          place(dish, { x: px, y: py, z: 0.4 });
          tween(dish, 'size', 1, 0.2);
          tween(sauce, 'on', 0, 0.2);
          tween(hob, 'on', 0, 0.35);
        });
        after(2.9, () => fly(dish, { x: 5.02, y: 1.5, on: plate }, 0.66, 0.24));
        // the board is filled again
        after(3.2, () =>
          from.flat().forEach((o) => {
            o.air = false;
            if (!o.g) place(o, { x: o.c[0], y: o.c[1], on: chop });
            tween(o, 'size', 1, 0.3);
          }),
        );
        after(3.62, () => {
          kick(plate, 6);
          busy = false;
          api.end(no);
        });
      },
    };
  },
};

export const createProjectScene = (props) => createStage({ ...props, scenes: SCENES });
