// Il mercato della piazza: chi sta dietro ai banchi e che cosa si fa davanti a ognuno.
import { BANCHI, nel } from './bancarelle.js';
import { scritta } from './isola.js';
import { Abitante } from './abitanti.js';
import { TUTTE } from './dimore.js';
import { casa } from './vicini.js';
// dove sta chi vende, dietro al suo banco: di lato, indietro, alto quanto la pedana
const DOVE = { bea: [0, -.70, .36], vischio: [.10, -.30, .34], tempesta: [.05, -.62, .46], lana: [0, -.72, .32], cometa: [0, -.30, .30], bullone: [-.36, -.72, .34] };
export function setup(g) {
  const SC = { root: g.world, Q: g.Q, scene: g.world }; for (const s of g.W.scritteBanchi || []) scritta(SC, s.t, s);
  const M = g.mercato = { chi: {} };
  for (const b of BANCHI) {
    const [a, d, y] = DOVE[b.k], [x, z] = nel(b, a, d); let o;
    if (b.k === 'bea') o = { id: 'matteo', nome: 'Matteo', k: 'volpe', seme: 0, cap: 'basco', capC: '#ff5f8f', s: 1.62, opt: { scarf: true, scarfC: '#ffffff' }, extra: G => { G.at(0, 0, 0); G.box(0, .10, .118, .20, .20, .012, '#ff8fb4', { b: .006 }); G.shape('cuore', { rosa: '#ffffff' }, 0, .20, .128, .07); G.up(); } };
    else { const A = casa(b.j), [k, cap, manti] = TUTTE[A.k].chi, mt = manti[A.v % manti.length], c = TUTTE[A.k].pal[A.v % TUTTE[A.k].pal.length][8]; o = { id: 'banco' + b.j, nome: A.nome, k, cap, seme: [1, 3, 5, 7, 2, 4][A.v], s: k === 'papera' ? 1.85 : 1.62, opt: { hat: false, coat: mt, scarf: true, scarfC: c, hatC: c }, extra: TUTTE[A.k].extra }; }
    M.chi[b.k] = new Abitante(g, { ...o, x, y, z, ry: b.ry, muto: 1 });
  }
}
