// Via Monte Napoleone: le dieci botteghe una di fronte all'altra, dai piedi della Torre verso l'isola di cioccolata.
// Qui c'è tutto quello che sta fra le facciate: il pavimento, i due archi d'ingresso, i ciliegi nelle fioriere, i lampioni, il cielo di lucine, i pergolati dei passaggi.
import { STRADE, MEZZA, POSTO } from './tracciato.js';
import { CASE_B } from './borgo.js';
import { INGOMBRI } from './retricase.js';
import * as T from 'three';
import { lerp, clamp, mixc, rng } from './core.js';
import { VIALE, TANA, P, inViale, daTictac, dKart } from './map.js';
import { telo, sagoma, bollo, cuoreSu, stellaSu } from './tetti.js';
import { BOTTEGHE_B, NUOVI } from './borgo.js';
import { rampicante, albero } from './flora.js';
import { lanterna } from './retri.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, W0 = '#fffaf0', ORO = '#ffc83d', FERRO = '#3a3a78', LEGNO = '#d99a5c', PIETRA = '#fff1de';
const FOGLIE = ['#2f9e44', '#46b84f', '#6fcf4a', '#2b8a55'], FIORI = ['#ff3f66', '#ffc21f', '#ffffff', '#a558ff', '#ff7a2a', '#ff7fb0', '#4f9cff'], VIVI = ['#ff3f66', '#ff8a24', '#ffd21f', '#2fc46a', '#2f9fff', '#a04df0', '#ff7fb8'];
const { x: X0, zm: ZM, f: F0 } = VIALE;
// i vuoti fra una bottega e l'altra, uguali dalle due parti: [centro, quanto è largo]
const fila = l => BOTTEGHE_B.filter(b => b.lato === l).sort((a, b) => a.n - b.n), OVEST = fila(-1), EST = fila(1);
export const VUOTI_V = OVEST.slice(1).map((b, i) => { const a = OVEST[i], z0 = a.z + a.spec.w / 2, z1 = b.z - b.spec.w / 2; return [(z0 + z1) / 2, z1 - z0]; });

// ---------------------------------------------------------------- il pavimento: '#f00' ciottoli, '#0f0' pietra, '#00f' terra battuta, '#000' prato
export function lastrico(k, S3) {
  const g = k.getContext('2d'), s = k.width / S3, X = v => (v + S3 / 2) * s, r = (c, x0, z0, x1, z1) => { g.fillStyle = c; g.fillRect(X(x0), X(z0), (x1 - x0) * s, (z1 - z0) * s); }, linea = (p, w, c) => { g.strokeStyle = c; g.lineWidth = w * s; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), X(q[1]))); g.stroke(); }, V = '#0f0', C = '#f00', B = '#00f', t = P.tower;
  r('#000', X0 - 12.9, 67.4, X0 + 12.5, 107.2); for (const e of [-1, 1]) linea([[t.x + e * 21, t.z + 20], [t.x + e * 13, t.z + 58]], 2.4, B); linea([[t.x - 21, t.z + 20], [t.x + 21, t.z + 20]], 2.6, B);
  r(V, X0 - F0 - .4, VIALE.z0 - 1.4, X0 + F0 + .4, VIALE.z1 + 1.4); r(V, X0 - 5, 58.6, X0 + 5, VIALE.z0); r(V, X0 - 4.6, VIALE.z1, X0 + 4.6, 118);
  // il vicolo dietro le botteghe e i passaggi per arrivarci
  for (const e of [-1, 1]) { const a = X0 + e * 12.3, b = X0 + e * 13.7; r(V, Math.min(a, b), VIALE.z0 - .6, Math.max(a, b), VIALE.z1 + .8); for (const [z, w] of VUOTI_V) r(C, Math.min(X0 + e * F0, b), z - w / 2 - .1, Math.max(X0 + e * F0, b), z + w / 2 + .1); }
  r(C, X0 - 2.9, 58.6, X0 + 2.9, 118); linea([[-66, 114], [-66, 118], [-72, 114.4]], 5.2, C);
  for (let z = 71.2; z < 105; z += 3.80) r(V, X0 - 2.9, z, X0 + 2.9, z + .42); for (const [p, w] of NUOVI) linea(p, w, B);
  // sotto l'asfalto della Panoramica: pietra, così non ci cresce l'erba
  for (const r of STRADE) { const p = []; for (let i = 0; i <= r.N; i += 3) p.push([r.X[i], r.Z[i]]); linea(p, MEZZA * 2 + .34, V); }
  // il posto auto di Bea e il vialetto fino alla strada
  { const c = Math.cos(POSTO.ry), n = Math.sin(POSTO.ry), q = (a, b) => [POSTO.x + a * c + b * n, POSTO.z - a * n + b * c], F = (col, w, b0, b1) => { g.fillStyle = col; g.beginPath(); [[-w, b0], [w, b0], [w, b1], [-w, b1]].forEach((p, i) => { const [x, z] = q(...p); g[i ? 'lineTo' : 'moveTo'](X(x), X(z)); }); g.closePath(); g.fill(); }; F(V, POSTO.w, -POSTO.l, POSTO.l + 3.2); F(C, POSTO.w - .42, -POSTO.l + .4, POSTO.l + 3.2); }
  // la tana del capitano: terra sotto la sabbia, e il sentiero che ci arriva dal giardino
  { const c = Math.cos(TANA.ry), n = Math.sin(TANA.ry), q = (a, b) => [TANA.x + a * c + b * n, TANA.z - a * n + b * c]; g.fillStyle = B; g.beginPath(); g.ellipse(X(q(0, -2.6)[0]), X(q(0, -2.6)[1]), 6.7 * s, 4.1 * s, -TANA.ry, 0, Math.PI * 2); g.fill(); linea([q(3.4, -21.5), q(1.2, -18), q(-.6, -14), q(.2, -10), q(.9, -5)], 1.5, B); }
}

// ---------------------------------------------------------------- mosaici: una rosa al centro per ogni coppia di botteghe, e un nastro che porta a ogni porta
const T1 = [1, 0, 0], T2 = [0, 0, -1], goccia = (w, l, n = 16) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [-sin(t) * w * (.74 + .34 * cos(t)), cos(t) * l]; }), giraP = (a, P) => P.map(([x, y]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]);
function rosa(G, u, v, R, c1, c2) {
  const F = (k, fn) => G.fino(k, fn), o = y => [u, y, v]; G.disc(u, .016, v, R, ORO, 48, R * .955); G.disc(u, .017, v, R * .95, '#fff0d8', 48);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 1) / 24 * TAU, p = (t, q) => [u + sin(t) * q, .021, v + cos(t) * q]; G.quad(p(a, R * .94), p(b, R * .94), p(b, R * .84), p(a, R * .84), i % 2 ? W0 : sin((a + b) / 2) > 0 ? c2 : c1); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, c = sin(a) > 0 ? c2 : c1, m = R * .47, q = y => [u + sin(a) * m, y, v + cos(a) * m]; sagoma(G, q(.022), T1, T2, giraP(a + PI, goccia(R * .185, R * .34)), c); F(4, () => { sagoma(G, q(.026), T1, T2, giraP(a + PI, goccia(R * .125, R * .245)), mixc(c, '#ffffff', .45)); const e = (i + 1) / 8 * TAU; G.disc(u + sin(e) * R * .70, .024, v + cos(e) * R * .70, R * .055, ORO, 12); }); }
  bollo(G, o(.028), T1, T2, R * .20, ORO, 22); F(4, () => cuoreSu(G, o(.032), T1, T2, R * .13, '#ff3f66'));
}
function nastro(G, a, b, c) { // dalla rosa alla porta: scacchi color crema col bordo colorato
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, at = (t, w, y) => [a[0] + ux * t + uz * w, y, a[1] + uz * t - ux * w], n = Math.max(3, Math.round(L / .58)), str = (t0, t1, w0, w1, y, cl) => G.quad(at(t0, w1, y), at(t1, w1, y), at(t1, w0, y), at(t0, w0, y), cl);
  str(0, L, -.21, .21, .018, '#fff4e0'); str(0, L, .21, .27, .0185, c); str(0, L, -.27, -.21, .0185, c); G.fino(4, () => { for (let i = 0; i < n; i++) { const p = at((i + .5) / n * L, 0, .023), r = .15; G.quad([p[0] + ux * r, p[1], p[2] + uz * r], [p[0] + uz * r * .8, p[1], p[2] - ux * r * .8], [p[0] - ux * r, p[1], p[2] - uz * r], [p[0] - uz * r * .8, p[1], p[2] + ux * r * .8], i % 2 ? ORO : c); } });
}

// ---------------------------------------------------------------- una fioriera lunga di maiolica, con le due panche: dentro ci sta un ciliegio
function fioriera(G, seme, c, L = 2.7) {
  const r = rng(seme), F = (k, fn) => G.fino(k, fn), h = .46, W = .50, X = L / 2 - W; // un ovale lungo: due mezzi cerchi e un tratto dritto
  const giro = (k, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * TAU, s = sin(t), q = cos(t); return [s * (W + k), (q > 0 ? 1 : -1) * X * (Math.abs(q) > .02 ? 1 : 0) + q * (W + k)]; }), fascia = (k0, y0, k1, y1, c0, c1) => { const a = giro(k0), b = giro(k1); for (let i = 0; i < a.length - 1; i++) G.quad([a[i][0], y0, a[i][1]], [a[i + 1][0], y0, a[i + 1][1]], [b[i + 1][0], y1, b[i + 1][1]], [b[i][0], y1, b[i][1]], c0, c1 || [.86, .86, 1, 1]); };
  G.kind(2, () => { fascia(.05, 0, .05, .09, '#f3dcc8'); fascia(.05, .09, 0, .11, '#fff1de'); }); G.kind(10, () => { fascia(0, .10, 0, h - .06, c, [.80, .80, 1, 1]); fascia(0, h - .06, .06, h - .03, W0); fascia(.06, h - .03, .06, h + .03, W0); fascia(.06, h + .03, -.07, h + .03, '#fffdf6', [1, 1, 1, 1]); fascia(-.07, h + .03, -.09, h - .06, mixc(c, '#ffffff', .4)); }); fascia(.004, .105, .004, .135, ORO); fascia(.004, h - .095, .004, h - .065, ORO);
  { const a = giro(-.08); for (let i = 0; i < a.length - 1; i++) G.tri(G.v(0, h - .04, 0, 0, 1, 0, '#7a4e34'), G.v(a[i][0], h - .04, a[i][1], 0, 1, 0, '#7a4e34'), G.v(a[i + 1][0], h - .04, a[i + 1][1], 0, 1, 0, '#7a4e34')); }
  // le piastrelle dipinte sui fianchi
  F(3, () => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = (i - 2) * X * .46, o = [s * (W + .008), .25, z], a = [0, 0, -s], b = [0, 1, 0]; i % 2 ? stellaSu(G, o, a, b, .078, ORO) : cuoreSu(G, o, a, b, .070, W0); } });
  // fiori fitti, a macchie di due colori
  const c1 = FIORI[seme % 7], c2 = FIORI[(seme * 3 + 2) % 7]; for (let i = 0; i < 26; i++) { const t = i / 26 * TAU, q = cos(t), x = sin(t) * (W - .14), z = (q > 0 ? 1 : -1) * X * Math.min(1, Math.abs(q) * 3) + q * (W - .14), y = h + .02 + r() * .05; G.bolla(x, y, z, .115 + r() * .03, FOGLIE[i % 4], 7, .85); const k = i % 3 ? c1 : c2; G.da(2, () => F(3, () => G.bolla(x * 1.04, y + .115, z, .058, k, 6, .75))); F(1, () => { for (let j = 0; j < 5; j++) { const e = j / 5 * TAU; G.bolla(x * 1.04 + sin(e) * .040, y + .115, z + cos(e) * .040, .027, k, 5, .7); } G.bolla(x * 1.04, y + .13, z, .020, k === '#ffc21f' ? '#ff7a2a' : '#ffd84a', 5); }); if (i % 4 === 1) { G.bolla(x * 1.28, h - .02, z, .070, FOGLIE[(i + 1) % 4], 6); F(3, () => { G.bolla(x * 1.34, h - .10, z, .046, FOGLIE[i % 4], 6); G.bolla(x * 1.37, h - .06, z + .03, .032, k, 6); }); } }
  // le panche: guardano il viale e la vetrina
  for (const s of [-1, 1]) { const x = s * (W + .30), wL = 1.36; G.kind(4, () => { for (const [q, y] of [[-.13, .425], [0, .43], [.13, .425]]) G.box(x + q, y, 0, .115, .04, wL, q ? LEGNO : '#cf8c4e', { b: .012 }); }); for (const e of [-1, 1]) { G.pipe([[x - .16, .42, e * .50], [x - .17, .22, e * .50], [x - .13, .02, e * .50]], .020, FERRO, 5); G.pipe([[x + .16, .42, e * .50], [x + .17, .22, e * .50], [x + .13, .02, e * .50]], .020, FERRO, 5); G.rod([x - .17, .405, e * .50], [x + .17, .405, e * .50], .016, FERRO, 4); F(1, () => G.pipe(Array.from({ length: 9 }, (_, k) => { const t = k / 8 * TAU * .85; return [x + .075 * cos(t), .27 + .075 * sin(t), e * .50]; }), .010, FERRO, 4)); } }
}

// ---------------------------------------------------------------- il lampione: tre globi come a Parigi, due cesti di fiori e la bandiera della bottega
const HL = 3.56;
function lampione(G, c, i) {
  const F = (k, fn) => G.fino(k, fn); G.kind(2, () => G.lathe(0, 0, 0, [[.34, 0], [.34, .10], [.28, .14], [.25, .32], [.29, .38], [.28, .43], [.16, .48]], PIETRA, 18, { ao: .78 }));
  G.lathe(0, .46, 0, [[.15, 0], [.16, .05], [.10, .12], [.085, .30], [.115, .36], [.115, .40], [.070, .46], [.052, 2.30], [.075, 2.36], [.075, 2.42], [.05, 2.48], [.045, 2.86]], FERRO, 14); F(2, () => { for (const y of [.80, .86, 2.80, 2.90]) G.ring(0, y, 0, y < 1 ? .115 : .078, .014, ORO, 14, 4); });
  const globo = (x, y, z, s) => { G.lathe(x, y - .10 * s, z, [[.03 * s, 0], [.11 * s, .035 * s], [.125 * s, .075 * s], [.10 * s, .10 * s]], ORO, 12); G.lit(1, () => G.bolla(x, y + .14 * s, z, .185 * s, '#fff1c4', 14)); G.lathe(x, y + .30 * s, z, [[.09 * s, 0], [.05 * s, .05 * s], [.015 * s, .15 * s]], FERRO, 10); F(3, () => G.bolla(x, y + .47 * s, z, .026 * s, ORO, 7)); };
  globo(0, HL - .14, 0, 1.12); for (const s of [-1, 1]) { G.pipe(Array.from({ length: 11 }, (_, k) => { const t = k / 10; return [0, 2.86 + .30 * sin(t * PI * 1.25) - .02 * t, s * (.05 + .55 * sin(t * PI * .5))]; }), .024, FERRO, 6); F(3, () => G.pipe(Array.from({ length: 11 }, (_, k) => { const t = k / 10 * TAU * .95; return [0, 2.80 + .10 * sin(t) * (1 - k * .05), s * (.26 + .10 * cos(t) * (1 - k * .05))]; }), .013, FERRO, 4)); globo(0, 2.76, s * .60, .86);
    // il cesto fiorito
    const zc = s * .46; G.rod([0, 2.18, 0], [0, 2.18, zc], .016, FERRO, 5); G.rod([0, 2.18, zc], [0, 2.02, zc], .008, FERRO, 3); for (let k = 0; k < 3; k++) { const t = k / 3 * TAU; F(3, () => G.rod([0, 2.04, zc], [sin(t) * .17, 1.80, zc + cos(t) * .17], .006, FERRO, 3)); } G.lathe(0, 1.62, zc, [[.02, 0], [.12, .05], [.18, .13], [.19, .19]], '#a8683a', 12); for (let k = 0; k < 9; k++) { const t = k / 9 * TAU; G.bolla(sin(t) * .13, 1.84, zc + cos(t) * .13, .085, FOGLIE[k % 4], 7); F(3, () => { G.bolla(sin(t + .3) * .18, 1.89, zc + cos(t + .3) * .18, .050, FIORI[(k * 2 + i) % 7], 7); if (k % 2) { G.rod([sin(t) * .19, 1.82, zc + cos(t) * .19], [sin(t) * .23, 1.54, zc + cos(t) * .23], .009, FOGLIE[1], 3); G.bolla(sin(t) * .23, 1.54, zc + cos(t) * .23, .032, FIORI[(k + i) % 7], 6); G.bolla(sin(t) * .22, 1.68, zc + cos(t) * .22, .030, FIORI[(k + i + 3) % 7], 6); } }); } }
}

// ---------------------------------------------------------------- il cielo di lucine: fili di lampadine da una facciata all'altra, con cuori, stelle e lune appese
function filo(G, A, B, giu, seme, appesi) {
  const L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(8, Math.round(L / .52)), at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - 4 * giu * t * (1 - t), lerp(A[2], B[2], t)], P1 = Array.from({ length: n + 1 }, (_, i) => at(i / n)); G.pipe(P1, .011, '#4a3a6a', 3);
  for (let i = 1; i < n; i++) { const p = P1[i]; G.fino(1, () => G.lathe(p[0], p[1] - .075, p[2], [[.024, 0], [.026, .05], [.012, .075]], FERRO, 6)); G.lit(1, () => G.bolla(p[0], p[1] - .125, p[2], .066, ['#ffe08a', '#fff3cf', '#ffd0a0'][(i + seme) % 3], 8, 1.15)); }
  for (const [t, k, c, s] of appesi || []) { const p = at(t), y = p[1] - .46 * s; G.rod([p[0], p[1], p[2]], [p[0], y + .24 * s, p[2]], .007, '#4a3a6a', 3); for (const f of [1, -1]) { const a = [f, 0, 0], b = [0, 1, 0], o = d => [p[0], y, p[2] + f * d]; G.lit(1, () => (k === 'cuore' ? cuoreSu : stellaSu)(G, o(.035), a, b, (k === 'cuore' ? .24 : .29) * s, c)); (k === 'cuore' ? cuoreSu : stellaSu)(G, o(.030), a, b, (k === 'cuore' ? .285 : .35) * s, ORO); } }
}

// ---------------------------------------------------------------- l'arco d'ingresso: due pilastri di pietra, il ferro battuto, le rose e il nome del viale
const HA = 3.30, XA = 4.35;
function arco(G) {
  const F = (k, fn) => G.fino(k, fn);
  for (const s of [-1, 1]) { const x = s * XA; G.kind(2, () => { G.box(x, 0, 0, .86, .26, .86, '#f3dcc8', { b: .04 }); G.box(x, .24, 0, .66, 2.30, .66, PIETRA, { b: .035, ao: .85 }); G.box(x, 2.52, 0, .88, .14, .88, W0, { b: .04 }); }); G.box(x, .30, 0, .74, .10, .74, '#ffd9c8', { b: .02 }); G.box(x, 2.40, 0, .74, .09, .74, ORO, { b: .02 }); G.box(x, 2.66, 0, .62, .10, .62, PIETRA, { b: .03 });
    for (const f of [1, -1]) { G.kind(10, () => G.box(x, .62, f * .34, .42, 1.50, .03, mixc('#ff7fa8', '#ffffff', .10), { b: .012, skip: '' })); F(3, () => { for (let i = 0; i < 3; i++) (i % 2 ? stellaSu : cuoreSu)(G, [x, .92 + i * .46, f * .372], [f, 0, 0], [0, 1, 0], i % 2 ? .12 : .11, i % 2 ? ORO : W0); }); }
    // un vaso di rose in cima a ogni pilastro
    G.kind(10, () => G.lathe(x, 2.74, 0, [[.14, 0], [.10, .06], [.18, .14], [.27, .30], [.30, .40], [.25, .40]], W0, 16)); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; G.bolla(x + sin(a) * .19, 3.18, cos(a) * .19, .12, FOGLIE[i % 4], 7); F(3, () => G.bolla(x + sin(a + .3) * .22, 3.28, cos(a + .3) * .22, .066, ['#ff3f7a', '#ff7fb0', '#fff0f5'][i % 3], 8)); } G.bolla(x, 3.28, 0, .18, FOGLIE[1], 9); F(3, () => { G.bolla(x, 3.46, 0, .075, '#ff3f7a', 9); G.bolla(x + .10, 3.42, .08, .066, '#fff0f5', 8); }); }
  // due costole di ferro e i riccioli in mezzo
  const pt = (t, k) => { const a = PI * (1 - t); return [cos(a) * (XA - .30), HA - .55 + sin(a) * (1.62 + k), 0]; }, n = 34; for (const [k, r] of [[0, .040], [.46, .034]]) for (const e of [-.09, .09]) G.pipe(Array.from({ length: n + 1 }, (_, i) => { const p = pt(i / n, k * sin(PI * i / n)); return [p[0], p[1], e]; }), r, FERRO, 6);
  F(4, () => { for (let i = 1; i < n; i++) { const t = i / n, a = pt(t, 0), b = pt(t, .46 * sin(PI * t)); if (Math.abs(b[1] - a[1]) < .1) continue; if (i % 2) G.rod(a, b, .014, FERRO, 4); else G.ring((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, (b[1] - a[1]) * .34, .013, ORO, 12, 4, true); } });
  // la targa col nome e la tartarughina d'oro in cima
  const y = HA + .52; G.box(0, y - .03, 0, 3.96, .86, .29, ORO, { b: .09 }); G.box(0, y + .02, 0, 3.82, .76, .325, '#c22a63', { b: .08 }); F(3, () => { for (const f of [1, -1]) for (const s of [-1, 1]) cuoreSu(G, [s * 1.80, y + .40, f * .17], [f, 0, 0], [0, 1, 0], .085, ORO); }); for (const s of [-1, 1]) { G.bolla(s * 2.00, y + .40, 0, .11, ORO, 12); G.pipe([[s * 1.72, y + .80, 0], [s * 1.36, y + .98, 0], [s * .90, y + .90, 0], [s * .62, y + 1.06, 0], [s * .40, y + 1.0, 0]], .030, FERRO, 6); }
  for (const f of [1, -1]) { cuoreSu(G, [0, y + 1.16, f * .055], [f, 0, 0], [0, 1, 0], .36, ORO); G.lit(1, () => cuoreSu(G, [0, y + 1.165, f * .068], [f, 0, 0], [0, 1, 0], .28, '#ff4f7a')); }
  // due lanterne che pendono
  for (const s of [-1, 1]) { const x = s * 2.75, p = pt((x / (XA - .30) + 1) / 2 ? 1 - Math.acos(clamp(x / (XA - .30), -1, 1)) / PI : .5, 0), yy = p[1]; G.rod([x, yy, 0], [x, yy - .34, 0], .012, FERRO, 4); lanterna(G, x, yy - .80, 0, 1.6); }
  return { rami: [-1, 1].map(s => [[s * (XA - .32), .30, .24 * s], [s * (XA - .34), 1.3, .30 * s], [s * (XA - .30), 2.35, .20 * s], [s * (XA - .55), 3.35, .05], [s * (XA - 1.05), 3.92, .02]]) };
}

// ---------------------------------------------------------------- il pergolato di un passaggio: tre archetti di ferro su cui si arrampicano le rose o il glicine. Lungo x, largo w
function pergola(G, w, L) {
  const X = w / 2 - .10, H = 2.25, n = 4, S1 = (x, l = []) => { const p = [[x, 0, -X], [x, H * .5, -X], [x, H, -X]]; for (let i = 1; i < 10; i++) { const a = PI - PI * i / 10; p.push([x, H + sin(a) * X * .72, cos(a) * X]); } p.push([x, H, X], [x, H * .5, X], [x, 0, X]); return p; }; const P1 = []; for (let i = 0; i < n; i++) { const p = S1((i / (n - 1) - .5) * L); P1.push(p); G.pipe(p, .032, W0, 6); }
  for (let k = 1; k < P1[0].length - 1; k++) if (k % 2 || k === 2) G.pipe(P1.map(p => p[k]), .020, W0, 5); for (const p of [P1[0], P1[n - 1]]) for (const k of [0, P1[0].length - 1]) G.kind(2, () => G.box(p[k][0], 0, p[k][2], .16, .22, .16, PIETRA, { b: .02 }));
  const x = -L / 2; G.rod([x, H + X * .72, 0], [x, H + X * .72 - .22, 0], .010, FERRO, 4); lanterna(G, x, H + X * .72 - .60, 0, 1.0);
  return { X, H, L };
}

// ================================================================ si costruisce
export function viale(W, mo, Geo) {
  const q = W.viale = { alberi: [], posti: [], urti: [], luci: [] }, G = new Geo(); G.at(X0, 0, ZM);
  const solo = (x, z, ry, fn) => { const g = new Geo(), e = fn(g); mo.copie([{ x: X0 + x, y: 0, z, ry, mio: 1 }], g.build({ k0: mo.k0 || 0, tieni: false, prestito: true })); return e; }, urto = (...a) => q.urti.push(a);
  // per terra
  G.kind(16, () => { OVEST.forEach((o, i) => { const e = EST[i], v = (o.z + e.z) / 2 - ZM, co = o.spec.aw || o.spec.c, ce = e.spec.aw || e.spec.c, R = 1.35; for (const [b, c] of [[o, co], [e, ce]]) { const d = W.doors.find(t => t.spec === b.spec), p = [d.fx + sin(b.ry) * .62 - X0, d.fz + cos(b.ry) * .62 - ZM], a = Math.atan2(p[0], p[1] - v); nastro(G, [sin(a) * (R - .02), v + cos(a) * (R - .02)], p, c); } rosa(G, 0, v, R, co, ce); }); });
  // fra una bottega e l'altra: nei due vuoti in mezzo e alle estremità un ciliegio, negli altri due un lampione
  const CF = ['#ff6f95', '#2f9fff', '#19b88a', '#a04df0', '#ff9a2e', '#ff4f7a', '#2fc4c4', '#8f6fff'], MA = [[VIALE.z0 + .2, 2], [VUOTI_V[1][0], 0], [VUOTI_V[2][0], 1], [VIALE.z1 - .2, 2]]; let nf = 0; for (const s of [-1, 1]) for (const [z, v] of MA) { const x = s * 4.55, i = nf++; solo(x, z, 0, g => fioriera(g, 11 + i * 5, CF[i])); q.alberi.push({ x: X0 + x, y: .40, z, s: .78, k: 0, v: (v + (s > 0)) % 3, ry: i * 1.7, mio: 1 }); urto('box', X0 + x, z, .98, .72, 0, .47); urto('box', X0 + x, z, .52, 1.38, 0, .50); urto('cyl', X0 + x, z, .20, 0, 2.6); q.posti.push({ x: X0 + x - .80, z, ry: -PI / 2 }, { x: X0 + x + .80, z, ry: PI / 2 }); }
  for (const s of [-1, 1]) for (const [k, j] of [[0, 0], [3, 1]]) { const z = VUOTI_V[k][0], x = s * 4.9; solo(x, z, 0, g => lampione(g, CF[(k + (s > 0 ? 3 : 0)) % 8], k + j)); urto('cyl', X0 + x, z, .30, -1, .46); urto('cyl', X0 + x, z, .13, 0, 3.4); q.luci.push([X0 + x, .76, z, .8, 2]); }
  // gli archi
  const rami = []; for (const [z, ry] of [[VIALE.z0 - 1.05, PI], [VIALE.z1 + 1.05, 0]]) { const a = solo(0, z, ry, arco); for (const s of [-1, 1]) urto('box', X0 + s * XA, z, .43, .43, -1, 3.2); rami.push([z, ry, a.rami]); q.archi = [...(q.archi || []), z]; }
  rami.forEach(([z, ry, R], i) => { const L = [], r = rng(31 + i * 7); for (const P1 of R) for (let j = 0; j < P1.length - 1; j++) { const a = P1[j], b = P1[j + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .27)); for (let k = 0; k < n; k++) { const t = k / n, g = 1 - (j + t) / P1.length * .45; L.push([lerp(a[0], b[0], t) + (r() - .5) * .16, lerp(a[1], b[1], t) + (r() - .5) * .08, lerp(a[2], b[2], t) + (r() - .5) * .10, (.17 + r() * .08) * g]); } } mo.copie([{ x: X0, y: 0, z, ry, s: 1, mio: 1 }], rampicante(L, 41 + i, ['#ff3f7a', '#ff7fb0', '#fff0f5', '#ff5f8f', '#ffc2d8']), 'foglie', true); });
  // i pergolati: rose da una parte, glicine dall'altra
  for (const [i, e] of [-1, 1].entries()) VUOTI_V.forEach(([z, w], k) => { const L = 3.4, x = e * (F0 + 2.55); const o = solo(x, z, e > 0 ? 0 : PI, g => pergola(g, w + .02, L)), via = [], r = rng(60 + k * 3 + i); for (let j = 0; j < 9; j++) { const px = (j / 8 - .5) * L; for (let m = 0; m <= 8; m++) { const a = PI * m / 8; if (r() < .18) continue; via.push([px + (r() - .5) * .16, o.H + sin(a) * o.X * .72 + .05, cos(a) * o.X, .17 + r() * .06]); } if (j % 4 === 0) for (const s of [-1, 1]) for (let y = .4; y < o.H; y += .30) if (r() < .72) via.push([px + (r() - .5) * .10, y, s * o.X, .12 + r() * .05]); } mo.copie([{ x: X0 + x, y: 0, z, ry: e > 0 ? 0 : PI, s: 1, mio: 1 }], rampicante(via, 71 + k + i * 4, (k + i) % 2 ? ['#b28cff', '#d0b4ff', '#9a70f0', '#ffffff'] : ['#ff5f8f', '#ff8fb4', '#ffffff', '#ff3f66']), 'foglie', true); (W.luciMonte ||= []).push([X0 + x, .9, z, 2.8, .55]); for (const s of [-1, 1]) for (const t of [-.5, .5]) urto('cyl', X0 + x + t * L, z + s * o.X, .09, 0, 2.2); });
  // le lucine: dritte sui vuoti, incrociate fra un vuoto e l'altro
  { const zz = [VIALE.z0 + .35, ...VUOTI_V.map(v => v[0]), VIALE.z1 - .35].map(z => z - ZM), H = (l, i) => { const a = (l < 0 ? OVEST : EST), b = a[Math.min(4, i)], c = a[Math.max(0, i - 1)]; return Math.min(...[b, c].map(k => (k.spec.gh || 3) + k.spec.fl * 2.15)) - .44; }, gan = (l, i) => { const y = H(l, i), z = zz[i], x = l * (F0 - .55); G.rod([l * (F0 + .1), y - .30, z], [x, y, z], .024, FERRO, 5); G.rod([l * (F0 + .1), y, z], [x, y, z], .020, FERRO, 5); G.bolla(x, y, z, .05, ORO, 8); return [x, y, z]; }, A = [-1, 1].map(l => zz.map((_, i) => gan(l, i))), CO = ['#ff5f8a', '#ffd23f', '#8fd0ff', '#c9a2ff', '#ff9a4a'];
    /* vicino agli archi le lucine corrono lungo i lati: la scritta resta libera */ zz.forEach((_, i) => i && i < zz.length - 1 && filo(G, A[0][i], A[1][i], .62, i, [[.5, i % 2 ? 'stella' : 'cuore', i % 2 ? '#fff0b0' : '#ff5f8a', 1.15], [.27, i % 2 ? 'cuore' : 'stella', CO[i % 5], .8], [.73, i % 2 ? 'cuore' : 'stella', CO[(i + 2) % 5], .8]])); for (let i = 0; i < zz.length - 1; i++) { const e = i && i < zz.length - 2 ? 1 : 0; filo(G, A[0][i], A[e][i + 1], .55, i + 2); filo(G, A[1][i], A[1 - e][i + 1], .55, i + 4); } }
  G.up(); mo.fisso(G); targhe(W, mo, q); return q;
}
// il nome scritto sugli archi, dalle due parti
function targhe(W, mo, q) {
  const k = document.createElement('canvas'); k.width = 1024; k.height = 440; const g = k.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '132px "Grand Hotel", cursive'; g.fillStyle = 'rgba(40,6,30,.45)'; g.fillText('Via Monte Napoleone', 512, 116); g.fillStyle = '#fff3cf'; g.fillText('Via Monte Napoleone', 512, 108);
  /* sotto: la targa di marmo come quelle di Milano */ g.fillStyle = '#3a3348'; g.font = '600 74px Georgia, "Times New Roman", serif'; g.fillText('VIA', 512, 280); g.fillText('MONTE NAPOLEONE', 512, 370, 940); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), P1 = [], U1 = [], I = [];
  for (const z of q.archi) for (const f of [1, -1]) { const n = P1.length / 3, w = 1.74 * f, y = HA + .54, h = .745, zz = z + f * .173; P1.push(X0 - w, y, zz, X0 + w, y, zz, X0 + w, y + h, zz, X0 - w, y + h, zz); U1.push(0, .5, 1, .5, 1, 1, 0, 1); I.push(n, n + 1, n + 2, n, n + 2, n + 3); } const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P1, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(U1, 2)); b.setIndex(I); const o = new T.Mesh(b, m); o.renderOrder = 1; mo.scene.add(o);
}
// quando tutto il resto della città è a posto: qui si toglie quello che era cresciuto a caso e si mettono i muri veri
export function sgombera(W, C, H1) {
  for (const b of CASE_B) for (const [x, hx, d] of INGOMBRI[b.j] || []) { const s = Math.sin(b.ry), c = Math.cos(b.ry), z = -(b.spec.d / 2 + d / 2); C.obox(b.x + c * x + s * z, b.z - s * x + c * z, b.ry, 0, 0, hx, d / 2, b.y || 0, (b.y || 0) + 1.5).mio = 1; }
  const dentro = o => (inViale(o.x, o.z) || daTictac(o.x, o.z)) && !o.mio, via = new Set(); for (const l of C.g.values()) for (const o of l) if (dentro(o)) via.add(o); for (const l of C.g.values()) for (let i = l.length; i--;) if (via.has(l[i])) l.splice(i, 1);
  for (const L of [W.trees, W.beds]) for (let i = L?.length; i--;) if (dentro(L[i])) L.splice(i, 1); for (const f of W.poi || []) f(); W.poi = null; for (let i = 0; i < H1.length; i++) if (H1[i].poi) H1[i] = H1[i].poi;
  const q = W.viale; for (const [t, x, z, ...r] of q.urti) (t === 'box' ? C.box(x, z, ...r) : C.cyl(x, z, ...r)).mio = 1; W.trees.push(...q.alberi); (W.lamps ||= []).push(...q.luci);
}
export const fronde = (mo, q) => { for (const v of [0, 1, 2]) { const l = q.alberi.filter(t => t.v === v); if (l.length) mo.copie(l, albero(0, v), 'foglie', true); } };
