// Le cose di Capitan Tempesta: esche che cambiano davvero la pesca e canne più forti. Si comprano solo sulla sua barca-bancarella.
import { S, save } from './save.js';
import { canna } from './svaghi.js';
const { sin, cos, sqrt } = Math, PI = Math.PI, TAU = PI * 2, W0 = '#fffaf2';
const amo = (G, y = .150) => { G.pipe([[0, y + .050, 0], [0, y, 0], [.006, y - .030, 0], [.024, y - .040, 0], [.036, y - .024, 0]], .0034, '#c9d6e2', 6); G.ring(0, y + .056, 0, .008, .003, '#c9d6e2', 10, 5, true); };
// q: quante volte si usa · che cosa fa: raro, grosso, notte, docile
export const ESCHE = {
  gommosa: { n: 'Caramella gommosa', d: 'I pesci tirano molto meno.', p: 6, q: 5, f: G => { amo(G); G.kind(13, () => { for (const [y, r, c] of [[.026, .040, '#ff6f91'], [.066, .034, '#ffc83d'], [.100, .028, '#5fd0c0']]) G.lathe(0, y, 0, [[.001, -.018], [r * .9, -.016], [r, 0], [r * .9, .016], [.001, .018]], c, 18); }); } },
  polpetta: { n: 'Polpettina del Capitano', d: 'Abboccano quelli grossi.', p: 9, q: 5, f: G => { amo(G, .140); G.ball(0, .060, 0, .058, '#a8623a', 16); for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1 - (i + .5) / 8, r = sqrt(1 - y * y); G.ball(sin(a) * r * .057, .060 + y * .057, cos(a) * r * .057, .0065, ['#d8a05c', '#6fae4a', '#8a4a2a'][i % 3], 5); } } },
  brillante: { n: 'Esca brillante', d: 'La notano i pesci rari.', p: 14, q: 5, f: G => { amo(G, .150); G.kind(10, () => { G.at(0, .066, 0, 0, [.62, 1.35, .40]); G.ball(0, 0, 0, .050, '#ff8fc4', 14); G.up(); for (const s of [-1, 1]) { G.at(s * .018, .004, 0, 0, [.5, 1, .25], 0, s * .5); G.ball(0, 0, 0, .026, '#ffd23f', 9); G.up(); } }); for (const s of [-1, 1]) G.ball(s * .012, .096, .017, .007, '#3a2a4a', 6); G.lit(1, () => { for (let i = 0; i < 5; i++) G.ball(.018 * sin(i * 2.4), .036 + i * .014, .020, .0052, '#fff6c0', 6); }); } },
  lucciola: { n: 'Esca lucciola', d: 'Chiama i pesci della notte.', p: 18, q: 5, f: G => { amo(G, .150); G.lathe(0, .010, 0, [[.001, 0], [.044, 0], [.052, .012], [.052, .086], [.036, .104], [.036, .114], [.001, .116]], '#bfe8ff', 18); G.lathe(0, .114, 0, [[.040, 0], [.040, .018], [.001, .020]], '#5a4a8a', 14); G.lit(1, () => { for (const [x, y, z] of [[.050, .040, .010], [-.030, .062, .042], [.012, .080, .050], [-.050, .034, -.004], [.026, .034, .046]]) G.ball(x, y, z, .009, '#fff08a', 7); }); } },
};
export const CANNE = {
  mare: { n: 'Canna da mare', d: 'Il filo regge molto di più. Si pesca alle Maldive.', p: 70, k: .74, c: ['#2f7fd0', '#5fc8e8', '#dff4ff'] },
  ammiraglio: { n: 'Canna dell’ammiraglio', d: 'Il filo non si spezza quasi mai. Si pesca alle Maldive.', p: 190, k: .50, c: ['#6a3fc0', '#ffc83d', '#fff0b0'] },
};
// quella che usa: la migliore che ha
export const laCanna = () => S.own.includes('canna:ammiraglio') ? CANNE.ammiraglio : S.own.includes('canna:mare') ? CANNE.mare : null;
const quante = k => S.esche?.[k] || 0;
export const esca = () => S.esca && quante(S.esca) > 0 ? S.esca : (S.esca = '', '');
export const consuma = () => { const k = esca(); if (!k) return; S.esche[k]--; if (!S.esche[k]) S.esca = ''; save(); };
export const prendi = k => { (S.esche ||= {})[k] = quante(k) + ESCHE[k].q; S.esca ||= k; save(); };
export const possedute = () => Object.keys(ESCHE).filter(k => quante(k) > 0);
// la canna come si vede sul cartellino: corta e grossa, col mulinello e il filo
const cannina = (G, [c1, c2, c3]) => { G.rod([-.100, .010, 0], [-.050, .052, 0], .0135, '#e8c090', 10); G.ball(-.104, .007, 0, .017, c1, 10); G.rod([-.050, .052, 0], [.030, .120, 0], .0095, c1, 9); G.rod([.030, .120, 0], [.108, .186, 0], .0062, c2, 8); for (const [x, y] of [[-.012, .084], [.046, .134], [.108, .186]]) G.ring(x, y - .010, 0, .011, .003, '#ffc83d', 12, 6, true); G.at(-.052, .030, .012); G.at(0, 0, 0, 0, 1, PI / 2); G.lathe(0, -.012, 0, [[.001, 0], [.027, 0], [.027, .005], [.017, .007], [.017, .019], [.027, .021], [.027, .026], [.001, .026]], ['#ffc83d', '#ffc83d', '#ffc83d', c3, c3, '#ffc83d', '#ffc83d', '#ffc83d'], 18); G.up(); G.rod([0, 0, .014], [.024, -.012, .020], .0035, '#c9d6e2', 5); G.ball(.026, -.013, .022, .007, W0, 8); G.up(); G.pipe([[.108, .176, 0], [.112, .120, .004], [.106, .072, 0]], .0014, W0, 4); G.ball(.106, .058, 0, .013, '#ff4f6a', 10); G.ball(.106, .050, 0, .0128, W0, 10); };
// la merce del banco
export const PESCHERIA = [...Object.entries(ESCHE).map(([k, a]) => ({ id: 'esca:' + k, t: 'esca', k, n: a.n, d: a.d, p: a.p, q: a.q, f: a.f })), ...Object.entries(CANNE).map(([k, a]) => ({ id: 'canna:' + k, t: 'canna', k, n: a.n, d: a.d, p: a.p, f: G => { G.at(-.004, 0, 0, 0, .88); cannina(G, a.c); G.up(); } }))];
