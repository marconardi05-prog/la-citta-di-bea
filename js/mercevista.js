// Come si vedono le cose del cesto: i pesci, i piatti cucinati, i braccialetti. Poggiano a y = 0 e stanno in un quadrato di circa 40 centimetri.
import { mixc } from './core.js';
import { forma3 } from './pesci.js';
import { conchiglia } from './spiaggia.js';
import { piattino } from './piatti.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos } = Math, W0 = '#fffaf2';
// i sapori con cui si finisce un piatto di pesce
export const SAPORI = {
  limone: { n: 'Limone', d: 'al limone', c: '#ffd93f', f: G => { for (const [x, z, a] of [[-.085, .075, .3], [.10, .065, 1.4], [.02, -.115, 2.2]]) { G.at(x, .062, z, a, 1, -.42); G.lathe(0, 0, 0, [[.044, 0], [.044, .008], [.038, .009], [.001, .009]], ['#ffc81f', '#ffd93f', '#fff6c4', '#ffee8f'], 16); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; G.rod([sin(q) * .006, .0105, cos(q) * .006], [sin(q) * .034, .0105, cos(q) * .034], .0022, '#fffbe6', 3); } G.up(); } } },
  erbette: { n: 'Erbette', d: 'alle erbette', c: '#5fbf4a', f: G => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .045 + .10 * ((i * 7 % 11) / 11); G.at(sin(a) * r, .040 + .05 * (1 - r / .15), cos(a) * r * .8, a, 1, -.5); G.ball(0, 0, 0, .013, i % 3 ? '#4faf3f' : '#86d66a', 6, .4); G.up(); } for (const s of [-1, 1]) { G.rod([s * .12, .03, .02], [s * .09, .075, -.05], .004, '#4a9a3a', 4); for (let i = 0; i < 4; i++) G.ball(s * (.118 - i * .009), .040 + i * .012, .01 - i * .016, .011, '#6fcf55', 6, .6); } } },
  pomodorini: { n: 'Pomodorini', d: 'con i pomodorini', c: '#f0432f', f: G => { for (const [x, z, r] of [[-.105, .07, .030], [-.055, .115, .026], [.115, .055, .031], [.075, .11, .027], [.01, -.125, .029], [-.07, -.105, .026]]) { G.ball(x, .018 + r, z, r, '#f0432f', 12); G.ball(x + r * .3, .018 + r * 1.6, z + r * .3, r * .22, '#ff9a86', 6); G.at(x, .018 + r * 1.95, z, x * 20); for (let k = 0; k < 4; k++) { const q = k / 4 * TAU; G.rod([0, 0, 0], [sin(q) * r * .55, -.003, cos(q) * r * .55], .0028, '#4faf3f', 3); } G.up(); } } },
};
export const nomePiatto = (n, g) => `${n} ${SAPORI[g].d}`;
// dora quello che è stato disegnato da n0 in poi: più è cotto, più prende il colore del miele
export function dora(G, n0, k) { const A = G.C.a, p = G.C.length / G.n, o = mixc('#c9762c', '#c9762c', 0), c = [o.r, o.g, o.b]; for (let i = n0; i < G.n; i++) for (let j = 0; j < 3; j++) { const q = i * p + j, v = A[q] / 65535; A[q] = Math.min(65535, Math.max(0, (v * (1 - k) + (v * .35 + c[j] * .75) * k) * 65535)); } }
export function disegna(G, m) {
  if (m.t === 'pesce') { const s = m.i === 8 || m.i === 4 ? .30 : .36; G.at(0, 0, 0, .5); G.kind(2, () => { }); for (const [x, z, a, l] of [[-.07, .02, .4, .17], [.08, -.01, -2.6, .17], [0, .05, 1.7, .13], [.01, -.06, -1.3, .13]]) { G.at(x, .006, z, a, [1, .12, 1.6]); G.ball(0, 0, 0, l * .62, '#5fbf5a', 10); G.up(); } G.at(0, .060, 0, PI / 2, s, 0, PI / 2 - .12); forma3(G, m.i); G.up().up(); }
  else if (m.t === 'piatto') { piattino(G, SAPORI[m.g].c, .215); const n0 = G.n; G.at(0, .052, 0, PI / 2 + .35, m.i === 8 ? .24 : .30, 0, PI / 2 - .10); forma3(G, m.i); G.up(); dora(G, n0, .55); SAPORI[m.g].f(G); }
  else if (m.t === 'conch') { const C = ['#ff8fae', '#ffb45a', '#a98bff', '#5fd0c0']; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = sin(a) * .125, z = cos(a) * .125; if (i % 3) G.ball(x, .022, z, .017, W0, 8); else conchiglia(G, x, .008, z, .42, a, i % 2, C[i / 3 | 0]); } G.ring(0, .020, 0, .125, .005, '#ffcf6a', 28, 5); }
}
