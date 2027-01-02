// La versione di prova, per chi il gioco lo costruisce: tutto aperto, stelline che non finiscono, niente guida. Sta in una cartella a parte, con un diario suo: quello di Bea non lo tocca.
import { S, save, wipe, today } from './save.js';
import { VOCI } from './crescendo.js';
import { CAT, DOTE } from './catalogo.js';
import { nascita, villa } from './mobilia.js';
import { trasloca } from './ricette.js';
import { MONTAGNA } from './montagna.js';
import { ESCHE } from './esche.js';
import { DISCHI, SPARTITI } from './compra.js';
import { GUIDA } from './storia.js';
import { el, IC } from './ui.js';
import { guardia } from './guardia.js';
import { misura, nuda, righe } from './misura.js';
// che cosa c'è di caricato adesso: messo accanto alla misura, dice da dove viene il peso
const carico = g => { const M = n => Math.round(n / 1e6), F = (g.st.mo?.fini || []).filter(q => q.g), R = [...g.stanze || []].map(q => q[1]), m = g.st.r.info.memory; return `aperto da ${Math.round(performance.now() / 6e4)} min, stanze ${R.length} (${M(R.reduce((a, r) => a + (r.mole || 0), 0))}), dettagli ${M(F.reduce((a, q) => a + q.f.n, 0))}, nitidezza ${g.st.px.toFixed(2)}, disegni ${m.textures}, forme ${m.geometries}`; };
import { sfx } from './audio.js';
import { rinnova } from './sfide.js';
import { SEMI } from './semi.js';
const TANTE = 99999, ds = document.documentElement.dataset;
const scorte = () => { trasloca(); S.disp ||= {}; S.semi ||= {}; for (const k in SEMI) S.semi[k] = Math.max(S.semi[k] || 0, 12); S.esche ||= {}; S.food ||= {}; for (const [k, n] of [['frittata', 2], ['pizza', 1], ['torta', 1]]) S.disp[k] = Math.max(S.disp[k] || 0, n); suo(Object.keys(MONTAGNA).map(k => 'deco:' + k)); S.scat = 2; for (const k in ESCHE) S.esche[k] = Math.max(S.esche[k] || 0, 20); };
const suo = L => { for (const id of L) if (!S.own.includes(id)) S.own.push(id); };
// la cucina più bella, già montata nella stanza della cucina: così si provano tutti i piatti
const fornelli = () => { const V = S.villa; if (V?.lv !== 6 || !(V.box?.['spaziale:0'] > 0) || V.m.some(o => Math.abs(o[2] - 5.2) < 2.2 && Math.abs(o[3] + 1.9) < 1.4 && !o[5])) return; V.m.push(['spaziale', 0, 5.2, -1.95, 0, 0]); V.box['spaziale:0']--; };
// il diario già pieno: la villa con gli scatoloni di tutti i mobili, tutti i posti aperti, tre macchine, zaino grande e dispensa
export function riempi() {
  S.demo = 1; S.pts = S.tot = TANTE; S.sto = { g: GUIDA.length, n: 0, u: [], tot: GUIDA.length, ap: 1, f: {}, k: '' }; S.gg = { d: today(), n: 1 }; S.days = 1; S.ora = 230; S.seen.comandi = 1; S.citta = 2;
  S.ap = {}; for (const k in VOCI) S.ap[k] = 1;
  const V = S.villa = { ...nascita(), lv: 6, box: {} }; V.m = [['lettino', 0, -2.405, -1.475, 0, 0], ['cucinetta', 0, 2.285, -2.105, 0, 0], ['tondo', 0, 0, .65, 0, 0], ['sedia', 0, -.51, .65, 1.571, 0], ['sedia', 0, .51, .65, -1.571, 0], ['tinozza', 2, 2.365, 2.005, -1.571, 0], ['lampada', 2, -2.765, 2.265, 1.571, 0]]; const gia = new Set(DOTE.map(d => d[0])); for (const id in CAT) if (!gia.has(id)) V.box[id + ':0'] = 1;
  suo(['zaino:stelle', 'canna:mare', ...DISCHI.slice(0, 6).map(d => d.id), ...SPARTITI.slice(0, 6).map(d => d.id)]); scorte(); fornelli();
  S.auto = { own: { cinquecento: { v: 0, n: 1 }, vespa: { v: 0, n: 2 }, fuoristrada: { v: 0, n: 3 } }, on: 'cinquecento', p: null, bag: null, cl: 'sua', tr: [] };
}
// all'apertura: la prima volta riempie il diario, poi rabbocca soltanto
export function apri() { if (S.demo === 'bea') return; if (!S.demo) riempi(); else { for (const k in VOCI) S.ap[k] ||= 1; if (!(S.scat > 1)) scorte(); fornelli(); } save(true); }
export function setup(g) {
  g.on2(k => { if (k === 'spesa' && S.demo === 1 && S.pts < TANTE / 2) { S.pts = TANTE; g.ui.pts(S.pts); } });
  const riapri = () => { save(true); setTimeout(() => guardia.riapri(g.st.r), 600); };
  g.prova = () => {
    const b = el('div', 'imp'), P = g.ui.panel('Per provare', el('div', 'menu p-imposta'), { cls: 'menuf', wide: true }); P.body.firstElementChild.append(b);
    const riga = (n, V, sel, f, nota) => { const r = el('div', 'sce', '<span></span><div></div>'), d = r.querySelector('div'); r.querySelector('span').textContent = n; for (const [v, t] of V) { const q = el('button', v === sel ? 'sel' : '', t, () => { sfx.pop(); f(v, q, d); }); d.append(q); } if (nota) r.append(el('p', 'nota', nota)); b.append(r); }, scelto = (q, d) => { for (const o of d.children) o.classList.toggle('sel', o === q); };
    { /* la scatola nera, da fotografare: dove e quando il telefono ha chiuso il gioco da solo */ const L = guardia.storia.slice(-5).reverse(), due = n => String(n).padStart(2, '0'); if (L.length) { const r = el('div', 'sce', '<span></span>'); r.querySelector('span').textContent = 'Quando il gioco si è chiuso da solo'; for (const [v, f, dove, q, t, vera, dur, info, fatti] of L) { const d = new Date(t), p = el('p', 'nota'); p.textContent = `${due(d.getDate())}/${due(d.getMonth() + 1)} alle ${due(d.getHours())}:${due(d.getMinutes())}, ${f === 'apre' ? 'mentre si apriva' : dove}, grafica ${q || '?'}${dur ? `, dopo ${dur < 90 ? dur + ' secondi' : Math.round(dur / 60) + ' minuti'}` : ''}${vera ? '' : ' (forse chiuso a mano)'} · ${v}${info ? ' · ' + info : ''}${fatti ? ' · ' + fatti : ''}`; r.append(p); } b.append(r); } }
    { riga('La memoria del telefono', [[1, 'Misura adesso'], [2, 'Senza grafica']], -1, k => { save(true); const q = `${g.st.Q.name}, ${g.ride?.aereo ? 'in volo' : g.inside ? 'in una stanza' : 'in città'}; ${carico(g)}`; setTimeout(() => k === 2 ? nuda(g, q) : misura(q), 300); }, 'Dura mezzo minuto. Il gioco si chiude da solo una o due volte: è normale. Poi riaprilo e torna qui.'); const L = righe(); if (L.length) { const r = b.lastElementChild; for (const t of L) { const p = el('p', 'nota'); p.textContent = t; r.append(p); } } }
    riga('La casa di Bea', [1, 2, 3, 4, 5, 6].map(n => [n, String(n)]), villa().lv, (n, q, d) => { if (g.ride || g.act) return g.ui.toast('Prima finiamo qui', 'cuore'); if (n === villa().lv) return; scelto(q, d); villa().lv = n; if (g.inside) S.dove = 0; riapri(); g.ui.toast('Cambio la casa e riapro il gioco', 'casa'); }, 'Scegli la grandezza. Per vedere il cantiere, parti da una piccola e parla con Mastro Martello.');
    riga('L’orto', [1, 2, 3, 4, 5, 6].map(n => [n, String(n)]), g.orto?.stato.v || 1, (n, q, d) => { if (g.ride || g.act || !g.orto) return g.ui.toast('Prima finiamo qui', 'cuore'); scelto(q, d); g.orto.stato.v = n; save(); riapri(); g.ui.toast('Cambio l’orto e riapro il gioco', 'fiore'); }, 'Il 6 è la grande serra. Sta in giardino, a destra della casa.');
    riga('Le piante', [[1, 'Fai crescere tutto subito'], [2, 'Riempi l’orto']], -1, v => { const O = g.orto; if (!O) return; const t = Date.now() - 6e8, K = Object.keys(SEMI); for (const a of O.aiuole()) a.P.forEach((_, k) => { const i = a.da + k; if (v === 2 && !O.stato.p[i]) O.stato.p[i] = { s: K[(i * 7 + 3) % K.length], t: Date.now() }; if (O.stato.p[i]) O.stato.p[i].t = t; }); save(); O.pianta3(); g.ui.toast(v === 2 ? 'Orto pieno: vai a vederlo' : 'Tutto pronto da raccogliere', 'fiore'); });
    riga('Che ora è', [[230, 'Giorno'], [640, 'Tramonto'], [860, 'Notte'], [1130, 'Alba']], -1, (o, q, d) => { scelto(q, d); S.set.sky = ''; S.ora = o; g.lights?.(); save(); });
    riga('Le sfide sulla mappa', [[1, 'Dammene due nuove']], -1, () => { const F = S.sf; if (F) { F.o = []; F.r = {}; } rinnova(); g.emit('segnali'); save(); g.ui.toast('Due sfide nuove sulla mappa', 'stella'); });
    riga('Zainetto', [[1, 'Riempi piatti ed esche']], -1, () => { scorte(); save(); g.ui.toast('Tre piatti da cucinare e tutte le esche', 'zaino'); });
    riga('Il gioco', [[1, 'Tutto aperto'], ['bea', 'Dall’inizio, come Bea']], S.demo, v => { wipe(); if (v === 'bea') S.demo = 'bea'; else riempi(); riapri(); }, 'Ricomincia la prova. Il gioco di Bea non cambia.');
    b.append(el('p', 'nota', 'Versione di prova' + (ds.demo ? ' del ' + ds.demo : '')));
  };
}
export const tasto = { n: 'Per provare', ic: IC.ciak ? 'ciak' : 'stella', c: '#a9ecc6' };
