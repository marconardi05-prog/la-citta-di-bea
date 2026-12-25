// Quasi tutte le porte della città si aprono: botteghe, case degli abitanti, casa di Bea.
import { SIGNS } from './house.js';
import { S } from './save.js';
import { CASE, elenco, casa } from './vicini.js';
export function setup(g) {
  const W = g.W; let B, D; elenco(W);
  // il punto davanti alla porta dove ci si ferma, e la porta che si apre
  const fuori = d => { const s = Math.sin(d.ry), c = Math.cos(d.ry); return { x: d.x + s * .75, y: d.y, z: d.z + c * .75, head: d.ry, yaw: d.ry }; };
  const anta = (d, fondo) => ({ x: d.fx, y: d.y, z: d.fz, ry: d.ry, c: d.c, seme: d.i, fondo });
  for (const d of W.doors) {
    if (d.via) continue; const sp = d.spec || {}, k = sp.shop, s = Math.sin(d.ry), c = Math.cos(d.ry), q = { x: d.x + s * .7, z: d.z + c * .7, y: d.y, r: 1.25, icon: 'porta' };
    if (k != null) { d.via = 1; g.thing({ ...q, label: SIGNS[k], fn: () => g.entra('b' + d.i, async () => { B ||= await import('./negozi.js'); return B.negozio(g, d, k); }, fuori(d), anta(d, 'bottega')) }); }
    else if (d.j != null) { d.via = 1; const j = d.j; g.thing({ ...q, label: () => S.pacco?.a === j ? 'Consegna il pacchetto' : S.stanze['c' + j] ? 'Da ' + casa(j).nome : 'Bussa', fn: () => g.entra('c' + j, async () => { D ||= await import('./dimore.js'); return D.dimora(g, d, j); }, fuori(d), anta(d, 'casa')) }); }
  }
  // il pacchetto da portare: un puntino arancione sulla cartina
  (g.segnali ||= []).push(() => { const d = S.pacco && CASE[S.pacco.a]; return d ? [{ x: d.x, z: d.z, c: '#ff8a2a', far: 1, r: 7 }] : []; });
}
