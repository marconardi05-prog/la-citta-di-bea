// Il banco di Bea: che cosa c'è sopra, quanto costa, a chi piace, che cosa si vende mentre lei è altrove. Niente disegno qui.
import { S, save, today } from './save.js';
import { PESCI } from './giochi4.js';
import { RICETTE, sa, ricco } from './ricette.js';
import { casa } from './vicini.js';
export const POSTI_BANCO = 8;
const { max, min, round, random } = Math, DOLCI = new Set(['macedonia', 'cioccolata', 'biscotti', 'torta', 'frullato', 'pancake', 'crostata', 'tortona', 'souffle', 'castello', 'cometa', 'luna', 'galassia']);
// L: le cose sul banco · inc: le stelline che Matteo tiene da parte · g: fino a quando si è già contato
export const stato = () => S.banco ||= { L: [], inc: 0, g: 0 };
export const siVende = m => m.t === 'piatto' || m.t === 'conch' || m.t === 'pesce' && m.i < 12;
export const nomeDi = m => m.t === 'pesce' ? PESCI[m.i].n : m.t === 'conch' ? 'Braccialetto di conchiglie' : m.n;
export const genere = m => m.t === 'piatto' ? m.r === 'pesce' || m.r === 'zuppapesce' ? 'pesce' : DOLCI.has(m.r) ? 'dolce' : 'salato' : m.t;
export const prezzo = m => max(1, m.v || 2);
// chi passa dal mercato, che cosa gli piace e quanto è difficile da accontentare
export const GENTE = { 0: ['dolce', 0], 3: ['salato', 0], 4: ['conch', 0], 5: ['conch', 0], 7: ['salato', 1], 8: ['dolce', 0], 9: ['dolce', 0], 10: ['conch', 1], 14: ['pesce', 0], 18: ['salato', 0], 19: ['dolce', 0] };
// quanto attira, da 0 a 1: un piatto quando è ricco e decorato, un pesce quando è grande
const attira = m => m.t === 'piatto' ? .35 + .65 * ricco(m) : m.t === 'pesce' ? [.05, .15, .55, 1][m.q || 1] : .6;
// quanto gli va: conta quello che gli piace e quanto la cosa è bella
export const voglia = (m, j) => { const [ama, fine] = GENTE[j]; return min(.98, max(.03, .18 + .62 * attira(m) + (genere(m) === ama ? .24 : -.06) - (fine && attira(m) < .7 ? .22 : 0))); };
export const bella = m => attira(m) > .7;
export const mancia = (m, j) => attira(m) > .7 && genere(m) === GENTE[j][0] ? max(1, round(prezzo(m) * .2)) : 0;

// ---------------------------------------------------------------- vendere
export function vendi(m, piu = 0) { const B = stato(), i = B.L.indexOf(m); if (i < 0) return 0; B.L.splice(i, 1); const p = prezzo(m) + piu; B.inc += p; (B.vd ||= []).push(nomeDi(m)); S.n.venduti = (S.n.venduti || 0) + 1; save(); return p; }
// mentre Bea è lontana (o il gioco è chiuso) il tempo passa lo stesso: le cose belle vanno via in pochi minuti, le altre con calma
export function passa(ora = Date.now() / 1000) { const B = stato(); if (!B.g || ora < B.g) { B.g = ora; return 0; } const dt = ora - B.g; if (dt < 5) return 0; B.g = ora; let n = 0; for (const m of [...B.L]) if (random() < 1 - Math.exp(-dt / 60 / (24 - 18 * attira(m)))) { vendi(m); n++; } return n; }
export const adesso = () => { stato().g = Date.now() / 1000; };

// ---------------------------------------------------------------- la richiesta del giorno: qualcuno vuole proprio quello, e lo paga di più
const semi = d => { let h = 11; for (const c of d) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };
export function richiesta() {
  const B = stato(), d = today(); if (B.ri?.d === d) return B.ri.ok ? null : B.ri; const s = semi(d), C = Object.keys(GENTE).map(Number), j = C[s % C.length], ama = GENTE[j][0];
  if (ama === 'conch') B.ri = { d, j, t: 'conch', piu: 12 }; else { const L = Object.values(RICETTE).filter(R => sa(R.id) && (!R.pesce || Object.keys(S.fish || {}).length)), P = L.filter(R => genere({ t: 'piatto', r: R.id }) === ama), Q = P.length ? P : L, R = Q[(s >> 3) % Q.length]; B.ri = { d, j, t: 'piatto', r: R.id, piu: 8 + 5 * R.g }; } save(); return B.ri;
}
export const chiede = m => { const r = richiesta(); return !!r && m.t === r.t && (r.t === 'conch' || m.r === r.r); };
export const cercaTesto = r => `${casa(r.j).nome} cerca: ${r.t === 'conch' ? 'Braccialetto di conchiglie' : RICETTE[r.r].n}`;
export const accontenta = () => { stato().ri.ok = 1; S.n.richieste = (S.n.richieste || 0) + 1; save(); };

// ---------------------------------------------------------------- che cosa dicono: del pezzo che hanno davanti, mai una frase a caso
const NO = {
  piccolo: ['Questo pesce è ancora un bambino.', 'Piccolino. Aspetto quello grande.'], altro: ['Bello. Oggi però guardo e basta.', 'Ci penso e ripasso.', 'Cercavo un’altra cosa.', 'Non fa per me, ma complimenti.'],
};
const SI = {
  dolce: [['Buono il profumo. Lo provo.', 'Per la merenda va benissimo.', 'Un dolce alla settimana. Facciamo due.'], ['Questo non arriva a casa.', 'Il più bello del mercato. Mio.', 'Lo prendo prima che ci ripensi Matteo.', 'Se è buono la metà di com’è bello, torno.']],
  salato: [['Cena risolta.', 'Semplice, come piace a me.', 'Lo scaldo e sono a posto.'], ['Questo lo servo agli ospiti e dico che l’ho fatto io.', 'Chi l’ha cucinato? Bravissima.', 'Ho già fame. Incartalo piano.', 'Finalmente una cena seria.']],
  pesce: [['Stasera pesce.', 'Fresco è fresco. Preso.'], ['Che pezzo! Lo prendo subito.', 'Mai visto uno così bello sul banco.', 'Il mare oggi ti vuole bene.']],
  conch: [['Carino. Lo regalo.', 'Sta bene con tutto.'], ['Queste conchiglie sono splendide.', 'Lo metto subito.', 'Me lo invidieranno in tutta la via.']],
};
const ult = {}, pesca = (k, L) => { let i = random() * L.length | 0; if (L.length > 1 && i === ult[k]) i = (i + 1) % L.length; ult[k] = i; return L[i]; };
export const diceNo = m => { const q = m.t === 'pesce' && (m.q || 1) < 2 ? 'piccolo' : 'altro'; return pesca('no' + q, NO[q]); };
export const diceSi = m => { const g = genere(m), k = attira(m) > .7 ? 1 : 0; return pesca('si' + g + k, SI[g][k]); };
