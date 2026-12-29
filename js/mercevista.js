// Come si vedono le cose del cesto: i pesci, i piatti cucinati, i braccialetti. Poggiano a y = 0 e stanno in un quadrato di circa 40 centimetri.
import { forma3 } from './pesci.js';
import { conchiglia } from './spiaggia.js';
import { piatto } from './piattibea.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos } = Math, W0 = '#fffaf2';
export function disegna(G, m) {
  if (m.t === 'pesce') { const s = m.i === 8 || m.i === 4 ? .30 : .36; G.at(0, 0, 0, .5); G.kind(2, () => { }); for (const [x, z, a, l] of [[-.07, .02, .4, .17], [.08, -.01, -2.6, .17], [0, .05, 1.7, .13], [.01, -.06, -1.3, .13]]) { G.at(x, .006, z, a, [1, .12, 1.6]); G.ball(0, 0, 0, l * .62, '#5fbf5a', 10); G.up(); } G.at(0, .060, 0, PI / 2, s, 0, PI / 2 - .12); forma3(G, m.i); G.up().up(); }
  else if (m.t === 'piatto') piatto(G, m);
  else if (m.t === 'conch') { const C = ['#ff8fae', '#ffb45a', '#a98bff', '#5fd0c0']; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = sin(a) * .125, z = cos(a) * .125; if (i % 3) G.ball(x, .022, z, .017, W0, 8); else conchiglia(G, x, .008, z, .42, a, i % 2, C[i / 3 | 0]); } G.ring(0, .020, 0, .125, .005, '#ffcf6a', 28, 5); }
}
