// Le bancarelle della piazza: sei banchi, ognuno fatto come chi lo tiene. Davanti (+z) guardano la fontana; chi vende sta dietro, su una pedana.
import { MONTAGNA, castagna } from './montagna.js';
import { lerp, clamp, mixc, rng } from './core.js';
import { PIAZZA } from './map.js';
import { pol } from './piazza.js';
import { telo, cuscino, sagoma, cuoreSu, stellaSu } from './tetti.js';
import { cassetta as cassetta3, vaso as vaso3 } from './facciate.js';
const PI = Math.PI, TAU = PI * 2, RAD = PI / 180, { sin, cos, abs, max, min } = Math, W0 = '#fffaf2', GOLD = '#ffc83d', FERRO = '#3a3a78', LEGNO = '#d99a55', X1 = [1, 0, 0], Y1 = [0, 1, 0];
// [chiave, gradi, raggio, chi la tiene (numero civico), scritta, colore della scritta, bordo]
export const BANCHI = [
  { k: 'bea', g: 256, r: 11.7, t: 'Bancarella di Bea' },
  { k: 'vischio', g: 232, r: 11.7, j: 12, t: 'Dispensa di montagna' },
  { k: 'tempesta', g: 308, r: 11.7, j: 20, t: 'Tutto per il mare' },
  { k: 'lana', g: 284, r: 11.7, j: 1, t: 'Lana fatta a mano' },
  { k: 'cometa', g: 162.5, r: 11.9, j: 6, t: 'Il carro delle meraviglie' },
  { k: 'bullone', g: 197.5, r: 11.9, j: 17, t: 'Il baratto' },
].map(b => { const [x, z] = pol(b.g, b.r); return { ...b, x: PIAZZA.x + x, z: PIAZZA.z + z, ry: b.g * RAD + PI }; });
export const banco = k => BANCHI.find(b => b.k === k);
// un punto del banco nel mondo: a = a destra di chi guarda la fontana, b = davanti
export const nel = (b, a, d) => [b.x + a * cos(b.ry) + d * sin(b.ry), b.z - a * sin(b.ry) + d * cos(b.ry)];
// gli otto posti sul banco di Bea: due file, quella dietro più in alto
export const POSTI = Array.from({ length: 8 }, (_, i) => ({ x: (i % 4 - 1.5) * .58, y: i < 4 ? .690 : .860, z: i < 4 ? .26 : -.10 }));
// ---------------------------------------------------------------- pezzi in comune
// cassette e vasi lavorano su tre strati: qui lo strato è uno solo, e gli altri due non devono spostarsi un'altra volta
const strato = G => new Proxy(G, { get: (o, k) => k === 'at' || k === 'up' ? () => o : typeof o[k] === 'function' ? o[k].bind(o) : o[k] });
const cassetta = (G, _a, _b, ...q) => { const s = strato(G); cassetta3(G, s, s, ...q); }, vaso = (G, _a, _b, ...q) => { const s = strato(G); vaso3(G, s, s, ...q); };
// una tenda a strisce, incurvata: da davanti in basso a dietro in alto, col bordo a smerli
function tenda(G, w, z0, y0, z1, y1, C, n, { pancia = .16, giu = .17, tondi = 1 } = {}) {
  const P = (u, v) => [(u - .5) * w, lerp(y0, y1, v) + pancia * sin(v * PI), lerp(z0, z1, v)];
  for (let i = 0; i < n; i++) { const c = C[i % C.length], f = (u, v) => P((i + u) / n, v); telo(G, f, 2, 7, c); telo(G, (u, v) => { const q = f(1 - u, v); return [q[0], q[1] - .012, q[2]]; }, 2, 5, mixc(c, '#7a4a6a', .20));
    const m = 6, y = u => P(0, 0)[1] - giu * (tondi ? .45 + .55 * sin(PI * u) : 1); for (let j = 0; j < m; j++) { const a = (i + j / m) / n - .5, b = (i + (j + 1) / m) / n - .5; G.quad([a * w, y(j / m), z0 + .012], [b * w, y((j + 1) / m), z0 + .012], [b * w, y0, z0], [a * w, y0, z0], c); G.quad([b * w, y((j + 1) / m), z0], [a * w, y(j / m), z0], [a * w, y0, z0 - .006], [b * w, y0, z0 - .006], mixc(c, '#7a4a6a', .16)); } }
  for (const [z, y] of [[z0, y0], [z1, y1]]) G.rod([-w / 2 - .03, y, z], [w / 2 + .03, y, z], .022, GOLD, 7); for (const s of [-1, 1]) G.bolla(s * (w / 2 + .05), y0, z0, .042, GOLD, 9);
}
const lucette = (G, P, C = ['#fff0b8'], r = .034) => { G.pipe(P, .007, '#4a3a6a', 3); G.lit(1, () => P.forEach((p, i) => G.bolla(p[0], p[1] - .038, p[2], r, C[i % C.length], 7))); };
const filo = (a, b, giu, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 4 * giu * t * (1 - t), lerp(a[2], b[2], t)]; });
const pedana = (G, w, d, z, h = .20, c = LEGNO) => G.kind(4, () => { G.box(0, 0, z, w, h, d, mixc(c, '#7a4a2a', .15), { b: .015 }); });
const ruota = (G, x, y, z, R, c, c2 = GOLD, n = 10) => { G.ring(x, y, z, R, R * .11, c, 30, 8, true); for (let i = 0; i < n; i++) { const a = i / n * TAU; G.rod([x + sin(a) * R * .16, y + cos(a) * R * .16, z], [x + sin(a) * R * .94, y + cos(a) * R * .94, z], R * .045, c2, 6); } G.at(x, y, z - .05, 0, 1, PI / 2); G.lathe(0, 0, 0, [[.001, 0], [R * .20, 0], [R * .20, .10], [R * .10, .125], [.001, .125]], c2, 16); G.up(); };
const barattolo = (G, x, y, z, c, tap, s = 1) => { G.kind(10, () => G.lathe(x, y, z, [[.001, 0], [.058 * s, 0], [.066 * s, .014 * s], [.066 * s, .105 * s], [.050 * s, .124 * s]], c, 16)); G.lathe(x, y + .122 * s, z, [[.060 * s, 0], [.060 * s, .028 * s], [.001, .034 * s]], tap, 14); G.fino(1, () => { G.at(x, y + .032 * s, z + .0665 * s); G.box(0, 0, 0, .070 * s, .048 * s, .004, W0); G.up(); }); };
const targa = (G, y, z, w, h, c, b, s = .035) => { G.box(0, y, z, w, h, .05, b, { b: .02 }); G.box(0, y + s, z + .014, w - 2 * s, h - 2 * s, .05, c, { b: .012 }); };
const gomitolo = (G, x, y, z, r, c, k = 0) => { G.ball(x, y, z, r, c, 14); const d = mixc(c, '#ffffff', .30), e = mixc(c, '#5a2a5a', .22); G.fino(1, () => { for (let i = 0; i < 5; i++) { G.at(x, y, z, k + i * .5, 1, i * .62, i * .4); G.ring(0, 0, 0, r * 1.005, r * .055, i % 2 ? d : e, 20, 4); G.up(); } }); };
// ---------------------------------------------------------------- 1. Da Bea: tenda rosa e panna, due ripiani, cuori e fiori
function bea(G) {
  const P1 = '#ff8fb4', P2 = '#ffd3e2';
  pedana(G, 2.3, .74, -.86, .36); for (let i = 0; i < 13; i++) { const x = (i - 6) * .196; G.kind(4, () => G.box(x, .03, .40, .186, .60, .05, i % 2 ? P2 : W0, { b: .010 })); G.fino(1, () => { if (i % 2) cuoreSu(G, [x, .30, .428], X1, Y1, .055, P1); }); }
  for (const s of [-1, 1]) G.kind(4, () => { G.box(s * 1.27, .03, -.02, .05, .60, .86, W0, { b: .012 }); for (let i = 0; i < 4; i++) G.box(s * 1.295, .07, -.32 + i * .20, .012, .52, .17, i % 2 ? P2 : '#ffeaf1', { b: .006 }); });
  G.box(0, 0, .02, 2.66, .05, .90, '#e8a6bd', { b: .012 }); G.kind(4, () => { G.box(0, .63, .16, 2.74, .05, .66, '#f6d2a4', { b: .018 }); G.box(0, .63, -.17, 2.60, .10, .10, W0, { b: .01 }); G.box(0, .80, -.12, 2.60, .05, .36, '#f6d2a4', { b: .016 }); for (const s of [-1, 0, 1]) G.box(s * 1.24, .63, -.12, .05, .18, .30, W0, { b: .008 }); });
  // la tovaglietta di pizzo che scende davanti
  { const n = 22, w = 2.70; for (let i = 0; i < n; i++) { const a = (i / n - .5) * w, b = ((i + 1) / n - .5) * w; for (let j = 0; j < 4; j++) { const p = lerp(a, b, j / 4), q = lerp(a, b, (j + 1) / 4), g = u => .660 - .055 - .060 * sin(PI * u); G.quad([p, g(j / 4), .502], [q, g((j + 1) / 4), .502], [q, .684, .500], [p, .684, .500], W0); } } G.fino(1, () => { for (let i = 0; i < n; i++) G.bolla(((i + .5) / n - .5) * w, .600, .507, .012, P1, 6); }); }
  for (const s of [-1, 1]) for (const [z, h] of [[.52, 1.86], [-.52, 2.16]]) { G.kind(14, () => G.lathe(s * 1.33, 0, z, [[.040, .04], [.038, h]], P1, 12)); G.lathe(s * 1.33, 0, z, [[.075, 0], [.075, .04], [.045, .07]], GOLD, 12); }
  tenda(G, 2.86, .86, 1.84, -.58, 2.20, [P1, W0], 11, { pancia: .17, giu: .19 });
  // l'insegna, coi fiori ai due angoli
  targa(G, 2.06, .58, 1.50, .40, W0, P1); G.rod([-.46, 1.94, .60], [-.46, 2.10, .60], .014, GOLD, 6); G.rod([.46, 1.94, .60], [.46, 2.10, .60], .014, GOLD, 6);
  for (const s of [-1, 1]) for (const [a, b, r, c] of [[.76, 2.12, .075, '#ff5f8f'], [.66, 2.06, .055, W0], [.80, 2.24, .055, '#ffc83d'], [.86, 2.16, .045, '#ff9ec0'], [.70, 2.17, .040, '#6fcf4a'], [.78, 2.03, .042, '#46b84f']]) G.bolla(s * a, b, .625, r, c, 9);
  lucette(G, filo([-1.33, 1.80, .50], [0, 1.80, .50], .09, 7), ['#fff0b8', '#ffd0e0']); lucette(G, filo([0, 1.80, .50], [1.33, 1.80, .50], .09, 7), ['#fff0b8', '#ffd0e0']);
  // il cestino delle stelline incassate e i vasi ai lati
  G.lathe(1.10, .85, -.14, [[.001, 0], [.095, 0], [.125, .08], [.135, .10], [.118, .09], [.001, .05]], '#c98a4a', 18); G.fino(1, () => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .024 * Math.sqrt(i); G.at(1.10 + sin(a) * r * 1.6, .925 + (i % 3) * .008, -.14 + cos(a) * r * 1.6, a, 1, -1.2); G.shape('stella', { oro: GOLD }, 0, 0, 0, .075); G.up(); } });
  vaso(G, G, G, -1.62, 0, .34, .72, '#ff8fb4', 0, 3); vaso(G, G, G, 1.62, 0, .34, .72, '#8fd8c8', 1, 6);
}
// ---------------------------------------------------------------- 2. Nonno Vischio: la casetta di legno del mercatino, con la neve sul tetto
const rnd01 = i => { const v = sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
function vischio(G) {
  const L1 = '#c47a44', L2 = '#d68e54', RO = '#e8404c';
  G.kind(4, () => { for (let i = 0; i < 5; i++) G.box(0, .02 + i * .125, .40, 2.44, .118, .07, i % 2 ? L1 : L2, { b: .012 }); for (const s of [-1, 1]) for (let i = 0; i < 16; i++) G.box(s * 1.20, .02 + i * .125, -.24, .07, .118, 1.26, i % 2 ? L2 : L1, { b: .012 }); for (let i = 0; i < 16; i++) G.box(0, .02 + i * .125, -.86, 2.44, .118, .06, i % 2 ? L1 : L2, { b: .012 }); for (const s of [-1, 1]) G.box(s * 1.17, 0, .40, .12, 2.04, .12, '#9a5a30', { b: .015 }); G.box(0, .645, .42, 2.62, .055, .52, '#f0c08a', { b: .018 }); });
  pedana(G, 2.2, .8, -.42, .34);
  // il tetto a due falde, con la neve che trabocca
  const gr = 1.62, cy = 2.02, H = .74; for (const s of [-1, 1]) { const f = (u, v) => { const z = lerp(.82, -1.02, u), x = s * v * gr; return [x, cy + H * (1 - v) + .02, z]; }; telo(G, s > 0 ? f : (u, v) => f(1 - u, v), 2, 3, '#8a4a34'); telo(G, s < 0 ? (u, v) => { const p = f(u, v); return [p[0], p[1] - .05, p[2]]; } : (u, v) => { const p = f(1 - u, v); return [p[0], p[1] - .05, p[2]]; }, 2, 3, '#7a4030');
    const r = rng(5 + s), O = Array.from({ length: 13 }, () => .80 + .16 * r()), n = f2 => { const i = min(11, f2 * 12 | 0), t = f2 * 12 - i; return lerp(O[i], O[i + 1], t * t * (3 - 2 * t)); }, neve = (u, v) => { const k = v * n(u), p = f(u, k), g = sin(min(1, (1 - v) * 5) * PI / 2) * min(1, sin(u * PI) * 9) * .10; return [p[0], p[1] + .012 + g, lerp(p[2], p[2] * 1.02, 1)]; }; telo(G, s > 0 ? neve : (u, v) => neve(1 - u, v), 26, 9, '#ffffff'); }
  G.kind(4, () => { for (const s of [-1, 1]) for (const z of [.80, -1.0]) { const a = [0, cy + H - .03, z], b = [s * gr, cy - .03, z]; G.rod(a, b, .040, '#fff0dc', 7); } sagoma(G, [0, 2.14, .44], X1, Y1, [[-1.42, -.10], [1.42, -.10], [0, H - .16]], '#e0a068'); sagoma(G, [0, 2.14, -.89], [-1, 0, 0], Y1, [[-1.42, -.10], [1.42, -.10], [0, H - .16]], '#d6935c'); G.box(0, 2.0, .42, 2.5, .07, .10, '#9a5a30', { b: .012 }); });
  G.fino(1, () => { for (let i = 0; i < 17; i++) { const x = (i / 16 - .5) * 3.0, l = .06 + .08 * abs(sin(i * 2.3)); G.lathe(x, cy + H * (1 - abs(x) / gr) - .07 - l, .80, [[.001, 0], [.014, l]], '#dff4ff', 6); } });
  // mensole con i barattoli, mazzi di erbe appesi
  G.kind(4, () => { for (const y of [1.10, 1.46]) G.box(0, y, -.74, 2.2, .035, .20, '#f0c08a', { b: .008 }); }); for (let i = 0; i < 11; i++) { const C = [['#c8681e', '#fff0c4'], ['#4c5cc8', RO], ['#c8681e', '#fff0c4'], ['#a07ae8', W0], ['#4c5cc8', '#ffd95a']][i % 5]; barattolo(G, (i - 5) * .195, i % 2 ? 1.135 : 1.495, -.72, C[0], C[1], 1.05); }
  for (let i = 0; i < 6; i++) { const x = -.95 + i * .38, lav = i % 2; G.rod([x, 1.98, .34], [x, 1.86, .34], .008, '#c98a4a', 4); for (let k = 0; k < 7; k++) { const a = k * 2.4, r = .012 * Math.sqrt(k); G.rod([x + sin(a) * r * .5, 1.87, .34 + cos(a) * r * .5], [x + sin(a) * r * 2.6, 1.70, .34 + cos(a) * r * 2.6], .006, '#5fa04a', 4); G.bolla(x + sin(a) * r * 2.6, 1.675, .34 + cos(a) * r * 2.6, .021, lav ? '#a07ae8' : ['#6fcf4a', '#ffffff'][k % 2], 6, 1.7); } }
  // sul banco e davanti: cassette, il miele col mestolo
  const M = (k, x, y, z, s, a = 0) => { G.at(x, y, z, a, s); MONTAGNA[k].f(G); G.up(); }; M('castagne', -.98, .70, .42, 2.0, .3); M('mirtilli', -.58, .70, .44, 2.0); for (const [x, z, a] of [[-.22, .38, .2], [-.04, .48, -.3], [.12, .36, .4]]) M('acero', x, .70, z, 1.35, a); M('lavanda', .50, .70, .42, 1.35); M('stellalpina', .96, .70, .42, 2.0);
  for (const [s, k, n] of [[-1, 'funghi', 3], [1, 'castagne', 0]]) { const x = s * .62; G.kind(4, () => { for (const q of [-1, 1]) { G.box(x, .24, .74 + q * .21, .66, .13, .028, '#d89a5c', { b: .008 }); G.box(x + q * .32, .24, .74, .028, .13, .42, '#c98a4e', { b: .008 }); for (const w of [-1, 1]) G.box(x + q * .29, 0, .74 + w * .18, .04, .26, .04, '#a8683a', { b: .008 }); } G.box(x, .245, .74, .62, .03, .40, '#b9743f'); }); if (n) for (let i = 0; i < 6; i++) M(k, x + (i % 3 - 1) * .20, .27, .65 + (i / 3 | 0) * .18, 1.25, i * 1.3); else for (let i = 0; i < 34; i++) castagna(G, x + (rnd01(i) - .5) * .54, .275 + (i % 3) * .022, .74 + (rnd01(i + 50) - .5) * .32, i * 2.4, 1.15); }
  targa(G, 2.06, .47, 1.62, .30, RO, W0, .028); lucette(G, filo([-1.58, cy - .04, .84], [0, cy + H - .06, .84], -.02, 9), ['#ff5f5f', '#ffe08a', '#7fdc8a', '#7fc8ff']); lucette(G, filo([0, cy + H - .06, .84], [1.58, cy - .04, .84], -.02, 9), ['#7fc8ff', '#7fdc8a', '#ffe08a', '#ff5f5f']);
}
// ---------------------------------------------------------------- 3. Capitan Tempesta: mezza barca per banco, la vela per tetto
function tempesta(G) {
  const B1 = '#2f7fd0', B2 = '#ffffff', RO = '#ff5f5f', L = 2.9; pedana(G, 2.0, .70, -.72, .46);
  const p = (u, v) => { const x = (u - .5) * L, k = 1 - Math.pow(abs(u - .5) * 2, 2.6) * .92, a = v * PI / 2; return [x * (.86 + .14 * v), .06 + (.62 + .20 * Math.pow(abs(u - .5) * 2, 2.4)) * sin(a) ** .9, -.18 + k * (.30 + .36 * sin(a))]; };
  telo(G, (u, v) => p(u, v), 26, 9, (u, v) => v > .80 ? RO : v > .66 ? B2 : (v * 9 | 0) % 2 ? B1 : '#3f8fe0'); telo(G, (u, v) => { const q = p(1 - u, v); return [q[0], q[1], q[2] - .03]; }, 20, 5, '#c98a4a');
  G.pipe(Array.from({ length: 27 }, (_, i) => p(i / 26, 1)), .036, '#e8b070', 8); G.kind(4, () => { G.box(0, .62, .02, 2.42, .05, .66, '#f0c890', { b: .016 }); for (const s of [-1, 1]) G.box(s * 1.05, 0, -.18, .10, .62, .20, '#a8683a', { b: .012 }); });
  for (const s of [-1, 1]) { G.at(s * .84, .40, p(.5 + s * .29, .62)[2] + .035, s * .20, 1, PI / 2 - .30); G.ring(0, 0, 0, .115, .022, GOLD, 22, 7); G.up(); }
  // l'albero, il pennone, la vela gonfia a righe
  G.kind(4, () => { G.lathe(-1.18, 0, -.42, [[.060, 0], [.045, 2.95]], '#c98a4a', 12); G.lathe(1.18, 0, -.42, [[.050, 0], [.040, 2.10]], '#c98a4a', 12); }); G.bolla(-1.18, 2.98, -.42, .070, GOLD, 12); G.bolla(1.18, 2.12, -.42, .055, GOLD, 10);
  const vela = (u, v) => { const x = lerp(-1.42, 1.42, u), y = lerp(1.86, 2.34, v) + .15 * sin(v * PI) + .10 * sin(u * PI) - .13 * u; return [x, y, lerp(.86, -.62, v)]; }; telo(G, vela, 24, 8, u => (u * 11.99 | 0) % 2 ? '#bfe0ff' : W0); telo(G, (u, v) => { const q = vela(1 - u, v); return [q[0], q[1] - .015, q[2]]; }, 16, 5, '#cfdcf0');
  G.rod(vela(0, 0), vela(0, 1), .020, '#e8b070', 6); G.rod(vela(1, 0), vela(1, 1), .020, '#e8b070', 6); G.pipe(Array.from({ length: 13 }, (_, i) => vela(i / 12, 0)), .024, RO, 7); for (const [u, x] of [[0, -1.18], [1, 1.18]]) { G.rod(vela(u, 0), [x * 1.12, .70, .30], .009, '#f0dcb0', 4); G.rod(vela(u, .72), [x, u ? 2.08 : 2.30, -.42], .012, '#f0dcb0', 4); }
  G.at(-1.18, 2.92, -.42, .4); telo(G, (u, v) => [.05 + u * .52, -v * .26 * (1 - u * .6) - .03 * sin(u * 6), .04 * sin(u * 5)], 10, 3, RO); telo(G, (u, v) => { const w = 1 - u; return [.05 + w * .52, -v * .26 * (1 - w * .6) - .03 * sin(w * 6), .04 * sin(w * 5) - .004]; }, 10, 3, '#e04a4a'); G.up();
  // la rete coi galleggianti, il salvagente, le canne da pesca
  G.fino(1, () => { for (let i = 0; i < 11; i++) G.pipe(Array.from({ length: 6 }, (_, k) => { const t = k / 5; return [.10 + i * .10 + .03 * sin(k * 2 + i), 1.78 - t * .50 - .05 * sin(i * .6), -.50 + .02 * cos(k + i)]; }), .005, '#e8d6a0', 3); for (let k = 0; k < 6; k++) G.pipe(Array.from({ length: 11 }, (_, i) => [.10 + i * .10 + .03 * sin(k * 2 + i), 1.78 - k * .10 - .05 * sin(i * .6), -.495]), .005, '#e8d6a0', 3); }); for (let i = 0; i < 5; i++) G.bolla(.14 + i * .24, 1.80 - .02 * i, -.48, .048, ['#ff8a3a', '#ffd23f', '#5fc8d8'][i % 3], 10);
  for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU, P = Array.from({ length: 5 }, (_, k) => { const a = a0 + k / 4 * TAU / 8; return [-.62 + .19 * sin(a), 1.46 + .19 * cos(a), -.42]; }); G.pipe(P, .052, i % 2 ? W0 : RO, 9); }
  for (const [x, c] of [[1.34, '#5fc8d8'], [1.46, '#ff8fae'], [1.40, '#ffd23f']]) { G.rod([x, 0, .20], [x + .12, 1.70, -.10], .012, c, 6); G.at(x + .02, .34, .16); G.lathe(0, 0, 0, [[.020, -.10], [.020, .12]], '#c98a4a', 8); G.up(); }
  // sul banco: secchiello di esche luccicanti, barattoli di sale, conchiglie, una lanterna
  G.lathe(-.80, .67, .10, [[.001, 0], [.095, 0], [.125, .17], [.132, .18], [.118, .165], [.001, .13]], '#7fd0e8', 20); G.ring(-.80, .76, .10, .112, .008, W0, 22, 5); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .030 * Math.sqrt(i); G.bolla(-.80 + sin(a) * r, .815, .10 + cos(a) * r, .026, ['#ff7fb0', '#ffe27a', '#8fe8d0'][i % 3], 8); }
  for (let i = 0; i < 4; i++) barattolo(G, -.40 + i * .17, .67, .02 + (i % 2) * .14, ['#f4fbff', '#ffd8e4'][i % 2], ['#2f7fd0', RO][i % 2], 1.1); G.lathe(.62, .67, .10, [[.001, 0], [.19, 0], [.20, .035], [.18, .035], [.001, .02]], '#e8b070', 20); G.fino(1, () => { for (let i = 0; i < 8; i++) { const a = i * 2.4, r = .048 * Math.sqrt(i); G.at(.62 + sin(a) * r, .712, .10 + cos(a) * r, a, [1, .55, 1.25]); G.ball(0, 0, 0, .044, ['#ffb0c8', '#ffe0a8', '#c8b0ff', W0][i % 4], 9); G.up(); } });
  G.lathe(1.06, .67, .04, [[.07, 0], [.075, .02], [.05, .04]], '#5a4a7a', 12); G.lit(1, () => G.lathe(1.06, .71, .04, [[.050, 0], [.062, .07], [.045, .14]], '#ffe9a0', 12)); G.lathe(1.06, .85, .04, [[.060, 0], [.03, .05], [.001, .06]], '#5a4a7a', 12);
  G.kind(4, () => G.lathe(-1.62, 0, .10, [[.17, 0], [.215, .20], [.215, .34], [.17, .54], [.15, .54], [.15, .50], [.001, .50]], '#b9743f', 18)); for (const y of [.12, .42]) G.ring(-1.62, y, .10, .198, .012, FERRO, 24, 5);
  targa(G, 1.90, .88, 1.50, .28, '#2f7fd0', W0, .026);
}
// ---------------------------------------------------------------- 4. Nonna Lana: una tenda di quadrati ai ferri, gomitoli e ponpon
function lana(G) {
  const C = ['#ff8fae', '#ffd257', '#7fd0c0', '#b79cff', '#ffb27a', '#8fc8f5', '#fff4e6']; pedana(G, 2.2, .7, -.80, .32);
  G.kind(4, () => { for (const s of [-1, 1]) for (const z of [.44, -.34]) G.box(s * 1.14, 0, z, .09, .62, .09, '#c98a4a', { b: .012 }); G.box(0, .62, .05, 2.52, .055, .98, '#f0c890', { b: .018 }); G.box(0, .04, .05, 2.24, .04, .84, '#e8b878', { b: .01 }); G.box(0, .32, .05, 2.24, .035, .84, '#e8b878', { b: .01 }); for (let i = 1; i < 6; i++) G.box(-1.12 + i * .3733, .04, .05, .028, .58, .84, '#d99a55', { b: .006 }); G.box(0, .04, -.36, 2.24, .58, .03, '#d99a55'); });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) gomitolo(G, -.935 + i * .3733 + (k - .5) * .155, (j ? .355 : .08) + .075, .34 - (k % 2) * .05, .074 + .010 * ((i + j + k) % 3), C[(i * 2 + j * 3 + k) % 7], i + k);
  // il tetto: una coperta fatta di quadrati, che ricade morbida
  const n = 8, m = 6, f = (u, v) => { const x = (u - .5) * 3.0, z = lerp(.90, -.86, v), e = abs(u - .5) * 2, q = abs(v - .5) * 2; return [x, 2.30 - .30 * e ** 2.4 - .24 * q ** 2.6 + .10 * (1 - e * e) * (1 - q * q) - .03 * abs(sin(u * PI * 3)), z]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = C[(i * 3 + j * 5 + (i * j) % 2) % 7], q = (a, b) => (u, v) => f((i + a + u * b) / n, (j + a + v * b) / m); telo(G, q(0, 1), 3, 3, mixc(c, '#ffffff', .45)); G.fino(1, () => { telo(G, (u, v) => { const p = f((i + .16 + u * .68) / n, (j + .16 + v * .68) / m); return [p[0], p[1] + .008, p[2]]; }, 3, 3, c); const p = f((i + .5) / n, (j + .5) / m); G.bolla(p[0], p[1] + .010, p[2], .034, W0, 7, .5); }); }
  telo(G, (u, v) => { const p = f(1 - u, v); return [p[0], p[1] - .02, p[2]]; }, 14, 8, '#e8c8c0'); for (let i = 0; i <= 15; i++) { const p = f(i / 15, 0); G.rod([p[0], p[1], p[2]], [p[0], p[1] - .10, p[2]], .007, W0, 4); G.bolla(p[0], p[1] - .14, p[2], .055, C[i % 6], 11); }
  for (const s of [-1, 1]) for (const z of [.70, -.68]) { const y = f(.5 + s * .43, z > 0 ? .12 : .88)[1]; for (let i = 0; i < 9; i++) G.lathe(s * 1.29, y * i / 9, z, [[.048, 0], [.054, y / 18], [.048, y / 9]], C[i % 2 ? 6 : s > 0 ? 0 : 2], 10); G.bolla(s * 1.29, y + .06, z, .085, s > 0 ? '#ff8fae' : '#7fd0c0', 12); }
  // sciarpe appese che finiscono con le frange
  G.kind(4, () => G.rod([-1.2, 1.80, -.62], [1.2, 1.80, -.62], .022, '#c98a4a', 8)); for (let i = 0; i < 6; i++) { const x = -.95 + i * .38, c = C[i], d = C[(i + 3) % 7], l = .62 + .10 * (i % 3), S = (u, v) => [x + (u - .5) * .24, 1.82 - v * l, -.59 + .02 * sin(v * 7 + i)]; telo(G, S, 2, 14, (u, v) => (v * 6.99 | 0) % 2 ? c : d); G.fino(1, () => { for (let k = 0; k < 7; k++) G.rod([x - .108 + k * .036, 1.82 - l, -.58], [x - .108 + k * .036, 1.75 - l, -.58], .006, c, 3); }); }
  // sul banco: cestino coi ferri, berretti in pila, un maglioncino da tartaruga
  G.lathe(-.92, .675, .14, [[.001, 0], [.13, 0], [.175, .13], [.185, .14], [.165, .125], [.001, .08]], '#d99a55', 22); for (const [a, b, r, c] of [[-.06, .02, .085, 0], [.07, -.03, .078, 3], [.01, .07, .070, 1]]) gomitolo(G, -.92 + a, .83, .14 + b, r, C[c], a * 9); for (const s of [-1, 1]) { G.rod([-.92 + s * .02, .82, .10], [-.92 + s * .17, 1.12, .02], .010, '#b9743f', 6); G.bolla(-.92 + s * .17, 1.13, .02, .022, '#ff5f83', 8); }
  for (const [x, z, c, d] of [[-.40, .14, 0, 6], [-.08, .20, 5, 1], [.24, .12, 2, 0]]) { G.lathe(x, .675, z, [[.112, 0], [.120, .012], [.120, .045], [.112, .055], [.104, .10], [.066, .150], [.001, .165]], [C[d], C[d], C[d], C[d], C[c], C[c], C[c]], 20); G.bolla(x, .865, z, .048, C[d], 12); }
  { const x = .80, z = .14, c = '#ffb27a'; G.at(x, .69, z, 0, 1, -.35); cuscino(G, 0, 0, 0, .34, .07, .30, c, .6, 16, 7); for (const s of [-1, 1]) { G.at(s * .19, .035, .06, s * .5, 1, 0, 0); G.lathe(0, 0, 0, [[.045, -.03], [.048, .03]], c, 10); G.up(); } G.ring(0, .072, -.09, .060, .016, W0, 16, 6); G.shape('cuore', { rosa: '#ff5f83' }, 0, .066, .06, .12); G.up(); }
  targa(G, 1.86, .92, 1.46, .28, '#fff4e6', '#ff8fae', .028);
}
// ---------------------------------------------------------------- 5. Professoressa Cometa: il carro blu delle stelle
function cometa(G) {
  const B = '#3b3f9a', B2 = '#4c52b8', N = '#2c2f78', W = 2.36, y0 = .62; pedana(G, 1.9, .55, -.30, .30, '#8a7ad0');
  G.kind(4, () => { G.box(0, y0 - .12, -.18, W, .12, 1.24, '#8a6a4a', { b: .02 }); for (let i = 0; i < 12; i++) { G.box((i - 5.5) * .194, y0 - .02, -.76, .188, 1.30, .05, i % 2 ? B : B2, { b: .008 }); } for (const s of [-1, 1]) for (let i = 0; i < 6; i++) G.box(s * W * .5, y0 - .02, -.68 + i * .194, .05, 1.30, .188, i % 2 ? B2 : B, { b: .008 }); G.box(0, .30, .44, W, .34, .06, B, { b: .02 }); G.box(0, .64, .50, W + .16, .05, .50, '#f0c890', { b: .018 }); });
  for (const x of [-.86, -.29, .29, .86]) stellaSu(G, [x, .47, .478], X1, Y1, .085, GOLD); for (const s of [-1, 1]) { G.at(s * (W / 2 + .09), 0, 0, PI / 2); ruota(G, .34, .40, 0, .40, GOLD, '#ff8fae', 10); ruota(G, -.52, .0 + .40, 0, .40, GOLD, '#ff8fae', 10); G.up(); }
  // il tetto a botte, trapunto di stelle, col bordo d'oro
  const R = W / 2 + .16, t = (u, v) => { const a = lerp(PI * .97, PI * .03, u); return [cos(a) * R, 1.90 + sin(a) * .62, lerp(.86, -.92, v)]; }; telo(G, t, 22, 3, N); telo(G, (u, v) => { const q = t(1 - u, v); return [q[0] * .985, q[1] - .02, q[2]]; }, 16, 2, '#6a70d0'); for (const v of [0, 1]) G.pipe(Array.from({ length: 23 }, (_, i) => t(i / 22, v)), .030, GOLD, 8);
  sagoma(G, [0, 1.90, -.80], X1, Y1, Array.from({ length: 17 }, (_, i) => { const a = i / 16 * PI; return [cos(a) * (R - .02), sin(a) * .61]; }), B2); sagoma(G, [0, 1.90, -.83], [-1, 0, 0], Y1, Array.from({ length: 17 }, (_, i) => { const a = i / 16 * PI; return [cos(a) * (R - .02), sin(a) * .61]; }), B);
  { const r = rng(9); for (let i = 0; i < 26; i++) { const u = .08 + .84 * r(), v = .08 + .84 * r(), p = t(u, v), q = t(u + .004, v), n = Math.atan2(q[1] - p[1], q[0] - p[0]); G.at(p[0], p[1], p[2], 0, 1, 0, n); G.at(0, .010, 0, r() * 6, 1, -PI / 2); G.lit(.9, () => G.shape('stella', { oro: i % 3 ? '#ffe58a' : '#ffffff' }, 0, 0, 0, .09 + .09 * r())); G.up().up(); } }
  for (const s of [-1, 1]) G.lathe(s * (W / 2), .66, .68, [[.045, 0], [.032, .05], [.032, 1.16], [.045, 1.22]], GOLD, 12);
  // tendine di velluto ai lati, raccolte da un cordone
  for (const s of [-1, 1]) telo(G, (u, v) => { const g = .34 - .20 * sin(min(1, v * 1.5) * PI * .5) + .10 * max(0, v - .6), x = s * (W / 2 - .02) - s * u * g; return [x, 1.94 - v * 1.10, .62 + .025 * sin(u * 16)]; }, 14, 10, '#b04a9a'), G.bolla(s * (W / 2 - .10), 1.18, .66, .040, GOLD, 9);
  // sul tetto il cannocchiale; sul banco il planetario, la palla di vetro e una scatola che brilla
  G.kind(4, () => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; G.rod([.5, 2.80, -.1], [.5 + sin(a) * .22, 2.46, -.1 + cos(a) * .22], .016, '#c98a4a', 6); } }); G.at(.5, 2.84, -.1, .5, 1, -.55); G.at(0, 0, 0, 0, 1, PI / 2); G.lathe(0, -.30, 0, [[.045, 0], [.052, .02], [.052, .22], [.070, .24], [.070, .56], [.088, .58], [.088, .64], [.070, .64], [.001, .62]], [GOLD, GOLD, GOLD, GOLD, '#e8608a', GOLD, GOLD, '#bfe8ff', '#bfe8ff'], 18); G.up().up();
  { const x = -.72; G.lathe(x, .69, .52, [[.001, 0], [.10, 0], [.10, .02], [.02, .04], [.016, .24]], GOLD, 16); G.lit(1, () => G.ball(x, .98, .52, .070, '#ffd23f', 14)); for (const [r, c, a, q] of [[.15, '#5fc8d8', .6, .032], [.22, '#ff7f9d', 2.7, .040], [.29, '#9f7aff', 4.6, .036]]) { G.ring(x, .98, .52, r, .0045, GOLD, 34, 4); G.ball(x + sin(a) * r, .98, .52 + cos(a) * r, q, c, 11); } }
  { const x = .02; G.lathe(x, .69, .54, [[.001, 0], [.115, 0], [.12, .03], [.085, .07], [.07, .08]], '#8a5ad8', 20); G.lit(.75, () => G.ball(x, .89, .54, .135, '#c9e8ff', 20)); G.at(x, .89, .54 + .125); G.shape('stella', { oro: '#ffe58a' }, 0, 0, 0, .10); G.up(); }
  { const x = .74; G.kind(4, () => { G.box(x, .69, .54, .40, .20, .28, '#b9743f', { b: .012 }); }); G.lit(1, () => G.box(x, .885, .54, .35, .012, .23, '#ffe9a0')); G.at(x, .90, .40, 0, 1, -1.05); G.kind(4, () => G.box(0, 0, .14, .40, .04, .28, '#c98a4a', { b: .012 })); G.up(); for (const s of [-1, 1]) G.box(x + s * .13, .688, .54, .035, .206, .29, GOLD, { b: .004 }); }
  G.kind(4, () => { for (let i = 0; i < 2; i++) G.box(-1.40, i * .15, .30 - i * .20, .36, .15, .22 + (1 - i) * .1, '#c98a4a', { b: .01 }); }); targa(G, 1.86, .84, 1.70, .30, N, GOLD, .028);
}
// ---------------------------------------------------------------- 6. Professor Bullone: il banco del baratto, con la grande bilancia
function bullone(G) {
  const R1 = '#d98a4a', R2 = '#f0b070', AC = '#a8b4d0', T1 = '#3fb8a8'; pedana(G, 2.1, .7, -.80, .34, '#8a94b0');
  const ing = (x, y, z, R, c, n = 10, a0 = 0, sp = .05) => { G.at(x, y, z, 0, 1, PI / 2); G.lathe(0, 0, 0, [[R * .28, 0], [R, 0], [R, sp], [R * .28, sp], [R * .28, 0]], c, 26); G.lathe(0, -.004, 0, [[R * .30, 0], [R * .30, sp + .02], [R * .12, sp + .02], [.001, sp + .01]], mixc(c, '#ffffff', .35), 14); G.up(); for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; G.at(x + sin(a) * R * 1.05, y + cos(a) * R * 1.05, z + .0, 0, 1, 0, -a); G.box(0, -R * .10, sp / 2, R * .26, R * .22, sp, c, { b: .008 }); G.up(); } };
  G.kind(4, () => { G.box(0, .62, .06, 2.60, .06, .96, '#c98a4a', { b: .018 }); for (const s of [-1, 1]) for (const z of [.44, -.32]) G.box(s * 1.16, 0, z, .11, .62, .11, '#8a5a3a', { b: .014 }); G.box(0, .10, .40, 2.24, .46, .04, '#e8c090', { b: .012 }); });
  for (const s of [-1, 1]) for (const y of [.56, .12]) for (let i = 0; i < 2; i++) G.bolla(s * (1.16 - i * .08), y, .505 - i * .03, .020, AC, 7);
  ing(-.72, .32, .425, .165, R1, 11, .1); ing(-.40, .24, .425, .105, T1, 9, .3); ing(-.12, .36, .425, .125, '#ffc83d', 10, 0); ing(.20, .25, .425, .135, '#e8608a', 11, .2); ing(.52, .35, .425, .140, AC, 11, .1); ing(.84, .27, .425, .120, R2, 10, 0);
  // l'ombrello di rame, a spicchi ribattuti, su un tubo storto
  G.pipe([[-.05, .20, -.52], [-.05, 1.2, -.54], [.06, 1.6, -.50], [0, 2.0, -.20], [0, 2.44, .02]], .050, AC, 10); for (const y of [.8, 1.3]) G.ring(-.05, y, -.535, .060, .016, '#ffc83d', 18, 6);
  { const n = 8, R = 1.56, D = 1.02, q = (a, v) => { const k = sin(v * PI / 2); return [cos(a) * R * k, 2.02 + .52 * cos(v * PI / 2), .04 + sin(a) * D * k]; }; for (let i = 0; i < n; i++) { const c = i % 2 ? R1 : R2, f = (u, v) => q(-(i + u) / n * TAU, 1 - v); telo(G, f, 4, 7, c); telo(G, (u, v) => { const p = f(1 - u, v); return [p[0], p[1] - .02, p[2]]; }, 4, 5, mixc(c, '#5a2a3a', .30)); const a = -i / n * TAU; G.pipe(Array.from({ length: 8 }, (_, k) => q(a, .06 + k * .135)), .017, '#b06a34', 5); G.fino(1, () => { for (let k = 1; k < 8; k++) { const p = q(a, k / 8); G.bolla(p[0], p[1] + .012, p[2], .018, '#ffe0a8', 6); } }); } G.pipe(Array.from({ length: 41 }, (_, i) => q(i / 40 * TAU, 1)), .024, '#ffc83d', 7); G.lathe(0, 2.52, .04, [[.12, 0], [.09, .05], [.04, .08], [.03, .20], [.001, .22]], '#ffc83d', 14); }
  // la bilancia: colonna, giogo e due piatti
  G.lathe(0, .68, .10, [[.001, 0], [.17, 0], [.17, .03], [.06, .06], [.030, .10], [.026, .78], [.05, .82], [.001, .88]], '#ffc83d', 18); G.rod([-.62, 1.43, .10], [.62, 1.43, .10], .022, '#ffc83d', 8); G.bolla(0, 1.44, .10, .055, '#e8608a', 12);
  for (const s of [-1, 1]) { const x = s * .62, y = 1.02; G.bolla(x, 1.43, .10, .032, '#ffc83d', 8); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; G.rod([x, 1.42, .10], [x + sin(a) * .21, y + .02, .10 + cos(a) * .21], .006, '#e8b84a', 4); } G.lathe(x, y - .035, .10, [[.001, 0], [.12, .004], [.215, .040], [.225, .046], [.205, .046], [.001, .016]], '#ffd76a', 26); }
  // attrezzi, una valvola, il tubo che sbuffa
  G.kind(4, () => G.box(-1.02, .68, .04, .40, .13, .26, '#e8404c', { b: .014 })); G.rod([-1.16, .81, .04], [-1.16, .90, .04], .010, AC, 5); G.rod([-.88, .81, .04], [-.88, .90, .04], .010, AC, 5); G.rod([-1.16, .90, .04], [-.88, .90, .04], .016, '#2b2b4a', 7);
  { const x = 1.02; G.lathe(x, .68, .04, [[.001, 0], [.13, 0], [.14, .03], [.12, .24], [.05, .30], [.001, .31]], T1, 18); G.ring(x, .80, .04, .137, .012, '#ffc83d', 24, 5); G.at(x, .83, .172, 0, 1, PI / 2); G.lathe(0, 0, 0, [[.055, 0], [.055, .014], [.001, .016]], W0, 18); G.up(); G.rod([x, .83, .190], [x + .026, .862, .190], .005, '#e8404c', 4); G.pipe([[x, .96, .04], [x, 1.10, .04], [x + .10, 1.20, .04], [x + .24, 1.20, .04], [x + .30, 1.28, .04]], .028, R1, 8); G.lathe(x + .30, 1.28, .04, [[.030, 0], [.060, .06], [.050, .06], [.001, .02]], R1, 12); }
  targa(G, 1.72, .98, 1.10, .30, '#fff0d8', R1, .028); for (const s of [-1, 1]) { G.rod([s * .44, 2.02, .97], [s * .44, 2.09, 1.0], .010, '#ffc83d', 5); G.rod([s * .44, 2.0, .99], [s * .44, 2.10, .96], .010, '#ffc83d', 5); }
}
const FORME = { bea, vischio, tempesta, lana, cometa, bullone };
// dove stanno le scritte: altezza, avanti, larga, alta, colore, bordo
const SCRITTE = { bea: [2.255, .640, 1.28, .33, '#ff4f86', '#ffffff'], vischio: [2.215, .515, 1.50, .24, W0, 'rgba(120,20,30,.55)'], tempesta: [2.045, .930, 1.38, .22, W0, 'rgba(10,40,90,.5)'], lana: [2.005, .970, 1.34, .22, '#c8487a', '#ffffff'], cometa: [2.015, .895, 1.58, .24, '#ffe58a', 'rgba(20,20,70,.6)'], bullone: [1.875, 1.032, .96, .24, '#a8502a', '#ffffff'] };
export function mercato(W, mo, Geo, { C, scene, Q, Q3 } = {}) {
  for (const b of BANCHI) {
    const G = new Geo(); FORME[b.k](G); mo.copie([{ x: b.x, y: 0, z: b.z, ry: b.ry, mio: 1 }], G.build({ k0: mo.k0 || 0, tieni: false, prestito: true }));
    const [y, d, w, h, c, o] = SCRITTE[b.k], [x, z] = nel(b, 0, d); (W.scritteBanchi ||= []).push({ t: b.t, x, y, z, ry: b.ry, w, h, px: 168, c, o });
    if (C) { C.obox(b.x, b.z, b.ry, 0, .02, b.k === 'tempesta' ? 1.42 : 1.34, .56, -1, .70); C.obox(b.x, b.z, b.ry, 0, -.80, 1.2, .30, -1, 1.6); /* il tendone: la telecamera non ci entra */ C.obox(b.x, b.z, b.ry, 0, .02, 1.72, 1.06, 1.05, 2.75); }
  }
}
