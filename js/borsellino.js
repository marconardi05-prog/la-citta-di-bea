// Le stelline sono l'unica moneta della città: si guadagnano facendo cose, si spendono comprando. Tutto passa da qui.
import { S, save } from './save.js';
export function setup(g) {
  // vero se bastavano: le toglie, aggiorna il conto e avvisa chi tiene il diario
  g.spendi = (n, cosa = '') => { if (n > S.pts) return false; S.pts -= n; S.n.spese = (S.n.spese || 0) + n; g.ui.pts(S.pts); save(); g.emit('spesa', n, cosa); return true; };
}
