// Quasi tutte le porte della città si aprono: botteghe, case degli abitanti, casa di Bea.
import { SIGNS, PRESTO } from './house.js';
import { S } from './save.js';
import { sin, cos, PI } from './arredi.js';
import { sfx } from './audio.js';
import { CASE, elenco, casa } from './vicini.js';
import { inMondo, TINTA } from './villa.js';
import { aperto } from './crescendo.js';
export function setup(g) {
  const W = g.W; let B, D; elenco(W);
  // il punto davanti alla porta dove ci si ferma, e la porta che si apre
  const fuori = d => { const s = Math.sin(d.ry), c = Math.cos(d.ry); return { x: d.x + s * .75, y: d.y, z: d.z + c * .75, head: d.ry, yaw: d.ry }; };
  const anta = (d, fondo) => ({ x: d.fx, y: d.y, z: d.fz, ry: d.ry, c: d.c, seme: d.i, fondo, stile: d.stile || 'casa', ...(d.w ? { w: d.w, h: d.h } : {}) });
  for (const d of W.doors) {
    if (d.via) continue; const sp = d.spec || {}; if (sp.seed === 77) { d.via = 1; const po = anta(d, 'casa'); Object.defineProperty(po, 'c', { get: () => TINTA.porta }); casaBea(g, d, fuori(d), po); continue; } const k = sp.shop, s = Math.sin(d.ry), c = Math.cos(d.ry), q = { x: d.x + s * .7, z: d.z + c * .7, y: d.y, r: 1.25, icon: 'porta' };
    if (PRESTO[k]) { d.via = 1; g.thing({ ...q, label: SIGNS[k], fn: () => { sfx.maniglia(); g.ui.talk(PRESTO[k].map(t => ['pet', t])); } }); }
    else if (k != null) { d.via = 1; g.thing({ ...q, label: SIGNS[k], fn: () => g.entra('b' + d.i, async () => { B ||= await import('./negozi.js'); return B.negozio(g, d, k); }, fuori(d), anta(d, 'bottega')) }); }
    else if (d.j != null) { d.via = 1; const j = d.j; g.thing({ ...q, serra: 'v' + j, label: () => S.pacco?.a === j ? 'Consegna il pacchetto' : S.stanze['c' + j] ? 'Da ' + casa(j).nome : 'Bussa', fn: () => g.entra('c' + j, async () => { D ||= await import('./dimore.js'); return D.dimora(g, d, j); }, fuori(d), anta(d, 'casa')) });
      /* un pacchetto per chi non conosce ancora Bea: apre un attimo e lo prende sulla soglia */
      g.thing({ ...q, pr: 2, icon: 'dono', label: 'Consegna il pacchetto', when: () => S.pacco?.a === j && !aperto('v' + j), fn: async () => { sfx.bussa(); g.v.set(0, 0, 0); g.modal++; D ||= await import('./dimore.js'); await new Promise(r => setTimeout(r, 750)); g.modal--; sfx.porta?.(); const chi = { face: D.faccia(j), name: casa(j).nome }; g.ui.talk(D.pacchetto(g, j).map(t => [chi, t]), null, () => { sfx.heart(); g.hero.joy = 2; g.pet.joy = 2; for (let i = 0; i < 14; i++) g.fx.add(d.x + (Math.random() - .5) * .8, d.y + 1 + Math.random() * .5, d.z + c * .5, (Math.random() - .5) * .5, .7 + Math.random() * .7, .2, ['#ff7f9d', '#ffb3c8', '#ff5f83'][i % 3], .15, 1.4, -.1); g.gain(12, g.p.x, g.p.y + 1.5, g.p.z); }); } }); }
  }
  // il pacchetto da portare: un puntino arancione sulla cartina
  (g.segnali ||= []).push(() => { const d = S.pacco && CASE[S.pacco.a]; return d ? [{ x: d.x, z: d.z, c: '#ff8a2a', far: 1, r: 7 }] : []; });
}
// ---------------------------------------------------------------- la porta di Bea, e la sua cassetta delle lettere
function casaBea(g, d, torna, porta) {
  const s = sin(d.ry), c = cos(d.ry), entra = () => g.entra('casa', () => g.miaCasa(), torna, porta);
  g.thing({ x: d.x + s * .7, z: d.z + c * .7, y: d.y, r: 1.3, icon: 'casa', label: 'Entra in casa', fn: entra }); g.casaBea = () => ({ x: torna.x + s * 1.3, z: torna.z + c * 1.3, ry: d.ry, poi: entra, torna, porta });
  // la cassetta sta nel giardino (podere.js): qui la bandierina si alza quando c'è posta nuova
  const Po = g.W.podere, dove = () => { const [x, z] = Po.posti.posta; return inMondo(x, z); }, b = Po.bandiera; let su = 0, k = 0, tt = 0; g.cassetta = n => { su = n > 0 ? 1 : 0; }; g.ups.push(dt => { Po.passo(g.p); k += (su - k) * Math.min(1, dt * 5); b.rotation.x = PI / 2 * (1 - k); const [cx, cz] = dove(); if (su && !g.inside && (tt -= dt) < 0 && Math.hypot(g.p.x - cx, g.p.z - cz) < 26) { tt = 1.1; g.fx.add(cx, d.y + 1.3, cz, 0, .5, 0, '#ff7f9d', .20, 1.4, -.05); } });
  { const [cx, cz] = dove(); g.thing({ x: cx + s * .5, z: cz + c * .5, y: 0, vx: cx, vz: cz, r: 1.0, pr: .1, icon: 'posta', label: () => su ? 'C’è posta per te!' : 'Guarda nella cassetta', fn: () => { sfx.maniglia(); g.menu('lettere'); } }); }
}
