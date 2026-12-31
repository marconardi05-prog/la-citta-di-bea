// Come si vedono le cose del cesto: i pesci, i piatti cucinati, i braccialetti. Poggiano a y = 0 e stanno in un quadrato di circa 40 centimetri.
import { forma3 } from './pesci.js';
import { conchiglia } from './spiaggia.js';
import { piatto } from './piattibea.js';
import { CIBI } from './compra.js';
import { ware } from './house.js';
import { raccolto } from './piante3.js';
import { SEMI } from './semi.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos } = Math, W0 = '#fffaf2';
// la scarpetta smarrita: rossa, con la punta di gomma, i lacci ancora annodati e una stella di lato
export function scarpetta(G) {
  const R = '#ff4f6d', R2 = '#e63a5a'; G.at(0, 0, 0, .55); G.at(0, 0, 0, 0, [.48, 1, 1]); G.lathe(0, 0, 0, [[.001, 0], [.155, 0], [.168, .010], [.168, .030], [.158, .036], [.001, .036]], [W0, W0, W0, W0, W0, W0], 30); G.ring(0, .021, 0, .168, .004, R2, 34, 5); G.up();
  G.at(0, .034, .060, 0, [.98, .84, 1.22]); G.ball(0, 0, 0, .072, R, 20); G.up(); G.at(0, .034, .112, 0, [1.10, .62, .86]); G.ball(0, 0, 0, .060, W0, 20); G.up();
  G.at(0, .028, -.062, 0, [.82, 1, 1.04]); G.lathe(0, 0, 0, [[.088, 0], [.090, .030], [.080, .080], [.076, .118], [.072, .124], [.066, .118], [.062, .060], [.001, .052]], [R, R, R, R, W0, '#ffd9e2', '#ffd9e2', '#ffc2d2'], 24); G.up();
  G.at(0, .098, .020, 0, [.62, .34, 1], .62); G.ball(0, 0, 0, .070, '#ffd9e2', 14); G.up(); for (let i = 0; i < 3; i++) { const z = .062 - i * .026, y = .092 + i * .017, w = .034; G.pipe([[-w, y - .010, z], [0, y + .004, z + .006], [w, y - .010, z]], .0052, W0, 6); }
  for (const s of [-1, 1]) { G.pipe([[0, .142, .006], [s * .026, .158, .010], [s * .040, .146, .014], [s * .022, .136, .012], [0, .142, .008]], .0046, W0, 6); G.pipe([[0, .142, .008], [s * .020, .122, .026], [s * .030, .104, .030]], .0040, W0, 5); G.at(s * .073, .076, -.060, s * PI / 2); G.shape('stella', { oro: '#ffd76a' }, 0, 0, 0, .042); G.up(); } G.ball(0, .142, .008, .0085, W0, 8); G.up();
}
export function disegna(G, m) {
  if (m.t === 'pesce' && m.i === 12) return scarpetta(G);
  if (m.t === 'pesce') { const s = m.i === 8 || m.i === 4 ? .30 : .36; G.at(0, 0, 0, .5); if (m.i !== 13) for (const [x, z, a, l] of [[-.07, .02, .4, .17], [.08, -.01, -2.6, .17], [0, .05, 1.7, .13], [.01, -.06, -1.3, .13]]) { G.at(x, .006, z, a, [1, .12, 1.6]); G.ball(0, 0, 0, l * .62, '#5fbf5a', 10); G.up(); } G.at(0, .060, 0, PI / 2, s, 0, PI / 2 - .12); forma3(G, m.i); G.up().up(); }
  else if (m.t === 'orto') { G.at(0, 0, 0, 0, .9); raccolto(G, m.k, SEMI[m.k]); G.up(); }
  else if (m.t === 'piatto') piatto(G, m);
  else if (m.t === 'fatto') { const a = CIBI[m.k]; G.at(0, 0, 0, 0, .78); (a.f || (G => ware(G, a.w[0], 0, 0, 0, a.w[1], 1)))(G); G.up(); }
  else if (m.t === 'conch') { const C = ['#ff8fae', '#ffb45a', '#a98bff', '#5fd0c0']; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = sin(a) * .125, z = cos(a) * .125; if (i % 3) G.ball(x, .022, z, .017, W0, 8); else conchiglia(G, x, .010, z, .15, a, i % 2, C[i / 3 | 0]); } G.ring(0, .020, 0, .125, .005, '#ffcf6a', 28, 5); }
}
