// Lo zainetto letto casella per casella: che cos'è ogni cosa, come si vede e come se ne toglie una.
import { S, save } from './save.js';
import { cesto, togli as via, pila } from './merce.js';
import { CIBI, STORIE, DISCHI, figurina, mio } from './compra.js';
import { ING } from './dispensa.js';
import { RICETTE } from './ricette.js';
import { disegna } from './mercevista.js';
import { fotina, intera } from './banco.js';
import { ware } from './house.js';
import { PESCI } from './giochi4.js';
import { casa, CASE } from './vicini.js';
import { ESCHE } from './esche.js';
import { PARCO, inUso } from './parco.js';
import { COLORI } from './autovetture.js';
// le chiavi: l'anello, la chiave con la testa del colore della macchina e il cuoricino di stoffa
export const chiavi = (G, c) => { G.ring(0, .235, 0, .062, .010, '#dfe5f2', 26, 7, true); G.at(-.045, .185, .004, 0, 1, 0, -.24); G.at(0, -.035, 0, 0, [1, 1, .34]); G.ball(0, 0, 0, .062, c, 20); G.up(); G.box(0, -.200, 0, .026, .125, .012, '#cfd6e6', { b: .004 }); for (const [y, w] of [[-.185, .030], [-.155, .022], [-.125, .030]]) G.box(.020, y, 0, w, .014, .010, '#cfd6e6', { b: .002 }); G.up(); G.at(.052, .165, .012, 0, 1, 0, .26); G.rod([0, 0, 0], [0, -.045, 0], .005, '#ffc83d', 5); G.shape('cuore', { rosa: '#ff5f83' }, 0, -.105, 0, .125); G.up(); };
const suTela = (o, px) => { if (o.width === px) return o; const k = document.createElement('canvas'); k.width = k.height = px; k.getContext('2d').drawImage(o, 0, 0, px, px); return k; };
// i fiori non si mangiano (tranne che per le tartarughe)
export const FIORI = new Set(['margherita', 'tulipano']), VERDURE = new Set(['carote', 'insalata', 'pomodori', 'erbette', 'limoni']);
// di chi è la scarpetta: c'è scritto sotto la suola, e dipende da quanto è grande
export const suola = m => { const L = CASE.map((c, j) => c && j).filter(j => Number.isInteger(j)); return L.length ? L[Math.round((m.cm || 0) * 7) % L.length] : 0; };
const cm = m => String(m.cm).replace('.', ',') + ' cm';
// B: le caselle del bagagliaio, che sono fatte come quelle dello zainetto
export function voci(B) {
  const L = [], P = {}, Q = B || S, tira = B ? m => { const j = B.m.indexOf(m); if (j >= 0) B.m.splice(j, 1); save(); } : via;
  for (const m of B ? B.m : cesto()) {
    const k = pila(m); if (k && P[k]) { P[k].L.push(m); P[k].q++; continue; } const v = { k: k || 'd' + L.length, m, L: [m], q: 1, togli(x) { tira(x || this.m); }, f: G => disegna(G, m) };
    if (m.t === 'pesce') { const p = PESCI[m.i]; v.gen = m.i === 12 ? 'scarpa' : m.i === 13 ? 'bottiglia' : 'pesce'; v.n = p.n; v.g = p.r; v.key = 'zp' + m.i; } else if (m.t === 'conch') { v.gen = 'conch'; v.n = 'Braccialetto di conchiglie'; v.key = 'zc'; } else { v.gen = 'piatto'; v.n = m.n; v.key = 'zd' + JSON.stringify(m); } if (k) P[k] = v; L.push(v);
  }
  for (const v of L) if (v.gen === 'pesce') { /* si prende sempre il più piccolo: il più bello resta per ultimo */ v.L.sort((a, b) => a.cm - b.cm); v.m = v.L[0]; v.d = v.q > 1 ? `Ne hai ${v.q}. Il più grande è ${cm(v.L[v.q - 1])}.` : `Lungo ${cm(v.m)}.`; } else if (v.gen === 'scarpa') v.d = `Sotto la suola c’è scritto «${casa(suola(v.m)).nome}».`; else if (v.gen === 'bottiglia') v.d = 'Dentro c’è un foglietto arrotolato.'; else if (v.gen === 'conch') v.d = 'Fatto con quattro conchiglie delle Maldive.'; else v.d = null;
  for (const k in Q.food || {}) if (Q.food[k] > 0 && CIBI[k]) { const a = CIBI[k]; L.push({ k: 'f:' + k, gen: FIORI.has(k) ? 'fiori' : 'merenda', id: k, n: a.n, d: a.d, q: Q.food[k], g: a.g, p: a.p, cu: Object.values(RICETTE).some(r => r.ing.includes(k)), togli() { Q.food[k] = Math.max(0, Q.food[k] - 1); save(); }, foto: (g, px) => suTela(figurina(g, { id: 'cibo:' + k, t: 'cibo', k, ...a }), px), f: a.f || (G => ware(G, a.w[0], 0, 0, 0, a.w[1], 1)) }); }
  for (const k in Q.disp || {}) if (Q.disp[k] > 0 && ING[k]) L.push({ k: 'i:' + k, gen: 'ing', id: k, n: ING[k].n, d: ING[k].d, q: Q.disp[k], g: 1, p: ING[k].p, cu: true, togli() { Q.disp[k] = Math.max(0, Q.disp[k] - 1); save(); }, key: 'ing:' + k + 'z', f: G => intera(G, k) });
  for (const k in Q.esche || {}) if (Q.esche[k] > 0 && ESCHE[k]) L.push({ k: 'e:' + k, gen: 'esca', id: k, n: ESCHE[k].n, d: ESCHE[k].d, q: Q.esche[k], g: 1, p: 1, togli() { Q.esche[k] = Math.max(0, Q.esche[k] - 1); save(); }, key: 'esca:' + k + 'z', f: ESCHE[k].f });
  if (B) return L; { const u = inUso(); if (u) L.push({ k: 'chiavi', gen: 'chiavi', n: 'Chiavi della macchina', d: PARCO[u.id].n + '. Scuotile e arriva.', q: 1, fuori: 1, key: 'chiavi' + u.id + u.v, f: G => chiavi(G, COLORI[u.id][u.v][1]) }); }
  for (const a of STORIE) if (mio(a.id)) L.push({ k: a.id, gen: 'storia', a, n: a.n, d: a.d, q: 1, fuori: 1, foto: (g, px) => suTela(figurina(g, a), px) });
  for (const a of DISCHI) if (mio(a.id)) L.push({ k: a.id, gen: 'disco', a, n: a.n, d: a.d, q: 1, fuori: 1, foto: (g, px) => suTela(figurina(g, a), px) });
  const O = { chiavi: -1, piatto: 0, pesce: 1, scarpa: 2, bottiglia: 2, conch: 3, merenda: 4, fiori: 5, ing: 6, esca: 6, storia: 7, disco: 8 }; return L.map((v, i) => [O[v.gen], i, v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]);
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
