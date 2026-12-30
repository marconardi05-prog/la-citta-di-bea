// Il borsellino: le stelline sono l'unica moneta. Si guadagnano giocando e si spendono qui, da tutte le parti allo stesso modo.
import { S, save, today } from './save.js';
import { vale } from './crescendo.js';
export function setup(g) {
  // rifare sempre la stessa cosa nello stesso giorno rende un po' meno: domani si riparte da capo
  const oggi = () => { const d = today(); if (S.oggi?.d !== d) S.oggi = { d, v: {} }; return S.oggi.v; };
  g.quanto = (chi, b) => vale(b, chi, oggi()[chi] || 0);
  g.guadagna = (chi, b, x, y, z, max = 99) => { const v = oggi(), n = v[chi] || 0, q = n < max ? vale(b, chi, n) : 0; v[chi] = n + 1; if (q) g.gain(q, x, y, z); else save(); return q; };
  // paga n stelline; se non bastano non succede niente e torna false
  g.spendi = (n, cosa = '') => { if (n > S.pts) return false; S.pts -= n; S.n.spese = (S.n.spese || 0) + n; g.ui.pts(S.pts); save(); g.emit('spesa', n, cosa); return true; };
}
