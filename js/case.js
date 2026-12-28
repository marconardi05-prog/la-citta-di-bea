// Quasi tutte le porte della città si aprono: botteghe, case degli abitanti, casa di Bea.
import { SIGNS, PRESTO } from './house.js';
import { S } from './save.js';
import { Geo, mixc, col } from './core.js';
import { GOLD, W0, FL, LEAF, sin, cos, PI } from './arredi.js';
import { sfx } from './audio.js';
import { CASE, elenco, casa } from './vicini.js';
import { inMondo } from './villa.js';
export function setup(g) {
  const W = g.W; let B, D; elenco(W);
  // il punto davanti alla porta dove ci si ferma, e la porta che si apre
  const fuori = d => { const s = Math.sin(d.ry), c = Math.cos(d.ry); return { x: d.x + s * .75, y: d.y, z: d.z + c * .75, head: d.ry, yaw: d.ry }; };
  const anta = (d, fondo) => ({ x: d.fx, y: d.y, z: d.fz, ry: d.ry, c: d.c, seme: d.i, fondo, stile: d.stile || 'casa', ...(d.w ? { w: d.w, h: d.h } : {}) });
  for (const d of W.doors) {
    if (d.via) continue; const sp = d.spec || {}; if (sp.seed === 77) { d.via = 1; casaBea(g, d, fuori(d), anta(d, 'casa')); continue; } const k = sp.shop, s = Math.sin(d.ry), c = Math.cos(d.ry), q = { x: d.x + s * .7, z: d.z + c * .7, y: d.y, r: 1.25, icon: 'porta' };
    if (PRESTO[k]) { d.via = 1; g.thing({ ...q, label: SIGNS[k], fn: () => { sfx.maniglia(); g.ui.talk(PRESTO[k].map(t => ['pet', t])); } }); }
    else if (k != null) { d.via = 1; g.thing({ ...q, label: SIGNS[k], fn: () => g.entra('b' + d.i, async () => { B ||= await import('./negozi.js'); return B.negozio(g, d, k); }, fuori(d), anta(d, 'bottega')) }); }
    else if (d.j != null) { d.via = 1; const j = d.j; g.thing({ ...q, label: () => S.pacco?.a === j ? 'Consegna il pacchetto' : S.stanze['c' + j] ? 'Da ' + casa(j).nome : 'Bussa', fn: () => g.entra('c' + j, async () => { D ||= await import('./dimore.js'); return D.dimora(g, d, j); }, fuori(d), anta(d, 'casa')) }); }
  }
  // il pacchetto da portare: un puntino arancione sulla cartina
  (g.segnali ||= []).push(() => { const d = S.pacco && CASE[S.pacco.a]; return d ? [{ x: d.x, z: d.z, c: '#ff8a2a', far: 1, r: 7 }] : []; });
}
// ---------------------------------------------------------------- la porta di Bea, e la sua cassetta delle lettere
function casaBea(g, d, torna, porta) {
  const s = sin(d.ry), c = cos(d.ry); let H; const fai = async () => { H ||= await import('./casabea.js'); return H.sotto(g); };
  // se nel frattempo è arrivato qualcosa (un arredo, un ritratto, un libro) la stanza si rifà
  const entra = async () => { const r = g.stanze?.get('bea'); if (r && H && r.forma !== H.impronta() && !g.inside) { r.butta(); g.stanze.delete('bea'); const q = g.stanze.get('bea2'); if (q) { q.butta(); g.stanze.delete('bea2'); } } return g.entra('bea', fai, torna, porta); };
  g.thing({ x: d.x + s * .7, z: d.z + c * .7, y: d.y, r: 1.3, icon: 'casa', label: 'Entra in casa', fn: entra }); g.casaBea = () => ({ x: torna.x + s * 1.3, z: torna.z + c * 1.3, ry: d.ry, poi: entra });
  // la cassetta sta nel giardino (podere.js): qui la bandierina si alza quando c'è posta nuova
  const Po = g.W.podere, dove = () => { const [x, z] = Po.posti.posta; return inMondo(x, z); }, b = Po.bandiera; let su = 0, k = 0, tt = 0; g.cassetta = n => { su = n > 0 ? 1 : 0; }; g.ups.push(dt => { Po.passo(g.p); k += (su - k) * Math.min(1, dt * 5); b.rotation.x = PI / 2 * (1 - k); const [cx, cz] = dove(); if (su && !g.inside && (tt -= dt) < 0 && Math.hypot(g.p.x - cx, g.p.z - cz) < 26) { tt = 1.1; g.fx.add(cx, d.y + 1.3, cz, 0, .5, 0, '#ff7f9d', .20, 1.4, -.05); } });
  { const [cx, cz] = dove(); g.thing({ x: cx + s * .5, z: cz + c * .5, y: 0, vx: cx, vz: cz, r: 1.0, pr: .1, icon: 'posta', label: () => su ? 'C’è posta per te!' : 'Guarda nella cassetta', fn: () => { sfx.maniglia(); g.menu('lettere'); } }); }
}
