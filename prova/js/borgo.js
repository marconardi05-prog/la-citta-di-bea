// Il borgo: la piazza con le dieci botteghe, la casa di Bea e le sedici case dei vicini.
// Qui niente è a caso: ogni casa ha il suo posto, la sua faccia e il suo giardino.
import { P, PIAZZA, VIALE, TICTAC, HILL, ST, H, along } from './map.js';
import { NEGOZI } from './house.js';
const PI = Math.PI, TAU = PI * 2;
// ---------------------------------------------------------------- le dieci botteghe: il vestito di ognuna. Il primo numero dice dove stavano prima, in cerchio in piazza: chi pianta fiori e alberi a caso guarda ancora lì, così il resto della città non si sposta
const VESTITI = {
  panificio: [222, { seed: 301, w: 5.75, d: 4.9, fl: 1, style: 'pietra', c: '#ffe3b4', rf: '#d9783a', p: '#c4622a', aw: '#ff9a3a', lato: 1 }],
  alimentari: [200, { seed: 302, w: 5.75, d: 4.9, fl: 1, style: 'righe', c: '#8fdcb4', rf: '#ffb52e', p: '#d8402f', aw: '#2fa860', lato: -1, cat: true }],
  caffe: [159, { seed: 303, w: 6.3, d: 5.1, fl: 1, style: 'intonaco', c: '#8fdfe6', rf: '#ff6f7d', p: '#0f7f95', aw: '#ff6f7d', lato: 1 }],
  pasticceria: [135, { seed: 304, w: 6.3, d: 5.1, fl: 1, style: 'intonaco', c: '#ffc3d6', rf: '#ff86b0', p: '#e0407a', aw: '#ff86b0', lato: -1 }],
  libreria: [111, { seed: 305, w: 6.3, d: 5.1, fl: 1, style: 'mattoni', c: '#f0935a', rf: '#2f5fd8', p: '#2b4fc0', aw: '#4f7ff5', lato: 1 }],
  boutique: [69, { seed: 306, w: 6.3, d: 5.1, fl: 1, style: 'palazzo', c: '#dcc8ff', rf: '#ff4f86', p: '#7a35b8', aw: '#b98aff', lato: -1 }],
  arredamenti: [45, { seed: 307, w: 6.3, d: 5.1, fl: 1, style: 'legno', c: '#ffe9cf', rf: '#19b0a0', p: '#0f8a80', aw: '#19b0a0', lato: 1 }],
  musica: [21, { seed: 308, w: 6.3, d: 5.1, fl: 1, style: 'pietra', c: '#ffd45c', rf: '#d8344f', p: '#c8243f', aw: '#ff4f5e', lato: -1 }],
  fioraio: [340, { seed: 309, w: 5.75, d: 4.9, fl: 0, gh: 3.70, style: 'mattoni', c: '#ffe9d0', rf: '#46b84f', p: '#2f9e55', aw: '#ff8ac0', lato: 1, vine: -1 }],
  officina: [318, { seed: 310, w: 5.75, d: 4.9, fl: 0, gh: 3.62, style: 'mattoni', c: '#9cc6ff', rf: '#f0405a', p: '#3a3f8f', aw: '#ffc83d', lato: -1, fronte: 'garage', auto: '#ffd23f' }],
};
// il viale: cinque da una parte e cinque dall'altra, una di fronte all'altra. Dalla Torre verso l'isola; il numero è quanto spazio c'è prima
const FILE = [[['panificio', 0], ['caffe', 1.5], ['libreria', 2.1], ['musica', 2.1], ['fioraio', 1.5]], [['alimentari', 0], ['pasticceria', 1.5], ['boutique', 2.1], ['arredamenti', 2.1], ['officina', 1.5]]], DOVE = {};
FILE.forEach((L, i) => { const lato = i ? 1 : -1; let z = VIALE.z0; L.forEach(([k, g], n) => { const s = VESTITI[k][1]; z += g + s.w / 2; DOVE[k] = { x: VIALE.x + lato * (VIALE.f + s.d / 2), z, ry: -lato * PI / 2, lato, n }; z += s.w / 2; }); });
export const BOTTEGHE_B = NEGOZI.map((q, neg) => { const [g, s] = VESTITI[q.k], a = g * PI / 180, R = PIAZZA.R + s.d / 2; return { k: q.k, neg, a, ...DOVE[q.k], prima: { x: PIAZZA.x + Math.sin(a) * R, z: PIAZZA.z + Math.cos(a) * R, ry: a + PI }, spec: { ...s, roof: q.tetto, faccia: q.k, shop: q.r[0], rep: q.r, neg, sides: 1 } }; });
// ---------------------------------------------------------------- le sedici case: j è chi ci abita (vicini.js)
const VIA = ST.find(s => s.n === 'case'), lungo = (d, k, dd, off = 2.9) => { const a = along(VIA, d), o = VIA.w + off + dd / 2, nx = -a.dz * k, nz = a.dx * k; return { x: a.x + nx * o, z: a.z + nz * o, ry: Math.atan2(-nx, -nz) }; }, colle = (g, r) => { const a = g * PI / 180; return { x: HILL.x + Math.sin(a) * r, z: HILL.z + Math.cos(a) * r, ry: a, y: H(HILL.x + Math.sin(a) * (r + 1.9), HILL.z + Math.cos(a) * (r + 1.9)) + .15 }; };
const casa = (j, dove, spec, prima) => ({ j, y: 0, ...dove(spec.d), prima, spec: { seed: 400 + j, shop: null, sides: 1, ...spec, j } }), via = (d, k, off) => dd => lungo(d, k, dd, off), qui = (x, z, gradi) => () => ({ x, z, ry: gradi * PI / 180 });
export const CASE_B = [
  // la via delle case: a ovest le nuvole, a est i prati e il viale della Torre
  casa(1, via(15, 1), { w: 4.6, d: 4.2, fl: 1, style: 'intonaco', roof: 'falde', c: '#ffd3c4', rf: '#ea5470', vine: -1, cat: true }),
  casa(9, via(30, 1), { w: 4.5, d: 4.2, fl: 1, style: 'legno', roof: 'campana', c: '#a9c4ff', rf: '#4f5fd8' }),
  casa(19, via(45, 1), { w: 4.4, d: 4.2, fl: 2, style: 'pietra', roof: 'campana', c: '#c9a8ff', rf: '#6a4fd8', tower: 1 }),
  casa(8, via(60, 1), { w: 4.8, d: 4.2, fl: 1, style: 'righe', roof: 'gradoni', c: '#ffd45c', rf: '#ff5f5a' }),
  casa(7, via(16.5, -1), { w: 4.7, d: 4.3, fl: 1, style: 'mattoni', roof: 'gradoni', c: '#ee7a5c', rf: '#1fae9f' }),
  casa(10, via(33, -1), { w: 4.5, d: 4.2, fl: 1, style: 'righe', roof: 'mansarda', c: '#e0b8ff', rf: '#a35fdc' }),
  casa(14, via(49.5, -1), { w: 4.6, d: 4.3, fl: 1, style: 'pietra', roof: 'frontone', c: '#e8dcc0', rf: '#2f7f56' }),
  casa(18, qui(TICTAC.x, TICTAC.z, 90), { w: 4.4, d: 4.2, fl: 2, style: 'pietra', roof: 'mansarda', c: '#ffe3a8', rf: '#3f82e0' }, { x: -74.5, z: 90, ry: PI / 2 }),
  // sulla collina, sotto il mulino
  casa(0, () => colle(52, 27), { w: 4.4, d: 4.0, fl: 1, style: 'intonaco', roof: 'frontone', c: '#fff6e6', rf: '#ff7a55', deep: 3.6 }),
  casa(6, () => colle(-60, 27), { w: 4.4, d: 4.4, fl: 1, style: 'pietra', roof: 'osservatorio', c: '#8fa8ff', rf: '#4f5fd8', deep: 3.6 }),
  // sul lungosenna e nei prati
  casa(20, qui(-1, 36.5, 168), { w: 4.6, d: 4.0, fl: 1, style: 'righe', roof: 'falde', c: '#6fb8ff', rf: '#2f6fd0' }),
  casa(3, qui(-28, 33, 285), { w: 4.5, d: 4.0, fl: 1, style: 'legno', roof: 'falde', c: '#ffe27a', rf: '#ff9a3a' }),
  casa(17, qui(61, -46.3, 0), { w: 4.8, d: 4.2, fl: 1, style: 'mattoni', roof: 'frontone', c: '#d9707f', rf: '#8a6a4a' }),
  casa(5, qui(87, 40.5, 60), { w: 4.6, d: 4.2, fl: 1, style: 'legno', roof: 'falde', c: '#b8ecb0', rf: '#2f9e55', vine: 1 }),
  casa(12, qui(-56.5, -101, 45), { w: 4.6, d: 4.2, fl: 1, style: 'legno', roof: 'frontone', c: '#ff8f8a', rf: '#d8344f' }),
  casa(4, qui(-42, -47, 90), { w: 4.5, d: 4.2, fl: 1, style: 'mattoni', roof: 'mansarda', c: '#f0935a', rf: '#8f4fe0' }),
];
// i sentieri di chi ha cambiato casa: si dipingono dopo
function daPorta1(q, l) { const s = Math.sin(q.ry), c = Math.cos(q.ry), d = q.spec.d / 2; return [[q.x + s * d, q.z + c * d], [q.x + s * (d + l), q.z + c * (d + l)]]; }
// il posto dove una volta c'era la casetta di Bea: adesso c'è la Bottega della tartarughina. Le misure restano queste, così il resto della città non si sposta
export const NUOVI = CASE_B.filter(q => q.prima).map(q => [daPorta1(q, 4.4), 1.3]);
export const CASA_BEA = { x: P.guscio.x + .2, z: P.guscio.z, ry: PI / 2, spec: { seed: 77, w: 5.0, d: 4.4, fl: 1, style: 'legno', roof: 'frontone', c: '#ff9fc4', rf: '#8f5fe0', sides: 1, tower: 1, vine: -1, shop: null, cat: true } };
// i vialetti: da ogni porta alla strada, quello di Bea, il giro del laghetto e il sentiero del frutteto
const daPorta = (q, l) => { const s = Math.sin(q.ry), c = Math.cos(q.ry), d = q.spec.d / 2; return [[q.x + s * d, q.z + c * d], [q.x + s * (d + l), q.z + c * (d + l)]]; }, anello = (p, r, n = 24) => Array.from({ length: n + 1 }, (_, i) => [p.x + Math.sin(i / n * TAU) * r, p.z + Math.cos(i / n * TAU) * r]);
export const SENTIERI = [...CASE_B.filter(q => !q.y).map(q => [daPorta({ ...q, ...q.prima }, 3.4), 1.3]), [[[CASA_BEA.x + 2.2, CASA_BEA.z], [-126, 46]], 1.9], [anello(P.stagno, 9.2), 1.7], [[[P.stagno.x + 6.6, P.stagno.z + 6.4], [-97.4, -29.4]], 1.7], [[[80, -64], [82.5, -68.5], [87, -73], [91, -78]], 1.8]];
