// La piazza: la fontana della tartarughina, il mosaico, gli alberi con la panca intorno, i pali da festa, i chioschi.
// Il centro è (0, 0): tutto si misura in giri intorno alla fontana. Gradi: 0 sud, 90 est (la Torre), 180 nord (il ponte), 270 ovest (casa di Bea).
import * as T from 'three';
import { U, lerp, clamp, mixc, col, rng } from './core.js';
import { PIAZZA } from './map.js';
import { telo, curva, cuscino, sagoma, bollo, cuoreSu, stellaSu } from './tetti.js';
import { scolpita, CORONA } from './figure.js';
import { rampicante } from './flora.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, RAD = PI / 180, W0 = '#fffaf0', ORO = '#ffc83d', FERRO = '#3a3a78', LEGNO = '#c98a4e';
const FOGLIE = ['#2f9e44', '#46b84f', '#6fcf4a', '#2b8a55'], FIORI = ['#ff3f66', '#ffc21f', '#ffffff', '#a558ff', '#ff7a2a', '#ff7fb0', '#4f9cff'], VIVI = ['#ff3f66', '#ff8a24', '#ffd21f', '#2fc46a', '#2f9fff', '#a04df0', '#ff7fb8'];
export const pol = (g, r) => [sin(g * RAD) * r, cos(g * RAD) * r];
// chi guarda da fuori verso il centro: destra, e il normale verso di lui
const fuori = a => [[cos(a), 0, -sin(a)], [0, 1, 0]], terra = a => [[-cos(a), 0, sin(a)], [sin(a), 0, cos(a)]];
// una figura per terra, col disegno rivolto verso fuori
const perTerra = (G, a, r, y, pts, c) => sagoma(G, [sin(a) * r, y, cos(a) * r], ...terra(a), pts, c);
const goccia = (w, l, n = 20) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [-sin(t) * w * (.74 + .34 * cos(t)), cos(t) * l]; });

// ---------------------------------------------------------------- la fontana
const RV = a => 2.58 + .17 * Math.abs(cos(a * 6)); // la vasca è un fiore di dodici petali
function fontana(G, acqua) {
  const n = 96, marmo = '#fff3e4', ombra = '#ffd9c8';
  G.kind(2, () => G.lathe(0, 0, 0, [[3.36, 0], [3.36, .10], [3.30, .145], [2.60, .145]], '#fbe6d2', 60, { ao: .78 }));
  const p1 = curva([[-.12, .13], [-.02, .19], [-.13, .34], [-.02, .52], [.06, .60]]); telo(G, (u, v) => { const a = TAU * u, [d, y] = p1(v), r = RV(a) + d; return [sin(a) * r, y, cos(a) * r]; }, n, 7, (u, v) => mixc(ombra, marmo, v * 1.4), (u, v) => .80 + .20 * v);
  telo(G, (u, v) => { const a = TAU * u, r = RV(a) + .06 - .30 * v; return [sin(a) * r, .60 + .055 * Math.pow(sin(PI * clamp(v, .001, .999)), .6), cos(a) * r]; }, n, 5, '#fffaf2');
  telo(G, (u, v) => { const a = -TAU * u, r = RV(a) - .24; return [sin(a) * r, lerp(.17, .60, v), cos(a) * r]; }, n, 2, (u, v) => mixc('#3fc3d6', '#bdf0f0', v));
  G.kind(16, () => G.disc(0, .17, 0, 2.52, '#5fd3e0', 40)); const F = (k, fn) => G.fino(k, fn);
  // dodici medaglioni di maiolica, uno per petalo
  G.kind(10, () => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12, [x, y] = fuori(a), r = 2.655, o = (d, h = 0) => [sin(a) * (r + d), .385 + h, cos(a) * (r + d)], c = ['#ff4f7a', '#2f9fff', '#ffb01f', '#19b88a', '#a04df0', '#ff7a2a'][i % 6]; bollo(G, o(.012), x, y, .165, ORO, 22); bollo(G, o(.020), x, y, .142, i % 2 ? '#fffaf0' : c, 22); const s = i % 2 ? c : '#fffaf0'; F(3, () => { if (i % 6 === 0 || i % 6 === 3) cuoreSu(G, o(.030, .004), x, y, .092, s); else if (i % 6 === 1 || i % 6 === 4) stellaSu(G, o(.030), x, y, .105, s); else { for (let k = 0; k < 6; k++) { const t = k / 6 * TAU, q = [o(.030)[0] + x[0] * cos(t) * .060, .385 + sin(t) * .060, o(.030)[2] + x[2] * cos(t) * .060]; bollo(G, q, x, y, .036, s, 10); } bollo(G, o(.036), x, y, .034, ORO, 10); } }); } });
  // monetine sul fondo: ognuna è un desiderio
  F(2, () => { const r = rng(77); for (let i = 0; i < 34; i++) { const a = r() * TAU, d = 1.25 + r() * 1.05; G.lathe(sin(a) * d, .172, cos(a) * d, [[.048, 0], [.048, .012], [.001, .012]], i % 4 ? ORO : '#fff0c0', 9); } });
  // il fiore di loto da cui nasce la conca
  G.lathe(0, 0, 0, [[1.06, .16], [1.06, .44], [.98, .52], [.60, .56], [.40, .72], [.30, .95], [.30, 1.12], [.52, 1.24]], ['#ffd0dc', '#fff3e4', '#fffaf2', '#ffc6d6', '#ffaac4', '#ff9dbd', '#ff9dbd', '#ffc6d6'], 26);
  G.kind(10, () => { for (const [k, m, r0, h, l, w, cA, cB, e] of [[0, 9, .62, .50, .74, .30, '#ff5f95', '#ffd3e2', .62], [1, 9, .42, .56, .82, .25, '#ff86b0', '#fff0f5', .22]]) for (let i = 0; i < m; i++) { const a = (i + k * .5) / m * TAU, S = sin(a), K = cos(a); telo(G, (u, v) => { const t = clamp(v), q = (clamp(u) - .5) * 2, b = w * Math.pow(sin(PI * Math.pow(t * .94 + .06, .72)), .8), R = r0 + l * e * Math.sin(t * PI * .55) - .10 * q * q * (1 - t * .3), y = h + l * t * (1 - e * .35) , X = q * b; return [S * R + K * X, y, K * R - S * X]; }, 6, 7, (u, v) => mixc(cA, cB, Math.pow(clamp(v), .8))); } });
  // la conca a conchiglia
  const p2 = curva([[.24, 1.14], [.62, 1.20], [1.04, 1.36], [1.27, 1.56], [1.34, 1.67]]), Rc = (a, v) => 1 + .036 * v * v * cos(a * 16); telo(G, (u, v) => { const a = TAU * u, [r, y] = p2(v), q = r * Rc(a, v); return [sin(a) * q, y + .02 * v * cos(a * 16), cos(a) * q]; }, 80, 8, (u, v) => mixc('#ff86b0', '#fff6ee', Math.pow(clamp(v), .9) * (.80 + .20 * cos(u * TAU * 16))), (u, v) => .82 + .18 * v);
  telo(G, (u, v) => { const a = TAU * u, w = clamp(v), r = (1.34 - .16 * w) * Rc(a, 1 - w); return [sin(a) * r, 1.67 + .02 * cos(a * 16) * (1 - w) + .035 * sin(PI * Math.min(1, w * 1.3)) - .11 * w * w, cos(a) * r]; }, 80, 4, '#fffaf2'); G.disc(0, 1.46, 0, 1.06, '#7fdbe4', 28);
  // il piedistallo della statua
  G.lathe(0, 0, 0, [[.62, 1.45], [.60, 1.62], [.46, 1.70], [.40, 1.80], [.44, 1.90], [.58, 1.96], [.60, 2.03], [.54, 2.07], [.001, 2.07]], ['#ff9dbd', '#fff3e4', ORO, '#ff86b0', '#ffaac4', ORO, '#fffaf2', '#fffaf2', '#ffe3ec'], 26); F(3, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; G.bolla(sin(a) * .605, 2.0, cos(a) * .605, .034, i % 2 ? '#ffffff' : '#ff5f86', 8); } });
  // lei: d'oro, col cuore di rubino e la coroncina
  const oro = { pelle: '#ffc22e', pancia: '#ffe9a6', a: '#ffd75e', b: '#ff9f2a', solco: '#d9731a', bordo: '#fff0b8', cuore: '#ff2f5e', occhi: '#5a2f12' };
  const lei = (x, y, z, ry, s, rx, C, tutto) => { G.at(x, y, z, ry, s, rx); G.kind(10, () => { const cor = tutto && (G => { G.at(0, .294, .172, 0, .74, -.12); CORONA(G); G.up(); }), o = { su: .24, basco: false, pinne: [.35, .34, .20, .12], extra: cor }; [[0, .013], [.012, .019], [.018, .028], [.030, .045]].forEach(([a, b], k) => G.da(k, () => G.fino(k, () => scolpita(G, C, { ...o, g: tutto ? a : b })))); G.da(4, () => { G.bolla(0, .13, -.03, .19, C.b, 10, .62); G.bolla(0, .225, .20, .115, C.pelle, 8); }); }); G.up(); };
  // nuota sulla cresta di un'onda
  G.kind(10, () => { const w = (a, v) => .5 + .5 * sin(a * 7 + v * 2.2); telo(G, (u, v) => { const a = TAU * u, t = clamp(v), r = .50 - .13 * sin(PI * t * .8) + .11 * t * t * t + .035 * t * w(a, t); return [sin(a) * r, 2.05 + t * (.24 + .10 * w(a, t)), cos(a) * r]; }, 56, 7, (u, v) => mixc('#1f9fe0', '#e9fbff', Math.pow(clamp(v), 1.6)), (u, v) => .86 + .14 * v); telo(G, (u, v) => { const a = -TAU * u, t = clamp(v), r = lerp(.36, .52, t); return [sin(a) * r, lerp(2.20, 2.29 + .10 * w(a, 1), t * t), cos(a) * r]; }, 56, 3, (u, v) => mixc('#5fd0f0', '#ffffff', clamp(v))); G.disc(0, 2.20, 0, .38, '#5fd0f0', 20); F(3, () => { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = .505 + .035 * w(a, 1); G.bolla(sin(a) * r, 2.30 + .10 * w(a, 1), cos(a) * r, .030 + .014 * (i % 3), '#ffffff', 7); } }); });
  lei(0, 2.20, -.02, 270 * RAD, 2.75, -.16, oro, 1);
  // le quattro piccoline che si arrampicano a bere, come nella fontana di Roma
  [['#ff8fb4', '#ff5f8f', '#ffd0de'], ['#6fc8ff', '#2f8fe8', '#d3efff'], ['#9be08a', '#3fae5a', '#e4fbd6'], ['#c9a2ff', '#8f5fe0', '#efe0ff']].forEach(([p, b, l], i) => { const a = (45 + i * 90) * RAD; lei(sin(a) * 1.50, 1.36, cos(a) * 1.50, a + PI, 1.18, -.92, { pelle: p, pancia: l, a: b, b: mixc(b, '#ffffff', .18), solco: mixc(b, '#2a1040', .30), bordo: l, cuore: '#ffffff', occhi: '#2a1040' }); });
  // l'acqua: due specchi, l'arco dalla bocca, dodici zampilli dal bordo e quattro veli che traboccano
  acqua.specchi.push([0, .505, 0, 2.50], [0, 1.60, 0, 1.17]); acqua.archi.push([-.70, 2.945, -.02, -2.02, .53, -.02, .30, 96, 1.0]); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; acqua.archi.push([sin(a) * 2.38, .66, cos(a) * 2.38, sin(a) * 1.42, .56, cos(a) * 1.42, .62, 34, .72]); G.at(sin(a) * 2.43, .635, cos(a) * 2.43, a + PI, 1, .55); G.kind(10, () => { G.lathe(0, 0, 0, [[.030, -.05], [.058, 0], [.062, .035], [.036, .085], [.026, .092]], [ORO, ORO, '#ffe08a', ORO, '#a8641a'], 12); F(2, () => { for (let k = 0; k < 6; k++) { const t = k / 6 * TAU; G.bolla(sin(t) * .055, .018, cos(t) * .055, .022, '#ffe08a', 6, 1.5); } }); }); G.up(); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU + (i % 2 ? .11 : -.11); acqua.veli.push([a, 1.36, 1.66, 1.66, .53, .13]); }
}

// ---------------------------------------------------------------- il mosaico: un girasole intorno alla fontana, e un raggio per ogni bottega
function mosaico(G, porte) {
  G.kind(16, () => {
    G.disc(0, .016, 0, 6.42, '#fff0d8', 72, 3.30); const F = (k, fn) => G.fino(k, fn);
    // l'acqua dipinta intorno alla vasca
    G.disc(0, .020, 0, 3.86, '#39b7ea', 72, 3.36); F(4, () => { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; perTerra(G, a, 3.61, .024, goccia(.13, .17, 12), i % 2 ? '#fffaf0' : '#9fe6f5'); } });
    G.disc(0, .021, 0, 3.94, ORO, 72, 3.86);
    // dodici petali grandi e dodici piccoli
    const C = ['#ff4f7a', '#ff9a2e', '#ffc92e', '#3fc46a', '#3f9fff', '#a45cf0'], pet = (w, l, n = 28) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, k = cos(t); return [-sin(t) * w * (.80 + .42 * k - .14 * k * k), k * l]; }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = C[i % 6], d = C[(i + 3) % 6]; perTerra(G, a + PI / 12, 5.32, .019, pet(.40, .66, 18), mixc(d, '#ffffff', .30)); F(4, () => perTerra(G, a + PI / 12, 5.46, .0225, pet(.24, .42, 14), W0)); F(3, () => { const p = pol((i + .5) * 30, 5.62); G.disc(p[0], .026, p[1], .10, ORO, 14); }); perTerra(G, a, 4.96, .024, pet(1.02, 1.02), c); F(5, () => perTerra(G, a, 5.03, .028, pet(.76, .80, 24), mixc(c, '#ffffff', .38))); F(4, () => { perTerra(G, a, 5.10, .032, pet(.50, .57, 20), W0); perTerra(G, a, 5.16, .036, pet(.27, .34, 16), c); const p = pol(i * 30, 5.24); G.disc(p[0], .040, p[1], .085, ORO, 12); }); }
    // il bordo a dentini
    G.disc(0, .020, 0, 6.10, ORO, 72, 6.03); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, b = (i + 1) / 60 * TAU, p = (t, q) => [sin(t) * q, .021, cos(t) * q]; G.quad(p(a, 6.36), p(b, 6.36), p(b, 6.10), p(a, 6.10), i % 2 ? '#ff6f95' : '#fffaf0'); } G.disc(0, .022, 0, 6.44, ORO, 72, 6.36);
    // i dieci raggi: ognuno finisce davanti a una porta, col colore di quella bottega
    for (const { x, z, c } of porte) { const R = Math.hypot(x, z), a = Math.atan2(x, z), r1 = R - .55, k = mixc(c, '#ffffff', .12), S = sin(a), K = cos(a), at = (r, w, y) => [S * r - K * w, y, K * r + S * w], w = r => .24 + .10 * (r - 6.4) / 9; const str = (r0, rr, u0, u1, y, cl) => G.quad(at(r0, u0 * w(r0), y), at(r0, u1 * w(r0), y), at(rr, u1 * w(rr), y), at(rr, u0 * w(rr), y), cl);
      const m = Math.max(4, Math.round((r1 - 6.44) / .62)); for (let i = 0; i < m; i++) { const r0 = lerp(6.44, r1, i / m), rr = lerp(6.44, r1, (i + 1) / m); str(r0, rr, 1, -1, .018, '#fff4e0'); str(r0, rr, 1.22, 1, .019, k); str(r0, rr, -1, -1.22, .019, k); F(4, () => perTerra(G, a, (r0 + rr) / 2, .024, [[0, .20], [-.15, 0], [0, -.20], [.15, 0]], i % 2 ? ORO : k)); }
      const o = [S * R, .022, K * R]; bollo(G, o, ...terra(a), .60, k, 26); bollo(G, [o[0], .026, o[2]], ...terra(a), .50, '#fff4e0', 24); F(4, () => { for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; sagoma(G, [o[0] + sin(t) * .27, .030, o[2] + cos(t) * .27], ...terra(t), goccia(.085, .17, 12), i % 2 ? ORO : k); } bollo(G, [o[0], .032, o[2]], ...terra(a), .085, k, 14); }); }
  });
}

// ---------------------------------------------------------------- gli alberi: vaso di maiolica e panca tonda
function vasoAlbero(G, c, seme) {
  const r = rng(seme), F = (k, fn) => G.fino(k, fn); G.at(0, 0, 0);
  G.kind(10, () => { G.lathe(0, 0, 0, [[.60, 0], [.66, .04], [.60, .10], [.70, .36], [.80, .50], [.84, .56], [.80, .62], [.70, .60], [.68, .50]], [ORO, ORO, c, c, c, '#fffaf0', '#fffaf0', '#fffaf0', c], 28, { ao: .75 }); F(3, () => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, [X, Y] = fuori(a), o = [sin(a) * .705, .30, cos(a) * .705]; const cl = i % 2 ? ORO : '#fffaf0'; i % 2 ? bollo(G, o, X, Y, .040, cl, 10) : cuoreSu(G, o, X, Y, .066, cl); } }); }); G.disc(0, .54, 0, .70, '#7a4e34', 20);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r() * .2, d = .50 + r() * .16, h = .60 + r() * .10; G.bolla(sin(a) * d, .56, cos(a) * d, .10, FOGLIE[i % 4], 7, .8); const k = FIORI[(i * 3 + seme) % 7], X = sin(a) * d, Z = cos(a) * d; G.da(2, () => F(3, () => G.bolla(X, h + .02, Z, .050, k, 6, .7))); F(1, () => { for (let j = 0; j < 5; j++) { const t = j / 5 * TAU; G.bolla(X + sin(t) * .035, h + .02, Z + cos(t) * .035, .024, k, 5, .7); } G.bolla(X, h + .034, Z, .018, k === '#ffc21f' ? '#ff7a2a' : '#ffd84a', 5); }); }
  // la panca: tre cerchi di legno, sei piedi di ferro col ricciolo
  G.kind(4, () => { for (const [a, b, q] of [[.93, 1.05, '#d99a5c'], [1.065, 1.185, '#cf8c4e'], [1.20, 1.32, '#d99a5c']]) G.lathe(0, 0, 0, [[a, .415], [b, .415], [b, .455], [a, .455], [a, .415]], q, 32); }); G.ring(0, .40, 0, 1.27, .018, FERRO, 28, 4); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU, S = sin(a), K = cos(a); G.pipe([[S * 1.22, .41, K * 1.22], [S * 1.24, .30, K * 1.24], [S * 1.16, .17, K * 1.16], [S * 1.17, .06, K * 1.17], [S * 1.23, .02, K * 1.23]], .021, FERRO, 5); F(1, () => G.pipe(Array.from({ length: 9 }, (_, k) => { const t = k / 8 * TAU * .85; return [S * (1.10 + .065 * cos(t)), .30 + .065 * sin(t), K * (1.10 + .065 * cos(t))]; }), .011, FERRO, 4)); G.rod([S * .78, .405, K * .78], [S * 1.28, .405, K * 1.28], .018, FERRO, 4); }
  G.up();
}

// ---------------------------------------------------------------- i pali da festa e i festoni di luci
const lanterna = (G, x, y, z, s, c = FERRO) => { G.lit(1, () => G.lathe(x, y, z, [[.075 * s, 0], [.125 * s, .22 * s], [.11 * s, .24 * s]], '#fff0b8', 8)); G.lathe(x, y + .24 * s, z, [[.16 * s, 0], [.145 * s, .035 * s], [.07 * s, .11 * s], [.05 * s, .16 * s], [.02 * s, .20 * s]], c, 8); G.lathe(x, y - .05 * s, z, [[.02 * s, 0], [.085 * s, .035 * s], [.085 * s, .055 * s]], c, 8); G.fino(2, () => { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4; G.rod([x + sin(a) * .080 * s, y, z + cos(a) * .080 * s], [x + sin(a) * .130 * s, y + .23 * s, z + cos(a) * .130 * s], .009 * s, c, 4); } G.bolla(x, y - .06 * s, z, .022 * s, ORO, 6); }); };
const HP = 4.62; // a che altezza si attaccano i festoni
function palo(G, c, i) {
  const F = (k, fn) => G.fino(k, fn); G.at(0, 0, 0);
  G.kind(2, () => G.lathe(0, 0, 0, [[.32, 0], [.32, .09], [.27, .13], [.24, .34], [.28, .40], [.28, .45], [.15, .50]], '#fff1de', 16, { ao: .78 })); G.lathe(0, .50, 0, [[.092, 0], [.080, 2.0], [.066, 4.1]], '#fffaf0', 10); telo(G, (u, v) => { const a = TAU * 5.5 * v + (u - .5) * 1.5, r = .096 - .026 * v; return [sin(a) * r, .52 + 4.02 * v, cos(a) * r]; }, 2, 60, c);
  // cestino di fiori sotto le lanterne
  G.lathe(0, 1.92, 0, [[.10, 0], [.24, .10], [.27, .19], [.25, .20]], mixc(c, '#ffffff', .25), 14); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; G.bolla(sin(a) * .20, 2.14, cos(a) * .20, .095, FOGLIE[k % 4], 7); F(3, () => { G.bolla(sin(a + .3) * .25, 2.19, cos(a + .3) * .25, .050, FIORI[(k * 2 + i) % 7], 7); if (k % 2) { G.rod([sin(a) * .26, 2.10, cos(a) * .26], [sin(a) * .31, 1.80, cos(a) * .31], .010, FOGLIE[1], 3); G.bolla(sin(a) * .31, 1.80, cos(a) * .31, .034, FIORI[(k + i) % 7], 6); G.bolla(sin(a) * .29, 1.94, cos(a) * .29, .030, FIORI[(k + i + 2) % 7], 6); } }); }
  for (const s of [-1, 1]) { const P = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [s * (.07 + .46 * sin(t * PI * .5)), 2.72 + .42 * sin(t * PI * .62) , 0]; }); G.pipe(P, .024, FERRO, 5); F(3, () => G.pipe(Array.from({ length: 9 }, (_, k) => { const t = k / 8 * TAU * .9; return [s * (.22 + .085 * cos(t)), 2.83 + .085 * sin(t), 0]; }), .012, FERRO, 4)); const q = P.at(-1); G.rod(q, [q[0], q[1] - .12, 0], .012, FERRO, 4); lanterna(G, q[0], q[1] - .44, 0, 1.25); }
  // in cima: la ruota dei festoni, la palla d'oro e una bandierina che punta fuori
  G.lathe(0, HP - .06, 0, [[.066, 0], [.13, .03], [.13, .07], [.05, .11]], ORO, 12); G.bolla(0, HP + .16, 0, .115, ORO, 12); G.rod([0, HP + .2, 0], [0, HP + .86, 0], .016, FERRO, 5); for (const f of [1, -1]) { const a = [0, HP + .80, 0], b = [0, HP + .46, 0], d = [0, HP + .60, .54], e = [0, HP + .66, .54]; f > 0 ? G.quad(b, d, e, a, c) : G.quad(a, e, d, b, c); } G.bolla(0, HP + .88, 0, .030, ORO, 7);
  G.up();
}
// un filo che pende fra due punti: lampadine colorate oppure bandierine
function festone(G, A, B, giu, tipo, seme = 0) {
  const L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(6, Math.round(L / .46)), at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - 4 * giu * t * (1 - t), lerp(A[2], B[2], t)]; const P = Array.from({ length: n + 1 }, (_, i) => at(i / n)); G.pipe(P, .012, '#4a3a6a', 3); const dx = (B[0] - A[0]) / L, dz = (B[2] - A[2]) / L;
  if (tipo) for (let i = 0; i < n; i++) { const p = at((i + .16) / n), q = at((i + .84) / n), m = at((i + .5) / n), c = VIVI[(i + seme) % 7], d = [m[0], m[1] - .36, m[2]]; G.quad(p, d, d, q, c); G.quad(q, d, d, p, c); }
  else for (let i = 1; i < n; i++) { const p = P[i], c = ['#ffd24a', '#ff7fa8', '#8fd0ff', '#c9a2ff', '#ffa85a', '#9fe8b0'][(i + seme) % 6]; G.fino(1, () => G.lathe(p[0], p[1] - .085, p[2], [[.028, 0], [.030, .06], [.014, .085]], FERRO, 6)); G.lit(1, () => G.bolla(p[0], p[1] - .145, p[2], .078, c, 8, 1.15)); }
}

// ---------------------------------------------------------------- l'arco di rose che porta a casa di Bea
function arcoCasa(G) {
  const F = (k, fn) => G.fino(k, fn), r = rng(12), [x, z] = pol(270, 14.7); G.at(x, 0, z, 90 * RAD); // davanti guarda la fontana
  const X = 1.42, H = 2.05, P = [], n = 22; for (const e of [-.24, .24]) { const l = [[-X, 0, e], [-X, H * .5, e], [-X, H, e]]; for (let i = 1; i < 12; i++) { const a = PI - PI * i / 12; l.push([cos(a) * X, H + sin(a) * X * .78, e]); } l.push([X, H, e], [X, H * .5, e], [X, 0, e]); G.pipe(l, .045, W0, 7); P.push(l); } P[0].forEach((p, i) => { if (i) { G.rod(p, P[1][i], .026, W0, 5); if (i < P[0].length - 1 && i % 2) F(3, () => G.rod(p, P[1][i + 1], .018, W0, 4)); } });
  for (const s of [-1, 1]) { G.kind(2, () => G.box(s * X, 0, 0, .46, .34, .86, '#fff1de', { b: .04 })); for (let i = 0; i < 6; i++) G.bolla(s * X + (r() - .5) * .3, .40, (i / 5 - .5) * .7, .13, FOGLIE[i % 4], 8, .85); F(3, () => { for (let i = 0; i < 8; i++) G.bolla(s * (X + (r() - .4) * .25), .50 + r() * .06, (i / 7 - .5) * .76, .055, FIORI[(i * 2 + (s > 0 ? 1 : 0)) % 7], 7); }); }
  // rose rampicanti: foglie vere, più fitte in alto
  const via = [], pt = (s, y0, R, e) => via.push([s * X + (r() - .5) * .10, y0, e, R]); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (const e of [-.17, .17]) pt(s, .42 + i * .20, .19 + r() * .05, e + (r() - .5) * .06); for (let i = 1; i < 16; i++) { const a = PI * i / 16; for (const e of [-.18, .18]) via.push([cos(a) * X, H + sin(a) * X * .78 + .03, e + (r() - .5) * .06, .22 + r() * .06]); }
  G.kind(10, () => { G.at(0, H + X * .78 + .42, 0); G.shape('cuore', { rosa: '#ff3f66' }, 0, 0, 0, .98); G.up(); }); for (const s of [-1, 1]) { G.rod([s * .80, H + .74, .24], [s * .80, H + .52, .24], .012, FERRO, 4); lanterna(G, s * .80, H + .22, .24, 1.0); }
  G.up(); return { x, z, via };
}

// ---------------------------------------------------------------- un'aiuola ad arco: muretto di maiolica, siepe potata, tulipani e rose a macchie, una panca davanti
function aiuolaArco(G, a0, a1, c, seme) { // angoli in gradi attorno a zero: davanti guarda la fontana
  const r = rng(seme * 17), F = (k, fn) => G.fino(k, fn), n = 14, A = i => lerp(a0, a1, i / n) * RAD, R0 = 15.45, R1 = 16.65, p = (a, R, y) => [sin(a) * R, y, cos(a) * R], c1 = FIORI[seme % 7], c2 = FIORI[(seme * 3 + 1) % 7], H = .40;
  const fascia = (Ra, ya, Rb, yb, cl, gira) => { for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1), q = [p(a, Ra, ya), p(b, Ra, ya), p(b, Rb, yb), p(a, Rb, yb)]; gira ? G.quad(q[1], q[0], q[3], q[2], cl) : G.quad(q[0], q[1], q[2], q[3], cl); } };
  G.kind(10, () => { fascia(R0, 0, R0, H - .06, c, 1); fascia(R0 - .05, H - .06, R0 - .05, H + .02, W0, 1); fascia(R0 - .05, H + .02, R0 + .12, H + .02, W0, 1); }); G.kind(2, () => { fascia(R1, 0, R1, H + .02, '#fff1de'); fascia(R1 - .12, H + .02, R1, H + .02, W0, 1); }); fascia(R0 + .12, H - .03, R1 - .12, H - .03, '#7a4e34', 1);
  for (const [a, s] of [[A(0), -1], [A(n), 1]]) { const u = [sin(a), cos(a)], m = (R0 + R1) / 2; G.kind(2, () => { G.at(u[0] * m, 0, u[1] * m, a); G.box(s * .10, 0, 0, .34, H + .16, R1 - R0 + .22, '#fff1de', { b: .04 }); G.up(); }); G.at(u[0] * (R0 + .32), H + .16, u[1] * (R0 + .32), a); G.bolla(s * .10, .20, 0, .22, FOGLIE[1], 10); G.bolla(s * .10, .46, 0, .13, FOGLIE[2], 8); F(3, () => { for (let i = 0; i < 9; i++) { const t = i / 9 * TAU; G.bolla(s * .10 + sin(t) * .20, .20 + .10 * cos(t * 2), cos(t) * .20, .042, i % 2 ? c1 : c2, 6); } }); G.up(); }
  F(3, () => { for (let i = 0; i < n; i++) { const a = (A(i) + A(i + 1)) / 2, o = p(a, R0 - .008, .20), X = [-cos(a), 0, sin(a)], Y = [0, 1, 0]; i % 2 ? stellaSu(G, o, X, Y, .075, ORO) : cuoreSu(G, o, X, Y, .066, W0); } });
  // dietro la siepe potata a onde, davanti i fiori: alti in mezzo, bassi sul bordo
  const L = (a1 - a0) * RAD * 16, nb = Math.round(L / .34); for (let i = 0; i < nb; i++) { const a = lerp(a0 + 1.1, a1 - 1.1, (i + .5) / nb) * RAD, w = .10 * cos(i * .9); G.bolla(...p(a, R1 - .30, H + .22 + w), .27, FOGLIE[(i * 7) % 4], 9, 1.15); if (i % 3 === 0) F(3, () => G.bolla(...p(a + .004, R1 - .52, H + .34 + w), .045, i % 2 ? c1 : W0, 6)); }
  const nf = Math.round(L / .21); for (let i = 0; i < nf; i++) for (const [Rq, h, k] of [[R0 + .56, .40, 1], [R0 + .26, .20, 0]]) { const a = (lerp(a0 + 1.3, a1 - 1.3, (i + (k ? .5 : 0)) / nf) + (r() - .5) * .3) * RAD, R = Rq + (r() - .5) * .14, y = H + h + (r() - .5) * .08, cl = k ? (i / 5 | 0) % 2 ? c1 : c2 : i % 2 ? W0 : c2, q = p(a, R, y); if (i % 2 === 0) G.bolla(...p(a, R, H + .02), k ? .13 : .11, FOGLIE[i % 4], 7, .9); G.da(2, () => G.bolla(...q, k ? .075 : .055, cl, 6)); F(1, () => { if (k) { G.rod(p(a, R, H), q, .010, FOGLIE[1], 4); for (let j = 0; j < 4; j++) { const t = j / 4 * TAU; G.bolla(q[0] + sin(t) * .026, q[1] + .02, q[2] + cos(t) * .026, .046, j % 2 ? cl : mixc(cl, '#ffffff', .18), 6, 1.5); } } else { for (let j = 0; j < 5; j++) { const t = j / 5 * TAU; G.bolla(q[0] + sin(t) * .036, q[1], q[2] + cos(t) * .036, .027, cl, 5, .7); } G.bolla(q[0], q[1] + .012, q[2], .020, ORO, 5); } }); }
  // la panca: doghe di legno, schienale col cuore, piedi di ferro
  G.at(0, 0, 14.72, PI); G.kind(4, () => { for (const z of [-.14, 0, .14]) G.box(0, .42, z, 1.90, .045, .12, z ? '#d99a5c' : '#cf8c4e', { b: .012 }); for (const y of [.62, .78]) G.box(0, y, -.23, 1.90, .10, .04, '#d99a5c', { b: .012 }); }); for (const s of [-1, 1]) { G.pipe([[s * .78, .02, .20], [s * .78, .24, .16], [s * .78, .41, .14], [s * .78, .41, -.18], [s * .78, .92, -.27]], .024, FERRO, 6); G.pipe([[s * .78, .41, -.16], [s * .78, .20, -.20], [s * .78, .02, -.26]], .024, FERRO, 6); F(2, () => G.pipe([[s * .78, .41, .16], [s * .78, .62, .19], [s * .78, .66, .06], [s * .78, .64, -.20]], .018, FERRO, 5)); } G.kind(10, () => cuoreSu(G, [0, .82, -.20], [1, 0, 0], [0, 1, 0], .12, c1)); cuoreSu(G, [0, .82, -.262], [-1, 0, 0], [0, 1, 0], .12, c1); G.up();
}

// ================================================================ si costruisce
export function costruisci(W, mo, Geo, { C } = {}) {
  const { x: X, z: Z } = PIAZZA, acqua = { specchi: [], archi: [], veli: [] }, q = W.piazza = { acqua, posti: {} };
  // dodici raggi, che finiscono alle aiuole
  const TINTE = ['#ff5f86', '#ff9a2e', '#ffc21f', '#2fb86a', '#2f9fff', '#a04df0'], porte = [222, 200, 159, 135, 111, 69, 45, 21, 340, 318, 292, 248].map((g, i) => { const [x, z] = pol(g, 14.6); return { x, z, c: TINTE[i % 6] }; });
  const G = new Geo(); G.at(X, 0, Z); mosaico(G, porte);
  // la fontana, i vasi e i pali stanno ognuno per conto suo: così ognuno si semplifica con la distanza
  const solo = (x, z, ry, fn) => { const g = new Geo(); fn(g); mo.copie([{ x: X + x, y: 0, z: Z + z, ry, mio: 1 }], g.build({ k0: mo.k0 || 0, tieni: false, prestito: true })); }; solo(0, 0, 0, g => fontana(g, acqua));
  // sei alberi, uno davanti a ogni muro fra due botteghe
  q.alberi = [[211, 0, 1, '#ff6f95'], [147, 0, 2, '#2f9fff'], [123, 2, 1, '#ffb01f'], [57, 0, 0, '#19b88a'], [33, 2, 2, '#ff7a2a'], [329, 0, 1, '#a04df0']].map(([g, k, v, c], i) => { const [x, z] = pol(g, 9.7); solo(x, z, 0, q => vasoAlbero(q, c, 31 + i)); W.trees?.push({ x: X + x, y: .30, z: Z + z, s: .74, k, v, ry: i * 1.3 }); if (C) { C.cyl(X + x, Z + z, 1.30, -1, .455); C.cyl(X + x, Z + z, .84, 0, .62); C.cyl(X + x, Z + z, .20, 0, 2.6); } return { x: X + x, z: Z + z }; });
  // i pali ai lati di ogni strada e fra un'aiuola e l'altra, e i festoni che fanno tutto il giro
  const pali = [[189.4, 13.4], [170.6, 13.4], [99.4, 13.4], [80.6, 13.4], [7.6, 13.4], [352.4, 13.4], [304, 13.6], [236, 13.6], [147, 13.9], [123, 13.9], [57, 13.9], [33, 13.9], [329, 13.9], [211, 13.9]].map(([g, r], i) => { const [x, z] = pol(g, r); solo(x, z, Math.atan2(x, z), q => palo(q, ['#ff5f86', '#2f9fff', '#ffb01f', '#19b88a', '#a04df0', '#ff7a2a', '#ff5f86', '#2f9fff'][i % 8], i)); (W.lamps ||= []).push([X + x, 0, Z + z, 1, 2]); return [x, HP, z]; });
  const [pN1, pN2, pE1, pE2, pS1, pS2, pO1, pO2, g1, g2, g3, g4, g5, g6] = pali;
  // le aiuole: otto archi fioriti tutto intorno, con una panca che guarda la fontana
  [[14, 41], [49, 76], [104, 131], [139, 166], [194, 221], [229, 259], [281, 311], [319, 346]].forEach(([a, b], i) => { const m = (a + b) / 2, g = new Geo(); aiuolaArco(g, a - m, b - m, TINTE[(i * 5 + 1) % 6], 7 + i); mo.copie([{ x: X, y: 0, z: Z, ry: m * RAD, mio: 1 }], g.build({ k0: mo.k0 || 0, tieni: false, prestito: true })); if (C) { const n = 5; for (let k = 0; k < n; k++) { const w = a + (b - a) * (k + .5) / n, [x, z] = pol(w, 16.05); C.obox(X + x, Z + z, w * RAD, 0, 0, (b - a) * RAD * 16 / n / 2 + .05, .62, -1, .80); } const [x, z] = pol(m, 14.72); C.obox(X + x, Z + z, m * RAD, 0, 0, 1.0, .24, -1, .46); } (q.panche ||= []).push({ x: X + pol(m, 14.72)[0], z: Z + pol(m, 14.72)[1], ry: m * RAD + PI }); });
  [[pN1, pN2, .55, 0], [pN1, pN2, .95, 1], [pN2, g1, .60, 0], [g1, g2, .60, 0], [g2, pE1, .60, 0], [pE1, pE2, .55, 0], [pE1, pE2, .95, 1], [pE2, g3, .60, 0], [g3, g4, .60, 0], [g4, pS1, .60, 0], [pS1, pS2, .45, 0], [pS1, pS2, .85, 1], [pS2, g5, .60, 0], [g5, pO1, .50, 0], [pO1, pO2, .95, 0], [pO2, g6, .50, 0], [g6, pN1, .60, 0]].forEach(([a, b, d, t], i) => festone(G, a, b, d, t, i * 2));
  const ar = arcoCasa(G); q.arco = [X + ar.x, Z + ar.z]; mo.copie([{ x: X + ar.x, y: 0, z: Z + ar.z, s: 1, ry: 90 * RAD }], rampicante(ar.via, 5, ['#ff3f7a', '#ff7fb0', '#fff0f5', '#ff5f8f', '#ffc2d8']), 'foglie', true); if (C) for (const s of [-1, 1]) C.box(X + ar.x, Z + s * 1.42, .43, .24, 0, 2.6);
  G.up(); mo.fisso(G);
  // l'acqua si aggancia a quella di tutta la città
  for (const [x, y, z, r] of acqua.specchi) (W.pool ||= []).push([X + x, y, Z + z, r]); zampilli(mo.scene, W, X, Z, acqua); (W.luciMonte ||= []).push([X, .2, Z, 7.5, 1.0], ...(q.luci || []));
  if (C) { C.cyl(X, Z, 3.36, -1, .145); C.cyl(X, Z, 2.72, 0, .62); C.cyl(X, Z, 1.36, 0, 1.70); C.cyl(X, Z, .60, 0, 3.1); }
  return q;
}

// ---------------------------------------------------------------- l'acqua che salta: archi di goccioline e veli che traboccano
function zampilli(scene, W, X, Z, { archi, veli }) {
  { const A = [], B = [], K = []; for (const [x0, y0, z0, x1, y1, z1, h, n, s] of archi) for (let i = 0; i < n; i++) { A.push(X + x0, y0, Z + z0); B.push(X + x1, y1, Z + z1, h); K.push(i / n, Math.random(), Math.random(), s); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 4)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 4));
    const m = new T.ShaderMaterial({ uniforms: { ...U, uPx: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 aB, aK; uniform float uTime, uPx; varying float vA; void main() { float t = fract( aK.x + uTime * ( .95 / ( .6 + aB.w ) ) + aK.y * .02 ); vec3 p = mix( position, aB.xyz, t ); p.y += 4.0 * aB.w * t * ( 1.0 - t ); vec2 j = ( aK.yz - .5 ) * ( .02 + .11 * t * t ); p.xz += j; p.y += ( aK.z - .5 ) * .05 * t; vA = smoothstep( 0.0, .05, t ) * smoothstep( 1.0, .93, t ); vec4 mv = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mv; gl_PointSize = clamp( uPx * ( .085 + .035 * aK.y ) * aK.w / - mv.z, 1.0, 40.0 ); }', fragmentShader: 'uniform float uNight; varying float vA; void main() { vec2 q = gl_PointCoord - .5; float d = length( q ) * 2.0; if ( d > 1.0 ) discard; float l = smoothstep( .55, 0.0, length( q + vec2( .13, .13 ) ) * 2.0 ); gl_FragColor = vec4( mix( vec3( .74, .92, 1.0 ), vec3( 1.0 ), l ) * mix( 1.0, .80, uNight ), ( 1.0 - d * d ) * vA * .92 ); }' });
    const o = new T.Points(g, m); g.boundingSphere = new T.Sphere(new T.Vector3(X, 1.5, Z), 3.5); scene.add(o); (W.px ||= []).push(m); }
  { const P = [], Q = [], I = []; for (const [a, r0, y0, r1, y1, w] of veli) { const b = P.length / 3, n = 8, m = 4; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const t = i / n, u = j / m, e = a + (u - .5) * 2 * w * (1 + .25 * t), r = lerp(r0, r1, Math.sqrt(t)); P.push(X + sin(e) * r, lerp(y0, y1, t * t), Z + cos(e) * r); Q.push(u, t); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = b + i * (m + 1) + j; I.push(c, c + m + 1, c + m + 2, c, c + m + 2, c + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Q, 2)); g.setIndex(I);
    const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vU; varying float vR; void main() { vU = uv; vR = position.x * 3.1 + position.z * 2.3; gl_Position = projectionMatrix * viewMatrix * vec4( position, 1.0 ); }', fragmentShader: 'uniform float uTime, uNight; uniform sampler2D uNoise; varying vec2 vU; varying float vR; void main() { float s = texture2D( uNoise, vec2( vU.x * .22 + floor( vR ) * .13, vU.y * .30 - uTime * .55 ) ).g, f = texture2D( uNoise, vec2( vU.x * .8 + .3, vU.y * .7 - uTime * .95 ) ).r; float e = smoothstep( 0.0, .28, vU.x ) * smoothstep( 1.0, .72, vU.x ); float a = e * ( .34 + .62 * smoothstep( .42, .72, s ) + .35 * smoothstep( .55, .8, f ) ) * smoothstep( 0.0, .06, vU.y ); gl_FragColor = vec4( mix( vec3( .55, .86, .98 ), vec3( 1.0 ), smoothstep( .45, .8, s + f * .3 ) ) * mix( 1.0, .72, uNight ), a * .88 ); }' });
    const o = new T.Mesh(g, m); o.renderOrder = 2; scene.add(o); }
}
