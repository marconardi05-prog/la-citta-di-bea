// Quasi tutte le porte della città si aprono: botteghe, case degli abitanti, casa di Bea.
import { SIGNS, PRESTO } from './house.js';
import { S } from './save.js';
import { Geo, mixc, col } from './core.js';
import { GOLD, W0, FL, LEAF, sin, cos, PI } from './arredi.js';
import { sfx } from './audio.js';
import { CASE, elenco, casa } from './vicini.js';
export function setup(g) {
  const W = g.W; let B, D; elenco(W);
  // il punto davanti alla porta dove ci si ferma, e la porta che si apre
  const fuori = d => { const s = Math.sin(d.ry), c = Math.cos(d.ry); return { x: d.x + s * .75, y: d.y, z: d.z + c * .75, head: d.ry, yaw: d.ry }; };
  const anta = (d, fondo) => ({ x: d.fx, y: d.y, z: d.fz, ry: d.ry, c: d.c, seme: d.i, fondo, stile: d.stile || 'casa' });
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
  // la cassetta: la bandierina si alza quando c'è posta nuova
  const cx = d.x + s * 1.15 - c * 1.75, cz = d.z + c * 1.15 + s * 1.75, M = g.W.motore, G = new Geo(), B = new Geo(), R = '#ff5f8a'; G.lathe(0, 0, 0, [[.13, 0], [.14, .03], [.05, .06], [.045, .74], [.07, .78]], W0, 12); for (let i = 0; i < 6; i++) { const a = i * 2.4; G.ball(sin(a) * .13, .06 + (i % 2) * .03, cos(a) * .13, .062, LEAF[i % 4], 7); G.ball(sin(a) * .15, .12 + (i % 2) * .04, cos(a) * .15, .038, FL[(i * 3) % 7], 7); }
  G.box(0, .78, 0, .34, .21, .48, R, { b: .02 }); G.at(0, .985, 0, 0, 1, PI / 2); { const n = 12; for (let i = 0; i < n; i++) { const a = PI * i / n, b = PI * (i + 1) / n, X = t => cos(t) * .17, Z = t => -sin(t) * .15; G.quad([X(b), .24, Z(b)], [X(a), .24, Z(a)], [X(a), -.24, Z(a)], [X(b), -.24, Z(b)], mixc(R, '#ffffff', .10)); G.tri(G.v(0, .24, 0, 0, 1, 0, col(R)), G.v(X(a), .24, Z(a), 0, 1, 0, col(R)), G.v(X(b), .24, Z(b), 0, 1, 0, col(R))); G.tri(G.v(0, -.24, 0, 0, -1, 0, col(R)), G.v(X(b), -.24, Z(b), 0, -1, 0, col(R)), G.v(X(a), -.24, Z(a), 0, -1, 0, col(R))); } } G.up(); G.box(0, .955, .245, .24, .022, .012, '#8a2a4a'); G.shape('cuore', { rosa: W0 }, 0, .875, .245, .12);
  B.rod([0, 0, 0], [0, .24, 0], .012, GOLD, 6); B.box(0, .15, .045, .014, .09, .10, GOLD, { b: .004 }); const a = M.mobile(G.build(), 'both'), b = M.mobile(B.build(), 'both'); a.position.set(cx, d.y, cz); a.rotation.y = d.ry; const v = [.185, .90, .10]; b.position.set(cx + c * v[0] + s * v[2], d.y + v[1], cz - s * v[0] + c * v[2]); b.rotation.order = 'YXZ'; b.rotation.y = d.ry; g.W.solids.cyl(cx, cz, .22, d.y - 1, d.y + 1.1);
  let su = 0, k = 0, tt = 0; g.cassetta = n => { su = n > 0 ? 1 : 0; }; g.ups.push(dt => { k += (su - k) * Math.min(1, dt * 5); b.rotation.x = PI / 2 * (1 - k); if (su && !g.inside && (tt -= dt) < 0 && Math.hypot(g.p.x - cx, g.p.z - cz) < 26) { tt = 1.1; g.fx.add(cx, d.y + 1.3, cz, 0, .5, 0, '#ff7f9d', .20, 1.4, -.05); } });
  g.thing({ x: cx + s * .5, z: cz + c * .5, y: d.y, vx: cx, vz: cz, r: 1.0, pr: .1, icon: 'posta', label: () => su ? 'C’è posta per te!' : 'Guarda nella cassetta', fn: () => { sfx.maniglia(); g.menu('lettere'); } });
}
