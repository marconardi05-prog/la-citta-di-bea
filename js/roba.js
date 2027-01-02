// Lo zainetto letto casella per casella: che cos'è ogni cosa, come si vede e come se ne toglie una.
import { S, save } from './save.js';
import { cesto, togli as via, pila } from './merce.js';
import { CIBI, figurina } from './compra.js';
import { RICETTE, mioGrado, cucinaF } from './ricette.js';
import { disegna } from './mercevista.js';
import { scatola } from './scatole.js';
import { fotina } from './banco.js';
import { ware } from './house.js';
import { PESCI } from './giochi4.js';
import { casa, CASE } from './vicini.js';
import { ESCHE, PESCHERIA, CANNE, laCanna } from './esche.js';
import { FATTI } from './creazioni.js';
import { SEMI } from './semi.js';
import { ARTICOLO } from './album.js';
import { bustina } from './piante3.js';
import { DALLORTO } from './ricette.js';
const suTela = (o, px) => { if (o.width === px) return o; const k = document.createElement('canvas'); k.width = k.height = px; k.getContext('2d').drawImage(o, 0, 0, px, px); return k; };
// i fiori non si mangiano (tranne che per le tartarughe)
export const FIORI = new Set(['margherita', 'tulipano']);
// di chi è la scarpetta: c'è scritto sotto la suola, e dipende da quanto è grande
export const suola = m => { const L = CASE.map((c, j) => c && j).filter(j => Number.isInteger(j)); return L.length ? L[Math.round((m.cm || 0) * 7) % L.length] : 0; };
const cm = m => String(m.cm).replace('.', ',') + ' cm';
// B: le caselle del bagagliaio, che sono fatte come quelle dello zainetto
export function voci(B) {
  const L = [], P = {}, Q = B || S, tira = B ? m => { const j = B.m.indexOf(m); if (j >= 0) B.m.splice(j, 1); save(); } : via;
  for (const m of B ? B.m : cesto()) {
    const k = pila(m); if (k && P[k]) { P[k].L.push(m); P[k].q++; continue; } const v = { k: k || 'd' + L.length, m, L: [m], q: 1, togli(x) { tira(x || this.m); }, f: G => disegna(G, m) };
    if (m.t === 'pesce') { const p = PESCI[m.i]; v.gen = m.i === 12 ? 'scarpa' : m.i === 13 ? 'bottiglia' : 'pesce'; v.n = p.n; v.g = p.r; v.key = 'zp' + m.i; } else if (m.t === 'conch') { v.gen = 'conch'; v.n = 'Braccialetto di conchiglie'; v.key = 'zc'; } else if (m.t === 'fatto') { v.gen = FIORI.has(m.k) ? 'fiori' : 'merenda'; v.id = m.k; v.n = FATTI[m.k].n; v.g = CIBI[m.k].g; v.d = 'Fatto con le tue mani.'; v.key = 'zo' + m.k; } else if (m.t === 'orto') { const s = SEMI[m.k]; v.gen = s.a === 'fiori' ? 'fiori' : 'merenda'; v.n = s.u; v.g = s.raro ? 4 : s.a === 'dolce' ? 2 : 1; const R = Object.keys(DALLORTO).filter(r => DALLORTO[r].includes(m.k) && RICETTE[r].g <= mioGrado()).map(r => RICETTE[r].n.toLowerCase()); v.d = 'Dal tuo orto.' + (R.length ? ` Serve per: ${R.join(', ')}.` : ''); v.key = 'zr' + m.k; } else { v.gen = 'piatto'; v.n = m.n; v.key = 'zd' + JSON.stringify(m); } if (k) P[k] = v; L.push(v);
  }
  for (const v of L) if (v.m.t === 'orto') continue; else if (v.m.t === 'fatto') { v.L.sort((a, b) => a.v - b.v); v.m = v.L[0]; } else if (v.gen === 'pesce') { /* si prende sempre il più piccolo: il più bello resta per ultimo */ v.L.sort((a, b) => a.cm - b.cm); v.m = v.L[0]; v.d = v.q > 1 ? `Ne hai ${v.q}. Il più grande è ${cm(v.L[v.q - 1])}.` : `Lungo ${cm(v.m)}.`; } else if (v.gen === 'scarpa') v.d = `Sotto la suola c’è scritto «${casa(suola(v.m)).nome}».`; else if (v.gen === 'bottiglia') v.d = 'Dentro c’è un foglietto arrotolato.'; else if (v.gen === 'conch') v.d = 'Fatto con quattro conchiglie delle Maldive.'; else v.d = null;
  for (const k in Q.food || {}) if (Q.food[k] > 0 && CIBI[k]) { const a = CIBI[k]; L.push({ k: 'f:' + k, gen: FIORI.has(k) ? 'fiori' : 'merenda', id: k, n: a.n, d: a.d, q: Q.food[k], g: a.g, p: a.p, togli() { Q.food[k] = Math.max(0, Q.food[k] - 1); save(); }, foto: (g, px) => suTela(figurina(g, { id: 'cibo:' + k, t: 'cibo', k, ...a }), px), f: a.f || (G => ware(G, a.w[0], 0, 0, 0, a.w[1], 1)) }); }
  for (const k in Q.disp || {}) if (Q.disp[k] > 0 && RICETTE[k]) L.push({ k: 's:' + k, gen: 'scat', id: k, n: RICETTE[k].n, d: RICETTE[k].g > mioGrado() ? `Per cucinarla ci vuole ${cucinaF(RICETTE[k].g)}.` : 'Si cucina a casa, ai fornelli.', alta: RICETTE[k].g > mioGrado(), q: Q.disp[k], g: RICETTE[k].g > 3 ? 3 : 1, p: RICETTE[k].p, togli() { Q.disp[k] = Math.max(0, Q.disp[k] - 1); save(); }, key: 'scat:' + k + 'z', f: G => scatola(G, k) });
  for (const k in Q.esche || {}) if (Q.esche[k] > 0 && ESCHE[k]) L.push({ k: 'e:' + k, gen: 'esca', id: k, n: ESCHE[k].n, d: ESCHE[k].d + ' Si mette all’amo mentre peschi.', q: Q.esche[k], g: 1, p: 1, togli() { Q.esche[k] = Math.max(0, Q.esche[k] - 1); save(); }, key: 'esca:' + k + 'z', f: ESCHE[k].f });
  if (B) return L;
  { const K = laCanna(), a = K && PESCHERIA.find(a => a.t === 'canna' && CANNE[a.k] === K); if (a) L.push({ k: 'canna', gen: 'canna', id: a.k, n: a.n, d: a.d, q: 1, fuori: 1, key: a.id + 'z', f: a.f }); }
  if (S.own.includes(ARTICOLO.id)) L.push({ k: 'foto', gen: 'foto', id: ARTICOLO.k, n: ARTICOLO.n, d: 'Inquadri, scatti, e la foto resta nell’album.', q: 1, fuori: 1, key: ARTICOLO.id + 'z', f: ARTICOLO.f });
  { const K = Object.keys(S.semi || {}).filter(k => S.semi[k] > 0 && SEMI[k]); if (K.length) L.push({ k: 'semi', gen: 'semi', n: 'Bustine dei semi', d: K.map(k => `${SEMI[k].n} ×${S.semi[k]}`).join(', ') + '. Si piantano nell’orto di casa.', q: K.reduce((n, k) => n + S.semi[k], 0), fuori: 1, key: 'semi:' + K[0] + 'z', f: G => bustina(G, K[0], SEMI[K[0]]) }); }
  const O = { foto: -3, canna: -2, scat: -1, piatto: 0, pesce: 1, scarpa: 2, bottiglia: 2, conch: 3, merenda: 4, fiori: 5, esca: 6, semi: 6.5 }; return L.map((v, i) => [O[v.gen], i, v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]);
}
export const foto = (g, v, px = 132) => v.foto ? v.foto(g, px) : fotina(g, v.key + px, v.f, px);

// ---------------------------------------------------------------- i messaggi nella bottiglia: uno diverso ogni volta, in ordine
export const MESSAGGI = [
  'Se leggi questo, la bottiglia galleggia. Esperimento riuscito. Firmato: Professor Bullone.',
  'Cerco pesce rosso per lunghe chiacchierate. Astenersi pesci muti.',
  'Mappa del tesoro: vai avanti, poi gira. Se vedi il mare, hai girato troppo.',
  'Caro mare, grazie per ieri. Ti restituisco la bottiglia. L’aranciata era buona.',
  'Qui sull’isola tutto bene. Mancano solo il formaggio e qualcuno che lo porti.',
  'Ho lanciato questa bottiglia per te. Sì, proprio per te, con quel cappotto.',
  'Ricetta segreta della nonna: sale quanto basta. Non ho mai saputo quanto.',
  'Aiuto! Sono finito in una bottiglia. Scherzavo. Sono solo un foglio.',
  'Il polpo ha vinto a carte. Di nuovo. Ha otto mani, non vale.',
  'Vendo barca. Fa acqua, ma tanta: praticamente è una piscina.',
  'Oggi ho visto una balena sbadigliare. Adesso ho sonno anch’io.',
  'Chi trova questa bottiglia ha diritto a un desiderio piccolo. Io ho usato il mio per una brioche.',
];
