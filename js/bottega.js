// Le vetrine: tutto quello che vende un banco, in un pannello solo, dal meno caro al più caro. Si tocca una cosa, si sceglie il colore, si compra.
// I mobili vanno a casa: in «Arreda» sono i primi della fila; se le stelline non bastano, quella cosa può diventare la sua voglia.
import { MERCE, mio, figurina, leggi, Giostrina, indossa, addosso } from './compra.js';
import { perTarta, arrivato } from './cura.js';
import { CAT, CATEG, varianti, mischia } from './catalogo.js';
import { pallini } from './tinte.js';
import { figura, suTela, modello, occhiata } from './arreda.js';
import { villa, arriva, possiede } from './mobilia.js';
import { diChi, SIGNS } from './house.js';
import { S, save, today } from './save.js';
import { RICETTE, NOMEG, cucinaF, mioGrado, riponi, quanti } from './ricette.js';
import { ING } from './dispensa.js';
import { cistaCibo, cistaEsca } from './merce.js';
import { ESCHE, PESCHERIA, prendi } from './esche.js';
import { fotina, intera } from './banco.js';
import { fotoScatola } from './cucinare.js';
import { el, IC } from './ui.js';
import { sfx, seq } from './audio.js';
import { SIPROVA, tastierina, assaggio, pagina } from './prova.js';
import { inciso } from './dischi.js';
import { SEMI, tempo } from './semi.js';
import { bustina } from './piante3.js';
const $ = q => document.querySelector(q), semi = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0;
// ---------------------------------------------------------------- la merce
const PER = {}, mobili = k => PER[k] ||= Object.values(CAT).filter(a => a.k === k && a.p > 0).sort((a, b) => a.p - b.p);
const DOVE = { disco: 'Lo ascolti a casa, con un giradischi', storia: 'È a casa, fra i tuoi libri', spartito: 'Lo trovi tra le canzoni dei tuoi strumenti' };
const CAPI = /^(zaino|basco|cappotto|spilla|pom|lana|tarta|scia|guscio)$/, ci = a => (a.liv || 1) <= villa().lv;
// ogni giorno, in ogni banco, una cosa costa un quarto di meno
let OC = {}, od = ''; export const occasione = k => { const d = today() + villa().lv; if (od !== d) { od = d; OC = {}; } if (OC[k] === undefined) { const L = mobili(k).filter(a => a.p >= 20 && ci(a)); OC[k] = L.length < 4 ? null : L[semi(today() + '/' + k) % L.length].id; } return OC[k]; };
export const prezzoDi = a => a.id && occasione(a.k) === a.id ? Math.round(a.p * .75) : a.p;
// le linguette: prima tutto insieme, poi per genere. Con poche cose non servono
const cucinaDi = k => [...Object.values(RICETTE).filter(R => R.p && R.b === k && R.g <= mioGrado()).sort((a, b) => a.p - b.p).map(R => ({ id: 'scat:' + R.id, t: 'scat', k: R.id, n: R.n, d: 'Nella scatola c’è già tutto. Si cucina a casa, ai fornelli.', p: R.p, g: R.g })), ...Object.entries(ING).filter(([, a]) => a.mon && a.b === k).map(([i, a]) => ({ id: 'deco:' + i, t: 'deco', k: i, n: a.n, d: a.d, p: a.p }))];
// le bustine dei semi, dal Fioraio: più l'orto è grande, più ce n'è
const bustine = () => Object.entries(SEMI).filter(([, s]) => s.lv <= (S.orto?.v || 1)).map(([i, s]) => ({ id: 'seme:' + i, t: 'seme', k: i, n: s.n, d: `Pronto in ${tempo(s.m * 60)}. Se ne ${s.q > 1 ? 'raccolgono ' + s.q : 'raccoglie 1'}, da ${s.v} stelline${s.q > 1 ? ' l’uno' : ''}.`, p: s.p }));
function generi(k) {
  const M0 = mobili(k).filter(ci) /* quelli per una casa più grande arrivano quando la casa è cresciuta */, AR = M0.filter(a => a.az === 'guardaroba').sort((a, b) => a.p - b.p), M = M0.filter(a => !a.scatto && (AR.length < 3 || a.az !== 'guardaroba')), T = [...(k === 1 ? bustine() : []), ...cucinaDi(k), ...(k === 'tempesta' ? PESCHERIA : MERCE[k] || [])], L = [], dai = (id, n, q) => q.length && L.push([id, n, q]), R = CATEG.slice(1).map(([c, n]) => [c, n, M.filter(a => a.r === c)]), G = R.filter(q => q[2].length > 4), P = R.filter(q => q[2].length < 5).flatMap(q => q[2]);
  dai('semi', 'Semi', T.filter(a => a.t === 'seme')); dai('gnam', 'Da mangiare', T.filter(a => a.t === 'cibo')); dai('scat', 'Da cucinare a casa', T.filter(a => a.t === 'scat')); dai('deco', 'Per decorare', T.filter(a => a.t === 'deco')); dai('esche', 'Esche', T.filter(a => a.t === 'esca')); dai('canne', 'Canne', T.filter(a => a.t === 'canna')); dai('gusci', 'Gusci', T.filter(a => a.t === 'guscio')); dai('capi', k === 'guscio' ? 'Accessori' : 'Da indossare', T.filter(a => CAPI.test(a.t) && a.t !== 'zaino' && a.t !== 'guscio')); if (AR.length > 2) dai('armadi', 'Armadi', AR); dai('zaini', 'Zainetti', T.filter(a => a.t === 'zaino')); dai('foto', 'Foto e cornici', [...T.filter(a => a.t === 'foto'), ...M0.filter(a => a.scatto)]); dai('storie', 'Storie', T.filter(a => a.t === 'storia')); if (k === 13) { const s = G.findIndex(q => q[0] === 'musica'); if (s >= 0) dai('musica', 'Strumenti', G.splice(s, 1)[0][2]); } dai('dischi', 'Dischi', T.filter(a => a.t === 'disco')); dai('fogli', 'Spartiti', T.filter(a => a.t === 'spartito')); for (const q of G) dai(...q); dai('casa', G.length ? 'Altro per la casa' : 'Per la casa', P);
  const tutto = L.flatMap(q => q[2]); return L.length < 2 ? [['tutto', '', tutto]] : tutto.length > 26 || L.length > 4 ? [['tutto', 'Tutto', tutto], ...L] : Object.assign(L, { capi: 1 }); /* poche cose: una pagina sola, ogni gruppo col suo titolo; tante: le linguette */
}
// una figura per volta, e solo di quello che si vede
class Coda { constructor(radice) { this.L = []; this.o = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { this.o.unobserve(e.target); this.L.push(e.target); this.va(); } }, { root: radice, rootMargin: '160px' }); } metti(f, fai) { f.fai = fai; this.o.observe(f); } va() { if (this.on) return; this.on = 1; const passo = () => { const t = performance.now(); while (this.L.length && performance.now() - t < 7) { const f = this.L.shift(); if (f.isConnected) f.append(f.fai()); } if (this.L.length) requestAnimationFrame(passo); else this.on = 0; }; requestAnimationFrame(passo); } via() { this.o.disconnect(); this.L.length = 0; } }

export function bottega(g, k, titolo, nota) {
  if (k === 18) return g.autosalone();
  const ui = g.ui, box = el('div', 'apel'), fil = el('div', 'apfi'), gr = el('div', 'apgr vzgr'), GE = generi(k), P = ui.panel(titolo || SIGNS[k], box, { cls: 'apli', wide: 1, close: () => coda.via() }), borsa = el('span', 'chip borsa', IC.stella + '<b></b>'), carte = []; P.el.querySelector('header').insertBefore(borsa, P.el.querySelector('header .tondo')); const coda = new Coda(P.body); let ge = GE[0][0];
  let voglia = ''; const conta = () => { voglia = S.meta?.startsWith('art:') ? S.meta.split(':')[1] : ''; borsa.querySelector('b').textContent = S.pts; for (const c of carte) c.agg(); }; conta();
  function carta(a) {
    const mob = !a.t || CAT[a.id] === a, q = el('button', 'apvo vz'), f = el('div', 'apfo mag'), b = el('b'), s = el('span'); b.textContent = a.n; q.append(f, b); if (a.t === 'esca' || a.t === 'canna' || a.t === 'foto' || a.t === 'seme') q.append(el('small', 'vzd', a.t === 'seme' ? 'Cresce in ' + tempo(SEMI[a.k].m * 60) : a.d)); q.append(s); const figura1 = () => mob ? suTela(figura(g, a.id, colore(a), 220), 110) : a.t === 'scat' ? fotoScatola(g, a.k) : a.t === 'deco' ? fotina(g, 'ing:' + a.k + 200, G => intera(G, a.k), 200) : a.t === 'esca' || a.t === 'canna' || a.t === 'foto' ? fotina(g, a.id + 200, a.f, 200) : a.t === 'seme' ? fotina(g, 'seme:' + a.k + 200, G => bustina(G, a.k, SEMI[a.k]), 200) : figurina(g, a); coda.metti(f, figura1); if (mob && occasione(k) === a.id) q.append(el('i', 'vzoc', 'Solo oggi'));
    q.agg = () => {
      const ho = !mob && a.t !== 'cibo' && a.t !== 'scat' && a.t !== 'esca' && a.t !== 'seme' && mio(a.id), p = prezzoDi(a), n = mob ? possiede(a.id) : a.t === 'cibo' ? S.food[a.k] || 0 : a.t === 'scat' ? quanti(a.k) : a.t === 'esca' ? S.esche?.[a.k] || 0 : a.t === 'seme' ? S.semi?.[a.k] || 0 : 0; q.classList.toggle('sip', !ho && S.pts >= p && (!mob || ci(a)) && !alta(a)); q.classList.toggle('me', mob && voglia === a.id); q.classList.toggle('tua', ho);
      s.innerHTML = ho ? { storia: 'Leggi', disco: 'È tuo', spartito: 'È tuo', deco: 'È tua', canna: 'È tua', foto: 'È tua' }[a.t] || 'È tuo' : mob && p < a.p ? `${IC.stella}<s>${a.p}</s>${p}` : IC.stella + p; let e = q.querySelector('.vzn'); if (n && !e) q.append(e = el('em', 'vzn')); if (e) { e.innerHTML = n > 1 ? '×' + n : IC.ok; e.hidden = !n; } /* una spunta: ce l'ha già; ×N: quante ne ha */ let l = q.querySelector('.vzl'); if ((mob && !ci(a) || alta(a)) && !l) { q.append(l = el('em', 'vzl')); l.textContent = alta(a) ? NOMEG[a.g].replace(/^(La|L’) ?/, '').replace(/^./, c => c.toUpperCase()) : 'Casa livello ' + a.liv; } if (l) l.hidden = mob ? ci(a) : !alta(a);
    };
    q.onclick = () => {
      if (mob) return scheda(g, a.id, colore(a), { fatto: conta, via: () => P.off() });
      /* da mangiare, da cucinare, da pesca: si apre la carta, e si paga solo con il suo tasto */
      if (a.t === 'deco' && mio(a.id)) return ui.toast('La trovi quando decori un piatto', 'gnam'); if ((a.t === 'canna' || a.t === 'foto') && mio(a.id)) return ui.toast('È già nello zainetto', 'zaino');
      if (/^(scat|deco|esca|canna|foto|cibo|seme)$/.test(a.t)) return chiedi(g, a, figura1, () => { if (a.t === 'scat' && !cistaCibo(a.k, 1) || a.t === 'esca' && !cistaEsca(a.k) || a.t === 'cibo' && !cistaCibo(a.k)) { g.zainoPieno(); return 0; } if (!g.spendi(a.p, a.id)) return 0;
        if (a.t === 'scat') riponi(a.k); else if (a.t === 'esca') prendi(a.k); else if (a.t === 'seme') { S.semi ||= {}; S.semi[a.k] = (S.semi[a.k] || 0) + 1; } else if (a.t === 'cibo') { S.food[a.k] = (S.food[a.k] || 0) + 1; S.n.buone = (S.n.buone || 0) + 1; } else S.own.push(a.id);
        save(); if (a.t === 'deco' || a.t === 'canna' || a.t === 'foto') { seq([67, 72, 76, 79, 84], .08, .18); if (a.t === 'deco') ui.toast('La trovi quando decori un piatto', 'gnam'); else g.nelloZaino(a.n); } else { sfx.ok(); g.nelloZaino(a.n); } salta(q); g.emit('compra', a.id); conta(); return 1; });
      if (mio(a.id)) { if (a.t === 'storia') { P.off(); return leggi(g, a); } if (a.t === 'disco' || a.t === 'spartito') return ui.toast(DOVE[a.t], 'nota'); return perTarta(a) ? g.vestiTarta(a) : ui.toast('È nel tuo armadio, a casa', 'abito'); }
      capo(g, a, conta);
    }; return q;
  }
  const salta = q => { q.classList.remove('si'); void q.offsetWidth; q.classList.add('si'); };
  function riempi() { for (const q of fil.children) q.classList.toggle('sel', q.k === ge); gr.replaceChildren(); carte.length = 0; const oc = occasione(k), peso = a => voglia && a.id === voglia ? -2 : a.id === oc ? -1 : 0; const scaffali = GE.capi || ge === 'tutto' && GE.length > 1; let Z = GE.capi ? GE : [GE.find(q => q[0] === ge)]; /* «Tutto» è a scaffali, ognuno col suo titolo; per primo lo scaffale con quello che vuole lei, o con quello che c'è solo oggi */ if (scaffali && !GE.capi) { const su = q => Math.min(0, ...q[2].map(peso)); Z = GE.slice(1).sort((a, b) => su(a) - su(b)); }
    for (const Q of Z) { if (scaffali) gr.append(el('h3', 'rict', Q[1])); for (const a of [...Q[2]].sort((a, b) => peso(a) - peso(b) || a.p - b.p)) { const c = carta(a); carte.push(c); gr.append(c); } } conta(); P.body.scrollTop = 0; }
  if (GE.length > 1 && !GE.capi) { for (const [id, n] of GE) { const q = el('button', '', n, () => { sfx.tick(); ge = id; riempi(); }); q.k = id; fil.append(q); } box.append(fil); } if (nota) box.append(el('p', 'vznota', nota)); box.append(gr); riempi(); return P;
}
// il colore con cui una cosa sta in vetrina: cambia ogni giorno, così la bottega non è mai uguale
export const colore = a => a.v0 ?? (varianti(a) ? semi(today() + a.id) % varianti(a) : mischia(semi(today() + a.id) % 8, semi(a.id) % 5));

// ---------------------------------------------------------------- la carta di una cosa sola: si guarda da ogni lato, si sceglie il colore, si compra
function carta2(g) {
  const w = el('div', 'velo apv'), c = el('section', 'apca vzca'), f = el('div', 'apfo mag'), t = el('div', 'aptx'), x = el('button', 'tondo', IC.chiudi, () => K.off()); let giro = null, viva = 1, prima = performance.now(); c.setAttribute('role', 'dialog'); x.setAttribute('aria-label', 'Chiudi');
  const off = poi => { if (!viva) return; viva = 0; giro?.via(); w.classList.remove('on'); setTimeout(() => { w.remove(); g.modal = Math.max(0, g.modal - 1); poi?.(); }, 170); };
  const gira = (id, v) => { const a = CAT[id]; giro?.via(); giro = null; const q = suTela(figura(g, id, v, 300), 200); f.replaceChildren(q); if (a.muro || a.tap) return; setTimeout(() => { if (!viva || q !== f.firstChild) return; giro = new Giostrina(g, modello(id, v), { px: 300, ...occhiata(a) }); }, 260); };
  const passo = now => { if (!viva) return; requestAnimationFrame(passo); const dt = Math.min(.05, (now - prima) / 1000); prima = now; if (!giro || giro.ko) return; giro.passo(dt); if (giro.n && f.firstChild !== giro.k) f.replaceChildren(giro.k); }; requestAnimationFrame(passo);
  c.append(f, t, x); w.append(c); w.addEventListener('pointerdown', e => { if (e.target === w) K.off(); }); $('#pannelli').append(w); g.modal++; requestAnimationFrame(() => w.classList.add('on')); sfx.pop(); const K = { c, f, t, off, gira, no: () => { sfx.no(); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); }, scrivi(n, d) { c.setAttribute('aria-label', n); t.replaceChildren(el('h2'), el('p')); t.firstChild.textContent = n; t.lastChild.textContent = d; }, barra(p) { const b = el('div', 'apba', `<div class="barra"><i></i></div><b>${S.pts}/${p}</b>`); b.querySelector('i').style.width = Math.min(1, S.pts / p) * 100 + '%'; t.append(b); } }; return K; /* la X e il tocco fuori chiudono dalla stessa parte: chi usa la carta deve saperlo sempre */
}
let aperta = null;
export function scheda(g, id, v = 0, { fatto, via, banco, preso } = {}) {
  const a = CAT[id], dove = typeof a?.k === 'string' ? a.k : 'b' + diChi(a?.k); if (!a || aperta) return; const C = carta2(g), ui = g.ui, qui = banco || g.inside?.banco != null && diChi(g.inside.banco) === diChi(a.k), off0 = C.off; aperta = C; C.off = poi => { aperta = null; off0(poi); };
  function scrivi() {
    const p = prezzoDi(a), ho = S.pts >= p, k = `art:${id}:${v}`, mia = S.meta?.startsWith(`art:${id}:`); C.c.classList.toggle('sip', ho && qui && ci(a)); C.scrivi(a.n, a.d); if (SIPROVA.has(id) && qui) C.t.append(tastierina(id)); colori();
    if (!ci(a)) { C.t.append(el('p', 'apno', 'Ci vuole una casa più grande.')); if (g.progetti) C.t.append(el('button', 'bt apbt', 'Guarda i progetti', () => C.off(() => g.progetti('casa', a.liv)))); if (!mia) C.t.append(voglio(k)); return; }
    if (!ho) C.barra(p); C.t.append(ho ? qui ? el('button', 'bt apbt', `Compra per ${p} ${IC.stella}`, () => compra(p)) : el('button', 'bt apbt', typeof a.k === 'string' ? 'Portami in piazza' : 'Portami in bottega', () => C.off(() => g.vaiA?.(dove))) : mia ? el('button', 'bt apbt lieve', `Ti mancano ${p - S.pts} ${IC.stella}`, () => C.no()) : voglio(k));
  }
  const voglio = k => el('button', 'bt apbt lieve', 'Voglio questo!', () => { S.meta = k; save(); sfx.ok(); fatto?.(); C.off(() => { g.aggVoglia?.(1); const m = prezzoDi(a) - S.pts; ui.toast(m > 0 ? `Ti mancano ${m} stelline` : 'Segnato! Lo trovi in alto', 'stella', 2600); }); });
  // i colori: le stoffe, o le versioni che ha
  function colori() {
    const n = varianti(a), L = n ? Array.from({ length: n }, (_, i) => ({ i, on: v % n === i, v: i })) : pallini(id, v)[0] || []; if (L.length < 2) return; const D = el('div', 'vzco');
    for (const q of L) { const b = el('button', q.on ? 'on' : '', '', () => { if (b.classList.contains('on')) return; v = q.v; if (S.meta?.startsWith(`art:${id}:`)) S.meta = `art:${id}:${v}`; sfx.tick(); C.gira(id, v); for (const o of D.children) o.classList.toggle('on', o === b); }); if (n) b.append(suTela(figura(g, id, q.i, 90), 40)); else b.style.background = q.c; b.setAttribute('aria-label', 'Colore ' + (q.i + 1)); D.append(b); } C.t.append(D);
  }
  function compra(p) {
    if (!g.spendi(p, id)) return C.no(); arriva(id, v); preso?.(); S.n.mobili = (S.n.mobili || 0) + 1; if (S.meta?.startsWith(`art:${id}:`)) { S.meta = ''; g.aggVoglia?.(); } save(true); g.emit('compra', id); g.emit('mobile', id); seq([72, 76, 79, 84], .08, .14); sfx.heart(); g.hero.joy = 2; g.pet.joy = 1.6; fatto?.();
    C.c.classList.remove('sip'); C.scrivi('È tuo!', `È già a casa tua. ${a.fg ? 'Esci in giardino e tocca' : 'A casa tocca'} «Arreda»: è la prima cosa della fila.`);
    C.t.append(el('button', 'bt apbt', 'Fatto', () => { sfx.pop(); C.off(); }));
  }
  C.gira(id, v); scrivi();
}
// una cosa piccola: la figura, che cos'è, e un tasto solo per comprarla. «paga» risponde 1 se è andata
const alta = a => a.t === 'scat' && a.g > mioGrado();
function chiedi(g, a, figura1, paga) {
  const C = carta2(g), ho = S.pts >= a.p; let fatto = 0; C.f.append(figura1()); C.scrivi(a.n, a.d || ''); if (alta(a)) return C.t.append(el('p', 'apno', `Ci vuole ${cucinaF(a.g)}.`)); if (!ho) C.barra(a.p); C.c.classList.toggle('sip', ho);
  C.t.append(el('button', 'bt apbt' + (ho ? '' : ' lieve'), ho ? `Compra per ${a.p} ${IC.stella}` : `Ti mancano ${a.p - S.pts} ${IC.stella}`, () => { if (fatto) return; if (S.pts < a.p) return C.no(); if (!paga()) return C.no(); fatto = 1; C.off(); }));
}
// da indossare: si compra e va da solo nell'armadio di casa. Ci si cambia lì
function capo(g, a, fatto) {
  const C = carta2(g); C.f.append(figurina(g, a)); C.scrivi(a.n, a.d); const p = a.p, ho = S.pts >= p; if (!ho) C.barra(p); C.c.classList.toggle('sip', ho);
  C.t.append(el('button', 'bt apbt' + (ho ? '' : ' lieve'), ho ? `Compra per ${p} ${IC.stella}` : `Ti mancano ${p - S.pts} ${IC.stella}`, () => { if (mio(a.id)) return; if (!g.spendi(p, a.id)) return C.no(); S.own.push(a.id); save(true); sfx.ok(); seq([72, 76, 79, 84], .08, .14); g.emit('compra', a.id); g.hero.joy = 1.6; if (perTarta(a)) arrivato(a); fatto?.(); if (perTarta(a)) { C.off(() => g.vestiTarta(a)); return; } C.off(() => { if (CAPI.test(a.t)) g.ui.toast('È già nel tuo armadio, a casa', 'abito', 2600); else if (DOVE[a.t]) g.ui.toast(DOVE[a.t], a.t === 'storia' ? 'libro' : 'nota', 2600); }); }));
  if (a.t === 'disco') C.t.append(assaggio(() => inciso(a))); if (a.t === 'spartito') C.t.append(assaggio(() => pagina(a)));
}
// le cose della tartarughina: lei è sempre con Bea, quindi si possono mettere subito. Poi si ritrovano toccando lei
function vestiTarta(g, a) {
  const C = carta2(g), su = addosso(a); C.f.append(figurina(g, a)); C.scrivi(a.n, 'Per cambiarla quando vuoi: tocca la tartarughina in alto a destra, poi «Vestila».'); if (!su) C.t.append(el('button', 'bt apbt', 'Mettilo adesso', () => { indossa(g, a); S.tn = (S.tn || []).filter(k => k !== a.id); save(); g.segnaTarta?.(); sfx.velluto?.(); seq([76, 79, 84], .07, .14); C.off(); })); C.t.append(el('button', 'bt lieve', su ? 'Va bene' : 'Dopo', () => { g.segnaTarta?.(); C.off(); }));
}
export function setup(g) { g.vestiTarta = a => vestiTarta(g, a); g.vetrina = (id, v = 0) => scheda(g, id, v); g.bottega = (k, t) => bottega(g, k, t); }
