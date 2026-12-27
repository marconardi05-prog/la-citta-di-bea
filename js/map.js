// La pianta della città: Senna, colline, piazze, strade. Tutto quello che serve a sapere "cosa c'è qui".
import { clamp, lerp, ss } from './core.js';
import { Pista, PISTE, POSTI } from './pista.js';
import { Monte } from './monte.js';
export const R = 150;
export const zr = x => 8 + 12 * Math.sin((x + 30) * .021) + 4 * Math.sin(x * .05);
const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
export const wr = x => 8.6 + 10 * bell(x, 48, 24);
export const ISLE = { x: 48, z: zr(48), a: 25, b: 8.8 };
export const isle = (x, z) => ((x - ISLE.x) / ISLE.a) ** 2 + ((z - zr(x)) / ISLE.b) ** 2; // <1 dentro
export const HILL = { x: 14, z: -98, h: 17, r0: 12, r1: 47 };
const stairs = { x: HILL.x, hw: 3.4, z0: HILL.z + HILL.r1 + 1, z1: HILL.z + HILL.r0 - .5 };
export const STAIRS = stairs;
export const P = { troc: { x: -66, z: -27, r: 14 }, tower: { x: -66, z: 46, r: 22 }, arc: { x: -104, z: -62, r: 16 }, wheel: { x: -34, z: -24, r: 13 }, louvre: { x: 8, z: -17, r: 24 }, cafe: { x: 90, z: -42, r: 13 }, notre: { x: ISLE.x, z: ISLE.z, r: 18 }, lux: { x: 56, z: 86, r: 31 }, caro: { x: -14, z: 50, r: 11.5 }, home: { x: -108, z: 44, r: 10 }, mont: { x: HILL.x, z: HILL.z, r: 14 }, mill: { x: -23, z: -86, r: 7 }, canale: { x: -87, z: -27, r: 6.6 }, cine: { x: 83, z: -16.2, r: 10.6 } };
// strade: [semi-larghezza, punti, {lati con case, alberi}]
const quay = (sgn, a, b) => { const p = []; for (let x = a; x <= b + .1; x += 9) p.push([x, zr(x) + sgn * (wr(x) + 4.6)]); return p; };
export const ST = [
  { w: 2.9, p: quay(-1, -138, 138), s: [0, 1], quai: 1 }, { w: 2.9, p: quay(1, -138, 138), s: [1, 0], quai: 1 },
  { w: 4.6, p: [[-104, -62], [-34, -24]], s: [1, 1], tree: 1 }, { w: 2.5, p: [[-104, -62], [-78, -92], [-42, -104], [-20, -98]], s: [1, 1] }, { w: 2.5, p: [[-104, -62], [-130, -38], [-134, -8]], s: [1, 1] }, { w: 2.6, p: [[-104, -62], [-98, -30], [-94, -12]], s: [1, 1] },
  { w: 2.5, p: [[-80, -49], [-60, -76], [-42, -104]], s: [1, 1] }, { w: 2.4, p: [[-60, -76], [-34, -60], [-34, -24]], s: [1, 1] }, { w: 2.6, p: [[-34, -60], [-12, -50], [14, -48], [40, -58], [66, -78]], s: [1, 1] },
  { w: 2.7, p: [[-34, -24], [-22, -41], [8, -42], [44, -36], [90, -42]], s: [1, 1] }, { w: 2.3, p: [[14, -48], [8, -42]], s: [0, 0] }, { w: 2.4, p: [[90, -42], [118, -50], [132, -30], [130, -6]], s: [1, 1] }, { w: 2.5, p: [[90, -42], [104, -20], [106, -4]], s: [1, 1] }, { w: 2.4, p: [[90, -42], [80, -64], [66, -78], [58, -104]], s: [1, 1] }, { w: 2.3, p: [[66, -78], [98, -82], [118, -50]], s: [1, 1] }, { w: 2.3, p: [[44, -36], [40, -58]], s: [1, 1] }, { w: 2.3, p: [[52, -36], [62, -14], [62, -1]], s: [1, 1] }, { w: 2.2, p: [[74, -60], [100, -62]], s: [1, 1] },
  { w: 3.4, p: [[-66, 14], [-66, 26]], s: [0, 0] }, { w: 3.2, p: [[-66, 66], [-66, 118]], s: [0, 0], tree: 1, soft: 1 }, { w: 2.5, p: [[-40, 24], [-34, 42], [-14, 50]], s: [1, 1] }, { w: 2.5, p: [[-34, 42], [-40, 72], [-36, 104], [-44, 126]], s: [1, 1], v: 2 }, { w: 2.5, p: [[-14, 50], [6, 44], [26, 52], [42, 60]], s: [1, 1] }, { w: 2.4, p: [[-14, 50], [-14, 76], [-36, 104]], s: [1, 1], v: 1 }, { w: 2.4, p: [[-14, 76], [10, 82], [24, 84]], s: [1, 1], v: 1 }, { w: 2.4, p: [[10, 82], [6, 108], [20, 132]], s: [1, 1], v: 1 }, { w: 2.4, p: [[6, 108], [-14, 126]], s: [1, 1], v: 1 }, { w: 2.4, p: [[26, 52], [32, 44]], s: [0, 0] },
  { w: 2.5, p: [[104, 18], [100, 42], [84, 58]], s: [1, 1] }, { w: 2.4, p: [[100, 42], [122, 52], [128, 24]], s: [1, 1] }, { w: 2.4, p: [[122, 52], [108, 78], [92, 98]], s: [1, 1] }, { w: 2.3, p: [[108, 78], [126, 66]], s: [1, 1] }, { w: 2.4, p: [[56, 118], [50, 136]], s: [1, 1] },
  { w: 2.4, p: [[-92, 18], [-98, 36], [-108, 44]], s: [1, 1] }, { w: 2.4, p: [[-108, 44], [-104, 70], [-90, 92], [-66, 118]], s: [1, 1] }, { w: 2.3, p: [[-108, 44], [-128, 34], [-138, 14]], s: [1, 1] }, { w: 2.5, p: [[-34, 42], [-38, 60.5]], s: [0, 0] },
];
const V = { on: true }; export function apriPista() { for (let i = ST.length; i--;) if (ST[i].v) ST.splice(i, 1); V.on = false; }
for (const s of ST) { s.L = [0]; for (let i = 1; i < s.p.length; i++) s.L.push(s.L[i - 1] + Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1])); s.len = s.L.at(-1); s.bb = [Math.min(...s.p.map(q => q[0])) - 9, Math.max(...s.p.map(q => q[0])) + 9, Math.min(...s.p.map(q => q[1])) - 9, Math.max(...s.p.map(q => q[1])) + 9]; }
export function along(s, d) { d = clamp(d, 0, s.len); let i = 1; while (i < s.p.length - 1 && s.L[i] < d) i++; const a = s.p[i - 1], b = s.p[i], l = s.L[i] - s.L[i - 1], t = (d - s.L[i - 1]) / l; return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l }; }
export function dStreet(x, z, skip) { let m = V.on ? 99 : dKart(x, z); for (const s of ST) { if (s === skip || x < s.bb[0] || x > s.bb[1] || z < s.bb[2] || z > s.bb[3]) continue; for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)); m = Math.min(m, Math.hypot(x - a[0] - t * ex, z - a[1] - t * ez) - s.w); } } return m; }
export const dRiver = (x, z) => { const o = Math.abs(z - zr(x)) - wr(x); if (o > 0) return o; const e = isle(x, z); if (e < 1) return (1 - Math.sqrt(e)) * ISLE.b; return Math.max(o, -(Math.sqrt(e) - 1) * ISLE.b); }; // <0 acqua
// ponti: in x, da sponda a sponda (o verso l'isola)
const eN = x => zr(x) - ISLE.b * Math.sqrt(Math.max(0, 1 - ((x - ISLE.x) / ISLE.a) ** 2)), eS = x => 2 * zr(x) - eN(x);
export const BR = [
  { x: -66, z0: zr(-66) - wr(-66), z1: zr(-66) + wr(-66), w: 3.6, h: 1.5, k: 'iena' }, { x: -24, z0: zr(-24) - wr(-24), z1: zr(-24) + wr(-24), w: 1.9, h: 2.0, k: 'arti' }, { x: 8, z0: zr(8) - wr(8), z1: zr(8) + wr(8), w: 2.4, h: 1.7, k: 'pietra' },
  { x: 38, z0: zr(38) - wr(38), z1: eN(38) + .4, w: 2.4, h: 1.1, k: 'pietra' }, { x: 62, z0: zr(62) - wr(62), z1: eN(62) + .4, w: 2.2, h: 1.1, k: 'pietra' }, { x: 40, z0: eS(40) - .4, z1: zr(40) + wr(40), w: 2.4, h: 1.1, k: 'pietra' }, { x: 104, z0: zr(104) - wr(104), z1: zr(104) + wr(104), w: 3.2, h: 1.6, k: 'oro' }, { x: -112, z0: zr(-112) - wr(-112), z1: zr(-112) + wr(-112), w: 2.4, h: 1.6, k: 'pietra' },
];
// sotto i ponti: quanto è alto l'arco sopra l'acqua
export const arcoY = (b, z) => { const L = b.z1 - b.z0, t = clamp((z - b.z0) / L), u = (t * (L > 14 ? 2 : 1)) % 1; return Math.min(-.02, -2.6 + 2.6 * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2))) + Math.min(bridgeY(b, z), 1) * .55; };
// pontili della barchetta: [x, sponda (-1 nord, 1 sud)]; la scaletta scende lungo il muro
// riquadri tenuti liberi da cespugli e fiori: ci nasce qualcosa di costruito
export const VENEZIA = { x: 41, z: -14.9, hx: 8.2, hz: 10.6 }, SLURP = { x: -87.0, z: -18.0, hx: 6.8, hz: 3.3 }, VUOTI = [VENEZIA, SLURP];
// qui niente alberi: coprirebbero una facciata a chi arriva dalla strada
export const SGOMBRI = [{ x: 34, z: -2.2, hx: 2.4, hz: 2.4 }, { x: -84.7, z: -9.1, hx: .7, hz: .7 }, { x: -92.0, z: -20.2, hx: 1.9, hz: 2.0 }];
export const PONTILI = [[-57, -1], [20, -1], [88, -1], [-40, 1], [-92, 1], [122, 1]].map(([x, s]) => { const f = u => zr(u) + s * wr(u), a = Math.atan2(f(x + 3) - f(x - 3), 6), ry = -a + (s < 0 ? 0 : Math.PI), c = Math.cos(ry), n = Math.sin(ry); return { x, z: f(x), s, ry, w: (lx, lz) => [x + lx * c + lz * n, f(x) - lx * n + lz * c] }; });
export const suPontile = (x, z, m = 1) => PONTILI.some(p => { const dx = x - p.x, dz = z - p.z, c = Math.cos(p.ry), n = Math.sin(p.ry), a = dx * c - dz * n, b = dx * n + dz * c; return a > -1.6 - m && a < 8.4 + m && b > -1.6 - m && b < 3 + m; });
// la zatterina in fondo al pontile, quella dove si pesca
export const suZattera = (x, z) => PONTILI.some(p => { const dx = x - p.x, dz = z - p.z, c = Math.cos(p.ry), n = Math.sin(p.ry), a = dx * c - dz * n, b = dx * n + dz * c; return a > 6.5 && a < 8.7 && b > -.1 && b < 1.9; });
export const bridgeY = (b, z) => { const t = clamp((z - b.z0) / (b.z1 - b.z0)); return .10 + b.h * Math.sin(Math.PI * t); };
// l'isola di cioccolata: sospesa fra le nuvole in fondo al viale della Torre, con il suo ponte di wafer
export const CIO = { x: -66, z: 186, r: 36, // centro e raggio
  monte: { u: 5, v: 9, t: [[13, 3.4], [9, 6.8], [5.2, 10.2]] }, // la torta: raggi e altezze dei tre piani
  pozza: { u: -6.9, v: -2.0, r: 4.3 }, fw: 1.75, fiume: [] };
{ const K = [[-3, 1], [-6.9, -2.0], [-14, -6.4], [-22, -5.6], [-29, -9.6], [-37.5, -12.4], [-44, -14]], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 1; i < K.length - 2; i++) for (let j = 0; j < 5; j++) CIO.fiume.push([0, 1].map(q => cr(K[i - 1][q], K[i][q], K[i + 1][q], K[i + 2][q], j / 5))); CIO.fiume.push(K[5]); }
export const PONTE = { x: -66, z0: 133.8, z1: 153.6, w: 1.7, h: 2.3 };
export const orlo = a => CIO.r + 1.5 * Math.sin(3 * a + .7) + 1.0 * Math.sin(5 * a + 2) + .6 * Math.sin(9 * a);
export const dFiume = (u, v) => { let m = Math.hypot(u - CIO.pozza.u, v - CIO.pozza.v) - CIO.pozza.r; const F = CIO.fiume; for (let i = 1; i < F.length; i++) { const a = F[i - 1], b = F[i], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((u - a[0]) * ex + (v - a[1]) * ez) / (ex * ex + ez * ez)); m = Math.min(m, Math.hypot(u - a[0] - t * ex, v - a[1] - t * ez) - CIO.fw * (1 + .22 * Math.sin(u * .55 + v * .3))); } return m; }; // <0 cioccolato
export const suIsola = (x, z, m = 0) => { const u = x - CIO.x, v = z - CIO.z; return u * u + v * v < 1700 && Math.hypot(u, v) < orlo(Math.atan2(u, v)) - m; };
export const HI = (x, z) => { const u = x - CIO.x, v = z - CIO.z; if (!suIsola(x, z)) return -40; const d = dFiume(u, v); return d > .7 ? 0 : -.46 * (1 - ss(-.75, .7, d)); };
// ---------------------------------------------------------------- la pista dei kart: fra la giostra, il giardino e il bordo dell'isola
export const KART = new Pista(PISTE[0]);
// sotto le tribune, i box e le statue il terreno si spiana
const piano = (x, z, d, h) => { for (const k in POSTI) { const [a, b, r, w, l, y] = POSTI[k], c = Math.cos(r), s = Math.sin(r), u = Math.abs((x - a) * c - (z - b) * s) - w / 2, v = Math.abs((x - a) * s + (z - b) * c) - l / 2, q = Math.hypot(Math.max(0, u), Math.max(0, v)); h = lerp(h, y, (1 - ss(.7, 3.4, q)) * ss(-.1, .9, d)); } return h; };
const KB = { x: -70, z: 46, n: 124, m: 104 }, KH = new Float32Array(KB.n * KB.m), KD = new Float32Array(KB.n * KB.m); // ogni metro: quanto è alto il prato e quanto manca alla barriera
for (let j = 0; j < KB.m; j++) for (let i = 0; i < KB.n; i++) { const t = KART.terra(KB.x + i, KB.z + j), d = t.D - KART.muro; KD[j * KB.n + i] = d; KH[j * KB.n + i] = piano(KB.x + i, KB.z + j, d, t.h * (1 - ss(.9, 7.6, d))); }
const griglia = (A, x, z, f) => { const u = x - KB.x, v = z - KB.z; if (u < 0 || v < 0 || u >= KB.n - 1 || v >= KB.m - 1) return f; const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * KB.n + i; return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + KB.n] * (1 - a) + A[k + KB.n + 1] * a) * b; };
export const dKart = (x, z) => griglia(KD, x, z, 99), hKart = (x, z) => griglia(KH, x, z, 0); // <0 dentro le barriere
// il ponte della pista: altezza della strada lassù, o null
const PO = []; for (let i = 0; i < KART.N; i++) if (KART.po[i]) PO.push(i); const PB = PO.reduce((b, i) => [Math.min(b[0], KART.x[i]), Math.max(b[1], KART.x[i]), Math.min(b[2], KART.z[i]), Math.max(b[3], KART.z[i])], [1e9, -1e9, 1e9, -1e9]);
export const ponteKart = (x, z) => { if (x < PB[0] - 6 || x > PB[1] + 6 || z < PB[2] - 1 || z > PB[3] + 1) return null; let m = 1e9, b = 0; for (const i of PO) { const d = (x - KART.x[i]) ** 2 + (z - KART.z[i]) ** 2; if (d < m) { m = d; b = i; } } const d = -(x - KART.x[b]) * KART.tz[b] + (z - KART.z[b]) * KART.tx[b]; return m > 36 || m - d * d > 1 ? null : KART.y[b] - KART.b[b] * clamp(d, -5.7, 5.7); };
// Il prato subito davanti alla porta del Bilbò. I bordi seguono la griglia del terreno.
// Usiamo la stessa quota per i passi, i triangoli del prato e i fili d’erba.
export const CORTILE = {
  x: P.mill.x - .4375, z: P.mill.z + 1.625, dx: 4.70, dz: 3.76, bordo: 2.95, rampa: 4.65,
  y: HILL.h * (1 - ss(HILL.r0, HILL.r1, Math.hypot(P.mill.x - HILL.x, P.mill.z - HILL.z)))
};
export function suolo(x, z) { // altezza del terreno, senza Monte Faloria
  const r = Math.hypot(x, z); if (r > R) return z > 145 ? HI(x, z) : -40; if (dRiver(x, z) < 0) return -3;
  const d = Math.hypot(x - HILL.x, z - HILL.z); let h = 0; if (d < HILL.r1) { h = HILL.h * (1 - ss(HILL.r0, HILL.r1, d)); if (z > HILL.z && Math.abs(x - stairs.x) < 6) { const u = clamp((stairs.z0 - z) / (stairs.z0 - stairs.z1)), k = 1 - ss(stairs.hw, 6, Math.abs(x - stairs.x)); h = lerp(h, HILL.h * u, k); } } else h = hKart(x, z);
  const dx = Math.abs(x - CORTILE.x), dz = Math.abs(z - CORTILE.z);
  if (dx < CORTILE.dx + CORTILE.bordo && dz < CORTILE.dz + CORTILE.rampa) {
    const vx = 1 - ss(0, CORTILE.bordo, dx - CORTILE.dx);
    const vz = 1 - ss(0, z > CORTILE.z ? CORTILE.rampa : CORTILE.bordo, dz - CORTILE.dz);
    return lerp(h, CORTILE.y, vx * vz);
  }
  return h;
}
// ---------------------------------------------------------------- Monte Faloria: la montagna con la pista da sci, dietro la chiesa
export const SCI = new Monte(suolo, R);
// la seggiovia: sale dritta verso nord, dal Bilbò alla cima
export const SEGGIO = { x: -31.2, w: 1.35, giu: 2.62, P: [[-92.5, 3.45], [-134.5, 49.5], [-154.5, 56], [-177.6, 65.4], [-184.6, 63.7]] };
export const dMonte = (x, z) => z < -94 ? SCI.dentro(x, z) : 99; // <0 dentro la montagna
export function H(x, z) { if (z < -94 && !strada(x, z)) { const m = SCI.h(x, z); if (m > -98) { const s = Math.hypot(x, z) > R ? -99 : suolo(x, z); if (m >= s) return m; const k = Math.min(1, Math.max(0, -SCI.dentro(x, z) / 1.7)); return s + (m - s) * k * k * (3 - 2 * k); } } return suolo(x, z); } // altezza del terreno
// il prato scavato sotto la neve: non spunta mai attraverso la pista
export const scavo = (x, z, y) => { const d = dMonte(x, z); if (d >= 0) return y; const m = SCI.h(x, z), q = y - 1.2 * ss(0, -2.6, d); return m > -98 && m < y + .6 && !strada(x, z) ? Math.min(q, lerp(y, Math.min(y, m) - 1.1, ss(0, -1.3, d))) : q; };
// il muro di pietra che regge l'arrivo della pista: di qua la strada, di là la neve [x, z, quota in cima, quanto è largo il terrazzino]
export const MURO = [[-29.3, -108.6, 0, 2.2, -27.2, -109.4], [-28.7, -106.6, 3.0, 2.2, -26.4, -107.0], [-28.3, -104.5, 4.9, 2.3, -25.9, -104.6], [-28.0, -102.4, 5.0, 2.4, -25.5, -102.6], [-27.8, -100.4, 4.85, 2.6, -25.1, -101.0], [-27.6, -98.4, 4.7, 3.2, -24.4, -99.8], [-27.0, -96.7, 4.62, 3.2, -23.8, -99.3], [-25.6, -95.75, 4.6, 3.2, -23.2, -99.2], [-23.8, -95.5, 4.6, 3.2, -22.5, -99.1], [-22.0, -95.6, 4.66, 2.6, -21.4, -98.9], [-20.9, -96.0, 0, 2.2, -20.1, -98.4]];
const strada = (x, z) => { if (x < -34 || x > -20.9 || z < -108.6 || z > -93) return false; for (let i = 0; i < 6; i++) { const a = MURO[i], b = MURO[i + 1]; if (z >= a[1] && z <= b[1]) return x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } for (let i = 6; i < 10; i++) { const a = MURO[i], b = MURO[i + 1]; if (x >= a[0] && x <= b[0]) return z > a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return true; };
export const sgombro = (x, z) => dMonte(x, z) < (x > -22 ? 2.1 : .6) || Math.abs(x - SEGGIO.x) < 3.4 && Math.abs(z + 92) < 4.6 || Math.hypot(x + 27.2, z + 94.4) < 1.8 || Math.abs(x + 25) < 4.6 && z < -89.8 && z > -97.4; // qui niente alberi, vasi, lampioni
export const inHill = (x, z) => Math.hypot(x - HILL.x, z - HILL.z) < HILL.r1;
