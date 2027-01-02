// La canna da pesca di Bea: sta nello zainetto, e alle Maldive la si tira fuori. Con la canna in mano si cammina dove si vuole;
// davanti all'acqua compare «Pesca», e si pesca proprio da lì. Fuori dall'isola non si usa.
import * as T from 'three';
import { Geo } from './core.js';
import { Solids } from './world.js';
import { canna, galleggiante } from './svaghi.js';
import { laCanna } from './esche.js';
import { pescare } from './pescare.js';
import { sfx } from './audio.js';
const { sin, cos, max, hypot, PI } = Math, GIRI = [0, .3, -.3, .6, -.6, .95, -.95, 1.35, -1.35, 1.8, -1.8, 2.4, -2.4, PI], FONDO = -.42;
export const isola = g => g.inside?.id === 'maldive';
// acqua libera: abbastanza fonda, senza pontili, scogli o barche sopra
function libera(C, acqua, x, z) {
  const a = acqua(x, z); if (!a || a.f > FONDO) return false;
  for (const o of C.near(x, z)) { if (o.y1 < -.05 || o.y0 > .8) continue; if (o.r != null ? hypot(x - o.x, z - o.z) < o.r + .25 : Solids.loc(o, x, z).every((v, i) => Math.abs(v) < (i ? o.hz : o.hx) + .25)) return false; }
  return true;
}
// da qui si può pescare? Prima si guarda dove guarda Bea, poi intorno. null se l'acqua è lontana
export function riva(g) {
  const In = g.inside, p = g.p; if (!isola(g) || g.nuota || !g.ground || p.y > 1.5 || p.y < -.3) return null; const C = In.C, ok = (a, d) => libera(C, In.acqua, p.x + sin(a) * d, p.z + cos(a) * d);
  for (const k of GIRI) {
    const a = g.head + k; let d = .4; while (d < 2.9 && !ok(a, d)) d += .2; if (d >= 2.9) continue;
    const m = max(2.1, d + .35); if ([.6, 1.6, 2.8, 4, 5].every(e => ok(a, d + e)) && [-.5, .5].every(s => [m + .6, m + 2, m + 3.8].every(e => ok(a + s, e)))) return { ry: a, min: m, max: m + 3.9, qui: max(1.55, d + .1) };
  }
  return null;
}
export function setup(g) {
  let fuori = 0, o = null, chi = null, su = 0, posto = null, tp = 0; const cose = [];
  const via = () => { fuori = 0; posto = null; }, tira = () => { if (isola(g) && laCanna()) { g.macchina?.via(); fuori = 1; tp = 0; posto = riva(g); sfx.whoosh?.(); } };
  const pesca = () => { const q = posto = riva(g), p = g.p; if (!q) return; const s = sin(q.ry), c = cos(q.ry); pescare(g, { root: g.inside.root, x: p.x, y: p.y, z: p.z, ry: q.ry, lv: 0, min: q.min, max: q.max, qui: q.qui, ang: .6, pet: { x: p.x - c * .62 - s * .1, y: max(p.y, .05), z: p.z + s * .62 - c * .1, ry: q.ry } }); };
  cose.push({ x: 0, z: 0, y: 0, r: 1, pr: .4, icon: 'pesce', label: 'Pesca', when: () => fuori && !!posto, fn: pesca }, { x: 0, z: 0, y: 0, r: 1, sola: 1, icon: 'zaino', label: 'Metti via la canna', when: () => fuori > 0, fn: () => { via(); sfx.velluto?.(); } });
  // la canna in mano: dritta davanti a lei, con il filo agganciato
  const modello = () => { const K = laCanna(); if (o && chi === K) return o; if (o) { o.removeFromParent(); g.W.motore.togli?.(o.m); } chi = K; o = new T.Group(); o.rotation.order = 'YXZ'; const mo = g.W.motore; o.m = mo.mobile(canna(K.c), 'both', o); const f = new Geo(); f.pipe([[0, .62, 1.56], [.01, .30, .98], [.02, .10, .34]], .0035, '#ffffff', 4); mo.mobile(f.build(), 'both', o); const b = mo.mobile(galleggiante(), 'both', o); b.position.set(.02, .0, .34); return o; };
  g.canna = { tira, via, pesca, get fuori() { return fuori; }, get posto() { return posto; }, riva: () => riva(g) };
  g.ups.push(dt => {
    if (fuori && !isola(g)) via(); const h = g.hero, vede = fuori && !g.nuota && !g.cine && !g.ride && !g.act && !g.shot && !g.busy;
    if (vede) { const q = modello(); if (q.parent !== h.body) h.body.add(q); q.position.set(.05, .262, .215); q.rotation.set(-.62, 0, 0); q.visible = true; h.regge = 1; su = 1; } else if (su) { su = 0; if (o) o.visible = false; if (!g.cine && !g.shot) h.regge = 0; }
    if (!fuori) return; const p = g.p, L = g.things; for (const c of cose) { if (!L.includes(c)) L.push(c); c.x = p.x; c.z = p.z; c.y = p.y; }
    tp -= dt; if (tp < 0) { tp = .15; const zio = L.some(q => q !== cose[0] && q.label === 'Pesca' && hypot(q.x - p.x, q.z - p.z) < 1.9); posto = vede && !zio ? riva(g) : null; }
  });
}
