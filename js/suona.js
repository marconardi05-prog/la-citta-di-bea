// Bea suona davvero: si siede al piano o imbraccia la chitarra, i tasti sono in basso e la stanza ascolta.
// Suonare liberi, seguire una canzone (la luce aspetta lei, non si sbaglia mai) e incidere un disco tutto suo.
import * as T from 'three';
import { Geo, lerp, clamp, ss } from './core.js';
import { S, save } from './save.js';
import { sfx, mood } from './audio.js';
import { suona, prepara, TIENE, PEZZI } from './strumenti.js';
import { CANZONI, RITMI, canzone, nomeNota } from './canzoni.js';
import { Orchestra, accompagna, melodia, notte } from './orchestra.js';
import { MANO, sgabello, notina } from './imbraccia.js';
import { stanzaIn } from './pianta.js';
import { inCasa } from './villa.js';
import { mio } from './compra.js';
import { AZIONI } from './interni.js';
import { el, IC } from './ui.js';
const { sin, cos, PI, min, max, abs, hypot } = Math, exp = (k, dt) => 1 - Math.exp(-k * dt), giro = a => Math.atan2(sin(a), cos(a));
// da dove si suona: d = quanto davanti allo strumento, h = altezza della seduta, ot = ottava, acc = chi l'accompagna
export const STRUM = {
  piano: { n: 'il pianoforte', con: 'col pianoforte', tipo: 'tasti', d: .54, h: .30, acc: 'archi', m: 'tasti' }, coda: { n: 'il pianoforte a coda', con: 'col pianoforte a coda', tipo: 'tasti', d: .96, h: .32, acc: 'archi', m: 'tasti' },
  tastiera: { n: 'la tastiera', con: 'con la tastiera', tipo: 'tasti', d: .40, h: .40, acc: 'archi', m: 'tasti' }, xilofono: { n: 'lo xilofono', con: 'con lo xilofono', tipo: 'barre', d: .46, h: .33, ot: 12, acc: 'piano', m: 'mazze' },
  arpa: { n: 'l’arpa', con: 'con l’arpa', tipo: 'corde', d: .40, h: .34, acc: 'archi', m: 'corde' }, batteria: { n: 'la batteria', con: 'con la batteria', tipo: 'pelli', d: -.52, h: .325, suo: 1, m: 'mazze' },
  chitarra: { n: 'la chitarra', con: 'con la chitarra', tipo: 'corde', mano: 1, ot: -12, acc: 'piano' }, violino: { n: 'il violino', con: 'col violino', tipo: 'corde', mano: 1, acc: 'piano' },
  sax: { n: 'il sassofono', con: 'col sassofono', tipo: 'chiavi', mano: 1, acc: 'piano' }, microfono: { n: 'il microfono', con: 'al microfono', tipo: 'bolle', mano: 1, acc: 'piano' },
};
const NOMEP = { cassa: 'Cassa', rullante: 'Rullante', charleston: 'Charleston', aperto: 'Aperto', tom: 'Tom', timpano: 'Timpano', piatto: 'Piatto' }, TAMB = ['piatto', 'charleston', 'tom', 'timpano', 'rullante', 'cassa'];
const NERI = new Set([1, 3, 6, 8, 10]), TINTE = ['#ff6f86', '#ff8a5c', '#ff9f43', '#ffb82e', '#f2cf2a', '#7fd04f', '#4fc98a', '#3fc4c4', '#4fa8ff', '#7f8cff', '#a57bff', '#e07be0'], LALA = ['la', 'na', 'oh', 'ah', 'du', 'ba'];
const COP = ['#ff8fb0', '#7fc8ff', '#8fdcb4', '#b79cff', '#ffc21f', '#ff9a5c'], DISCHI_MAX = 40, LUNGO = 90;
export const spartito = c => !c.p || mio(c.id);
export function setup(g) {
  const mo = g.W.motore, H = g.hero;
  AZIONI.suona = { icon: 'nota', label: 'Suona', pr: .1, r: 1.0, fn: (gg, r, q) => scena(r, q, STRUM[q.n] ? q.n : 'piano') }; AZIONI.arpa = AZIONI.suona;
  g.suona = (r, q, id) => scena(r, q, id);
  function scena(r, q, id) {
    if (g.cine || g.act || g.ride || g.modal > 0) return; const I = STRUM[id], mob = g.mobilia, casa = mob?.casa === r || q.o?.p === 2, por = innerWidth < innerHeight, sr = sin(q.ry), cr = cos(q.ry), W2 = (a, b) => [q.x + a * cr + b * sr, q.z - a * sr + b * cr], Y0 = q.y || 0, tiene = TIENE.has(id), ot = I.ot || 0;
    // ------------------------------------------------------------ in scena: Bea, sgabello, strumento in mano
    const via = [], O = q.o, davanti = I.mano ? (O?.a.s?.[1] ?? .2) + .52 : I.d, [bx, bz] = W2(0, davanti), ry = I.mano || I.d < 0 ? q.ry : q.ry + PI, radice = O?.p === 2 || !r.root ? g.st.scene : r.root, base = new T.Group(), RR = radice.rotation?.y || 0; radice.updateMatrixWorld(true); { const v = radice.worldToLocal(new T.Vector3(bx, Y0, bz)); base.position.copy(v); base.rotation.y = ry - RR; } radice.add(base);
    const pezzo = (f, p) => { const G = new Geo(); f(G); const m = mo.mobile(G.build(), 'both', p); via.push(m); return m; };
    const nas = []; if (casa && O && O.p < 2) { const L = mob.L.filter(o => o.p === O.p && !o.vivo && !o.a.muro && !o.a.tap && !o.a.soffitto && !o.a.passa && o !== O && (() => { const [X, Z] = [120 - o.z, 47 + o.x]; return hypot(X - bx, Z - bz) < .30 + min(o.a.s[0], o.a.s[1]); })()); if (I.mano) L.push(O); const St = new Set(); for (const o of L) { o.vivo = 1; nas.push(o); const s = mob.stanza(o); if (s) St.add(s); } nas.rifai = () => { for (const s of St) mob.rifai(O.p, s); }; if (nas.length) nas.rifai(); }
    if (I.h && !I.suo) pezzo(G => sgabello(G, I.h + .115), base); let arco = null, stru = null; if (I.mano) { const p = new T.Group(); H.body.add(p); stru = p; via.push({ gruppo: p }); pezzo(G => MANO[id](G, q.v), p); if (id === 'violino') { arco = new T.Group(); H.body.add(arco); via.push({ gruppo: arco }); pezzo(G => MANO.archetto(G), arco); } }
    const mazze = []; if (I.m === 'mazze') for (const k of [0, 1]) { const p = new T.Group(); H.arm[k].add(p); via.push({ gruppo: p }); p.position.set(0, -.185, .01); p.rotation.x = PI / 2 + .25; pezzo(G => { G.rod([0, -.02, 0], [0, .155, 0], .0055, '#e8b878', 6); G.ball(0, .162, 0, id === 'batteria' ? .009 : .017, id === 'batteria' ? '#e8b878' : k ? '#ff5f8f' : '#8f7fff', 9); }, p); mazze.push(p); }
    // note che volano via
    const NO = Array.from({ length: 10 }, (_, k) => { const o = pezzo(G => { G.at(0, 0, 0, 0, 1.45); notina(G, k); G.up(); }, base); o.visible = false; return { o, t: 9 }; }); let nn = 0; const nota3 = k => { const e = NO[nn++ % 10]; e.t = 0; e.o.visible = true; const a = I.mano ? .16 : -.10, s = (k - .5) * (I.mano ? .5 : .9); e.x = I.mano ? s + (s < 0 ? -.24 : .24) : I.d < 0 ? -s : s; e.z = I.mano ? .20 : .46; e.y = I.mano ? .34 : I.h + .46; e.dx = (Math.random() - .5) * .35 + s * .25; e.f = Math.random() * 6; };
    // ------------------------------------------------------------ la telecamera: il punto migliore dentro la stanza
    const f = mob?.f, dentro = (X, Z, m) => { if (O?.p === 2 || !r.root) return true; if (casa) { const [x, z] = inCasa(X, Z); return !!stanzaIn(f, O?.p || 0, x, z, m); } return !r.w || (abs(X) < r.w / 2 - m && Z > -r.d / 2 + m && Z < r.d / 2 + 2.5); };
    const DI = por ? 2.35 : 1.95, AN = id === 'coda' ? [-1.78, 1.78, -1.62, 1.62, -1.34, 1.34, -1, 1, -.6, .6, 0] : I.d < 0 ? [0, .12, -.12, .3, -.3, .5, -.5] : I.mano ? [.42, -.42, .2, -.2, .7, -.7, 0, .95, -.95] : [1.78, -1.78, 1.62, -1.62, 1.48, -1.48, 1.34, -1.34, 1.22, -1.22, 1.08, -1.08, .85, -.85, .6, -.6, .3, -.3, 0]; let vis = null; for (const [i, a] of AN.entries()) for (const d of [DI, DI * .82, DI * .66]) { let v = -i * .10 - (DI - d) * 1.5; for (let k = .35; k <= 1; k += .13) { const X = bx + sin(q.ry + a) * d * k, Z = bz + cos(q.ry + a) * d * k; if (!dentro(X, Z, .14)) { v -= 9; break; } if (k > .5 && r.C?.hit?.(X, Y0 + .75, Z, .10)) v -= .7; } if (!vis || v > vis[0]) vis = [v, a, d]; }
    const [, va, vd] = vis, ALT = Y0 + (I.h || 0) + .47, oc = new T.Vector3(bx + sin(q.ry + va) * vd, ALT + vd * .26, bz + cos(q.ry + va) * vd), gua = new T.Vector3(I.mano ? bx : lerp(bx, q.x, .35), ALT - .02, I.mano ? bz : lerp(bz, q.z, .35)), mira = g.tgt.clone();
    // ------------------------------------------------------------ lo schermo
    const D = el('div', `suo s-${I.tipo}`), X = el('button', 'tondo pesx', IC.chiudi), M = el('div', 'pesm'), B = el('div', 'sup', '<i></i>'), K = el('div', 'suk'), F = el('div', 'suf'), A = el('div', 'sua'); X.setAttribute('aria-label', 'Chiudi'); D.append(A, M, B, K, F, X); document.body.append(D); document.body.classList.add('pescando'); requestAnimationFrame(() => D.classList.add('on'));
    let tm = 0; const dico = (t, s = 0) => { clearTimeout(tm); M.textContent = t || ''; M.classList.toggle('on', !!t); if (t && s) tm = setTimeout(() => M.classList.remove('on'), s * 1000); };
    const tasto = (ic, t, fn, c = '') => { const b = el('button', 'sub ' + c, `<i>${IC[ic] || ''}</i><span>${t}</span>`, fn); A.append(b); return b; };
    const TA = []; let R = [], alto = 150;
    // i tasti: un pezzo di pianoforte vero, le barre dello xilofono, le corde, le chiavi, le bolle o i tamburi
    function tasti(note) {
      K.replaceChildren(); TA.length = 0; const metti = (n, c, st, t) => { const b = el('div', 'sk ' + c, `<b>${t}</b>`); for (const k in st) b.style.setProperty(k, st[k]); K.append(b); const e = { n, el: b, nera: c.includes('ne') }; TA.push(e); return e; };
      if (I.tipo === 'pelli') { for (const p of TAMB) metti(p, 'p-' + p, {}, NOMEP[p]); }
      else if (I.tipo === 'tasti') { let a, b; if (note) { a = min(...note); b = max(...note); while (NERI.has(a % 12)) a--; while (NERI.has(b % 12)) b++; } else { a = 60; b = por ? 72 : 84; } const bi = []; for (let n = a; n <= b; n++) if (!NERI.has(n % 12)) bi.push(n); while (bi.length < 8) { b++; while (NERI.has(b % 12)) b++; bi.push(b); } for (const n of bi) metti(n, 'bi', {}, nomeNota(n)); bi.forEach((n, i) => { if (i < bi.length - 1 && NERI.has((n + 1) % 12)) metti(n + 1, 'ne', { left: (i + 1) / bi.length * 100 + '%', width: 60 / bi.length + '%' }, ''); }); }
      else { const L = note || (por ? [60, 62, 64, 65, 67, 69, 71, 72] : [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79]); L.forEach((n, i) => metti(n, '', { '--c': TINTE[n % 12], '--k': i / max(1, L.length - 1) }, I.tipo === 'bolle' ? LALA[i % 6] : nomeNota(n))); }
      if (I.tipo === 'pelli') prepara('batteria', PEZZI); else prepara(id, TA.map(e => e.n + ot)); misura();
    }
    const misura = () => { R = TA.map(e => { const b = e.el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, e]; }); alto = innerHeight - K.getBoundingClientRect().top; }, sotto = (x, y) => { let z = null; for (const q of R) if (x >= q[0] && x < q[2] && y >= q[1] - 6 && y < q[3] + 30) { if (q[4].nera) return q[4]; z ||= q[4]; } return z; };
    // ------------------------------------------------------------ suonare
    let mossa = 0, lato = 0, forza = 0, soffia = 0, inc = null, guida = null, orch = null, fase = 'libero', gioia = 0; const giu = new Map();
    const vibra = e => { const c = e.el.classList; c.remove('ora2'); void e.el.offsetWidth; c.add('ora2'); };
    const colpo = (e, tenuta) => { mossa = 1; lato ^= 1; forza = 1; if (tiene) soffia = tenuta || .5; const i = TA.indexOf(e); nota3(TA.length > 1 ? clamp((R[i]?.[0] - (R[0]?.[0] || 0)) / max(1, innerWidth * .8)) : .5); vibra(e); };
    const incidi = (n, on) => { if (!inc) return; const t = Math.round((performance.now() - inc.t0) / 10), k = I.tipo === 'pelli' ? PEZZI.indexOf(n) : n + ot; if (on) { inc.e.push([t, k, 30]); return inc.e.at(-1); } };
    const premi = (e, p) => { const v = guida && e !== guida.t ? .15 : I.tipo === 'pelli' ? .40 : .34, s = I.tipo === 'pelli' ? suona('batteria', e.n, { v }) : suona(id, e.n + ot, { v }); e.el.classList.add('giu'); giu.set(p, { e, s, i: incidi(e.n, 1), t: performance.now() }); colpo(e, 9); if (guida && e === guida.t) avanti(); else if (fase === 'libero' && M.classList.contains('on')) dico(''); };
    const lascia = p => { const q = giu.get(p); if (!q) return; giu.delete(p); if (![...giu.values()].some(o => o.e === q.e)) q.e.el.classList.remove('giu'); if (tiene) { q.s.via(); if (!giu.size) soffia = min(soffia, .12); } if (q.i) q.i[2] = max(6, Math.round((performance.now() - q.t) / 10)); };
    K.addEventListener('pointerdown', ev => { ev.preventDefault(); if (fase === 'tutti') return; try { K.setPointerCapture(ev.pointerId); } catch { /* niente */ } const e = sotto(ev.clientX, ev.clientY); if (e) premi(e, ev.pointerId); });
    K.addEventListener('pointermove', ev => { const q = giu.get(ev.pointerId); if (!q && !(ev.buttons && fase !== 'tutti')) return; const e = sotto(ev.clientX, ev.clientY); if (e && e !== q?.e) { if (guida && e !== guida.t && q) return; lascia(ev.pointerId); premi(e, ev.pointerId); } }); for (const t of ['pointerup', 'pointercancel']) K.addEventListener(t, ev => lascia(ev.pointerId));
    const PC = 'asdfghjklòàù', PN = { w: 1, e: 3, t: 6, y: 8, u: 10, o: 13, p: 15 }, kd = ev => { if (ev.key === 'Escape') { ev.preventDefault(); return chiudi(); } if (ev.repeat || F.classList.contains('on') || fase === 'tutti') return; const k = ev.key.toLowerCase(), L = TA.filter(e => !e.nera); let e = L[PC.indexOf(k)]; if (!e && PN[k] != null) e = TA.find(t => t.n === (L[0]?.n || 60) + PN[k]); if ((k === ' ' || k === 'enter') && guida && !document.activeElement?.closest?.('button')) e = guida.t; if (e && PC.indexOf(k) + 1 || e) { ev.preventDefault(); premi(e, 'k' + k); } }, ku = ev => lascia('k' + ev.key.toLowerCase()); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('resize', misura);
    // ------------------------------------------------------------ una canzone: si accende il tasto da toccare, e la musica aspetta
    const banda = c => (c.ritmo ? accompagna(canzone(c.con), { acc: 'piano', tamburi: 0 }) : accompagna(c, { acc: I.acc }));
    function impara(c) {
      foglio(); fase = 'guida'; D.classList.add('guidata'); comandi(); const N = []; let t = 0; for (const [n, d] of c.m) { if (n) N.push({ n, t, d }); t += d; } tasti(c.ritmo ? null : [...new Set(N.map(e => e.n))].sort((a, b) => a - b)); const E = c.ritmo ? [] : banda(c); notte(E); guida = { c, N, i: -1, E, ie: 0, L: t }; B.classList.add('on'); B.firstChild.style.transform = 'scaleX(0)'; dico(c.ritmo ? `${c.n}: tocca il tamburo che si accende` : `${c.n}: tocca il tasto che si accende`, 4.5); prossima();
    }
    const segna = () => { for (const e of TA) e.el.classList.remove('ora', 'poi'); if (!guida) return; const G = guida, a = TA.find(e => e.n === G.N[G.i]?.n), b = G.N[G.i + 1] && TA.find(e => e.n === G.N[G.i + 1].n); G.t = a; if (b && b !== a) b.el.classList.add('poi'); if (a) { a.el.classList.add('ora'); vibra(a); } };
    function prossima() { guida.i++; if (guida.i >= guida.N.length) return imparata(); segna(); }
    function avanti() {
      const G = guida, a = G.N[G.i], b = G.N[G.i + 1], fino = b ? b.t : G.L, q = G.c.q || .32; B.firstChild.style.transform = `scaleX(${(G.i + 1) / G.N.length})`; while (G.ie < G.E.length && G.E[G.ie][0] < fino - 1e-6) { const e = G.E[G.ie++]; suona(e[1], e[2], { v: e[3] * .9, t: max(0, (e[0] - a.t) * q), dur: e[4] * q }); } prossima();
    }
    function imparata() { const c = guida.c; guida = null; D.classList.remove('guidata'); for (const e of TA) e.el.classList.remove('ora', 'poi'); fase = 'attesa'; dico('Adesso tutti insieme!'); sfx.ok(); gioia = 1.5; setTimeout(() => !chiuso && tutti(c), 1500); }
    // poi si riascolta intera, a tempo, con il gruppo
    function tutti(c, fine) {
      fase = 'tutti'; comandi(); const q = c.q || .30; let M0, E; if (c.ritmo) { const base = canzone(c.con), Lb = base.m.reduce((s, x) => s + x[1], 0), Lr = c.m.reduce((s, x) => s + x[1], 0), L = min(Lb, Lr * 2); M0 = []; for (let k = 0; k < L; k += Lr) for (const e of melodia(c, 'batteria', { v: .34 })) if (e[0] + k < L) M0.push([e[0] + k, ...e.slice(1)]); E = [...accompagna(base, { acc: 'piano', tamburi: 0 }), ...melodia(base, 'violino', { v: .20 })].filter(e => e[0] < L); } else { M0 = melodia(c, id, { v: .32, ot }); E = accompagna(c, { acc: I.acc }); }
      const L = [...M0, ...E].sort((a, b) => a[0] - b[0]); notte(L); B.classList.add('on'); dico(''); orch = new Orchestra(L, c.ritmo ? canzone(c.con).q : q, { su: e => { const t = TA.find(x => x.n === (c.ritmo ? e[2] : e[2] - ot)); if (!t) return; t.el.classList.add('giu'); setTimeout(() => t.el.classList.remove('giu'), min(260, e[4] * q * 700)); colpo(t, e[4] * q); }, fine: () => { orch = null; (fine || premio)(c); } }); H.joy = 0;
    }
    function premio(c) {
      fase = 'fine'; comandi(); B.classList.remove('on'); sfx.applausi(); gioia = 3; g.pet.joy = 3; g.fx.burst(bx, ALT + .35, bz, 26, ['#ffe27a', '#ff8fb0', '#8fc4ff', '#b8f0a0'], 2.2, .13, 1.3, 1.5); (S.suo ||= {})[c.k] = (S.suo[c.k] || 0) + 1; S.n.canzoni = (S.n.canzoni || 0) + 1; const n = g.guadagna('canzone', c.p > 24 ? 12 : c.p ? 9 : 7, bx, ALT + .4, bz, 6); g.emit('suona', c.k, id); save();
      foglio(b => { b.append(el('h3', '', 'Bravissima!'), el('p', '', `«${c.n}» ${I.con}.`), ...(n ? [el('p', 'suin1', `<b>+${n}</b>${IC.stella}`)] : [])); const w = el('div', 'suz'); w.append(el('button', 'bt lieve', 'Ancora', () => impara(c)), el('button', 'bt', 'Un’altra canzone', () => lista())); b.append(w); });
    }
    // ------------------------------------------------------------ i fogli: l'elenco delle canzoni, il disco appena inciso
    function foglio(f, c = '') { F.className = 'suf ' + c; F.replaceChildren(); F.classList.toggle('on', !!f); D.classList.toggle('fogl', !!f); if (f) { const b = el('div', 'sufb'); F.append(b); f(b); } }
    F.addEventListener('pointerdown', e => { if (e.target === F && fase !== 'fine' && fase !== 'inciso') { sfx.tick(); libero(); } });
    function lista() {
      if (orch) { orch.via(); orch = null; } fase = 'scelta'; guida = null; D.classList.remove('guidata'); comandi(); dico(''); B.classList.remove('on'); const L = I.tipo === 'pelli' ? RITMI : CANZONI, mie = L.filter(c => !c.p || spartito(c)), alt = L.filter(c => c.p && !spartito(c));
      foglio(b => { b.append(el('h3', '', I.tipo === 'pelli' ? 'Che ritmo suoni?' : 'Che cosa suoni?')); const w = el('div', 'sul'); for (const c of mie) { const n = S.suo?.[c.k] || 0; w.append(el('button', 'suc' + (n ? ' ok' : ''), `<i>${IC[n ? 'ok' : 'nota']}</i><b>${c.n}</b><small>${c.au}</small>`, () => { sfx.pop(); impara(c); })); } b.append(w); if (alt.length) { b.append(el('h4', '', `Altri ${alt.length} spartiti, nel negozio di musica`)); const v = el('div', 'sul'); for (const c of alt) v.append(el('div', 'suc no', `<i>${IC.lucchetto}</i><b>${c.n}</b><small>${c.p} ${IC.stella}</small>`)); b.append(v, el('button', 'bt lieve', 'Portami al negozio di musica', () => { chiudi(); setTimeout(() => g.vaiA('b6'), 700); })); } }, 'lun');
    }
    function libero() { if (orch) { orch.via(); orch = null; } fase = 'libero'; guida = null; D.classList.remove('guidata'); foglio(); B.classList.remove('on'); tasti(); comandi(); }
    // ------------------------------------------------------------ incidere un disco
    function registra() {
      if (inc) { const e = inc.e, t = (performance.now() - inc.t0) / 1000; inc = null; comandi(); if (e.length < 4) { dico('Suona almeno qualche nota, poi il disco si può tenere', 3); return; } const z = e[0][0], E = e.map(x => [x[0] - z, x[1], x[2]]).flat(), n = (S.miei || []).length + 1, d = { n: 'Il disco di Bea ' + n, s: id, c: COP[(n - 1) % 6], e: E }; fase = 'inciso';
        foglio(b => { b.append(el('h3', '', 'Hai inciso un disco'), el('p', '', 'Come si chiama?')); const i = document.createElement('input'); i.className = 'suin'; i.maxLength = 26; i.value = d.n; i.setAttribute('aria-label', 'Nome del disco'); i.addEventListener('keydown', v => { v.stopPropagation(); if (v.key === 'Enter') i.blur(); }); b.append(i); const w = el('div', 'suz'); w.append(el('button', 'bt lieve', 'Rifallo', () => { foglio(); libero(); registra(); }), el('button', 'bt', 'Tieni il disco', () => { d.n = i.value.trim() || d.n; S.miei ||= []; S.miei.push(d); if (S.miei.length > DISCHI_MAX) S.miei.shift(); S.n.incisi = (S.n.incisi || 0) + 1; save(true); g.emit('incide'); sfx.ok(); gioia = 2; libero(); dico(`«${d.n}» è fra i tuoi dischi`, 3.5); })); b.append(w); }); return; }
      if (fase !== 'libero') libero(); inc = { t0: performance.now(), e: [] }; sfx.tick(); comandi(); dico('Suona: sto registrando', 3);
    }
    let bR = null; function comandi() { A.replaceChildren(); bR = null; if (fase === 'tutti') { tasto('avanti', 'Salta', () => { const o = orch; orch = null; if (o) { const f = o.fine; o.via(.3); f?.(); } }); return; } if (['fine', 'scelta', 'inciso', 'attesa'].includes(fase)) return; if (fase === 'guida') { tasto('nota', 'Altre canzoni', lista); tasto('mano', 'Suona libera', libero); return; } if (!inc) tasto('nota', I.tipo === 'pelli' ? 'Ritmi' : 'Canzoni', lista, 'pr'); bR = tasto('', inc ? 'Ferma' : 'Registra', registra, inc ? 'reg on' : 'reg'); }
    // ------------------------------------------------------------ Bea, la tartarughina, il tempo che passa
    const ya = g.yaw, pi0 = g.pitch, da = g.p.clone(), h0 = g.head; let t = 0, chiuso = 0; const vg = I.mano ? 0 : clamp(giro(q.ry + va - ry), -1.7, 1.7); g.modal++; g.fermaDisco?.(); const mb = mood.brano; mood.brano = () => { }; g.v.set(0, 0, 0); sfx.pop(); const lp = va > 0 ? -1 : 1, px = W2(lp * (I.mano ? .66 : I.d < 0 ? .98 : .80), I.mano ? davanti + .04 : I.d < 0 ? .30 : I.d + .16), pr = I.mano || I.d < 0 ? q.ry + va * .55 : Math.atan2(bx - px[0], bz - px[1]) + lp * .5;
    H.vassoi = null; const P0 = new T.Vector3();
    g.cine = dt => {
      dt = min(dt, .05); t += dt; const e = ss(0, .5, t), p = g.p, A2 = H.arm; p.set(lerp(da.x, bx, e), lerp(da.y, Y0 + (I.h || 0), e) + (I.h ? sin(min(1, t / .5) * PI) * .18 : 0), lerp(da.z, bz, e)); g.head = h0 + giro(ry + vg * .24 - h0) * e; g.spd = 0; g.ground = true; forza = max(0, forza - dt * 5.5); mossa = max(0, mossa - dt * .8); soffia = max(0, soffia - dt); gioia = max(0, gioia - dt); H.joy = fase === 'fine' ? gioia : 0; H.siede = I.h ? clamp((t - .15) * 4) : 0; H.mani = -1.15; H.regge = 0;
      const dond = sin(t * (fase === 'tutti' ? 4.4 : 2.6)) * (.030 + .045 * mossa); H.root.position.copy(p); H.root.rotation.set(0, g.head, 0); H.update(dt, 0, 0, 0); if (fase === 'fine' && gioia > 0 && !I.mano) { /* esulta: le braccia le muove lei */ } else posa(dt, dond); if (!H.siede) H.root.position.y += abs(sin(t * 4.4)) * .016 * mossa;
      for (const o of NO) { if (o.t > 1.7) { o.o.visible = false; continue; } o.t += dt; const k = o.t / 1.7; o.o.position.set(o.x + o.dx * k + sin(o.t * 4 + o.f) * .05, o.y + k * .62, o.z + k * .10); o.o.rotation.set(0, q.ry + va - (ry - 0) + sin(o.t * 3 + o.f) * .3, sin(o.t * 5 + o.f) * .22); o.o.scale.setScalar(.9 * min(1, k * 7) * (1 - ss(.65, 1, k))); }
      g.petGo = { x: px[0], y: Y0, z: px[1], ry: pr }; if (mossa > .3 && g.pet.joy < .2 && fase === 'tutti') g.pet.joy = .5; orch?.tick(); if (orch) B.firstChild.style.transform = `scaleX(${orch.parte})`;
      if (inc) { const s = (performance.now() - inc.t0) / 1000; if (bR) bR.lastChild.textContent = `Ferma  ${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`; if (s > LUNGO || inc.e.length > 500) registra(); }
    };
    // dove vanno le mani, strumento per strumento (0 = destra, 1 = sinistra)
    const J = [0, 0]; function posa(dt, dond) {
      const [a, b] = H.arm, w = ss(.25, .7, t), k = exp(18, dt); J[0] = lerp(J[0], lato ? 0 : forza, k); J[1] = lerp(J[1], lato ? forza : 0, k); const va2 = (A, x, y, z) => { A.rotation.x = lerp(A.rotation.x, x, w); A.rotation.y = lerp(A.rotation.y, y, w); A.rotation.z = lerp(A.rotation.z, z, w); }; H.body.rotation.z += dond * .8; H.head.rotation.z += dond * 1.6; H.head.rotation.y += vg * (.50 + .10 * sin(t * .7)) * w;
      if (I.m === 'tasti') { va2(a, -1.28 + J[0] * .26, 0, .10 + J[0] * .10); va2(b, -1.28 + J[1] * .26, 0, -.10 - J[1] * .10); H.head.rotation.x += .16 - .10 * min(1, abs(vg)); }
      else if (I.m === 'corde') { va2(a, -1.45 + J[0] * .18, 0, .26 - J[0] * .16); va2(b, -1.62 + J[1] * .18, 0, -.26 + J[1] * .16); }
      else if (I.m === 'mazze') { va2(a, -1.42 - J[0] * .55, 0, .02); va2(b, -1.42 - J[1] * .55, 0, -.02); H.head.rotation.x += .12 - .08 * min(1, abs(vg)); }
      else if (id === 'chitarra') { stru.scale.setScalar(1.14); stru.position.set(-.035, .245, .158); stru.rotation.set(.10, .10, -1.08 + dond * .5); va2(a, -.86, 0, .62 + sin(t * 9) * .10 * mossa + forza * .20); va2(b, -1.18, 0, .30 + sin(t * 1.3) * .05); }
      else if (id === 'violino') { stru.scale.setScalar(1.35); arco.scale.setScalar(1.22); stru.position.set(.092, .462, .190); stru.rotation.set(1.30, .30, -.46); va2(b, -1.62, 0, .30); const s = soffia > 0 ? sin(t * 5.2) : sin(t * 1.2) * .3; va2(a, -1.52, 0, .40 + s * .18); arco.position.set(-.075 + s * .070, .478 - s * .012, .262); arco.rotation.set(.10, .20, -1.36); H.head.rotation.z -= .10; }
      else if (id === 'sax') { stru.position.set(0, .505, .245); stru.rotation.set(-.06 + dond * .6 - .10 * min(1, soffia), 0, dond * .5); va2(a, -.98, 0, .40 + J[0] * .07); va2(b, -1.16, 0, -.40 - J[1] * .07); H.body.rotation.x += -.05 * min(1, soffia); }
      else if (id === 'microfono') { va2(a, -1.92, 0, .52); stru.position.set(-.020, .505, .285); stru.rotation.set(-.62, 0, -.10); va2(b, -.5 - soffia * .7 - forza * .5, 0, 1.05 + sin(t * 2.4) * .16); H.head.rotation.x -= .06 * min(1, soffia); }
    }
    const cam = g.cam; /* seduta di spalle non si vedrebbe: si gira un po' verso di noi, con il busto e di più con la testa */ g.shot = dt => { const k = exp(4.2, dt); cam.position.lerp(oc, k); mira.lerp(gua, k); cam.lookAt(mira); const W = innerWidth, Q = innerHeight, giu2 = Math.round((D.classList.contains('fogl') ? .10 * Q : alto * .47) * ss(.1, .8, t)); cam.setViewOffset(W, Q, 0, giu2, W, Q); H.root.visible = true; };
    function chiudi() {
      if (chiuso) return; chiuso = 1; g.suonando = null; orch?.via(); inc = null; for (const p of [...giu.keys()]) lascia(p); D.classList.remove('on'); setTimeout(() => D.remove(), 260); document.body.classList.remove('pescando'); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', misura); for (const o of via) { if (o.gruppo) o.gruppo.removeFromParent(); else mo.togli(o); } base.removeFromParent(); for (const o of nas) o.vivo = 0; if (nas.length) nas.rifai(); cam.clearViewOffset(); mood.brano = mb; H.siede = 0; H.joy = 0; g.cine = null; g.shot = null; g.petGo = null; g.modal--; g.yaw = ya; g.pitch = pi0; g.head = q.ry; const [x, z] = I.d < 0 ? [da.x, da.z] : [bx, bz]; g.p.set(x, Y0, z); g.v.set(0, 0, 0); mo.pr = 0; mo.P.x = 1e9; sfx.pop(); save();
    }
    X.onclick = () => chiudi(); libero(); dico(I.tipo === 'pelli' ? 'Suona come vuoi, o scegli un ritmo' : 'Suona come vuoi, o scegli una canzone', 4); g.suonando = { TA, premi, lascia, lista, impara, libero, registra, chiudi, tutti, get fase() { return fase; }, get guida() { return guida; }, get orch() { return orch; }, vis };
  }
}
