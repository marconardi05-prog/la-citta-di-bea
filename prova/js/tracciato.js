// Dove passano le strade per le macchine. Qui ci sono solo numeri: la Panoramica (un anello che fa il giro dell'isola) e il
// ramo che scende all'Officina. La cartina (map.js) lo legge per non piantarci alberi, strade.js per disegnarla, guida.js per guidarci.
export const MEZZA = 2.15; // metà larghezza dell'asfalto
// da casa di Bea verso ovest, in senso orario guardando la cartina
const ANELLO = [[95.6, 45], [90.8, 51.8], [82, 55.2], [70, 55.4], [57, 55.2], [45, 55.8], [35, 54.8], [25, 51.2], [15, 46.2], [5, 42.8], [-2, 41.6], [-8, 40.9], [-16, 40.2], [-26, 41.0], [-34.2, 45.0], [-37.4, 51.6], [-40.8, 57.0], [-47, 60.9], [-55, 62.7], [-66, 62.9], [-78, 62.8], [-87, 59.4], [-91.8, 51], [-92.2, 40], [-92.4, 28], [-95.6, 18.4], [-103, 14.6], [-109.4, 12.6], [-111.9, 7], [-112, 0], [-112, -6], [-112, -11.4], [-113.8, -17], [-115.3, -24], [-114.9, -31], [-115.0, -38], [-110.8, -47.4], [-102.6, -58], [-97.6, -68], [-90, -77.6], [-79, -84], [-68, -86.4], [-58, -83.6], [-46, -72.4], [-34, -60.6], [-22, -53.6], [-6, -49.6], [12, -48.6], [27, -52.4], [42, -59.4], [55, -69.6], [65, -79.6], [75, -87.4], [84.6, -88.8], [91, -83], [93.4, -73], [97.6, -62], [101.6, -51], [103.8, -40], [104.8, -28], [104.6, -14], [104, -4], [104, 8], [103.6, 18], [100.2, 31]];
const RAMO = [[-66, 117], [-72.6, 115], [-80, 110.4], [-89, 104], [-97.4, 95.6], [-104.2, 86.4], [-108.4, 76.6], [-105.2, 68.6], [-98.4, 64.2], [-90, 60.9]];
// una curva morbida che passa per tutti i punti, un campione ogni mezzo metro
function curva(P, chiusa) {
  const n = P.length, L = [], q = i => chiusa ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (chiusa ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), k = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 4); for (let j = 0; j < k; j++) { const t = j / k; L.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); } }
  L.push(chiusa ? L[0] : P[n - 1]); let s = 0; const S = [0]; for (let i = 1; i < L.length; i++) S.push(s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const N = Math.round(s / .5), X = new Float32Array(N + 1), Z = new Float32Array(N + 1), TX = new Float32Array(N + 1), TZ = new Float32Array(N + 1); let k = 1;
  for (let i = 0; i <= N; i++) { const d = i / N * s; while (k < S.length - 1 && S[k] < d) k++; const t = (d - S[k - 1]) / (S[k] - S[k - 1] || 1); X[i] = L[k - 1][0] + (L[k][0] - L[k - 1][0]) * t; Z[i] = L[k - 1][1] + (L[k][1] - L[k - 1][1]) * t; }
  for (let i = 0; i <= N; i++) { const a = chiusa ? (i - 1 + N) % N : Math.max(0, i - 1), b = chiusa ? (i + 1) % N : Math.min(N, i + 1), x = X[b] - X[a], z = Z[b] - Z[a], l = Math.hypot(x, z) || 1; TX[i] = x / l; TZ[i] = z / l; }
  return { X, Z, TX, TZ, N, len: s, passo: s / N, chiusa: !!chiusa };
}
export const PANORAMICA = curva(ANELLO, 1), AL_RAMO = curva(RAMO), STRADE = [PANORAMICA, AL_RAMO];
// il punto di strada più vicino, con una griglia da 4 metri: { r: quale strada, i: campione, d: distanza dal centro, l: a sinistra + o a destra − }
const PASSO = 4, CASE = new Map(), nome = (a, b) => a * 1000 + b;
STRADE.forEach((r, k) => { for (let i = 0; i < r.N; i++) { const n = nome(Math.floor(r.X[i] / PASSO), Math.floor(r.Z[i] / PASSO)); let l = CASE.get(n); if (!l) CASE.set(n, l = []); l.push(k * 10000 + i); } });
export function sullaStrada(x, z, raggio = 2) {
  const a = Math.floor(x / PASSO), b = Math.floor(z / PASSO); let m = 1e9, e = -1;
  for (let i = -raggio; i <= raggio; i++) for (let j = -raggio; j <= raggio; j++) { const l = CASE.get(nome(a + i, b + j)); if (l) for (const q of l) { const r = STRADE[q / 10000 | 0], c = q % 10000, d = (r.X[c] - x) ** 2 + (r.Z[c] - z) ** 2; if (d < m) { m = d; e = q; } } }
  if (e < 0) return null; const r = STRADE[e / 10000 | 0], i = e % 10000; return { r, i, d: Math.sqrt(m), l: (x - r.X[i]) * r.TZ[i] - (z - r.Z[i]) * r.TX[i] };
}
export const dStrada = (x, z) => { const q = sullaStrada(x, z, 1); return q ? q.d - MEZZA : 9; }; // <0 sull'asfalto

// il posto auto di Bea, fra la strada e il suo cancello: il muso guarda la strada. Il vialetto lo collega all'asfalto
export const POSTO = { x: 99.4, z: 52.6, ry: -1.93, w: 1.95, l: 2.95 };
export const nelPosto = (x, z, m = 0) => { const c = Math.cos(POSTO.ry), s = Math.sin(POSTO.ry), dx = x - POSTO.x, dz = z - POSTO.z, a = dx * c - dz * s, b = dx * s + dz * c; return Math.abs(a) < POSTO.w + m && b > -POSTO.l - m && b < POSTO.l + 3.4; };
