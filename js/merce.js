// Quello che Bea fa e raccoglie, da portare a Matteo alla bancarella: i pesci, i dolci delle botteghe, i fiori, le conchiglie.
// q: quanto è venuto bene (1, 2 o 3 stelle). v: quanto vale. Niente disegno qui: lo leggono la pesca, le botteghe e la bancarella.
import { S, save } from './save.js';
export const PIENO = 24;
export const cesto = () => S.merce ||= [];
// mette una cosa nel cesto. Torna false se non c'è più posto
export function metti(m) { const C = cesto(); if (C.length >= PIENO) return false; C.push(m); save(); return true; }
// quanto vale un pesce: conta quanto è raro e quanto è grande per la sua specie
export const valePesce = (r, k) => Math.round([1, 2, 5, 9, 18][r] * (.8 + .6 * k));
