// I dischi: che cosa c'è inciso, chi lo suona e quanto costano. (Il numero del disco è il suo posto nella lista: non cambiarlo.)
import { canzone } from './canzoni.js';
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, ac = s => s.split(' ').map(q => { const [a, d] = q.split(':'), m = a.endsWith('m'), r = N[a[0]] ?? null; return [r == null ? [] : [r, (r + (m ? 3 : 4)) % 12, (r + 7) % 12], +d]; });
// le melodie della città: numeri di nota, 0 = la nota di prima continua
const m = (d, L) => { const R = []; for (const n of L) { if (n || !R.length) R.push([n, d]); else R[R.length - 1][1] += d; } return R; };
const NUV = [72, 0, 76, 79, 0, 76, 77, 0, 81, 79, 0, 0, 74, 0, 77, 81, 0, 77, 79, 0, 76, 72, 0, 0, 84, 0, 79, 76, 0, 79, 81, 0, 77, 74, 0, 0, 79, 0, 76, 77, 0, 74, 72, 0, 71, 72, 0, 0];
const BOL = [79, 76, 72, 76, 79, 84, 83, 79, 76, 79, 81, 77, 74, 77, 81, 86, 84, 81, 77, 74, 72, 0, 0, 0], PIO = [84, 79, 76, 79, 83, 79, 74, 79, 81, 77, 72, 77, 79, 76, 72, 76, 77, 74, 71, 74, 72, 76, 79, 76, 81, 77, 72, 77, 79, 76, 72, 76, 77, 74, 71, 74, 72, 0, 0, 0];
const NIN = [67, 72, 0, 74, 76, 0, 74, 72, 69, 67, 0, 64, 67, 72, 71, 72, 67, 72, 0, 74, 76, 0, 79, 76, 77, 74, 0, 71, 72, 0, 0, 0], SEN = [67, 72, 76, 74, 0, 72, 69, 0, 72, 77, 76, 0, 74, 71, 0, 67, 71, 74, 72, 0, 76, 79, 0, 77, 74, 72, 0];
const da = (k, q) => ({ ...canzone(k), ...q });
export const VINILI = [
  ['Valzer delle nuvole', '#ff8fb0', 12, 'Un carillon che gira piano sopra la città.', { b: 3, q: .30, st: 'valzer', m: m(1, NUV), a: ac('C:3 C:3 F:3 C:3 Dm:3 F:3 C:3 C:3 C:3 C:3 F:3 Dm:3 C:3 G:3 G:3 C:3') }, ['carillon', 'arpa']],
  ['Bolle di sapone', '#7fc8ff', 15, 'Lo xilofono corre, le bolle gli vanno dietro.', { b: 4, q: .40, st: 'marcia', m: m(.5, BOL), a: ac('C:4 C:1 F:1 Dm:2 F:2 C:2') }, ['xilofono', 'piano']],
  ['Ninna nanna del guscio', '#8fdcb4', 15, 'La canta l’arpa, per chi ha sonno.', { b: 4, q: .52, st: 'ninna', m: m(1, NIN), a: ac('C:4 C:4 F:1 C:3 G:2 G:1 C:1 C:4 C:4 F:2 G:2 C:4') }, ['arpa', 'arpa']],
  ['La pioggia sui tetti', '#b79cff', 18, 'Pianoforte, e fuori piove.', { b: 4, q: .42, st: 'ninna', m: m(.5, PIO), a: ac('C:2 G:2 F:2 C:2 G:2 C:2 F:2 C:2 G:2 C:2') }, ['piano', 'archi']],
  ['Passeggiata sulla Senna', '#ffc21f', 0, 'Il primo disco di casa: arriva insieme a chi lo suona.', { b: 3, q: .27, st: 'valzer', m: m(1, SEN), a: ac('C:3 G:3 F:3 F:3 G:3 G:3 C:3 C:3 G:1 C:2') }, ['violino', 'chitarra']],
  ['Natale in via Monte Napoleone', '#e8404c', 20, 'Jingle Bells, con le campanelle vere.', da('campanelle', { q: .30 }), ['xilofono', 'archi']],
  ['Can-can al Bilbò', '#ff7a2a', 25, 'Offenbach. Impossibile stare fermi.', da('cancan', { q: .25 }), ['violino', 'piano']],
  ['Il bel Danubio blu', '#4f8fe8', 30, 'Strauss, per ballare in salotto.', da('danubio', { q: .30 }), ['violino', 'archi']],
  ['Il canone', '#f2b8d8', 30, 'Pachelbel. Archi, arpa e tempo lento.', da('canone', { q: .56 }), ['archi', 'arpa']],
  ['La primavera', '#7fcf5a', 35, 'Vivaldi, con le finestre aperte.', da('primavera', { q: .54 }), ['violino', 'archi']],
  ['Piccola serenata notturna', '#5a5fc8', 35, 'Mozart, una sera d’estate.', da('serenata', { q: .38 }), ['violino', 'piano']],
  ['Per Elisa', '#c98a5a', 40, 'Beethoven, pianoforte a coda.', da('elisa', { q: .34 }), ['coda', 'coda']],
  ['Il lago dei cigni', '#8fb8e8', 45, 'Čajkovskij. Alla fine si inchinano tutti.', da('cigni', { q: .58 }), ['violino', 'arpa']],
  ['L’ultimo valzer', '#8a5a8f', 45, 'Il sassofono, quando la festa finisce.', da('candele', { q: .40 }), ['sax', 'piano']],
  ['Inno alla gioia', '#ffd23f', 50, 'Beethoven, con il coro di tutta la città.', da('gioia', { q: .42 }), ['coro', 'archi']],
].map(([n, c, p, d, brano, chi], i) => ({ id: 'disco:' + i, t: 'disco', k: i, n, c, p, d, brano, chi }));
