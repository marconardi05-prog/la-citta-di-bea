// Che ore sono, davvero: il cielo della città segue l'orologio di chi gioca, stagione compresa. Chi dorme si sveglia per un po' nell'altra metà del giorno.
import { S } from './save.js';
import { clamp, ss } from './core.js';
const NOTTE = .92, MEZZORA = 18e5;
// quanto è buio adesso: 0 giorno pieno, .92 notte
export function buio(d = new Date()) { const n = (d - new Date(d.getFullYear(), 0, 1)) / 864e5, mezzo = clamp(11.2 - d.getTimezoneOffset() / 60, 11.7, 13.4), luce = 12 + 3.3 * Math.sin((n - 80) / 365 * Math.PI * 2), h = d.getHours() + d.getMinutes() / 60, a = mezzo - luce / 2, t = mezzo + luce / 2; return NOTTE * clamp(1 - ss(a - .6, a + .7, h) + ss(t - .8, t + .8, h)); }
export const cielo = () => S.set.sky === 'giorno' ? 0 : S.set.sky === 'notte' ? NOTTE : S.ora?.t > Date.now() ? S.ora.n : S.sto?.c > 0 ? buio() : 0; // nel primo capitolo è sempre giorno
export const dormito = n => { S.ora = { n: n < .4 ? NOTTE : 0, t: Date.now() + MEZZORA }; };
export function setup(g) { let t = 3; g.ups.push(dt => { if ((t -= dt) > 0) return; const d = g.night() - g.st.n; if (Math.abs(d) < .003 || g.magie?.sera?.() || g.act || g.cine) { t = 2; return; } t = .05; g.st.night(g.st.n + clamp(d, -.006, .006)); }); }
