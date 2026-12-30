// Quello che si vede in fondo al mare: dalla città l'isola delle Maldive, dalle Maldive la città con la sua Torre. Un pezzo solo ciascuna, leggerissimo.
import { Geo, col, mixc, rng, ss, clamp, lerp } from './core.js';
import { alt, norma, COLLE, AX, AZ } from './mare.js';
import { costa, MARE } from './acquamare.js';
import { H, CIO } from './map.js';
import { tuboV } from './spiaggia.js';
const { sin, cos, hypot, atan2, max, min, PI } = Math, TAU = PI * 2;

// una palma da lontano: tronco e sette foglie
function palma(G, x, y, z, h, verso, r) {
  const a = sin(verso), b = cos(verso), p = t => [x + a * h * .28 * t * t, y + h * t, z + b * h * .28 * t * t]; tuboV(G, [p(0), p(.35), p(.7), p(1)], [.26, .20, .17, .15].map(q => q * h / 5), ['#b98350', '#c99a63'], 6); const [X, Y, Z] = p(1);
  for (let k = 0; k < 8; k++) { const q = k / 8 * TAU + r() * .4, L = h * (.40 + r() * .10), dx = sin(q), dz = cos(q), su = .34 - (k % 3) * .16, f = t => [X + dx * L * t, Y + L * (su * t - (su + .62) * t * t), Z + dz * L * t], c = ['#2f9e4a', '#46b552', '#5cc65a'][k % 3];
    for (let i = 0; i < 4; i++) { const t0 = i / 4, t1 = (i + 1) / 4, w0 = L * .20 * sin(PI * (.12 + .85 * t0)), w1 = L * .20 * sin(PI * (.12 + .85 * t1)) * (i === 3 ? .1 : 1), A = f(t0), B = f(t1); for (const s of [-1, 1]) { const P = [A[0] + dz * s * w0, A[1] - w0 * .45, A[2] - dx * s * w0], Q = [B[0] + dz * s * w1, B[1] - w1 * .45, B[2] - dx * s * w1]; s > 0 ? G.quad(A, P, Q, B, c, [.9, 1.12, 1.12, .95]) : G.quad(B, Q, P, A, c, [.95, 1.12, 1.12, .9]); } } }
}
// una griglia a raggiera che segue la riva
function terra(G, n, m, riva, y, n3, tinta) {
  const L = [], C = c => typeof c === 'string' ? col(c) : c; for (let j = 0; j <= m; j++) { const t = (j / m) ** .8, R = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, [x, z] = riva(a, t), q = y(x, z, t); R.push(G.v(x, q, z, ...n3(x, z, t), C(tinta(x, q, z, t)))); } L.push(R); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) G.I.push(L[j][i], L[j + 1][i], L[j + 1][i + 1], L[j][i], L[j + 1][i + 1], L[j][i + 1]);
}

// ---------------------------------------------------------------- l'isola: la stessa forma di quella vera
export function isoletta() {
  const G = new Geo(), r = rng(11), S = col('#ffe2a6'), S2 = col('#ffd38c'), V = col('#8fd65c'), V2 = col('#5fbf4e'), orlo = a => 1 + .075 * sin(a * 3 + .7) + .045 * sin(a * 5 + 2.1);
  terra(G, 44, 11, (a, t) => { const k = orlo(a) * t * 1.10; return [sin(a) * AX * k, cos(a) * AZ * k]; }, (x, z) => max(alt(x, z), -.5), (x, z) => norma(x, z, .5), (x, y, z, t) => { const d = hypot((x - COLLE.x) / COLLE.r, (z - COLLE.z) / (COLLE.r * .86)), v = max(1 - ss(.75, 1.05, d), .55 * ss(.55, .30, hypot(x / AX, z / AZ)) * (.5 + .5 * sin(x * .8 + z * .5))); return mixc(mixc(S, S2, .5 + .5 * sin(x + z)), mixc(V, V2, .5 + .5 * sin(x * 1.3)), clamp(v)); });
  for (const [x, z, h, v] of [[-7.9, -6.6, 5.2, 3.9], [-5, -7.7, 4.4, 2.6], [-3.9, -5, 3.9, .7], [2, -4.9, 4.2, 2.9], [5.4, -3.9, 4, 1.2], [9.6, -3.2, 4.8, 1.5], [11.8, 4.9, 3.9, 1.15], [-12.4, -1.5, 4.5, -1.8], [-11.5, 1.2, 3.5, -.9], [-8.4, 7, 3.4, -2], [2.9, -10, 4.4, 3], [-1, -9, 4.9, 3.4]]) palma(G, x, max(alt(x, z), 0) - .2, z, h * 1.15, v, r);
  // il pontile e le capanne di paglia sull'acqua
  G.box(-.6, .35, 14.6, 1.5, .18, 9.5, '#c98a54', {}); for (const [x, z, s] of [[15.6, 9.6, 1.15], [19.6, 4.6, 1]]) { G.box(x, .5, z, 4.2 * s, .22, 4.2 * s, '#d9a066', { skip: '' }); for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(x + a * 1.6 * s, -.6, z + b * 1.6 * s, .24, 1.2, .24, '#a5623a', {}); G.box(x, .7, z, 2.9 * s, 1.75, 2.9 * s, '#fff1d6', {}); G.lathe(x, 2.3, z, [[2.55 * s, 0], [1.5 * s, 1.0], [.06, 2.05]], '#e3b04b', 12); }
  G.box(10.4, .42, 8.6, 9.6, .16, 1.1, '#c98a54', {});
  return G.build();
}

// ---------------------------------------------------------------- la città: la riva, la montagna e la Torre sono al loro posto
export function cittaLontana(G) {
  const r = rng(23), CX = -10, CZ = 0, N = 84, riva = []; for (let i = 0; i <= N; i++) { const a = i / N * TAU, sx = sin(a), cz = cos(a); let d = 40; while (d < 300 && costa(CX + sx * (d + 4), CZ + cz * (d + 4)) < 0) d += 4; riva.push(d + 2); } riva[N] = riva[0];
  const lon = a => { const u = ((a / TAU) % 1 + 1) % 1 * N, i = u | 0; return lerp(riva[i], riva[i + 1], u - i); }, y = (x, z) => { const h = H(x, z); return h > -50 && h < 130 ? h : 0; }, E = 5;
  terra(G, N, 20, (a, t) => { const d = lon(a) * t; return [CX + sin(a) * d, CZ + cos(a) * d]; }, (x, z, t) => t > .995 ? MARE - .4 : max(y(x, z), .2), (x, z, t) => { if (t > .96) return [0, 1, 0]; const a = (y(x + E, z) - y(x - E, z)) / (2 * E), b = (y(x, z + E) - y(x, z - E)) / (2 * E), l = hypot(a, 1, b); return [-a / l, 1 / l, -b / l]; }, (x, q, z, t) => t > .93 ? '#ffe0a8' : q > 16 ? mixc('#cfe4ff', '#ffffff', ss(20, 48, q)) : q > 5 ? '#a9dc8a' : ['#9fdc6c', '#8fd565', '#aee27a'][(r() * 3) | 0]);
  // l'isola di cioccolata
  G.lathe(CIO.x, MARE - .3, CIO.z, [[34, 0], [33, 2.2], [20, 3], [.1, 3.2]], ['#8a4a34', '#f7a9c4', '#f7a9c4', '#f7a9c4'], 26); G.lathe(CIO.x, 1.6, CIO.z, [[13, 0], [12.6, 4.5], [8.6, 4.8], [8.2, 9], [4.4, 9.4], [4, 13], [.1, 14]], '#a3583c', 20);
  const pieno = (x, z, m = 9) => costa(x, z) < -m && y(x, z) < 6, C = ['#ffb3c8', '#ffd9a0', '#bfe3f7', '#fff1dc', '#d9c2f2', '#ffc9a8'], K = ['#e0607e', '#7a6fc4', '#4f9ccf', '#d9774a', '#8a5fb8'];
  // case: più fitte intorno alla via e alla piazza
  for (let i = 0, n = 0; i < 900 && n < 74; i++) { const via = i % 3, x = via ? -66 + (r() - .5) * 120 : -150 + r() * 280, z = via ? 70 + (r() - .5) * 100 : -110 + r() * 200; if (!pieno(x, z, 14) || hypot(x + 66, z - 46) < 16) continue; n++; const w = 7 + r() * 4, d = 7 + r() * 3, h = 6 + r() * 6, q = max(0, y(x, z)); G.box(x, q - .5, z, w, h, d, C[n % 6], {}); G.hip(x, q + h - .5, z, w + 1, d + 1, w * .3, .4, 3.4, K[n % 5]); }
  for (let i = 0, n = 0; i < 1500 && n < 190; i++) { const x = -160 + r() * 300, z = -125 + r() * 250; if (!pieno(x, z, 7)) continue; n++; const s = 2.6 + r() * 2.2, q = max(0, y(x, z)); G.ball(x, q + s * 1.35, z, s, ['#ff9fc4', '#ffb9d2', '#6fcf55', '#ff86b2', '#8fdc6a'][n % 5], 5, .92); }
  // la Torre, la ruota
  for (const a of [0, 1, 2, 3]) { const q = a * PI / 2 + PI / 4, e = (d, h) => [-66 + sin(q) * d, h, 46 + cos(q) * d]; tuboV(G, [e(10, 0), e(6.4, 12), e(3.6, 26), e(1.5, 44)], [1.7, 1.4, 1.1, .7], '#f2657e', 5); } for (const [h, w] of [[12, 11.5], [26, 7]]) G.box(-66, h, 46, w, 1.6, w, '#ffd0a8', { skip: '' }); G.lathe(-66, 42, 46, [[1.8, 0], [1.1, 9], [.1, 17]], '#f2657e', 6); G.ball(-66, 59, 46, 1.1, '#ffd23f', 8);
}
