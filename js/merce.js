// Quello che Bea ha con sé, a caselle: i pesci, i piatti, i braccialetti, le cose fatte nei giochi (S.merce), le scatole da cucinare (S.disp), le merende e i fiori (S.food).
// q: quanto è venuto bene (1, 2 o 3 stelle). v: quanto vale. Niente disegno qui: lo leggono la pesca, la cucina, le botteghe e la bancarella.
import { S, save } from './save.js';
import { posti } from './zainetto.js';
export const cesto = () => S.merce ||= [];
// le cose uguali stanno in una casella sola: i pesci per specie, i braccialetti insieme; ogni piatto è un pezzo unico
export const pila = m => m.t === 'pesce' ? 'p' + m.i : m.t === 'conch' ? 'c' : m.t === 'fatto' ? 'o' + m.k : m.t === 'orto' ? 'r' + m.k : null;
export const occupate = () => { const P = new Set(); let n = 0; for (const m of cesto()) { const k = pila(m); if (k) P.add(k); else n++; } for (const L of [S.disp, S.food, S.esche]) for (const k in L || {}) if (L[k] > 0) n++; return n + P.size; };
// c'è posto per questa cosa? Sì se ne ha già una uguale, o se resta una casella vuota
export const cista = m => { const k = m && pila(m); return !!k && cesto().some(q => pila(q) === k) || occupate() < posti(); };
export const cistaEsca = k => S.esche?.[k] > 0 || occupate() < posti();
export const cistaCibo = (k, disp) => (disp ? S.disp?.[k] : S.food?.[k]) > 0 || occupate() < posti();
// mette una cosa nello zainetto. Torna false se non c'è più posto
export function metti(m) { if (!cista(m)) return false; cesto().push(m); save(); return true; }
export function togli(m) { const C = cesto(), j = C.indexOf(m); if (j >= 0) C.splice(j, 1); save(); return j >= 0; }
// quanto vale un pesce: conta quanto è raro e quanto è grande per la sua specie
export const valePesce = (r, k) => Math.round([1, 2, 5, 9, 18][r] * (.8 + .6 * k));
