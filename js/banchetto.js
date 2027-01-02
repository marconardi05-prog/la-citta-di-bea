// Il banco di Bea: che cosa c'è sopra, quanto costa, a chi piace, che cosa si vende mentre lei è altrove. Niente disegno qui.
import { S, save, today } from './save.js';
import { PESCI } from './giochi4.js';
import { RICETTE, sa, ricco } from './ricette.js';
import { casa } from './vicini.js';
import { FATTI } from './creazioni.js';
import { SEMI } from './semi.js';
import { aperto } from './crescendo.js';
import { Con, con } from './nomi.js';
export const POSTI_BANCO = 8;
const { max, min, round, random } = Math, DOLCI = new Set(['macedonia', 'cioccolata', 'biscotti', 'torta', 'frullato', 'pancake', 'crostata', 'tortona', 'souffle', 'castello', 'cometa', 'luna', 'galassia']);
// L: le cose sul banco · inc: le stelline che Matteo tiene da parte · g: fino a quando si è già contato
export const stato = () => S.banco ||= { L: [], inc: 0, g: 0 };
export const siVende = m => m.t === 'piatto' || m.t === 'conch' || m.t === 'fatto' || m.t === 'orto' || m.t === 'pesce' && m.i < 12;
export const nomeDi = m => m.t === 'pesce' ? PESCI[m.i].n : m.t === 'conch' ? 'Braccialetto di conchiglie' : m.t === 'fatto' ? FATTI[m.k].n : m.t === 'orto' ? SEMI[m.k].u : m.n;
export const genere = m => m.t === 'piatto' ? m.r === 'pesce' || m.r === 'zuppapesce' ? 'pesce' : DOLCI.has(m.r) ? 'dolce' : 'salato' : m.t === 'fatto' ? FATTI[m.k].a : m.t === 'orto' ? SEMI[m.k].a : m.t;
export const prezzo = m => max(1, m.v || 2);
// chi passa dal mercato, che cosa gli piace e quanto è difficile da accontentare
export const GENTE = { 0: ['dolce', 0], 3: ['salato', 0], 4: ['conch', 0], 5: ['fiori', 0], 7: ['salato', 1], 8: ['dolce', 0], 9: ['dolce', 0], 10: ['fiori', 1], 14: ['pesce', 0], 18: ['salato', 0], 19: ['dolce', 0] };
// quanto attira, da 0 a 1: un piatto quando è ricco e decorato, un pesce quando è grande
const attira = m => m.t === 'piatto' ? .35 + .65 * ricco(m) : m.t === 'fatto' ? [.3, .4, .6, .9][m.q] : m.t === 'orto' ? (SEMI[m.k].raro ? 1 : .62) : m.t === 'pesce' ? [.05, .15, .55, 1][m.q || 1] : .6;
// quanto gli va: conta quello che gli piace e quanto la cosa è bella
export const voglia = (m, j) => { const [ama, fine] = GENTE[j]; return min(.98, max(.03, .18 + .62 * attira(m) + (genere(m) === ama ? .24 : -.06) - (fine && attira(m) < .7 ? .22 : 0))); };
export const bella = m => attira(m) > .7;
export const mancia = (m, j) => attira(m) > .7 && genere(m) === GENTE[j][0] ? max(1, round(prezzo(m) * .2)) : 0;

// ---------------------------------------------------------------- vendere
export function vendi(m, piu = 0, chi = '') { const B = stato(), i = B.L.indexOf(m); if (i < 0) return 0; B.L.splice(i, 1); const p = prezzo(m) + piu; B.inc += p; (B.vd ||= []).push(nomeDi(m) + (chi && ' ' + con('a', chi))); S.n.venduti = (S.n.venduti || 0) + 1; save(); return p; }
// mentre Bea è lontana (o il gioco è chiuso) il tempo passa lo stesso: le cose belle vanno via in pochi minuti, le altre con calma
export function passa(ora = Date.now() / 1000) { const B = stato(); if (!B.g || ora < B.g) { B.g = ora; return []; } const dt = ora - B.g; if (dt < 5) return []; B.g = ora; const V = []; for (const m of [...B.L]) { /* quello che qualcuno cercava va via per primo, e al suo prezzo */ const r = richiesta(), sua = r && chiede(m); if (random() < 1 - Math.exp(-dt / 60 / (sua ? 2 : 24 - 18 * attira(m)))) { vendi(m, sua ? r.piu : 0, sua ? casa(r.j).nome : ''); if (sua) accontenta(); V.push(sua ? r.j : null); } } return V; }
export const adesso = () => { stato().g = Date.now() / 1000; };

// ---------------------------------------------------------------- chi cerca che cosa: una persona alla volta vuole proprio quello, e lo paga di più. Accontentata lei, dopo un po' ne arriva un'altra (fino a quattro al giorno)
const TANTE = 4, PAUSA = 480, semi = d => { let h = 11; for (const c of d) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; }, uguali = (a, b) => a.t === b.t && (a.t === 'piatto' ? a.r === b.r : a.t !== 'fatto' || a.k === b.k);
export function richiesta() {
  const B = stato(), d = today(), ora = Date.now() / 1000, R = B.ri?.d === d ? B.ri : null; if (R && !R.ok) return R; if (R && ((R.n || 1) >= TANTE || ora < R.ok + PAUSA)) return null;
  const n = R ? (R.n || 1) + 1 : 1, s = semi(d + (n > 1 ? n : '')), C = Object.keys(GENTE).map(Number).filter(j => j !== R?.j), j = C[s % C.length], mare = aperto('maldive'), ama = GENTE[j][0] === 'conch' && !mare ? 'fiori' : GENTE[j][0];
  // solo cose che può fare davvero, oggi: i piatti della sua cucina, quello che si fa nei giochi, i braccialetti se le Maldive sono aperte
  const L = [...Object.values(RICETTE).filter(R => sa(R.id) && (!R.pesce || Object.keys(S.fish || {}).length)).map(R => ({ t: 'piatto', r: R.id, piu: 8 + 5 * R.g })), ...Object.keys(FATTI).map(k => ({ t: 'fatto', k, piu: 10 })), ...(mare ? [{ t: 'conch', piu: 12 }] : [])].filter(q => !R || !uguali(q, R)), P = L.filter(q => genere(q) === ama), Q = P.length ? P : L;
  B.ri = { d, n, j, ...Q[(s >> 3) % Q.length] }; save(); return B.ri;
}
export const chiede = m => { const r = richiesta(); return !!r && uguali(m, r); };
export const nomeR = r => r.t === 'conch' ? 'Braccialetto di conchiglie' : r.t === 'fatto' ? FATTI[r.k].n : RICETTE[r.r].n;
export const doveR = r => r.t === 'conch' ? 'Si fa alle Maldive.' : r.t === 'fatto' ? `Si fa ${FATTI[r.k].dove}: «${FATTI[r.k].az}».` : 'Si cucina a casa tua.';
export const cercaTesto = r => `${Con('', casa(r.j).nome)} cerca: ${nomeR(r)}`;
export const perChi = r => 'per ' + con('', casa(r.j).nome), PerChi = r => 'P' + perChi(r).slice(1);
export const accontenta = () => { stato().ri.ok = Date.now() / 1000; S.n.richieste = (S.n.richieste || 0) + 1; save(); };

// ---------------------------------------------------------------- che cosa dicono: del pezzo che hanno davanti, mai una frase a caso
const NO = {
  piccolo: ['Questo pesce è ancora un bambino.', 'Piccolino. Aspetto quello grande.'], altro: ['Bello. Oggi però guardo e basta.', 'Ci penso e ripasso.', 'Cercavo un’altra cosa.', 'Non fa per me, ma complimenti.'],
};
const SI = {
  dolce: [['Buono il profumo. Lo provo.', 'Per la merenda va benissimo.', 'Un dolce alla settimana. Facciamo due.'], ['Questo non arriva a casa.', 'Il più bello del mercato. Mio.', 'Lo prendo prima che ci ripensi Matteo.', 'Se è buono la metà di com’è bello, torno.']],
  salato: [['Cena risolta.', 'Semplice, come piace a me.', 'Lo scaldo e sono a posto.'], ['Questo lo servo agli ospiti e dico che l’ho fatto io.', 'Chi l’ha cucinato? Bravissima.', 'Ho già fame. Incartalo piano.', 'Finalmente una cena seria.']],
  pesce: [['Stasera pesce.', 'Fresco è fresco. Preso.'], ['Che pezzo! Lo prendo subito.', 'Mai visto uno così bello sul banco.', 'Il mare oggi ti vuole bene.']],
  fiori: [['Li metto sul tavolo.', 'Freschi. Presi.'], ['Che mazzo! Chi l’ha fatto ha occhio.', 'Li metto alla finestra, così li vedono tutti.', 'Bellissimi. Arrivo a casa e cerco un vaso.']],
  conch: [['Carino. Lo regalo.', 'Sta bene con tutto.'], ['Queste conchiglie sono splendide.', 'Lo metto subito.', 'Me lo invidieranno in tutta la via.']],
};
const ult = {}, pesca = (k, L) => { let i = random() * L.length | 0; if (L.length > 1 && i === ult[k]) i = (i + 1) % L.length; ult[k] = i; return L[i]; };
export const diceNo = m => { const q = m.t === 'pesce' && (m.q || 1) < 2 ? 'piccolo' : 'altro'; return pesca('no' + q, NO[q]); };
export const diceSi = m => { const g = genere(m), k = attira(m) > .7 ? 1 : 0; return pesca('si' + g + k, SI[g][k]); };
