// La richiesta del giorno di Zio Amo: ogni giorno gli serve un pesce diverso, e lo paga bene. Una al giorno, sempre una specie che si può pescare.
import { S, save, today } from './save.js';
export const PAGA = [12, 15, 20, 28, 40];
// comuni e insoliti all'inizio, più rari quando l'album si riempie
const FACILI = [2, 3, 4, 7, 1, 5], TUTTI = [2, 3, 4, 7, 1, 5, 6, 8, 10, 12];
const semi = d => { let h = 7; for (const c of d) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };
export function pesce() { const d = today(); if (S.amo?.d === d && S.amo.ok) return null; const L = Object.keys(S.fish || {}).length < 6 ? FACILI : TUTTI; if (S.amo?.d !== d) { let i = L[semi(d) % L.length]; if (i === S.amo?.i) i = L[(semi(d) + 1) % L.length]; S.amo = { d, i, ok: 0 }; } return S.amo.i; }
export function fatto() { if (S.amo) S.amo.ok = 1; save(); }
