// The three scenes of "What I do". Each one sketches itself and is built when it comes into view
// (once per visit), plays its story once, one scene at a time, and then answers the visitor: parts sink under the
// pointer like keys, the board turns a little, and the panel's button plays the story again.
//   product  one order goes from the guest's phone, across the kitchen board, to the waiter's table
//   systems  the colour tokens are keys; the components take on the pressed one, nearest first
//   brand    the Valora mark is drawn flat, gains its thickness and stands up as a sign; a phone
//            publishes posts onto a pile
import { disc, rect } from './sceneKit.js';
import { createStage } from './sceneStage.js';

// The AV mark's own outlines, in a 432 by 294.4 box
const MARK = [
  [150, 10.5, 250.1, 294.4, 201.5, 294.4, 125.1, 63.7, 48.6, 294.4, 0, 294.4, 100.2, 10.5, 101.9, 7, 104.5, 4.2, 107.8, 2, 111.5, 0.6, 115.6, 0.1, 134.5, 0.1, 138.6, 0.6, 142.4, 2, 145.6, 4.2, 148.2, 7],
  [282.1, 283.9, 182, 0, 230.6, 0, 307, 230.7, 383.4, 0, 432, 0, 331.9, 283.9, 330.1, 287.4, 327.5, 290.2, 324.3, 292.4, 320.5, 293.8, 316.4, 294.3, 297.5, 294.3, 293.4, 293.8, 289.7, 292.4, 286.4, 290.2, 283.9, 287.4],
];
// The area that takes a press: the letter with its opening filled in
const MARK_REACH = [[100, 0, 150, 0, 250, 294.4, 0, 294.4], [182, 0, 432, 0, 332, 294.4, 282, 294.4]];
const MARK_ANCHORS = [[0, 1, 2, 3, 4, 5, 6, 11], [0, 1, 2, 3, 4, 5, 6, 11]];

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
      restarts: true,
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

export const createPillarScene = (props) => createStage({ ...props, scenes: SCENES });
