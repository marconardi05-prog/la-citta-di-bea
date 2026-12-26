// I kart: telaio lucido come una caramella, ruote che girano davvero, e gli animaletti al volante con la cuffia da aviatore.
import * as T from 'three';
import { Geo, mat, mixc } from './core.js';
import { animal } from './animals.js';
import { CAPPELLO, TESTA } from './abitanti.js';
const PI = Math.PI, TAU = PI * 2, W0 = '#fffaf2', GOLD = '#ffc83d', SC = '#3d3560';
// i colori: [carrozzeria, fascia, dettagli]. I primi sono di Bea, si sbloccano giocando
export const VERNICI = {
  fragola: { n: 'Fragola', c: ['#ff4f7d', W0, GOLD] }, menta: { n: 'Menta', c: ['#2fcf9c', W0, GOLD] }, cielo: { n: 'Cielo', c: ['#3fa4ff', W0, GOLD] }, limone: { n: 'Limone', c: ['#ffc81f', W0, '#ff6f9c'] }, lavanda: { n: 'Lavanda', c: ['#9a6cff', W0, GOLD] },
  cioccolato: { n: 'Cioccolato', c: ['#8a4f2f', '#ffe6c4', '#ff8fb0'] }, arcobaleno: { n: 'Arcobaleno', c: ['#ff6f9c', W0, GOLD], sf: ['#ff4468', '#ff9333', '#ffd52f', '#3fcf86', '#37a2ff', '#9560ff'] }, zucchero: { n: 'Zucchero filato', c: ['#ff9fd6', W0, '#ff5f9f'], sf: ['#ff7fc2', '#ffb3e0', '#cdb8ff', '#8fd4ff'] }, aurora: { n: 'Aurora', c: ['#2fcfa8', '#d9fff2', '#ffd84a'], sf: ['#25246e', '#2a6fb0', '#22e09c', '#7a55ee', '#e24fd2'] }, notte: { n: 'Notte stellata', c: ['#33358f', '#ffd84a', '#ff8fd0'] }, oro: { n: 'Tutto d\'oro', c: ['#ffc22e', '#fff3c8', '#ff4f7d'] } };
export const RIVALI = [
  { id: 'marmitta', nome: 'Marmitta', k: 'marmotta', seme: 0, c: ['#ff8a2f', W0, '#7a4ae0'], cap: '#7a4ae0', s: 1.36, tinta: '#ff8a2f' },
  { id: 'nitro', nome: 'Nitro', k: 'gatto', seme: 4, c: ['#3f7dff', W0, '#ffd23f'], cap: '#ffd23f', s: 1.40, tinta: '#3f7dff' },
  { id: 'candela', nome: 'Candela', k: 'papera', seme: 2, opt: { coat: ['#fff3c4', '#ffe39a'], hat: false }, c: ['#ffd02a', W0, '#ff5f8f'], cap: '#ff5f8f', s: 1.66, tinta: '#ffc21f' },
  { id: 'pistone', nome: 'Pistone', k: 'piccione', seme: 5, c: ['#9a6cff', W0, '#4fe0b0'], cap: '#e8455a', s: 1.48, tinta: '#9a6cff' },
  { id: 'bullone', nome: 'Bullone', k: 'gatto', seme: 0, c: ['#2fbf7f', W0, '#ff8a3c'], cap: '#ff8a3c', s: 1.40, tinta: '#2fbf7f' }];
export const RUOTE = [[-.50, .215, .56, .215, .20], [.50, .215, .56, .215, .20], [-.53, .255, -.52, .255, .27], [.53, .255, -.52, .255, .27]]; // x, y, z, raggio, larghezza
export const SEDILE = [0, .235, -.13], VOLANTE = [0, .495, .275];
const ovo = (G, x, y, z, r, s, c, n = 16) => { G.at(x, y, z, 0, s); G.ball(0, 0, 0, r, c, n); G.up(); };
// una fascia di colore appoggiata sulla curva di un uovo: x0..x1 di lato, a0..a1 l'angolo (0 davanti, PI/2 in alto)
const fascia = (G, [cx, cy, cz], r, [sx, sy, sz], x0, x1, a0, a1, c, n = 14) => { let pv; const e = 1.014, P = (x, a) => { const u = x / (r * sx), q = Math.sqrt(Math.max(0, 1 - u * u)) * e; return [cx + x, cy + r * sy * q * Math.sin(a), cz + r * sz * q * Math.cos(a)]; }; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, w = Math.sin(Math.PI * Math.min(1, Math.max(0, .10 + .80 * i / n))) ** .5, m = (x0 + x1) / 2, h = (x1 - x0) / 2 * w, row = [P(m - h, a), P(m, a), P(m + h, a)]; if (pv) for (let k = 0; k < 2; k++) G.quad(pv[k], pv[k + 1], row[k + 1], row[k], c); pv = row; } };
// le vernici sfumate: si costruisce il kart color magenta e poi ogni punto prende il suo colore, dalla coda al muso
export const vesti = (G, k) => { const v = VERNICI[k] || VERNICI.fragola; if (!v.sf) return telaio(G, v.c); telaio(G, ['#ff00ff', v.c[1], v.c[2]]); const P = G.P.a, C = G.C.a, L = v.sf.map(q => new T.Color(q)), n = L.length - 1; for (let i = 0; i < G.C.length; i += 3) { const r = C[i], q = C[i + 1], b = C[i + 2], m = Math.max(r, b), l = Math.min(r, b); if (l < 9000 || q > l * .36 || m - l > m * .30) continue; const t = Math.min(.9999, Math.max(0, (P[i + 2] + .98) / 2.02)) * n, j = t | 0, a = L[j], z = L[j + 1], u = t - j, w = q / m, S = m; C[i] = S * ((a.r + (z.r - a.r) * u) * (1 - w) + w); C[i + 1] = S * ((a.g + (z.g - a.g) * u) * (1 - w) + w); C[i + 2] = S * ((a.b + (z.b - a.b) * u) * (1 - w) + w); } return G; };
export function telaio(G, [c, f, d], { volante = 1 } = {}) {
  const ch = mixc(c, '#ffffff', .22), cs = mixc(c, '#3a1f6a', .22);
  G.box(0, .10, .02, .74, .09, 1.40, SC, { b: .035, skip: '' }); G.box(0, .185, .16, .54, .02, .60, '#5a4f86');
  G.kind(10, () => { // carrozzeria di glassa
    ovo(G, 0, .275, .60, .40, [.98, .52, 1.02], c, 22); for (const s of [-1, 1]) { ovo(G, s * .395, .275, -.02, .245, [.66, .74, 1.75], c, 16); fascia(G, [s * .395, .275, -.02], .245, [.66, .74, 1.75], -.052, .052, .42, PI - .42, f, 16); }
    ovo(G, 0, .345, -.60, .36, [1.04, .66, .74], c, 20);
    G.box(0, .22, -.355, .52, .50, .13, ch, { b: .06, skip: '' }); G.box(0, .27, -.285, .40, .38, .06, f, { b: .028, skip: '' }); });
  // la fascia sul muso, con il cuore
  G.kind(10, () => { fascia(G, [0, .275, .60], .40, [.98, .52, 1.02], -.115, .115, .10, 2.1, f, 18); }); G.at(0, .484, .70, 0, 1, -PI / 2 + .26); G.shape('cuore', { rosa: d }, 0, 0, 0, .27); G.up();
  // paraurti morbidi
  G.pipe([[-.40, .185, .72], [-.36, .18, .90], [-.20, .18, 1.01], [0, .18, 1.045], [.20, .18, 1.01], [.36, .18, .90], [.40, .185, .72]], .062, f, 9); G.pipe([[-.42, .20, -.74], [-.34, .20, -.90], [0, .20, -.95], [.34, .20, -.90], [.42, .20, -.74]], .055, f, 8);
  // fari, marmitte, alettone
  for (const s of [-1, 1]) { G.at(s * .235, .345, .885, s * .25); G.lathe(0, 0, 0, [[.085, -.05], [.088, 0]], d, 14); G.up(); G.lit(1, () => ovo(G, s * .238, .347, .905, .075, [1, 1, .55], '#fff0a8', 12)); G.at(s * .185, .36, -.80, 0, 1, -PI / 2 + .30); G.lathe(0, 0, 0, [[.062, -.02], [.062, .17], [.080, .19], [.080, .235], [.052, .235], [.050, .12]], ['#d9d4ea', '#d9d4ea', d, d, d, SC], 14); G.up(); }
  for (const s of [-1, 1]) G.box(s * .27, .47, -.80, .05, .30, .10, cs, { b: .015, skip: '' }); G.kind(10, () => { G.at(0, .775, -.83, 0, 1, .16); G.box(0, 0, 0, .98, .05, .27, c, { b: .022, skip: '' }); G.box(0, .004, -.115, .985, .052, .05, f, { b: .015, skip: '' }); G.up(); }); for (const s of [-1, 1]) { G.kind(10, () => G.box(s * .50, .69, -.83, .045, .20, .30, f, { b: .018, skip: '' })); G.shape('stella', { oro: d }, s * .527, .79, -.83, .16, s * PI / 2); }
  if (volante) { const [, vy, vz] = VOLANTE; G.rod([0, .33, .47], [0, vy, vz], .022, SC, 7); G.at(0, vy, vz, 0, 1, .72); G.ring(0, 0, 0, .120, .022, SC, 22, 7); G.ball(0, .008, 0, .040, d, 10, .6); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI; G.rod([0, 0, 0], [Math.sin(a) * .115, 0, Math.cos(a) * .115], .013, W0, 5); } G.up(); }
  return G;
}
// una ruota, con l'asse lungo x; il raggio è 1 e la larghezza 1: si scala
export function ruotaGeo() { const G = new Geo(); G.at(0, 0, 0, 0, 1, 0, -PI / 2); G.lathe(0, -.5, 0, [[.01, .12], [.60, .10], [.66, .02], [.88, 0], [.985, .13], [1, .30], [1, .70], [.985, .87], [.88, 1], [.66, .98], [.60, .90], [.01, .88]], ['#ffffff', '#ffffff', '#ffffff', '#4a4270', '#3d3560', '#3a325c', '#3a325c', '#3d3560', '#4a4270', '#ffffff', '#ffffff', '#ffffff'], 22); G.up(); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.at(s * .42, Math.cos(a) * .36, Math.sin(a) * .36, 0, [.5, 1, 1]); G.ball(0, 0, 0, .13, '#ff7fa5', 8); G.up(); } G.at(s * .43, 0, 0, 0, [.6, 1, 1]); G.ball(0, 0, 0, .20, '#ffc83d', 10); G.up(); } return G.build(); }
// un avversario tutto intero, tranne le ruote
export function rivale(o) { const G = new Geo(); telaio(G, o.c); const [, y, z] = SEDILE, M = mat(0, y - .02, z + .02, 0, o.s); G.aggiungi(animal(o.k, o.seme, { ...(o.opt || {}), hat: false }), M, 0); const C = new Geo(); CAPPELLO.aviatore(C, o.cap); const h = TESTA[o.k]; G.aggiungi(C.build(), M.clone().multiply(mat(h[0], h[1], h[2], 0, h[3], -.06)), 0); // la sciarpa al vento
  { const y0 = y + (h[1] - .20) * o.s, z0 = z - .13 * o.s; G.pipe([[0, y0, z0], [.03, y0 + .02, z0 - .13], [-.02, y0 + .05, z0 - .27], [.04, y0 + .04, z0 - .40]], .035, o.c[2], 6); } return G.build(); }
