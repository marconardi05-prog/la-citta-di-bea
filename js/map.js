// La pianta della città: Senna, colline, piazze, strade. Tutto quello che serve a sapere "cosa c'è qui".
import { dStrada, nelPosto } from './tracciato.js';
import { clamp, lerp, ss } from './core.js';
import { Pista, PISTE, POSTI } from './pista.js';
import { Monte } from './monte.js';
export const R = 150;
// La riva non è un cerchio. In ogni direzione l'isola arriva fin qui: [gradi, metri] (0 sud, 90 est, 180 nord, 270 ovest).
// A nord resta il cerchio pieno, perché lì si appoggia Monte Faloria; a est e a nord-ovest la città è più raccolta.
const RIVA = [[0, 150], [21, 150], [27, 147], [33, 141], [40, 133], [46, 127.5], [53, 122], [60, 118], [68, 115.5], [78, 114.5], [97, 114.5], [106, 115.5], [114, 117], [121, 119], [127, 123], [132, 129], [135, 139], [138, 150], [212, 150], [215.5, 139], [220, 126.5], [225, 122], [233, 123.5], [242, 122.5], [250, 124], [257, 127], [262, 129], [276, 129.5], [280, 140], [283.5, 150], [360, 150]];
const NR = 1440, RT0 = (() => { const L = new Float32Array(NR + 1); let i = 0; for (let k = 0; k <= NR; k++) { const a = k / NR * 360; while (a > RIVA[i + 1][0]) i++; const [a0, r0] = RIVA[i], [a1, r1] = RIVA[i + 1]; L[k] = lerp(r0, r1, (a - a0) / (a1 - a0)); } let A = L; for (let g = 0; g < 2; g++) { const B = A.slice(); for (let k = 0; k <= NR; k++) { let s = 0; for (let j = -8; j <= 8; j++) s += A[(k + j + NR) % NR]; B[k] = s / 17; } A = B; } /* un filo di onda dove la costa è bassa, il cerchio esatto dove serve */ return A.map((r, k) => { const w = clamp((149.9 - r) / 14), a = k / NR * Math.PI * 2; return r > 149.85 ? 150 : r + w * (.9 * Math.sin(a * 19 + 1) + .5 * Math.sin(a * 41)); }); })();
// il capo di Bea: una punta di terra oltre il ponte d'oro, protesa fra le nuvole. È un poligono convesso con gli angoli tondi e un filo di onda sul bordo
const CAPO = [[100, 17.2], [146, 25.5], [153.5, 35], [154.6, 47], [153.5, 59], [146.5, 69.5], [128, 77], [90, 84.5], [80, 50]];
export const LATI = CAPO.map(([x, z], i) => { const [u, v] = CAPO[(i + 1) % CAPO.length], l = Math.hypot(u - x, v - z), a = -(v - z) / l, b = (u - x) / l; return [a, b, a * x + b * z]; }); // [nx, nz, d]: quanto si è dentro da quel lato = nx x + nz z - d
export const capo = (x, z) => { if (x < 74 || z < -10 || z > 112) return -60; let s = 0; for (const [a, b, d] of LATI) s += Math.exp((d - a * x - b * z) / 2.2); return -2.2 * Math.log(s) + .42 * Math.sin(x * .37 - z * .29) + .26 * Math.sin(x * .83 + z * .71); };
const leggi = (T, x, z) => { const u = (Math.atan2(x, z) / (Math.PI * 2) + 1) % 1 * NR, i = u | 0; return T[i] + (T[i + 1 > NR ? 0 : i + 1] - T[i]) * (u - i); };
export const bordo0 = (x, z) => leggi(RT0, x, z) - Math.hypot(x, z); // bordo0: la riva di prima, per chi pianta a caso (così il resto della città resta com'era)
export const bordo = (x, z) => Math.max(bordo0(x, z), capo(x, z)); // quanto manca alla riva: sotto zero si è già fra le nuvole
const RT = RT0.map((r, k) => { const a = k / NR * Math.PI * 2, u = Math.sin(a), v = Math.cos(a); if (u * 80 + v * 50 < 60) return r; let m = r; for (let q = r; q < 172; q += .5) if (capo(u * q, v * q) > 0) m = q; return m; });
export const riva = (x, z) => leggi(RT, x, z); // fin dove arriva l'isola in quella direzione
// riporta un punto dove la riva dista almeno m (m sotto zero: si può stare un po' fuori), scivolando verso l'interno
export function rientra(p, m) { for (let i = 0; i < 5; i++) { const b = bordo(p.x, p.z) - m; if (b >= -.001) return i; const e = .4, x = bordo(p.x + e, p.z) - bordo(p.x - e, p.z), z = bordo(p.x, p.z + e) - bordo(p.x, p.z - e), l = Math.hypot(x, z) || 1; p.x -= x / l * b; p.z -= z / l * b; } return 5; }
// il contorno del capo, da sud a nord: [x, z, normale in fuori]
export const contorno = (passo = 3, m = 0) => { const L = []; for (let i = CAPO.length - 3; i >= 0; i--) { const a = CAPO[i + 1], b = CAPO[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / passo)); for (let k = 0; k < n; k++) { const p = { x: lerp(a[0], b[0], k / n), z: lerp(a[1], b[1], k / n) }; for (let q = 0; q < 6; q++) { const e = .3, c = capo(p.x, p.z) - m, x = capo(p.x + e, p.z) - capo(p.x - e, p.z), z = capo(p.x, p.z + e) - capo(p.x, p.z - e), g = Math.hypot(x, z); p.x -= x / g * c; p.z -= z / g * c; p.n = [-x / g, -z / g]; } if (bordo0(p.x, p.z) < m) L.push([p.x, p.z, ...p.n]); } } return L; };
export const zr = x => 8 + 12 * Math.sin((x + 30) * .021) + 4 * Math.sin(x * .05);
const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
export const wr = x => 8.6 + 10 * bell(x, 48, 24);
export const ISLE = { x: 48, z: zr(48), a: 25, b: 8.8 };
export const isle = (x, z) => ((x - ISLE.x) / ISLE.a) ** 2 + ((z - zr(x)) / ISLE.b) ** 2; // <1 dentro
export const HILL = { x: 14, z: -98, h: 17, r0: 12, r1: 47 };
const stairs = { x: HILL.x, hw: 3.4, z0: HILL.z + HILL.r1 + 1, z1: HILL.z + HILL.r0 - .5 };
export const STAIRS = stairs;
export const P = { troc: { x: -66, z: -27, r: 14 }, tower: { x: -66, z: 46, r: 22 }, arc: { x: -84, z: -62, r: 16 }, wheel: { x: -34, z: -24, r: 13 }, louvre: { x: 8, z: -17, r: 24 }, cafe: { x: 90, z: -42, r: 13 }, notre: { x: ISLE.x, z: ISLE.z, r: 18 }, lux: { x: 56, z: 86, r: 31 }, caro: { x: -14, z: 50, r: 11.5 }, piazza: { x: -112, z: 46, r: 21.5 }, guscio: { x: -134, z: 46, r: 12 }, mont: { x: HILL.x, z: HILL.z, r: 14 }, mill: { x: -23, z: -86, r: 7 }, canale: { x: -87, z: -27, r: 6.6 }, cine: { x: 83, z: -16.2, r: 10.6 }, stagno: { x: -106, z: -37, r: 12 }, frutteto: { x: 87, z: -73, r: 14 } };
// la piazza delle botteghe: le facciate stanno sul cerchio. Tre strade ci arrivano (nord il ponte, est la Torre, sud le case) e a ovest si apre sul cancello di Bea, in asse con la fontana e con la Torre
export const PIAZZA = { ...P.piazza, R: 16, fonte: 2.5 };
// strade: [semi-larghezza, punti, {lati con case, alberi}]
const quay = (sgn, a, b) => { const p = [], n = Math.round((b - a) / 8); for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n); p.push([x, zr(x) + sgn * (wr(x) + 4.6)]); } return p; };
export const ST = [
  { w: 2.9, p: quay(-1, -122, 109), quai: 1, k: -1 }, { w: 2.9, p: quay(1, -121, 109), quai: 1, k: 1 },
  // ---- il borgo: il ponte, la piazza, il vicolo della Torre, la via delle case
  { w: 2.6, p: [[-112, 12], [-112, 31]], n: 'ponte' }, { w: 2.5, p: [[-97, 46], [-87, 46]], n: 'vicolo' }, { w: 2.6, p: [[-112, 61], [-110.5, 75], [-103, 90], [-89, 104], [-66, 118]], n: 'case' },
  // ---- a nord del fiume
  { w: 4.6, p: [[-84, -62], [-34, -24]], tree: 1, n: 'viale' }, { w: 2.5, p: [[-84, -62], [-66, -82], [-42, -104], [-20, -98]] }, { w: 2.6, p: [[-84, -62], [-96, -44], [-98, -30], [-94, -12]] },
  { w: 2.4, p: [[-60, -87.5], [-34, -60], [-34, -24]] }, { w: 2.6, p: [[-34, -60], [-12, -50], [14, -48], [40, -58], [66, -78]] },
  { w: 2.7, p: [[-34, -24], [-22, -41], [8, -42], [44, -36], [90, -42]], n: 'ombrelli' }, { w: 2.3, p: [[14, -48], [8, -42]] },
  { w: 2.5, p: [[90, -42], [104, -20], [106, -4]] }, { w: 2.4, p: [[90, -42], [80, -64], [66, -78]] }, { w: 2.3, p: [[52, -36], [62, -14], [62, -1]] },
  // ---- a sud del fiume
  { w: 3.4, p: [[-66, 14], [-66, 26]] }, { w: 3.2, p: [[-66, 66], [-66, 118]], tree: 1, soft: 1 }, { w: 2.5, p: [[-40, 24], [-34, 42], [-14, 50]] }, { w: 2.5, p: [[-34, 42], [-38, 60.5]] },
  { w: 2.5, p: [[-14, 50], [6, 44], [26, 52], [42, 60]] }, { w: 2.4, p: [[26, 52], [32, 44]] }, { w: 2.5, p: [[104, 18], [98, 38], [84, 57]] },
];
for (const s of ST) { s.L = [0]; for (let i = 1; i < s.p.length; i++) s.L.push(s.L[i - 1] + Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1])); s.len = s.L.at(-1); s.bb = [Math.min(...s.p.map(q => q[0])) - 9, Math.max(...s.p.map(q => q[0])) + 9, Math.min(...s.p.map(q => q[1])) - 9, Math.max(...s.p.map(q => q[1])) + 9]; }
export function along(s, d) { d = clamp(d, 0, s.len); let i = 1; while (i < s.p.length - 1 && s.L[i] < d) i++; const a = s.p[i - 1], b = s.p[i], l = s.L[i] - s.L[i - 1], t = (d - s.L[i - 1]) / l; return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l }; }
export function dStreet(x, z, skip) { let m = dKart(x, z); for (const s of ST) { if (s === skip || x < s.bb[0] || x > s.bb[1] || z < s.bb[2] || z > s.bb[3]) continue; for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)); m = Math.min(m, Math.hypot(x - a[0] - t * ex, z - a[1] - t * ez) - s.w); } } return m; }
export const dRiver = (x, z) => { const o = Math.abs(z - zr(x)) - wr(x); if (o > 0) return o; const e = isle(x, z); if (e < 1) return (1 - Math.sqrt(e)) * ISLE.b; return Math.max(o, -(Math.sqrt(e) - 1) * ISLE.b); }; // <0 acqua
// ponti: in x, da sponda a sponda (o verso l'isola)
const eN = x => zr(x) - ISLE.b * Math.sqrt(Math.max(0, 1 - ((x - ISLE.x) / ISLE.a) ** 2)), eS = x => 2 * zr(x) - eN(x);
export const BR = [
  { x: -66, z0: zr(-66) - wr(-66), z1: zr(-66) + wr(-66), w: 3.6, h: 1.5, k: 'iena' }, { x: -24, z0: zr(-24) - wr(-24), z1: zr(-24) + wr(-24), w: 1.9, h: 2.0, k: 'arti' }, { x: 8, z0: zr(8) - wr(8), z1: zr(8) + wr(8), w: 2.4, h: 1.7, k: 'pietra' },
  { x: 38, z0: zr(38) - wr(38), z1: eN(38) + .4, w: 2.4, h: 1.1, k: 'pietra' }, { x: 62, z0: zr(62) - wr(62), z1: eN(62) + .4, w: 2.2, h: 1.1, k: 'pietra' }, { x: 40, z0: eS(40) - .4, z1: zr(40) + wr(40), w: 2.4, h: 1.1, k: 'pietra' }, { x: 104, z0: zr(104) - wr(104), z1: zr(104) + wr(104), w: 3.2, h: 1.6, k: 'oro' }, { x: -112, z0: zr(-112) - wr(-112), z1: zr(-112) + wr(-112), w: 2.4, h: 1.6, k: 'pietra' },
];
// sotto i ponti: quanto è alto l'arco sopra l'acqua
export const arcoY = (b, z) => { const L = b.z1 - b.z0, t = clamp((z - b.z0) / L), u = (t * (L > 14 ? 2 : 1)) % 1; return Math.min(-.02, -2.6 + 2.6 * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2))) + Math.min(bridgeY(b, z), 1) * .55; };
// le due foci: fin dove arriva una sponda (f dà la sua z) prima di cadere fra le nuvole; s = -1 ovest, 1 est
export const foce = (f, s, m = 1) => { let x = s * 60; while (bordo(x + s * .2, f(x + s * .2)) > m) x += s * .2; return x; };
export const FOCI = [-1, 1].map(s => s * Math.max(...[-1, 1].map(k => s * foce(x => zr(x) + k * wr(x), s, .2))));
// pontili della barchetta: [x, sponda (-1 nord, 1 sud)]; la scaletta scende lungo il muro
// riquadri tenuti liberi da cespugli e fiori: ci nasce qualcosa di costruito
// la Bottega della Tartarughina, fra la piazza e il mare: lì niente alberi, aiuole e lampioni
export const GUSCIONE = { x: -136.1, z: 46 }, inGuscione = (x, z) => ((x - GUSCIONE.x) / 6.4) ** 2 + ((z - GUSCIONE.z) / 6.6) ** 2 < 1 || x > -131 && x < -125.4 && Math.abs(z - GUSCIONE.z) < 2.2 && x < -126.2 || x > -131.4 && x < -128.4 && Math.abs(z - 43) < 1.6;
export const VENEZIA = { x: 41, z: -14.9, hx: 8.2, hz: 10.6 }, SLURP = { x: -87.0, z: -18.0, hx: 6.8, hz: 3.3 }, VUOTI = [VENEZIA, SLURP];
// qui niente alberi: coprirebbero una facciata a chi arriva dalla strada
export const SGOMBRI = [{ x: 34, z: -2.2, hx: 2.4, hz: 2.4 }, { x: -84.7, z: -9.1, hx: .7, hz: .7 }, { x: -92.0, z: -20.2, hx: 1.9, hz: 2.0 }];
export const PONTILI = [[-57, -1], [20, -1], [88, -1], [-40, 1], [-92, 1]].map(([x, s]) => { const f = u => zr(u) + s * wr(u), a = Math.atan2(f(x + 3) - f(x - 3), 6), ry = -a + (s < 0 ? 0 : Math.PI), c = Math.cos(ry), n = Math.sin(ry); return { x, z: f(x), s, ry, w: (lx, lz) => [x + lx * c + lz * n, f(x) - lx * n + lz * c] }; });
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
// la spiaggia tutto intorno alla città: d è quanto si è usciti dal prato. RIVA0 è dove arriva l'acqua
export const RIVA0 = 5.6; const LIDO = [[-1.6, .02], [.8, .02], [2, -.24], [3.2, -.56], [4.4, -.91], [RIVA0, -1.25], [7, -1.62], [9, -2.25], [12, -3.3], [15, -4.4]];
export const profilo = d => { if (d >= 15) return -4.4; let i = 0; while (i < LIDO.length - 2 && d > LIDO[i + 1][0]) i++; const [a, h] = LIDO[i], [b, k] = LIDO[i + 1]; return h + (k - h) * Math.max(0, (d - a) / (b - a)); };
// dove il fiume entra in mare il fondo scende piano, senza scalino; prima della foce c'è la sponda di pietra
export const sfocia = (x, z, h, m = .2) => { const f = dRiver(x, z); return x > FOCI[0] - .5 && x < FOCI[1] + .5 ? f < m ? -4 : h : f > 1.4 ? h : Math.min(h, lerp(-4.2, h, ss(-4.2, 1.4, f))); };
export const lido = (d, x, z) => d > 15 ? -40 : sfocia(x, z, profilo(d));
export function suolo(x, z) { // altezza del terreno, senza Monte Faloria
  const b0 = bordo(x, z); if (b0 < 0) return z > 145 && suIsola(x, z) ? HI(x, z) : lido(-b0, x, z); if (dRiver(x, z) < 0) return -3;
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
// uno scavo nel terreno (la piscina di Bea): una funzione che dice quanto è basso il terreno in un punto, o null dove non c'è
export const SCAVO = { fn: null };
export function H(x, z) { if (SCAVO.fn && x > 116 && z > 24) { const y = SCAVO.fn(x, z); if (y != null) return y; } if (z < -94 && !strada(x, z)) { const m = SCI.h(x, z); if (m > -98) { const s = bordo(x, z) < 0 ? -99 : suolo(x, z); if (m >= s) return m; const k = Math.min(1, Math.max(0, -SCI.dentro(x, z) / 1.7)); return s + (m - s) * k * k * (3 - 2 * k); } } return suolo(x, z); } // altezza del terreno
// il prato scavato sotto la neve: non spunta mai attraverso la pista
export const scavo = (x, z, y) => { const d = dMonte(x, z); if (d >= 0) return y; const m = SCI.h(x, z), q = y - 1.2 * ss(0, -2.6, d); return m > -98 && m < y + .6 && !strada(x, z) ? Math.min(q, lerp(y, Math.min(y, m) - 1.1, ss(0, -1.3, d))) : q; };
// il muro di pietra che regge l'arrivo della pista: di qua la strada, di là la neve [x, z, quota in cima, quanto è largo il terrazzino]
export const MURO = [[-29.3, -108.6, 0, 2.2, -27.2, -109.4], [-28.7, -106.6, 3.0, 2.2, -26.4, -107.0], [-28.3, -104.5, 4.9, 2.3, -25.9, -104.6], [-28.0, -102.4, 5.0, 2.4, -25.5, -102.6], [-27.8, -100.4, 4.85, 2.6, -25.1, -101.0], [-27.6, -98.4, 4.7, 3.2, -24.4, -99.8], [-27.0, -96.7, 4.62, 3.2, -23.8, -99.3], [-25.6, -95.75, 4.6, 3.2, -23.2, -99.2], [-23.8, -95.5, 4.6, 3.2, -22.5, -99.1], [-22.0, -95.6, 4.66, 2.6, -21.4, -98.9], [-20.9, -96.0, 0, 2.2, -20.1, -98.4]];
const strada = (x, z) => { if (x < -34 || x > -20.9 || z < -108.6 || z > -93) return false; for (let i = 0; i < 6; i++) { const a = MURO[i], b = MURO[i + 1]; if (z >= a[1] && z <= b[1]) return x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } for (let i = 6; i < 10; i++) { const a = MURO[i], b = MURO[i + 1]; if (x >= a[0] && x <= b[0]) return z > a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return true; };
// il podere di Bea: lì ci sono solo la sua casa e il suo giardino (js/podere.js)
export const NIDO = { x: 120, z: 47, ry: -Math.PI / 2 }, PODERE = { x: 129, z: 51, hx: 26, hz: 33, cancello: 103.6, viale: [[92.2, 46], [104.6, 46]] }, inPodere = (x, z) => x > PODERE.cancello - 1.2 && z > 19 && z < 84 && capo(x, z) > -2 || x > 93.6 && x < 105 && Math.abs(z - 46) < 5.2;
// il viale delle botteghe: dai piedi della Torre verso l'isola di cioccolata. f è a quanti metri dal centro stanno le facciate
export const VIALE = { x: -66, z0: 67.6, z1: 105.2, zm: 86.4, f: 7.4, sud: 112 }, inViale = (x, z) => x > -80.4 && x < -52.6 && z > 58.8 && z < 107.4 && (z > 66.8 || Math.abs(x + 66) < 6.5) && dKart(x, z) > .45;
// il prato dove adesso abita Mastro Tictac
export const TICTAC = { x: -91.6, z: 75.0 }, daTictac = (x, z) => x > -95.4 && x < -85.6 && z > 71.2 && z < 78.8;
// la tana di Capitan Baffetto, sulla spiaggia a sud del giardino: x corre lungo la riva, z va verso il mare
export const TANA = { x: 61.406, z: 134.892, ry: .427 }, inTana = (x, z, m = 1) => { const dx = x - TANA.x, dz = z - TANA.z, c = Math.cos(TANA.ry), s = Math.sin(TANA.ry), a = dx * c - dz * s, b = dx * s + dz * c + 2.6; return (a / 7.4) ** 2 + (b / 4.8) ** 2 < m; };
// il sentierino che dal prato porta alla tana del capitano
const VIOTTOLO = [[3.4, -21.5], [1.2, -18], [-.6, -14], [.2, -10], [.9, -5]], viottolo = (x, z) => { const dx = x - TANA.x, dz = z - TANA.z; if (dx * dx + dz * dz > 560) return false; const c = Math.cos(TANA.ry), s = Math.sin(TANA.ry), a = dx * c - dz * s, b = dx * s + dz * c; for (let i = 1; i < VIOTTOLO.length; i++) { const [p, q] = VIOTTOLO[i - 1], [u, v] = VIOTTOLO[i], k = Math.max(0, Math.min(1, ((a - p) * (u - p) + (b - q) * (v - q)) / ((u - p) ** 2 + (v - q) ** 2))); if (Math.hypot(a - p - (u - p) * k, b - q - (v - q) * k) < 1.5) return true; } return false; };
export const sgombro = (x, z) => inGuscione(x, z) || dStrada(x, z) < .72 || nelPosto(x, z, .5) || inTana(x, z) || viottolo(x, z) || inPodere(x, z) || inViale(x, z) || daTictac(x, z) || dMonte(x, z) < (x > -22 ? 2.1 : .6) || Math.abs(x - SEGGIO.x) < 3.4 && Math.abs(z + 92) < 4.6 || Math.hypot(x + 27.2, z + 94.4) < 1.8 || Math.abs(x + 25) < 4.6 && z < -89.8 && z > -97.4; // qui niente alberi, vasi, lampioni
export const inHill = (x, z) => Math.hypot(x - HILL.x, z - HILL.z) < HILL.r1;
