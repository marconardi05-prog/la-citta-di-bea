// Solo nella versione di prova: quanta memoria resta libera su questo telefono. Si riempie a piccoli passi, segnando ogni passo, finché il telefono chiude la pagina;
// alla riapertura si rifà da soli la stessa cosa a città spenta. La differenza fra le due è quanto pesa il gioco, davvero.
import { guardia } from './guardia.js';
const K = 'bea-prova-misura', PASSO = 16, CIMA = 4096, leggi = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } }, scrivi = m => { try { localStorage.setItem(K, JSON.stringify(m)); } catch { /* pazienza */ } };
const nap = ms => new Promise(r => setTimeout(r, ms)), chiudi = m => { (m.R ||= []).push([m.f, m.n || 0, m.q || '', m.t, m.fine ? 1 : 0]); if (m.R.length > 8) m.R.shift(); m.f = ''; m.n = 0; m.fine = 0; };
let casse = []; // tengono occupata la memoria
async function riempi(m, dillo) {
  let s = 2463534242; while (m.n < (m.cima || CIMA)) { const a = new Uint32Array(PASSO << 18); for (let i = 0; i < a.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; a[i] = s; } /* numeri a caso: se no il telefono li schiaccia */ casse.push(a); m.n += PASSO; scrivi(m); dillo(m.n); await nap(90); }
  m.fine = 1; casse = []; chiudi(m); scrivi(m);
}
const scritta = () => { const v = document.createElement('div'); v.className = 'riapro'; document.body.append(v); return t => { v.textContent = t; }; };
// dal menu: prima con la città accesa
export async function misura(q) { const m = leggi(); Object.assign(m, { f: 'gioco', n: 0, q, t: Date.now() }); scrivi(m); guardia.pace(); const d = scritta(); d('Misuro la memoria. Il gioco si chiude da solo: è normale'); await nap(1600); try { await riempi(m, n => { if (!(n % 128)) d(`Misuro la memoria: ${n}. Il gioco si chiude da solo: è normale`); }); } catch { chiudi(m); } m.f = 'vuota'; m.pronta = 1; scrivi(m); location.reload(); }
// la stessa misura, ma dopo aver spento la grafica: la città resta nella pagina, la scheda grafica si svuota. Così si sa quale delle due pesa di più
export async function nuda(g, q) {
  const m = leggi(); Object.assign(m, { f: 'nuda', n: 0, q, t: Date.now() }); scrivi(m); guardia.pace(); g.modal++; const d = scritta(); d('Spengo la grafica e misuro. Il gioco si chiude da solo: è normale'); await nap(900); guardia.chiude = 1; /* il gioco si ferma qui: la perdita della grafica è voluta */ const r = g.st.r;
  /* le si chiude la finestra e si tiene tutto il resto */ try { r.getContext().getExtension('WEBGL_lose_context')?.loseContext(); r.domElement.width = r.domElement.height = 1; } catch { /* pazienza */ } await nap(3000); try { await riempi(m, () => { }); } catch { chiudi(m); scrivi(m); } location.reload();
}
// all'apertura: se la misura è a metà si continua. Dice se bisogna fermarsi qui
export async function ripresa() {
  const m = leggi(); if (!m.f) return; if (m.f === 'gioco') { chiudi(m); m.f = 'vuota'; m.pronta = 1; } if (!m.pronta) { chiudi(m); scrivi(m); return; } m.pronta = 0; m.n = 0; m.q = ''; m.t = Date.now(); scrivi(m);
  const d = scritta(); d('Ancora un momento: misuro la memoria a gioco spento'); await nap(900); try { await riempi(m, () => { }); } catch { chiudi(m); scrivi(m); } location.reload(); await nap(1e9);
}
export const righe = () => (leggi().R || []).slice(-6).reverse().map(([f, n, q, t, fine]) => { const d = new Date(t), due = v => String(v).padStart(2, '0'); return `${due(d.getHours())}:${due(d.getMinutes())}, ${f === 'vuota' ? 'a gioco spento' : f === 'nuda' ? 'a grafica spenta' : 'giocando' + (q ? ' (' + q + ')' : '')}: liberi ${n} MB${fine ? ' o più' : ''}`; });
