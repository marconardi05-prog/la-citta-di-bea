// Le missioni: in alto se ne vede sempre una sola, con una freccia che dice da che parte. Nel quaderno ci sono anche le altre, e sceglie Bea.
import { Con } from './nomi.js';
import { BANCHI } from './bancarelle.js';
import { S, save } from './save.js';
import { el, IC, FACES } from './ui.js';
import { sfx, seq, note } from './audio.js';
import { APRE, GUIDA, LIBERE, SEMPRE, DONI } from './storia.js';
import { VOCI, aperto, pronta, mancano } from './crescendo.js';
import { nuove, raccogli, fatte, conStoria, testo } from './attivita.js';
import { righe, fatti } from './desideri.js';
import { luoghi } from './fiocchi.js';
import { nelBox } from './mobilia.js';
import { CAT } from './catalogo.js';
import * as SF from './sfide.js';
import { adesso, luogoDi } from './adesso.js';
const { sin, cos, min, max, round, hypot } = Math, $ = q => document.querySelector(q);
const PRIMA = ['pet', 'Bea! Hanno rifatto tutta la città. Si ricomincia da capo, io e te.']; // per chi giocava già prima
conStoria(GUIDA.length + LIBERE.length);
// g: a che passo è la guida · ap: è cominciata · tot: quante ne ha fatte · f: quelle libere già fatte · d, a: quella per divertirsi e quella da aprire di adesso · k: quale delle due ha scelto · n, u: i conti di quella in corso
export const stato = () => { const o = S.sto ||= {}; if (o.g == null) { const c = o.c || 0; Object.assign(o, { g: c ? GUIDA.length : min(o.m || 0, GUIDA.length - 1), n: 0, u: [], tot: o.tot || 0, ap: o.ap || 0, f: {}, k: '' }); for (const q of ['c', 'm', 's', 'fin']) delete o[q]; } return o; };
const serve = m => { const s = typeof m.s === 'function' ? m.s() : m.s; return m.s == null || s === true || !!s && aperto(s); }, inGuida = () => stato().g < GUIDA.length;
// quella per divertirsi: prima le cose mai fatte, poi quelle che si possono rifare
function daFare() {
  const o = stato(); let m = [...LIBERE, ...SEMPRE].find(q => q.id === o.d); if (m && serve(m)) return m;
  const L = LIBERE.filter(q => !o.f[q.id] && serve(q) && (!q.st || q.st()[0] < q.st()[1])), R = SEMPRE.filter(q => serve(q) && q.id !== o.ld); m = L[0] || R[(o.tot * 5 + (S.days || 0)) % R.length]; o.d = m.id; o.n = 0; o.u = []; return m;
}
// quella da aprire: se Bea ha scelto lei che cosa vuole è quella; altrimenti la meno cara, cambiando ogni volta genere
function daAprire() {
  const o = stato(), w = S.meta && VOCI[S.meta] && !aperto(S.meta) && pronta(S.meta) ? S.meta : null, vale = id => id && VOCI[id] && !aperto(id) && pronta(id), lv = S.villa?.lv || 1, casa = lv < 6 && (o.tot || 0) > 9 ? 'casa' : null;
  let id = w || (vale(o.a) || o.a === 'casa' && casa ? o.a : null); if (!id) { const M = mancano().slice(0, 5), q = M.find(v => v.k !== o.la) || M[0]; id = casa && o.la === 'citta' ? casa : q?.id || casa; } if (!id) return null; o.a = id;
  if (id === 'casa') return { id: 'casa' + (lv + 1), t: 'Ingrandisci la casa', d: 'Il progetto è da Mastro Martello, davanti a casa tua.', ic: 'giraCasa', fase: lv + 1, p: 20 };
  const v = VOCI[id]; return { id: 'a:' + id, t: v.k === 'vicini' ? 'Conosci ' + v.n.replace(/^Da /, '') : 'Apri ' + v.n.replace(/^(Il|Lo|La|L’|I|Gli|Le)(?= |(?<=’))/, q => q.toLowerCase()), d: v.d, ic: v.ic, apri: id, p: max(5, min(40, round(v.p * .15 / 5) * 5)) };
}
// una sfida che aspetta da qualche parte, la più vicina
const daGuadagnare = g => { const L = SF.inAttesa(); if (!L.length) return null; const d = q => { const p = g?.missioni?.dove(q.va); return p ? (p.x - g.p.x) ** 2 + (p.z - g.p.z) ** 2 : 0; }, q = L.find(q => q.c === g?.inside?.chi) || L.sort((a, b) => d(a) - d(b))[0]; return { id: 'o:' + q.c + q.t, t: q.t, d: `${Con('', q.chi)} ti aspetta ${luogoDi(q.va)}.`, per: q.chi, di: q.va, ic: 'stella', va: q.va, p: q.p, n: 1, q: 0, chi: q.c }; };
let vista = null; // quella che aspetta non cambia sotto gli occhi mentre ci si va
const attesa = g => { const qui = g?.inside?.chi, io = qui && SF.inAttesa().find(q => q.c === qui); if (io && vista?.chi !== qui) vista = null; if (vista && SF.inAttesa().some(q => q.c === vista.chi && q.t === vista.t)) return vista; return vista = daGuadagnare(g); };
export const corrente = g => { const o = stato(), a = SF.missione(); if (inGuida()) return a || GUIDA[o.g]; if (o.k === 'd') return daFare(); if (o.k === 'a') { const m = daAprire(); if (m) return m; } return a || attesa(g || globalThis.G) || daFare(); };
// a che punto è una missione: [quanto, su quanto]
export function quanto(m) { if (m.apri) return [aperto(m.apri) ? 1 : 0, 1]; if (m.fase) return [(S.villa?.lv || 1) >= m.fase ? 1 : 0, 1]; if (m.q != null) return [min(m.q, m.n), m.n]; if (m.st) return m.st(); const n = m.n || 1; return [min(n, stato().n), n]; }

export function setup(g) {
  const ui = g.ui, b = $('#btra'); let t = 0, forte = false, lon = 0, preso = 0, chi = '', pr = null, fr = 14, LU = null, segno = null;
  b.innerHTML = '<i></i><div><b></b><small></small></div><em></em><span class="barra"><i></i></span><u hidden></u>'; let ora = null, lontano = null; b.setAttribute('aria-label', 'Il quaderno: la missione, le cose di oggi e tutto quello che c’è da fare');
  // ---------------------------------------------------------------- dove si va
  const posti = () => LU ||= luoghi(g), vicinoA = L => L.reduce((a, l) => { const d = (l.x - g.p.x) ** 2 + (l.z - g.p.z) ** 2; return !a || d < a[0] ? [d, l] : a; }, null)?.[1];
  function dove(v) {
    if (typeof v === 'function') v = v(stato()); if (!v || v === 'quaderno' || v === 'tarta') return null; if (Array.isArray(v)) return { x: v[0], y: v[1], z: v[2], ry: 0 }; const In = g.inside?.id;
    if (v === 'casa' || v === 'dentro') { if (In === 'casa' || g.inside && g.inside === g.casa) return null; const h = g.casaBea(); return { x: h.x, y: 1.9, z: h.z, ry: h.ry, casa: 1 }; }
    if (v === 'auto') { const B = g.auto; return B?.car ? { x: B.x, y: 1.9, z: B.z, ry: B.h + Math.PI / 2 } : null; } if (v === 'arco') return g.arcoPalloncini || null;
    const st = BANCHI.find(b => b.k === v); if (st) return { x: st.x, y: 2.6, z: st.z, ry: st.ry };
    let m; if (m = /^b(\d)$/.exec(v)) { const d = g.W.doors.find(d => d.spec?.shop != null && d.spec.neg === +m[1]); return !d || In === 'b' + d.i ? null : { x: d.x, y: d.y + 2.3, z: d.z, ry: d.ry }; }
    if (m = /^v(\d+)$/.exec(v)) { const d = g.W.doors.find(d => d.j === +m[1]); return !d || In === 'c' + d.j ? null : { x: d.x, y: d.y + 2.3, z: d.z, ry: d.ry }; }
    if (v === 'amo' || v === 'pesca') { if (In !== 'maldive') v = 'maldive'; else if (v === 'pesca') return { x: .1, y: 2.4, z: 18.4, ry: 0 }; }
    const a = (g.abitanti || []).find(a => a.id === v && (!a.mondo || a.mondo === g.inside?.root)); if (a) return { x: a.x, y: a.y + 1.7, z: a.z, ry: a.ry }; if (v === 'maldive' && In !== v && aperto(v)) { /* col nastro tolto si va proprio all’aereo, in fondo al molo */ const o = g.fuori.find(o => o.icon === 'aereo' && o.serra === v && o.when()); if (o) return { x: o.x, y: o.y + 2, z: o.z, ry: Math.atan2(o.x - o.vx, o.z - o.vz), qui: o.y }; } const l = vicinoA(posti().filter(l => l.id === v)); return l ? { x: l.x, y: l.y + min(2.4, l.h + .5), z: l.z, ry: l.ry } : null;
  }
  // dove manda la missione adesso: se c'è un nastro da pagare e non bastano le stelline, non manda da nessuna parte
  const meta = m => m.apri ? S.pts >= VOCI[m.apri].p && pronta(m.apri) ? dove(m.apri) : null : m.fase ? S.pts >= (g.progetto?.(m.fase)?.p ?? 1e9) ? dove('martello') : null : dove(m.va);
  const costo = m => m.apri ? VOCI[m.apri].p : m.fase ? g.progetto?.(m.fase)?.p || 0 : 0;
  // si arriva davanti al tasto, non un passo più in là: la porta prima di tutto, poi la cosa più vicina al posto
  const davanti = d => { if (d.qui != null) return { x: d.x, z: d.z, y: d.qui, ry: d.ry }; const L = g.fuori.filter(o => o.label && !o.off && o.icon !== 'panca' && Math.abs((o.y || 0) - d.y) < 4 && hypot(o.x - d.x, o.z - d.z) < 6 && (!o.when || o.when())).map(o => { const t = (typeof o.label === 'function' ? o.label() : o.label) || ''; return /^Siediti|^Pesca/.test(t) || !t ? null : [hypot(o.x - d.x, o.z - d.z) - (/^(Entra|Bussa|Da[l ])/.test(t) || o.icon === 'porta' ? 9 : 0), o]; }).filter(Boolean).sort((a, b) => a[0] - b[0]), o = L[0]?.[1], C = g.W.solids; if (o) for (const k of [.5, .25, 0, .9, (o.r || 1.2) - .2]) for (let i = 0; i < (k > .5 ? 15 : 1); i++) { const a = d.ry + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .4, x = o.x + sin(a) * k, z = o.z + cos(a) * k, t = C.top(x, z, (o.y || 0) + .7, .5, .3).h; if (Math.abs(t - (o.y || 0)) < .5 && !C.hit(x, t + .6, z, .32)) return { x, z, y: t, ry: d.ry }; } const k = o ? .5 : 1.9, q = o || d; return { x: q.x + sin(d.ry) * k, z: q.z + cos(d.ry) * k, ry: d.ry }; };
  async function portami(m) {
    const d = dove(adesso(g, m, costo(m)).va) || meta(m) || (m.apri || m.fase ? { x: -66, z: 71.6, ry: Math.PI, piazza: 1 } : null); if (!d) return; const c = d.casa ? g.casaBea() : null, q = d.casa || d.piazza ? { x: d.x, z: d.z, ry: d.ry } : davanti(d);
    await g.viaggia({ ...q, pt: d.piazza ? .10 : undefined, poi: c && (m.va === 'dentro') ? () => c.poi() : undefined });
  }
  g.vaiA = v => { const d = dove(v); return d ? g.viaggia(davanti(d)) : null; };
  // ---------------------------------------------------------------- la missione, in alto
  function agg(salta) {
    const o = stato(), m = corrente(g), fine = preso === 2; b.hidden = !o.ap && !fine; if (b.hidden || fine) return; b.classList.remove('fatta'); const p = costo(m), [q, n] = p ? [min(S.pts, p), p] : quanto(m), su = p ? S.pts >= p && (!m.apri || pronta(m.apri)) : q >= n, id = m.id;
    if (chi !== id) { chi = id; b.querySelector('i').innerHTML = IC[m.ic] || IC.stella; b.querySelector('b').textContent = m.t; if (salta) { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); } }
    b.querySelector('.barra').style.display = n > 1 && !(p && su) ? '' : 'none'; b.querySelector('.barra i').style.width = q / n * 100 + '%'; const e = b.querySelector('em'); e.textContent = p ? su ? '' : `${q}/${n}` : n > 1 ? `${q}/${n}` : ''; e.style.display = e.textContent ? '' : 'none';
    // il passo di adesso: dove andare, con chi parlare, che tasto toccare
    if (g.missioni) { ora = adesso(g, m, p); const s = b.querySelector('small'); const r = ora.t === m.t ? '' : ora.t; if (s.textContent !== r) s.textContent = r; }
    const acceso = p > 0 && su || m.va === 'quaderno'; if (acceso !== pr) { if (acceso && pr === false && p) { sfx.ok(); [76, 81, 88].forEach((n, i) => setTimeout(() => note(n, .10, .3), 260 + i * 90)); fr = 16; } pr = acceso; b.classList.toggle('pronto', acceso); }
  }
  b.querySelector('u').hidden = true; g.aggMissione = agg; const pts0 = ui.pts.bind(ui); ui.pts = (n, plus) => { pts0(n, plus); agg(); };
  // ---------------------------------------------------------------- quello che succede in città
  const porta = v => { const d = /^b(\d+)$/.exec(v) && g.W.doors.find(d => 'b' + d.i === v); return d ? 'b' + d.spec.neg : v; }, contata = () => inGuida() ? GUIDA[stato().g] : daFare();
  g.on2((k, v) => { const o = stato(); if (!o.ap || preso) return; const m = contata(); if (m.ev !== k) return; if (k === 'stanza') v = porta(v); if (m.se && !m.se(v)) return; if (m.u) { const id = String(m.u(v)); if (o.u.includes(id)) return; o.u.push(id); } o.n++; save(); agg(); });
  // quando una è fatta si aspetta che Bea sia libera, poi il premio e la prossima
  function passo() {
    const o = stato(); if (preso || document.body.classList.contains('inizio')) return; if (!o.ap) { if (g.libera() && !g.primaVolta) comincia(); return; }
    agg(); if (!g.libera()) return; paga(); const ok = m => m && quanto(m)[0] >= quanto(m)[1]; if (inGuida()) { if (ok(GUIDA[o.g]) && !SF.missione()?.q) compiuta(GUIDA[o.g], 'g'); return; }
    const a = o.a && (o.a === 'casa' ? (S.villa?.lv || 1) > (o.lv || 1) ? o.a : null : aperto(o.a) ? o.a : null); if (a) { const v = VOCI[a]; o.la = v?.k || 'casa'; o.a = ''; if (o.k === 'a') o.k = ''; return compiuta(v ? { id: 'a:' + a, t: 'Aperto: ' + v.n, p: max(5, min(40, round(v.p * .15 / 5) * 5)) } : { id: 'casa', t: 'La casa è cresciuta', p: 20 }, 'a'); }
    o.lv = S.villa?.lv || 1; const m = daFare(); if (ok(m)) compiuta(m, 'd');
  }
  const aspetta = f => { let n = 0; const id = setInterval(() => { n = g.libera() ? n + 1 : 0; if (n > 1) { clearInterval(id); f(); } }, 140); };
  // il nome si spunta in alto, con quello che ha fruttato
  function spunta(t, p, poi) {
    preso = 2; b.hidden = false; b.classList.remove('pronto'); pr = null; b.classList.add('fatta'); b.querySelector('i').innerHTML = IC.ok; b.querySelector('b').textContent = t; b.querySelector('.barra').style.display = 'none'; b.querySelector('small').textContent = 'Fatto!'; const e = b.querySelector('em'); e.style.display = p ? '' : 'none'; e.innerHTML = `+${p} ${IC.stella}`; sfx.ok(); seq([72, 76, 79, 84], .08, .15); g.hero.joy = 1.8; g.pet.joy = 1.8;
    setTimeout(() => { preso = 0; chi = ''; agg(1); fr = 16; dono(); poi?.(); }, 1900);
  }
  g.missioneFatta = (t, p) => { const o = stato(); if (!o.ap) return; o.tot++; vista = null; o.k = ''; save(); g.emit('missione', 'sfida'); spunta(t, p); };
  function compiuta(m, dove) {
    const o = stato(); if (dove === 'g') { o.g++; o.n = 0; o.u = []; } else if (dove === 'd') { if (LIBERE.includes(m)) o.f[m.id] = 1; else o.ld = m.id; o.d = ''; o.n = 0; o.u = []; if (o.k === 'd') o.k = ''; } if (m.p) { o.tot++; g.gain(m.p, g.p.x, g.p.y + 1.1, g.p.z); } save(true); g.emit('missione', m.id);
    const avanti = () => { if (inGuida()) annuncia(corrente(g)); else if (dove === 'g') aspetta(() => ui.talk([['pet', 'Da qui scegli tu. Tocca la missione, in alto, e guarda cosa c’è da fare.']])); }; if (m.p) spunta(m.t, m.p, avanti); else { chi = ''; m.poi ? (preso = 1, setTimeout(() => aspetta(() => ui.talk(m.poi, null, () => { preso = 0; agg(1); fr = 16; avanti(); })), 900)) : (agg(1), fr = 16, avanti()); }
  }
  // ogni sette missioni arriva uno scatolone in più
  function dono() { const o = stato(), k = o.tot / 7 | 0, q = DONI[k - 1]; if (!q || (o.dn || 0) >= k) return; o.dn = k; nelBox(q[0], q[1], 1); save(); setTimeout(() => { sfx.win(); ui.toast('Un regalo negli scatoloni: ' + CAT[q[0]].n.replace(/^(Il|Lo|La|L’|I|Gli|Le|Un|Una|Uno)(?= |(?<=’))/, w => w.toLowerCase()), 'dono', 3800); }, 700); }
  const annuncia = m => { if (quanto(m)[0] < quanto(m)[1]) setTimeout(() => { if (corrente(g).id === m.id && g.libera()) g.say('pet', m.d, 4200); }, 700); };
  function comincia() { const o = stato(); preso = 1; const via = () => { o.ap = 1; save(true); preso = 0; sfx.star(); agg(1); fr = 16; annuncia(corrente(g)); }, dopo = () => g.comandi ? g.comandi(via) : via(); inGuida() && !o.g ? ui.talk(S.prima ? [PRIMA, ...APRE] : APRE, null, dopo) : via(); }
  // ---------------------------------------------------------------- la freccia: sempre durante la guida, poi solo per un po' quando la missione cambia o si guarda il quaderno
  g.ups.push(dt => {
    if ((t -= dt) < 0) { t = .4; passo(); const o = stato(); const q = o.ap && !preso ? ora : null; segno = q ? q.p ? { x: q.p[0], y: q.p[1], z: q.p[2] } : q.va ? dove(q.va) : null : null; lontano = q ? g.inside ? q.va ? dove(q.va) : null : segno : null; forte = inGuida() || !!corrente(g).sf || !!o.k; }
    const o = stato(), si = segno && o.ap && !preso && (g.inside ? !ora.esci || fr > 0 : forte || fr > 0 || ora.p) && !g.cine && !g.modal && !g.busy && !g.ride && !g.act && !g.gioco && !g.corsa && (segno.x - g.p.x) ** 2 + (segno.z - g.p.z) ** 2 > (g.inside ? 1.2 : ora.p ? 5 : 8); if (fr > 0 && !g.modal && !g.busy) fr -= dt;
    if (si && !S.seen.volo && o.tot && !g.ui.next && (segno.x - g.p.x) ** 2 + (segno.z - g.p.z) ** 2 > 3600 && (lon += dt) > 7) { S.seen.volo = 1; save(); g.say('pet', 'È lontano? Tocca la missione: ti ci porto in volo.', 4600); }
    if (si) { g._fm = 1; ui.mira([segno.x, segno.y, segno.z], g.cam); } else if (g._fm) { g._fm = 0; ui.mira(null); }
  });
  (g.segnali ||= []).push(() => lontano && !preso ? [{ x: lontano.x, z: lontano.z, c: '#ff4f86', far: true, r: 8, n: 'La tua missione', d: corrente(g).t }] : []);
  // ---------------------------------------------------------------- il quaderno
  // la mattina si apre da solo, col saluto della tartarughina: titolo, frase e quello che succede quando si chiude
  function quaderno({ titolo = 'Il quaderno', frase, poi } = {}) {
    const m = corrente(g), p = costo(m), [q, n] = p ? [min(S.pts, p), p] : quanto(m), B = el('div', 'qua'), P = ui.panel(titolo, B, { cls: 'lqua', wide: 1, close: () => { if (!rifa) { fr = 16; poi?.(); } } }); let rifa = 0; if (frase) { const s = el('p', 'gsa', `<i>${FACES.pet}</i><span></span>`); s.querySelector('span').textContent = frase; B.append(s); }
    const M = el('section', 'qmis', '<small>La tua missione</small><div class="qti"><i></i><h3></h3></div><p></p>'); M.querySelector('i').innerHTML = IC[m.ic] || IC.stella; M.querySelector('h3').textContent = m.t; const O1 = adesso(g, m, p), pp = M.querySelector('p'); pp.className = 'qora'; pp.innerHTML = `<b>Adesso</b><span></span>`; pp.querySelector('span').textContent = O1.t; if (m.per) { const s = el('p', 'qper'); s.textContent = m.per + ', ' + luogoDi(m.di); M.querySelector('.qti').after(s); }
    if (n > 1 && !(p && q >= n)) { const r = el('div', 'qpr', '<span class="barra"><i></i></span><b></b>'); r.querySelector('i').style.width = q / n * 100 + '%'; r.querySelector('b').textContent = `${q}/${n}`; M.append(r); }
    const G = el('div', 'qgi', m.p ? `<span class="qpz">+${m.p} ${IC.stella}</span>` : ''), va = !g.act && !g.gioco && !g.ride; /* se le stelline non bastano, il tasto porta dalla sfida più vicina: è lì che si guadagnano */ const manca = p && q < n, vicina = manca ? SF.inAttesa().map(x => ({ x, d: dove(x.va) })).filter(x => x.d).sort((a, b) => Math.hypot(a.d.x - g.p.x, a.d.z - g.p.z) - Math.hypot(b.d.x - g.p.x, b.d.z - g.p.z))[0]?.x : null; if (vicina) { const s = el('p', 'qman'); s.textContent = `${Con('', vicina.chi)} ha una sfida per te: ${vicina.p} stelline.`; M.append(s); } const d = manca ? vicina : O1.va ? dove(O1.va) : null;
    if (d && va) G.append(el('button', 'bt', manca ? 'Vai alla sfida' : 'Portami lì', () => { sfx.pop(); P.off(); setTimeout(() => manca ? g.vaiA(vicina.va) : portami(m), 120); })); M.append(G);
    // le altre da scegliere: si tocca, e diventa la sua
    if (!inGuida()) { const A = altre(m); if (A.length) { const R = el('div', 'qalt', '<h4>Oppure</h4>'); for (const [k, a] of A) { const r = el('button', 'desi', `<i>${IC[a.ic] || IC.stella}</i><p><b></b><small></small></p>${a.apri || a.fase ? '' : `<u>+${a.p} ${IC.stella}</u>`}`, () => { sfx.pop(); const o = stato(); if (k.sf) { o.k = ''; SF.segui(k.sf); } else { o.k = k === 'g' ? '' : k; if (k === 'g') vista = a; } save(); rifa = 1; chi = ''; agg(1); P.off(); setTimeout(() => quaderno({ titolo, poi }), 60); }); r.querySelector('b').textContent = a.t; r.querySelector('small').textContent = a.apri || a.fase ? `Si ${a.fase ? 'fa' : 'apre'} con ${costo(a)} stelline` : a.per ? a.per + ', ' + luogoDi(a.di) : a.d; R.append(r); } M.append(R); } }
    const O = el('section', 'qog', '<h4></h4>'); O.querySelector('h4').textContent = fatti() === 3 ? 'Oggi: tutto fatto!' : 'Da fare oggi'; O.append(righe(1));
    const tot = fatte(), T = el('section', 'qst', '<i></i><div><b></b><span class="barra"><i></i></span></div>'); T.querySelector('i').innerHTML = IC.stella; T.querySelector('b').textContent = `${tot} ${tot === 1 ? 'cosa fatta' : 'cose fatte'} su 1000`; T.querySelector('.barra i').style.width = max(tot ? 1.5 : 0, tot / 10) + '%';
    B.append(M, O, T);
  }
  const altre = m => { const L = SF.accettate().filter(a => a.id !== m.id).slice(0, 2).map(a => [a, a]), w = L.length || SF.missione() ? null : attesa(g), d = daFare(), a = daAprire(); if (w && w.id !== m.id) L.push(['g', w]); const n = L.length > 1 || L[0]?.[0].sf ? 3 : 2; if (d.id !== m.id) L.push(['d', d]); if (a && a.id !== m.id) L.push(['a', a]); return L.slice(0, n); };
  // le stelline arrivano da sole appena la cosa è fatta e Bea è libera di vederle: quanto vale ognuna, più un premio ogni cinquanta
  function valgono(N) { const da = fatte(); let p = N.reduce((s, q) => s + q.premio, 0); for (let k = da / 50 | 0; k < ((da + N.length) / 50 | 0); k++) p += 15 + k * 10; return p; }
  let visto = 0; function paga() { const N = nuove(); if (!N.length || N.length !== visto) { visto = N.length; return; } /* se nello stesso momento ne sta finendo più d'una, arrivano insieme */ visto = 0; const p = valgono(N); raccogli(N); g.gain(p, g.p.x, g.p.y + 1.2, g.p.z); g.hero.joy = max(g.hero.joy, 1.2); g.pet.joy = max(g.pet.joy, 1.2); seq([72, 76, 79], .08, .14); if (!inGuida()) ui.toast(N.length > 1 ? `${N.length} cose fatte: +${p} stelline` : `${testo(N[0].a, N[0].i)}: +${p}`, 'stella', 2600); save(true); }
  g.quaderno = quaderno; b.addEventListener('click', () => { if (g.modal || g.busy || g.cine) return; sfx.pop(); const m = corrente(g); if (!preso && costo(m) && S.pts >= costo(m) && m.apri && pronta(m.apri)) return g.serra(m.apri); quaderno(); });
  g.missioni = { stato, corrente: () => corrente(g), quanto, dove, meta, portami, agg, passo, get preso() { return preso; } }; agg();
}
