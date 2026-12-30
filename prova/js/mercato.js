// Il mercato della piazza: chi sta dietro ai banchi e che cosa si fa davanti a ognuno. Qui c'è la bancarella di Bea, con Matteo che vende per lei.
import * as T from 'three';
import { Geo, clamp } from './core.js';
import { BANCHI, POSTI, nel, banco } from './bancarelle.js';
import { scritta } from './isola.js';
import { Abitante } from './abitanti.js';
import { S, save } from './save.js';
import { sfx, note } from './audio.js';
import { IC, el } from './ui.js';
import { voci, foto } from './roba.js';
import { cista, metti, togli } from './merce.js';
import { disegna } from './mercevista.js';
import { stato, bella, siVende, nomeDi, prezzo, vendi, richiesta, chiede, cercaTesto, passa, accontenta, PerChi, POSTI_BANCO } from './banchetto.js';
import { crea, FATTI } from './creazioni.js';
import { fotina } from './banco.js';
import { Passanti, aspetto } from './passanti.js';
import { fumetto } from './fumetti.js';
import { io } from './voltobea.js';
import { bottega } from './bottega.js';
import { cometa, bullone, lana, raro, baratto } from './scambi.js';
import { mancano } from './crescendo.js';
const { sin, cos, PI, atan2, max, random } = Math;
// dove sta chi vende, dietro al suo banco: di lato, indietro, alto quanto la pedana
const DOVE = { bea: [0, -.70, .36], vischio: [.10, -.30, .34], tempesta: [.05, -.62, .46], lana: [0, -.72, .32], cometa: [0, -.30, .30], bullone: [-.36, -.72, .34] };
const MATTEO = { id: 'matteo', nome: 'Matteo', k: 'volpe', seme: 0, cap: 'basco', capC: '#ff5f8f', s: 1.62, opt: { scarf: true, scarfC: '#ffffff' }, extra: G => { G.at(0, 0, 0); G.box(0, .10, .118, .20, .20, .012, '#ff8fb4', { b: .006 }); G.shape('cuore', { rosa: '#ffffff' }, 0, .20, .128, .07); G.up(); } };
export function setup(g) {
  const SC = { root: g.world, Q: g.Q, scene: g.world }; for (const s of g.W.scritteBanchi || []) scritta(SC, s.t, s);
  const M = g.mercato = new Mercato(g);
  for (const b of BANCHI) { const [a, d, y] = DOVE[b.k], [x, z] = nel(b, a, d); M.chi[b.k] = new Abitante(g, { ...(b.k === 'bea' ? MATTEO : { ...aspetto(b.j), id: 'banco' + b.j }), x, y, z, ry: b.ry, muto: 1 }); }
  M.gente = new Passanti(g, M); M.rifai();
  // gli altri banchi: un tasto solo, e si apre tutto quello che vendono
  for (const [k, icon] of [['vischio', 'fiore'], ['tempesta', 'pesce']]) { const q = banco(k), [x, z] = nel(q, 0, 1.6); g.thing({ x, y: 0, z, r: 2.1, icon, label: 'Cosa vendi?', fn: () => { g.head = atan2(q.x - g.p.x, q.z - g.p.z); M.chi[k].salto = 1; bottega(g, k, q.t, k === 'vischio' && 'Si posano sui piatti, quando li decori: così valgono di più.'); } }); }
  for (const [k, icon, label, fn, when] of [['lana', 'abito', 'Fammi una cosa di lana', lana], ['cometa', 'stella', 'Cos’hai oggi?', cometa, raro], ['bullone', 'gira', 'Barattiamo?', bullone, baratto]]) { const q = banco(k), [x, z] = nel(q, 0, 1.6); g.thing({ x, y: 0, z, r: 2.1, icon, label, ...(when ? { when: () => !!when() } : {}), fn: () => { g.head = atan2(q.x - g.p.x, q.z - g.p.z); M.chi[k].salto = 1; fn(g, M.chi[k]); } }); }
  { const q = banco('cometa'), [x, z] = nel(q, 0, 1.6); g.thing({ x, y: 0, z, r: 2.1, pr: -.1, icon: 'bacchetta', label: 'Vendi magie?', when: () => mancano('magie').length > 0, fn: () => { g.head = atan2(q.x - g.p.x, q.z - g.p.z); M.chi.cometa.salto = 1; g.magieCometa(); } }); }
  // quello che Bea prepara in un gioco finisce nello zainetto (gioco.js lo mostra sulla carta di fine partita)
  g.creato = (id, stelle) => {
    const r = richiesta(), m = crea(id, stelle, r?.t === 'fatto' ? r.k : ''); if (!m) return null; const si = metti(m), n = el('div', 'gop', '<span></span><p><b></b><small></small></p>'); if (si) { S.n.creati = (S.n.creati || 0) + 1; g.emit('creato', m.k); }
    n.firstChild.append(fotina(g, 'zo' + m.k + 160, G => disegna(G, m), 160)); n.querySelector('b').textContent = nomeDi(m); n.querySelector('small').textContent = !si ? 'Lo zainetto è pieno: questa volta resta qui' : chiede(m) ? `Nello zainetto. ${PerChi(r)} vale ${prezzo(m) + r.piu} stelline: vai da Matteo` : `Nello zainetto. Da Matteo vale ${prezzo(m)} stelline`; return n;
  };
  g.cercano = id => { const r = richiesta(); return r?.t === 'fatto' && FATTI[r.k].id === id ? cercaTesto(r) : ''; };
  // portata direttamente a casa di chi la cercava, vale come da Matteo
  g.cercato = (m, j) => { const r = richiesta(); if (!r || r.j !== j || !m || !chiede(m)) return 0; const p = prezzo(m) + r.piu; accontenta(); g.emit('richiesta', j); return p; };
  const b = M.b, [x, z] = nel(b, 0, 1.55); M.cosa = g.thing({ x, y: 0, z, r: 2.1, icon: 'zaino', label: 'Porta a Matteo', fn: () => M.apri() }); g.ups.push((dt, t) => M.passo(dt, t));
}
class Mercato {
  constructor(g) { this.g = g; this.chi = {}; this.b = banco('bea'); this.R = new T.Group(); this.R.position.set(this.b.x, 0, this.b.z); this.R.rotation.y = this.b.ry; g.world.add(this.R); this.vista = new Map(); this.volo = []; }
  // ---------------------------------------------------------------- le cose sul banco, viste come le ha fatte lei
  posto(m) { m.p ??= (() => { const P = new Set(stato().L.map(q => q.p)); for (let i = 0; i < POSTI_BANCO; i++) { const k = [1, 2, 0, 3, 5, 6, 4, 7][i]; if (!P.has(k)) return k; } return 0; })(); return POSTI[m.p]; }
  rifai(nuove) {
    const mo = this.g.W.motore, L = stato().L; for (const [m, o] of this.vista) if (!L.includes(m) && !this.volo.some(v => v.o === o)) { mo.togli(o); this.vista.delete(m); } let i = 0;
    for (const m of L) if (!this.vista.has(m)) { const G = new Geo(); disegna(G, m); const o = mo.mobile(G.build(), 'both', this.R), { x, y, z } = this.posto(m); o.position.set(x, y, z); o.rotation.y = (m.p * 2.4 % 1 - .5) * .5; o.castShadow = true; this.vista.set(m, o); if (nuove) { o.visible = false; this.volo.push({ o, m, t: -.25 - .22 * i++, da: null, a: [x, y, z], su: 1 }); } } mo.pr = 0; mo.P.x = 1e9;
  }
  passo(dt) {
    const g = this.g; if ((this.tr = (this.tr || 0) - dt) < 0) { this.tr = 4; const r = richiesta(); if (r && !r.vis && g.libera()) { r.vis = 1; if (r.n > 1) g.ui.toast(cercaTesto(r), 'cuore', 4200); } }
    if (!stato().inc || !g.libera()) this.tp = 0; else if ((this.tp += dt) > .9) this.incassa(); for (let i = this.volo.length - 1; i >= 0; i--) { const v = this.volo[i], o = v.o; v.t += dt; if (v.t < 0) continue;
      if (v.su) { /* dalle mani di Bea al suo posto sul banco */ if (!v.da) { v.da = this.R.worldToLocal(new T.Vector3(g.p.x + sin(g.head) * .3, g.p.y + .55, g.p.z + cos(g.head) * .3)); o.visible = true; sfx.whoosh?.(); } const k = clamp(v.t / .42), e = k * k * (3 - 2 * k); o.position.set(v.da.x + (v.a[0] - v.da.x) * e, v.da.y + (v.a[1] - v.da.y) * e + sin(k * PI) * .45, v.da.z + (v.a[2] - v.da.z) * e); o.scale.setScalar(.6 + .4 * e); if (k >= 1) { this.volo.splice(i, 1); sfx.pop(); note(72 + (v.m.p % 5) * 2, .10, .3); } continue; }
      /* dal banco alla borsa di chi compra */ const k = clamp(v.t / .55), e = k * k * (3 - 2 * k); v.da ||= o.position.clone(); const q = this.R.worldToLocal(new T.Vector3(v.chi.x, .42 * v.chi.s, v.chi.z)); o.position.set(v.da.x + (q.x - v.da.x) * e, v.da.y + (q.y - v.da.y) * e + sin(k * PI) * .4, v.da.z + (q.z - v.da.z) * e); o.scale.setScalar(1 - .65 * e); if (k >= 1) { this.volo.splice(i, 1); this.vista.delete(v.m); g.W.motore.togli(o); }
    }
  }
  // venduti mentre Bea era altrove
  venduti(V) { if (!V.length) return; this.rifai(); for (const j of V) { this.g.emit('vende', 0); if (j != null) this.g.emit('richiesta', j); } }
  venduto(m, chi, piu, per) { const p = vendi(m, piu, per), o = this.vista.get(m), g = this.g, vicino = Math.hypot(g.p.x - this.b.x, g.p.z - this.b.z) < 14; if (o) this.volo.push({ o, m, t: -.2, chi }); this.chi.bea.salto = 1; if (vicino) { g.fx.burst(this.b.x, 1.15, this.b.z, 6 + Math.min(12, p), ['#ffd257', '#fff0b0', '#ff9dba'], .8, .10, .9, -.2); note(84, .12, .3); note(88, .10, .3); } g.emit('vende', p); }
  // ---------------------------------------------------------------- appena Matteo vende, le stelline arrivano a Bea, dovunque sia
  incassa() { const B = stato(), n = B.inc, L = B.vd || [], g = this.g, a = this.chi.bea, vicino = !g.inside && Math.hypot(g.p.x - this.b.x, g.p.z - this.b.z) < 14; this.tp = 0; if (!n) return; B.inc = 0; B.vd = []; S.n.incassi = (S.n.incassi || 0) + n; save(); g.gain(n, g.p.x, g.p.y + .9, g.p.z); g.hero.joy = Math.max(g.hero.joy, 1.2); sfx.star?.(); g.ui.toast(L.length === 1 ? `Matteo ha venduto: ${L[0]}, +${n}` : L.length ? `Matteo ha venduto ${L.length} cose: +${n}` : `Matteo ti ha mandato ${n} stelline`, 'stella', 3000); if (vicino) a.salto = 1; if (vicino && !B.L.length) fumetto(g, a, 'Il banco è vuoto. Che cosa mi porti?'); }
  // ---------------------------------------------------------------- lo schermo: a sinistra il banco, a destra lo zainetto. Si tocca una cosa e passa dall'altra parte
  apri() {
    const g = this.g, a = this.chi.bea; g.head = atan2(this.b.x - g.p.x, this.b.z - g.p.z);
    if (!S.seen.matteo) return g.ui.talk([[a.chi, 'Ciao Bea! Io sono Matteo. Tu fai le cose, io le vendo.'], [io(), 'E che cosa piace alla gente?'], [a.chi, 'Dipende da chi passa. Ma i piatti ben decorati spariscono per primi.']], null, () => { S.seen.matteo = 1; save(); setTimeout(() => this.apri(), 80); });
    this.venduti(passa()); this.rifai(); const nuove = [], box = el('div', 'bqa'), A = el('div', 'bqp'), Z = el('div', 'bqp'), ri = el('div', 'bqr'), gA = el('div', 'bqg'), gZ = el('div', 'bqg bqz'); A.append(el('h3', '', 'Sul banco'), gA); Z.append(el('h3', '', 'Nel tuo zainetto'), gZ); box.append(ri, A, Z);
    const P = g.ui.panel('Bancarella di Bea', box, { wide: 1, cls: 'bqf', close: () => this.sistema(nuove) });
    const cella = (v, m, fn) => { const b = el('button', 'zai bqc'), s = el('span'); s.append(foto(g, v, 132)); b.append(s); if (m.q && m.t === 'pesce') b.append(el('i', '', IC.stella.repeat(m.q))); const e = el('em', '', IC.stella); e.append(prezzo(m)); b.append(e); if (v.q > 1) b.append(el('u', '', '×' + v.q)); b.setAttribute('aria-label', `${nomeDi(m)}, ${prezzo(m)} stelline`); b.onclick = () => fn(b); return b; };
    const vista = m => ({ key: 'bq' + JSON.stringify({ ...m, p: 0 }), f: G => disegna(G, m), q: 1 }), scuoti = b => { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); sfx.no(); };
    const disegnaTutto = () => {
      const B = stato(), r = richiesta(); ri.replaceChildren(); ri.hidden = !r; if (r) { ri.append(el('span', '', '')); ri.firstChild.textContent = cercaTesto(r); const e = el('b', '', '+' + r.piu + IC.stella); ri.append(e); }
      gA.replaceChildren(...Array.from({ length: POSTI_BANCO }, (_, i) => { const m = B.L[i]; return m ? cella(vista(m), m, b => { if (!cista(m)) return scuoti(b), g.zainoPieno(); B.L.splice(B.L.indexOf(m), 1); delete m.p; metti(m); const k = nuove.indexOf(m); if (k >= 0) nuove.splice(k, 1); sfx.tick(); disegnaTutto(); }) : el('div', 'zai vuo'); }));
      const L = voci().filter(v => v.m && siVende(v.m)); gZ.replaceChildren(...L.map(v => { const c = cella(v, v.m, b => { if (B.L.length >= POSTI_BANCO) return scuoti(b), g.ui.toast('Il banco è pieno', 'zaino'); const m = v.m; togli(m); delete m.p; B.L.push(m); this.posto(m); nuove.push(m); save(); sfx.pop(); disegnaTutto(); }); if (r && chiede(v.m)) c.classList.add('vuole'); return c; })); if (!L.length) gZ.append(el('p', 'bqn', 'Qui arrivano i piatti che cucini, i pesci che peschi e i braccialetti di conchiglie.'));
    }; disegnaTutto(); this.P = P;
  }
  // chiuso lo schermo, le cose nuove volano al loro posto e Matteo dice la sua sulla migliore o sulla peggiore
  sistema(nuove) {
    const g = this.g, a = this.chi.bea; this.rifai(1); const N = nuove.filter(m => stato().L.includes(m)); if (!N.length) return; S.n.portate = (S.n.portate || 0) + N.length; save(); a.salto = 1; g.emit('banco', N.length);
    const n = S.n.portate % 3, D = N.some(chiede) ? 'Questo lo aspettavano. Arrivo subito!' : N.some(bella) ? ['Bellissimo lavoro. Questo va via in un attimo.', 'Lo metto davanti a tutto.', 'Vedrai che fila.'][n] : ['Bene, lo sistemo qui.', 'Si vende, si vende.', 'Qualcuno lo prende di sicuro.'][n];
    setTimeout(() => fumetto(g, a, D), 500 + N.length * 220); this.gente.visita = Math.min(this.gente.visita, 3);
  }
}
