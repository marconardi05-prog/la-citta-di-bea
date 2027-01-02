// Le macchine di Bea: quali ha, di che colore, quale sta usando, quanto costano e quanto ci sta nel bagagliaio.
// Niente disegno qui: lo leggono l'Officina, la strada, lo zainetto e le missioni.
import { S, save } from './save.js';
// p: stelline · vel, erba: da 1 a 5, per la scheda · posti: caselle del bagagliaio
export const PARCO = {
  vespa: { n: 'Vespa col sidecar', p: 900, d: 'Due ruote per te, il sidecar per la tartarughina.', vel: 2, erba: 2, posti: 4 },
  cinquecento: { n: '500 d’epoca', p: 1300, d: 'Piccola, tonda e col tettuccio aperto. Ci si parcheggia dappertutto.', vel: 2, erba: 2, posti: 6 },
  maggiolino: { n: 'Maggiolino decappottabile', p: 1700, d: 'La capote si abbassa e il bagagliaio sta davanti.', vel: 3, erba: 3, posti: 8 },
  fuoristrada: { n: 'Fuoristrada', p: 2200, d: 'Gli sci sul tetto e le gomme alte: sul prato va come sulla strada.', vel: 3, erba: 5, posti: 12 },
  pulmino: { n: 'Pulmino delle vacanze', p: 2800, d: 'Tendine, tavola da surf e il bagagliaio più grande di tutti.', vel: 2, erba: 3, posti: 20 },
  spider: { n: 'Spider', p: 3800, d: 'Bassa, lucida e senza tetto. È la più veloce.', vel: 5, erba: 1, posti: 4 },
  americana: { n: 'Cabrio americana', p: 5000, d: 'Pinne, cromature e un divano al posto dei sedili.', vel: 4, erba: 2, posti: 14 },
  carrozza: { n: 'Carrozza di zucca', p: 8000, d: 'Va senza cavalli e lascia una scia di stelline.', vel: 3, erba: 5, posti: 10 },
};
export const ORDINE = Object.keys(PARCO);
// le trombe: ogni macchina ha la sua, le altre si montano in Officina
export const TROMBE = { sua: { n: 'Quello di serie', p: 0 }, papera: { n: 'La papera', p: 25 }, bicicletta: { n: 'Il campanello', p: 25 }, treno: { n: 'Il treno', p: 40 }, nave: { n: 'La nave', p: 40 }, marcetta: { n: 'La marcetta', p: 60 }, valzer: { n: 'Il valzer', p: 60 } };
export const auto = () => S.auto, mie = () => ORDINE.filter(k => S.auto?.own?.[k]), mia = k => S.auto?.own?.[k] || null, inUso = () => S.auto?.on && mia(S.auto.on) ? { id: S.auto.on, ...mia(S.auto.on) } : null;
// la prima volta si apre il suo garage; la targa porta il numero di quante ne ha
export function compra(k, v) { const A = S.auto ||= { own: {}, on: null, p: null, bag: null, cl: 'sua', tr: [] }; A.own[k] = { v, n: Object.keys(A.own).length + 1 }; A.on = k; A.p = null; A.fi = 1; S.n.auto = (S.n.auto || 0) + 1; save(true); return A.own[k]; }
export function usa(k) { if (!mia(k)) return false; S.auto.on = k; S.auto.p = null; save(); return true; }
export function vernicia(k, v) { if (mia(k)) { mia(k).v = v; save(); } }
export const VERNICE = 40;
// ---------------------------------------------------------------- il bagagliaio: le stesse caselle dello zainetto, e resta pieno anche cambiando macchina
export const bag = () => (S.auto.bag ||= { m: [], disp: {}, food: {}, esche: {} });
export const capienza = () => S.auto?.on ? PARCO[S.auto.on].posti : 0;
