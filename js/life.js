// La vita della città: famigliole di paperelle sulla Senna e pesciolini che saltano fuori dall'acqua.
import * as T from 'three';
import { Geo, clamp, lerp, rng } from './core.js';
import { zr, wr, ISLE, dRiver } from './map.js';
import { animal } from './animals.js';
import { LIV } from './acqua.js';
import { sfx } from './audio.js';
const PI = Math.PI, TAU = PI * 2;
const dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

function paperelle(g) {
  const W = g.W, A = W.anatre = [], isl = x => ISLE.b * Math.sqrt(Math.max(0, 1 - ((x - ISLE.x) / ISLE.a) ** 2));
  // centro lungo il fiume, quanto vanno avanti e indietro, posto fra le due rive, quanto si allargano, tempo di un giro
  const FAM = [[-8, 9, () => 3.6, 1.5, 62], [-46, 12, () => -3.4, 1.7, 80], [86, 11, () => 2.4, 2.4, 74], [-94, 10, () => 3.2, 1.8, 70], [48, 13, x => (wr(x) + isl(x)) / 2, 1.3, 88], [50, 12, x => -(wr(x) + isl(x)) / 2, 1.3, 84]], col = [['#fff3c4', '#ffe39a'], ['#ffffff', '#f3ecff'], ['#ffdfe6', '#ffc6d3']];
  FAM.forEach(([cx, ax, lat, al, T0], f) => { for (let i = 0; i < 4; i++) { const s = i ? .74 : 1.35, o = W.addMesh(animal('papera', f * 7 + i, { coat: i ? col[0] : col[(f + 1) % 3], hat: !i }), 'solid'); o.scale.setScalar(s); A.push({ o, g: .40 * s, a: -PI / 2, cx, ax, lat, al, T0, f, i, s, ph: f * 1.7, rit: i ? .52 + i * .50 : 0 }); } });
  const pos = (d, t) => { const q = (t + d.ph * 9) / d.T0 * TAU, x = d.cx + Math.sin(q) * d.ax; return [x, zr(x) + d.lat(x) + Math.sin(q * 2) * d.al]; };
  return (dt, t) => { for (const d of A) { const v = d.ax * TAU / d.T0, tt = t - d.rit / v, [x, z] = pos(d, tt), [x2, z2] = pos(d, tt + .25), w = d.i ? Math.sin(t * .9 + d.i * 2.1) * .10 : 0, h = Math.atan2(x2 - x, z2 - z), o = d.o; d.h = d.h == null ? h : d.h + dAng(d.h, h) * Math.min(1, dt * 3); const b = g.barca; if (b) { const ex = x + (d.ox || 0) - b.x, ez = z + (d.oz || 0) - b.z, q = Math.hypot(ex, ez), R = 1.7 + d.s * .4; if (q < R) { const f = (R - q) / (q || .1); d.ox = (d.ox || 0) + ex * f; d.oz = (d.oz || 0) + ez * f; if (!(d.qu > t) && g.ride) { d.qu = t + 3; sfx.quack(); } } const k = Math.exp(-dt * .5); d.ox = (d.ox || 0) * k; d.oz = (d.oz || 0) * k; } o.position.set(x + (d.ox || 0) + Math.cos(h) * w, LIV + .01 + Math.sin(t * 1.9 + d.i + d.f) * .018, z + (d.oz || 0) - Math.sin(h) * w); o.rotation.set(Math.sin(t * 2.3 + d.i * 1.3) * .035, d.h + Math.sin(t * 1.7 + d.i) * .06, Math.sin(t * 2.9 + d.i * .9) * .05); } };
}

function pesciolini(g) {
  const W = g.W, mk = (c, c2) => { const G = new Geo(); G.at(0, 0, 0, 0, [.62, .86, 1.5]); G.ball(0, 0, 0, .15, c, 14); G.up(); G.at(0, -.03, .02, 0, [.56, .62, 1.3]); G.ball(0, 0, 0, .14, c2, 10); G.up(); for (const s of [-1, 1]) { G.ball(s * .066, .035, .135, .026, '#2b2440', 8); G.ball(s * .078, .046, .150, .009, '#ffffff', 6); G.quad([s * .08, -.01, .05], [s * .20, -.05, -.03], [s * .17, .01, -.08], [s * .08, .02, -.02], c2); } G.quad([0, 0, -.19], [0, .15, -.37], [0, .02, -.31], [0, .0, -.22], c2); G.quad([0, 0, -.19], [0, .0, -.22], [0, -.02, -.31], [0, -.14, -.36], c2); G.quad([0, .10, .06], [0, .22, -.04], [0, .13, -.11], [0, .09, -.05], c2); return G.build(); };
  const L = [['#ff8a3c', '#fff0d8'], ['#ff6f9f', '#ffe0ea'], ['#ffc83d', '#fff6d8']].map(([a, b]) => { const o = W.addMesh(mk(a, b)); o.visible = false; return { o, t: 9 }; }), r = rng(5); let nx = 3;
  return (dt, t, cam) => {
    nx -= dt; if (nx <= 0) { nx = 1.6 + r() * 4; const p = g.p, d = L.find(q => q.t > 1); if (d && dRiver(p.x, p.z) < 26) for (let k = 0; k < 14; k++) { const a = g.yaw + PI + (r() - .5) * 1.7, R = 5 + r() * 20, x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R, b = r() * TAU, l = 1.3 + r() * .9; if (dRiver(x, z) > -1.2 || dRiver(x + Math.sin(b) * l, z + Math.cos(b) * l) > -1.2 || (W.galle || []).some(q => Math.hypot(q.o.position.x - x, q.o.position.z - z) < 2.4)) continue; Object.assign(d, { t: 0, x, z, b, l, h: .75 + r() * .7 }); d.o.visible = true; spruzzo(x, z); break; } }
    for (const d of L) { if (d.t > 1) continue; d.t += dt / .95; if (d.t > 1) { d.o.visible = false; spruzzo(d.x + Math.sin(d.b) * d.l, d.z + Math.cos(d.b) * d.l); continue; } const k = d.t, y = 4 * k * (1 - k) * d.h; d.o.position.set(d.x + Math.sin(d.b) * d.l * k, LIV - .1 + y, d.z + Math.cos(d.b) * d.l * k); d.o.rotation.order = 'YXZ'; d.o.rotation.set(-Math.atan2(4 * (1 - 2 * k) * d.h, d.l), d.b + Math.sin(k * 26) * .22, 0); }
  };
  function spruzzo(x, z) { g.fx.burst(x, LIV + .08, z, 9, ['#ffffff', '#c9f4ff', '#ffffff'], 1.7, .17, .55, 7); }
}

export function setup(g) { const W = g.W; W.upd.push(paperelle(g), pesciolini(g)); }
