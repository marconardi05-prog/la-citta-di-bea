// Tre bancarelle con un'idea tutta loro: Cometa porta un pezzo raro al giorno, Bullone baratta, Nonna Lana lavora su misura.
import { S, save, today } from './save.js';
import { VOCIRARE, DICOMETA, DIBULLONE } from './rari.js';
import { figura, suTela } from './arreda.js';
import { scheda } from './bottega.js';
import { nelBox } from './mobilia.js';
import { RICETTE, sa, quanti, usa } from './ricette.js';
import { PESCI } from './giochi4.js';
import { MONTAGNA } from './montagna.js';
import { cesto, togli } from './merce.js';
import { disegna } from './mercevista.js';
import { ritrattoR } from './cucinare.js';
import { fotina } from './banco.js';
import { bea } from './disegno.js';
import { BASCO, COAT, LOOK0, POM, SCIARPE } from './figure.js';
import { indossa, addosso, mio, sumisura } from './compra.js';
import { fumetto } from './fumetti.js';
import { IC, el } from './ui.js';
import { sfx, seq } from './audio.js';
const semi = d => { let h = 23; for (const c of d) h = (h * 33 + c.charCodeAt(0)) % 99989; return h; }, avuti = () => S.rariok ||= [];
// ================================================================ COMETA: un pezzo al giorno. Quello che Bea ha segnato come desiderio resta da parte per lei
export function raro() {
  const d = today(), R = S.raro ||= {}; if (R.d === d) return R.ok ? null : R.k; const w = S.meta?.startsWith('art:') ? S.meta.split(':')[1] : ''; const L = DICOMETA.filter(k => !avuti().includes(k)), Q = L.length ? L : DICOMETA; R.k = DICOMETA.includes(w) ? w : Q[semi(d) % Q.length]; R.d = d; R.ok = 0; save(); return R.k;
}
export function cometa(g, a) { const k = raro(); if (k) scheda(g, k, 0, { banco: 1, preso: () => { S.raro.ok = 1; avuti().push(k); save(); setTimeout(() => fumetto(g, a, 'Trattalo bene. Domani ne porto un altro.', 4), 500); } }); }
// ================================================================ BULLONE: ogni giorno cerca due cose, e in cambio dà un pezzo che ha costruito lui
const PREMIO = 60, buono = m => m.t === 'pesce' ? m.i < 12 : 1;
export function baratto() {
  const d = today(), B = S.baratto ||= {}; if (B.d === d) return B.ok ? null : B; const s = semi(d + 'b'), pesci = Object.keys(S.fish || {}).map(Number).filter(i => i < 12), ric = Object.values(RICETTE).filter(R => sa(R.id)), mon = Object.keys(MONTAGNA);
  B.w = [s % 3 === 0 && pesci.length ? { t: 'pesce', i: pesci[(s >> 3) % pesci.length] } : { t: 'piatto', r: ric[(s >> 3) % ric.length].id }, s % 4 === 1 && cesto().some(m => m.t === 'conch') ? { t: 'conch' } : { t: 'ing', k: mon[(s >> 6) % mon.length] }]; const L = DIBULLONE.filter(k => !avuti().includes(k)); B.k = L.includes(B.k) ? B.k : L[s % (L.length || 1)] || ''; B.d = d; B.ok = 0; save(); return B;
}
const trova = w => w.t === 'ing' ? quanti(w.k) > 0 : cesto().find(m => m.t === w.t && buono(m) && (w.t === 'piatto' ? m.r === w.r : w.t === 'pesce' ? m.i === w.i : 1));
const nomeW = w => w.t === 'ing' ? MONTAGNA[w.k].n : w.t === 'conch' ? 'Braccialetto di conchiglie' : w.t === 'pesce' ? PESCI[w.i].n : RICETTE[w.r].n, doveW = w => w.t === 'ing' ? 'Da Nonno Vischio' : w.t === 'conch' ? 'Si fa alle Maldive' : w.t === 'pesce' ? 'Da pescare' : 'Da cucinare';
const fotoW = (g, w, px) => w.t === 'piatto' ? ritrattoR(g, w.r, px) : w.t === 'ing' ? fotina(g, 'ing:' + w.k + px, MONTAGNA[w.k].f, px) : fotina(g, 'bar:' + w.t + (w.i ?? '') + px, G => disegna(G, w.t === 'pesce' ? { t: 'pesce', i: w.i, cm: 30, q: 2 } : { t: 'conch', i: 1, q: 2, n: '' }), px);
export function bullone(g, a) {
  const B = baratto(); if (!B) return; const box = el('div', 'sca'), cella = (f, n, sotto, cl = '') => { const c = el('div', 'scc ' + cl), q = el('span', 'scf'); q.append(f); c.append(q, el('b', '', n), el('small', '', sotto)); return c; }, H = B.w.map(trova), ok = H.every(Boolean);
  const premio = B.k ? cella(suTela(figura(g, B.k, 0, 300), 150), VOCIRARE[B.k][0], VOCIRARE[B.k][4], 'pr') : cella(el('i', 'scs', IC.stella), `${PREMIO} stelline`, 'Gli hai già preso tutto il resto.', 'pr');
  box.append(...B.w.flatMap((w, i) => [...(i ? [el('i', 'scp', '+')] : []), cella(suTela(fotoW(g, w, 200), 110), nomeW(w), H[i] ? 'Ce l’hai' : doveW(w), H[i] ? 'si' : '')]), el('i', 'scp', IC.avanti), premio); const piede = el('div', 'scb'), b = el('button', 'bt' + (ok ? '' : ' lieve'), ok ? 'Scambia' : H.some(Boolean) ? 'Ti manca ' + nomeW(B.w[H.findIndex(x => !x)]).toLowerCase() : 'Ti mancano tutti e due'); b.disabled = !ok; piede.append(b);
  const w = el('div'); w.append(box, piede); const P = g.ui.panel('Il baratto di oggi', w, { wide: 1, cls: 'scw' });
  b.onclick = () => { if (b.disabled) return; b.disabled = true; B.w.forEach((q, i) => q.t === 'ing' ? usa(q.k) : togli(H[i])); B.ok = 1; S.n.baratti = (S.n.baratti || 0) + 1; if (B.k) { nelBox(B.k, 0, 1); S.n.mobili = (S.n.mobili || 0) + 1; avuti().push(B.k); g.emit('mobile', B.k); } save(true); seq([67, 72, 76, 79, 84], .08, .18); g.hero.joy = 2; g.pet.joy = 1.6; P.off(); a.salto = 1; if (B.k) g.ui.toast('È a casa, negli scatoloni', 'scatola', 3000); else g.gain(PREMIO, g.p.x, g.p.y + 1, g.p.z); g.emit('baratto', B.k); setTimeout(() => fumetto(g, a, B.k ? 'Affare fatto. Domani cerco altro.' : 'Il magazzino è vuoto. Ti pago in stelline.', 4), 400); };
}
// ================================================================ NONNA LANA: si sceglie che cosa e di che colori, e lei lo fa. Finisce nell'armadio, addosso a Bea
const FILATI = [['Fragola', 'e8404c'], ['Pesca', 'ff8a5a'], ['Limone', 'ffd23f'], ['Prato', '5fbf5a'], ['Bosco', '2f8f68'], ['Laguna', '2fb8b8'], ['Cielo', '6fb8f5'], ['Notte', '3a4fb0'], ['Glicine', 'a98af0'], ['Rosa', 'ff8fb4'], ['Panna', 'fff4e2'], ['Cioccolato', '8a5238']], COSTO = { lana: 40, pom: 45 };
export function lana(g, a) {
  let t = 'lana', c = [9, 10]; const l = { ...LOOK0, ...(S.look || {}) }, q = COAT[l.coat] || COAT.panna, box = el('div', 'lan'), k = document.createElement('canvas'), D = el('div', 'lad'), F = el('nav', 'apfi'); k.width = 480; k.height = 480; k.className = 'lak'; box.append(k, D); const P = g.ui.panel('Lana fatta a mano', box, { wide: 1, cls: 'law' });
  const id = () => `m-${FILATI[c[0]][1]}-${FILATI[c[1]][1]}`, art = () => sumisura(t, id(), `${t === 'pom' ? 'Berretto' : 'Sciarpa'} ${FILATI[c[0]][0].toLowerCase()} e ${FILATI[c[1]][0].toLowerCase()}`);
  const ritrai = () => { const x = k.getContext('2d'), v = { coat: q[0], coat2: q[1] }; x.clearRect(0, 0, 480, 480); if (t === 'pom') bea(x, 240, 700, 284, { ...v, pom: POM[id()], sciarpona: SCIARPE[l.sciarpa] }); else bea(x, 240, 700, 340, { ...v, hat: (BASCO[l.basco] || BASCO.rosso)[0], pom: l.testa === 'pom' ? POM[l.pom] : null, sciarpona: SCIARPE[id()] }); };
  function scrivi() {
    D.replaceChildren(F); F.replaceChildren(...[['lana', 'Sciarpa'], ['pom', 'Berretto']].map(([n, s]) => el('button', n === t ? 'sel' : '', s, () => { t = n; sfx.tick(); scrivi(); }))); [t === 'pom' ? 'Berretto' : 'Colore', t === 'pom' ? 'Risvolto e pompon' : 'Righe'].forEach((s, i) => { const r = el('div', 'vzco'); FILATI.forEach(([n, h], j) => { const b = el('button', j === c[i] ? 'on' : '', '', () => { c[i] = j; sfx.pop(); scrivi(); }); b.style.background = '#' + h; b.setAttribute('aria-label', `${s}: ${n}`); r.append(b); }); D.append(el('h3', '', s), r); });
    const A = art(), ho = mio(A.id), su = ho && addosso(A), b = el('button', 'bt', su ? 'L’hai addosso' : ho ? 'Indossa' : `Falla così per ${COSTO[t]} ${IC.stella}`.replace('Falla', t === 'pom' ? 'Fallo' : 'Falla')); b.disabled = su; b.onclick = () => {
      if (!ho && !g.spendi(COSTO[t], A.id)) { sfx.no(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return g.ui.toast(`Ti mancano ${COSTO[t] - S.pts} stelline`, 'stella'); } if (!ho) { S.own.push(A.id); S.n.sumisura = (S.n.sumisura || 0) + 1; g.emit('compra', A.id); } if (!addosso(A)) indossa(g, A); save(true); seq([72, 76, 79, 84], .08, .16); g.hero.joy = 2; P.off(); a.salto = 1; if (!ho) setTimeout(() => fumetto(g, a, ['Ti sta d’incanto.', 'Ecco qua. Tiene caldo anche ai pensieri.', 'Così, fatta così, ce l’hai solo tu.'][(S.n.sumisura - 1) % 3], 4), 500);
    }; D.append(b); ritrai();
  }
  scrivi();
}
