// Ogni frase della città si sente una volta sola. Qui si tiene il segno di quelle già dette.
import { S, save } from './save.js';
const testo = q => Array.isArray(q) ? q.map(x => Array.isArray(x) ? x[1] : x).join(' ') : q, segno = q => { const t = testo(q); let h = 5381; for (let i = 0; i < t.length; i++) h = Math.imul(h, 33) ^ t.charCodeAt(i); return 'g' + (h >>> 0).toString(36); };
export const sentita = q => !!S.dette?.[segno(q)];
export const segna = q => { (S.dette ||= {})[segno(q)] = 1; save(); };
// c'è ancora qualcosa di nuovo in questo elenco?
export const resta = L => L.some(q => !sentita(q));
// scorre un elenco: prima le cose mai sentite, poi si ricomincia. Quelle risentite finiscono in GIA, e la tartarughina non le ripete
export const GIA = new Set();
export const giro = (k, L) => {
  const c = 'g_' + k, n = S.n[c] ?? (Math.random() * L.length | 0); for (let i = 1; i <= L.length; i++) { const q = L[(n + i) % L.length]; if (!sentita(q)) { S.n[c] = n + i; segna(q); return q; } }
  S.n[c] = n + 1; save(); const q = L[(n + 1) % L.length]; if (typeof q === 'string') GIA.add(q); return q;
};
