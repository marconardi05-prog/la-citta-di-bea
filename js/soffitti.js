// I soffitti della casa di Bea: chiudono ogni stanza da sopra, così dentro si sta davvero dentro. Guardano solo in giù: visti dall'alto non ci sono.
import { mixc } from './core.js';
import { SCALA } from './pianta.js';
const PI = Math.PI, W0 = '#fffaf0', GOLD = '#ffc83d', { sin, cos, min, max, hypot, round } = Math;
const tagli = (a, b, passo, più = []) => { const n = max(1, round((b - a) / passo)), L = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); for (const v of più) if (v > a + .01 && v < b - .01) L.push(v); return L.sort((x, z) => x - z); };
const largo = P => { const xs = P.map(p => p[0]), zs = P.map(p => p[1]); return [min(...xs), min(...zs), max(...xs), max(...zs)]; };
// F: le pareti della stanza viste da dentro (facce, in interno.js); st: la sua carta; y0 il pavimento, h quanto è alta
export function soffitto(G, s, F, st, y0, h) {
  const y = y0 + h, c = mixc('#f0f5ff', st.c[0], .10), c2 = mixc('#f0f5ff', st.c[1] || st.c[0], .38) /* appena azzurrini: la luce che sale dal pavimento è calda */, buco = s.id === 'scala' ? SCALA.buco : null;
  const ombra = (x, z) => { let d = 9; for (const w of F) { const a = x - w.o[0], b = z - w.o[1], u = max(0, Math.abs(a * w.n[1] - b * w.n[0]) - w.L / 2), v = max(0, a * w.n[0] + b * w.n[1]); d = min(d, hypot(u, v)); } return .98 - .20 * Math.exp(-d / .35); };
  if (s.tonda) { // le torri: uno spicchio chiaro e uno colorato, come la tenda di una giostra
    const [cx, cz] = s.tonda, P = s.parti[0], n = P.length; for (let i = 0; i < n; i++) for (const [a, b, q] of [[P[i], P[(i + 1) % n], i % 2 ? c2 : c]]) { const m = k => [cx + (a[0] - cx) * k, y, cz + (a[1] - cz) * k], r = k => [cx + (b[0] - cx) * k, y, cz + (b[1] - cz) * k]; for (const [k0, k1] of [[0.001, .55], [.55, .86], [.86, 1]]) { const A = m(k0), B = m(k1), C = r(k1), D = r(k0), o = v => ombra(v[0], v[2]); const g = (B[0] - A[0]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[0] - A[0]) > 0; g ? G.quad(A, B, C, D, q, [o(A), o(B), o(C), o(D)]) : G.quad(A, D, C, B, q, [o(A), o(D), o(C), o(B)]); } const l = hypot(a[0] - cx, a[1] - cz); G.at((a[0] + cx) / 2, y - .035, (a[1] + cz) / 2, Math.atan2(a[0] - cx, a[1] - cz)); G.box(0, 0, 0, .045, .036, l, W0, { skip: 't' }); G.up(); }
    rosone(G, cx, y, cz, .34); cornice(G, F, y); return;
  }
  for (const P of s.parti) {
    if (P.length > 4) { const m = [(P[0][0] + P.at(-1)[0]) / 2, (P[0][1] + P.at(-1)[1]) / 2]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], A = [m[0], y, m[1]], B = [a[0], y, a[1]], C = [b[0], y, b[1]], g = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]) > 0, k = g ? [A, B, C, A] : [A, C, B, A]; G.quad(...k, c, k.map(v => ombra(v[0], v[2]))); } continue; }
    const [x0, z0, x1, z1] = largo(P), X = tagli(x0, x1, .8, buco ? [buco[0], buco[2], x0 + .30, x1 - .30] : [x0 + .30, x1 - .30]), Z = tagli(z0, z1, .8, buco ? [buco[1], buco[3], z0 + .30, z1 - .30] : [z0 + .30, z1 - .30]);
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) { const a = X[i], b = X[i + 1], d = Z[j], e = Z[j + 1], mx = (a + b) / 2, mz = (d + e) / 2; if (buco && mx > buco[0] && mx < buco[2] && mz > buco[1] && mz < buco[3]) continue; G.quad([a, y, d], [b, y, d], [b, y, e], [a, y, e], c, [ombra(a, d), ombra(b, d), ombra(b, e), ombra(a, e)]); }
  }
  const [x0, z0, x1, z1] = largo(s.parti[0]), w = x1 - x0, d = z1 - z0;
  // le travi chiare delle stanze grandi, per il verso corto
  if (/^(casa|camera|cucina|su|su2|galleria)$/.test(s.id)) { const lungoX = w >= d, L = lungoX ? w : d, n = max(2, round(L / 1.45)), l = (lungoX ? d : w) - .28; for (let i = 0; i < n; i++) { const t = (i + .5) / n * L; G.at(lungoX ? x0 + t : (x0 + x1) / 2, y, lungoX ? (z0 + z1) / 2 : z0 + t, lungoX ? 0 : PI / 2); G.kind(4, () => G.box(0, -.10, 0, .13, .10, l, '#f3d9b4', { skip: 't', b: .012 })); for (const q of [-1, 1]) G.box(0, -.155, q * (l / 2 - .075), .17, .155, .15, W0, { skip: 't', b: .015 }); G.up(); } }
  else if (!buco && !s.vetro) rosone(G, (x0 + x1) / 2, y, (z0 + z1) / 2, .46);
  cornice(G, F, y);
}
function rosone(G, x, y, z, R) { G.lathe(x, y - .05, z, [[.001, 0], [R * .34, .004], [R * .44, .022], [R * .80, .024], [R * .94, .034], [R, .05]], W0, 28); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; G.ball(x + sin(a) * R * .62, y - .03, z + cos(a) * R * .62, .020, GOLD, 6); } G.ball(x, y - .055, z, .034, GOLD, 8); }
// il gradino bianco fra parete e soffitto
function cornice(G, F, y) { for (const w of F) { G.at(w.o[0], y, w.o[1], w.ry); G.box(0, -.055, .045, w.L + .02, .055, .09, W0, { skip: 'kt', b: .014 }); G.up(); } }
