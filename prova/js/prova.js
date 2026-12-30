// Prima di comprare si prova: otto note sotto lo strumento, qualche battuta di un disco.
import { mood } from './audio.js';
import { suona, prepara, TIENE } from './strumenti.js';
import { Orchestra, accompagna, melodia, notte } from './orchestra.js';
import { nomeNota } from './canzoni.js';
import { el, IC } from './ui.js';
const SCALA = [60, 62, 64, 65, 67, 69, 71, 72], OTT = { chitarra: -12, xilofono: 12, sax: -12 }, TINTE = ['#ff6f86', '#ff9f43', '#f2cf2a', '#7fd04f', '#3fc4c4', '#7f8cff', '#d97be0', '#ff6f86'], PELLI = [['cassa', 'Cassa'], ['rullante', 'Rullante'], ['tom', 'Tom'], ['timpano', 'Timpano'], ['charleston', 'Charleston'], ['piatto', 'Piatto']];
export const SIPROVA = new Set(['piano', 'coda', 'tastiera', 'xilofono', 'arpa', 'chitarra', 'violino', 'sax', 'microfono', 'batteria']);
// una fila di tasti colorati da toccare (anche facendoci scorrere il dito)
export function tastierina(id) {
  const b = el('div', 'prov'), P = id === 'batteria' ? PELLI : SCALA.map(n => [n + (OTT[id] || 0), nomeNota(n)]), dita = new Map(); prepara(id, P.map(q => q[0]));
  P.forEach(([n, t], i) => { const q = el('button', '', t); q.n = n; q.style.setProperty('--c', TINTE[i]); b.append(q); });
  const giu = (p, x, y) => { const q = document.elementFromPoint(x, y)?.closest?.('.prov button'), v = dita.get(p); if (v?.q === q) return; v?.q?.classList.remove('giu'); v?.s?.via?.(); if (!q || q.parentNode !== b) return dita.set(p, {}); q.classList.add('giu'); dita.set(p, { q, s: suona(id, q.n, { v: .5, dur: TIENE.has(id) ? 2.6 : undefined }) }); }, su = p => { const v = dita.get(p); v?.q?.classList.remove('giu'); v?.s?.via?.(); dita.delete(p); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); giu(e.pointerId, e.clientX, e.clientY); }); b.addEventListener('pointermove', e => { if (dita.has(e.pointerId)) giu(e.pointerId, e.clientX, e.clientY); }); for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, e => su(e.pointerId));
  b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && e.target.n) { e.preventDefault(); suona(id, e.target.n, { v: .5, dur: .6 }); } }); return b;
}
// l'assaggio di un disco o di uno spartito: un tasto che suona e si ferma, e tace da solo quando si chiude la carta
export function assaggio(fai, t = 'Ascolta') {
  let o = null, r = 0; const muto = () => { }, b = el('button', 'aplt asc', '', () => o ? basta() : va()), scrivi = () => { b.innerHTML = (o ? IC.chiudi : IC.nota) + `<span>${o ? 'Ferma' : t}</span>`; };
  const basta = () => { if (!o) return; const q = o; o = null; clearInterval(r); q.via(.3); if (mood.brano === muto) mood.brano = null; scrivi(); };
  const va = () => { if (mood.brano) return; const X = fai(); notte(X.E); mood.brano = muto; o = new Orchestra(X.E, X.q, { vol: 2.1, giri: 1, durata: X.durata, fine: () => basta() }); r = setInterval(() => { if (!b.isConnected) return basta(); o?.tick(); }, 30); scrivi(); };
  scrivi(); return b;
}
export const pagina = c => ({ E: [...accompagna(c, { acc: 'archi', tamburi: 0 }), ...melodia(c, 'piano', { v: .28 })].sort((a, b) => a[0] - b[0]), q: c.q, durata: c.m.reduce((s, n) => s + n[1], 0) + 1 });
