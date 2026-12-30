// La scatola di un piatto: dentro c'è già tutto quello che serve. È di cartone, col coperchio colorato, il nastro, e il piatto finito disegnato sopra in rilievo: si capisce che cos'è senza leggere.
import { piatto } from './piattibea.js';
const DOLCI = new Set(['macedonia', 'cioccolata', 'biscotti', 'torta', 'frullato', 'pancake', 'crostata', 'tortona', 'souffle', 'castello', 'luna', 'galassia', 'cometa']), RICCHE = new Set(['souffle', 'castello', 'cometa', 'luna', 'galassia']);
export const scatola = (G, r) => {
  const [c, n] = RICCHE.has(r) ? ['#8f7cff', '#ffd23f'] : DOLCI.has(r) ? ['#ff9fc0', '#fff6ea'] : ['#7fd0b4', '#fff6ea'];
  G.box(0, 0, 0, .330, .105, .330, '#e9bf8c', { b: .010 }); G.box(0, .088, 0, .352, .040, .352, c, { b: .012 });
  for (const s of [0, 1]) { const w = s ? .036 : .336, d = s ? .336 : .036; G.box(0, .004, 0, w, .088, d, n, { b: .003 }); } for (const s of [0, 1]) { const w = s ? .036 : .358, d = s ? .358 : .036; G.box(0, .090, 0, w, .0405, d, n, { b: .003 }); }
  G.at(0, .1305, 0, 0, r === 'castello' || r === 'tortona' ? .70 : .86); piatto(G, { r, i: 0, dec: [], ...(r === 'biscotti' || r === 'torta' || r === 'tortona' || r === 'castello' || r === 'souffle' ? { c: '#ff9fc4' } : {}) }); G.up();
};
