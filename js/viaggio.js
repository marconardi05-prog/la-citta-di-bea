// Il volo rapido: la tartarughina la solleva, un sipario a cuore, e si atterra nel posto scelto.
import * as T from 'three';
import { clamp, lerp } from './core.js';
import { H, bordo, dRiver, suIsola, PIAZZA } from './map.js';
import { sfx, seq } from './audio.js';
import { S, save } from './save.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, ss = k => k * k * (3 - 2 * k), V = new T.Vector3();
// un punto libero vicino a dove si vuole arrivare
export function libero(g, x, z, ry) {
  const C = g.W.solids, va = (X, Z) => { const h = H(X, Z); if (h < -.6 || dRiver(X, Z) < 1 || bordo(X, Z) < 2 && !suIsola(X, Z, 1.5)) return null; const t = C.top(X, Z, h + .6, .5, .3).h; return Math.abs(t - h) < .35 && !C.hit(X, t + .6, Z, .42) ? t : null; };
  const a0 = ry ?? 0; for (let r = 0; r < 14; r += .7) for (let i = 0; i < (r ? 14 : 1); i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 14, X = x + sin(a) * r, Z = z + cos(a) * r, y = va(X, Z); if (y != null) return [X, y, Z]; } return [x, Math.max(0, H(x, z)), z];
}
// appena si atterra la telecamera sta dietro a Bea; se lì in mezzo c'è un albero, si sposta di lato quanto basta
export function sgombra(g, x, z, yaw) {
  const A = (g.W.trees || []).filter(t => Math.hypot(t.x - x, t.z - z) < 9); if (!A.length) return yaw; let best = yaw, m = 1e9;
  for (const d of [0, .3, -.3, .55, -.55, .8, -.8, 1.05, -1.05]) { const s = sin(yaw + d), c = cos(yaw + d); let p = Math.abs(d) * .4 + (g.W.solids.hit(x + s * 5, 1.9, z + c * 5, .4) ? 1.2 : 0); for (const t of A) { const X = t.x - x, Z = t.z - z, k = clamp(X * s + Z * c, 0, 6), q = Math.hypot(X - s * k, Z - c * k), r = 3 * t.s; if (q < r) p += r - q; } if (p < m - .01) { m = p; best = yaw + d; } }
  return best;
}
// q: { x, z, y?, ry?: da che parte sta la telecamera, nome, sotto, poi() }
export async function viaggia(g, q) {
  if (g.busy || g.cine) return false; if (g.ride?.aereo) { g.ui.toast('Prima parcheggia l’idrovolante al molo', 'aereo'); return false; } if (g.act) { g.ui.toast('Prima finiamo la sfida', 'cuore'); return false; } if (g.ride?.auto) { /* si accosta, si scende, e poi si parte */ g.ride.off(); for (let i = 0; i < 50 && (g.ride || g.busy || g.cine); i++) await new Promise(r => setTimeout(r, 80)); } if (g.ride) { g.ride.off?.(); if (g.ride) { g.ui.toast('Prima scendiamo da qui', 'giu'); return false; } }
  g.busy = 1; g.modal++; g.ui.action(null); g.v.set(0, 0, 0); const In = g.inside, p = g.p, R0 = g.hero.root, frame = f => new Promise(r => { g.cine = dt => { if (f(dt)) { g.cine = null; r(); } }; }); let t = 0;
  // su: le zampe si staccano da terra
  if (!In) { sfx.whoosh(); const y0 = p.y; await frame(dt => { t += dt; const k = clamp(t / 1.05), e = k * k; p.y = y0 + e * 5.5; g.glide = Math.min(1, t * 5); g.ground = false; R0.position.copy(p); R0.rotation.set(0, g.head, 0); g.hero.update(dt, 0, 1, 0); if (Math.random() < .7) g.fx.add(p.x + (Math.random() - .5) * .7, p.y + .1, p.z + (Math.random() - .5) * .7, 0, -.8, 0, ['#ffe27a', '#ffc3dc', '#bff0e0'][Math.random() * 3 | 0], .2, .8, .3); return k >= 1; }); }
  const P = q.y != null ? [q.x, q.y, q.z] : libero(g, q.x, q.z, q.ry), ry = q.ry ?? g.yaw;
  await g.ui.sipario(() => { g.posto(null, P[0], P[1] + 5, P[2], ry + PI, sgombra(g, P[0], P[2], ry)); g.ground = false; g.glide = 1; g.pitch = q.pt ?? .20; g.modal = Math.max(g.modal, 1); g.cine = () => { }; g.update(.016); });
  t = 0; await frame(dt => { t += dt; const k = clamp(t / 1.25), e = 1 - (1 - k) * (1 - k); p.set(P[0], P[1] + 5 * (1 - e), P[2]); g.glide = k < .92 ? 1 : 0; R0.position.copy(p); R0.rotation.set(0, g.head, 0); g.hero.update(dt, 0, 1 - ss(clamp((k - .8) * 5)), 0); return k >= 1; });
  g.glide = 0; g.air = 0; g.ground = true; g.v.set(0, 0, 0); g.safe.copy(p); sfx.land(); g.fx.burst(p.x, p.y + .1, p.z, 16, ['#ffe27a', '#ffffff', '#ffc3dc'], 2, .16, .7, 1); g.modal = Math.max(0, g.modal - 1); g.busy = 0; if (q.nome) { g.ui.big(q.nome, q.sotto || '', 2200); seq([72, 76, 79], .09, .14); } q.poi?.(); return true;
}
export function setup(g) {
  g.viaggia = q => viaggia(g, q);
  // la città cambia da una versione all'altra: se dove eri rimasta adesso c'è un muro, si riparte lì accanto
  // la prima volta nella città nuova si parte dalla piazza delle botteghe, col cancello di casa alle spalle e la fontana davanti
  if (S.citta !== 2 || !S.pos) { S.citta = 2; S.pos = null; g.p.set(PIAZZA.x - 9.4, 0, PIAZZA.z); g.yaw = -Math.PI / 2; g.head = Math.PI / 2; g.safe.copy(g.p); g.tgt.copy(g.p); g.pp.set(g.p.x + .4, .7, g.p.z + .9); g.tele = 1; save(); }
  const p = g.p; if (S.pos && g.W.solids.hit(p.x, p.y + .6, p.z, .3)) { p.set(...libero(g, p.x, p.z, g.yaw)); g.safe.copy(p); g.tgt.copy(p); g.pp.set(p.x + .7, p.y, p.z + .7); g.tele = 1; }
}
