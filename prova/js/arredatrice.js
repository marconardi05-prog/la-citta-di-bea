// Bea arreda la stanza di qualcun altro: la porta accanto all'uscita, la stanza vuota, le voglie di chi ci abita e quello che può spendere.
// Le mani sono le stesse di casa sua (js/arreda.js) e i mobili si appoggiano allo stesso modo (js/mobilia.js): cambia solo di chi è la stanza.
import * as T from 'three';
import { Geo, U, mixc } from './core.js';
import { el, IC } from './ui.js';
import { Stanza, AZIONI, sfumato, soffittoS, ferma } from './interni.js';
import { NUOVA, stanze } from './pianta.js';
import { CARTE, PAVI, parete, pavimento } from './carte.js';
import { CAT, CATEG } from './catalogo.js';
import { Mobilia, forma, fondi, conLivelli, strato, pareti } from './mobilia.js';
import { Arreda, figura, campione, parole } from './arreda.js';
import { RICHIESTE, PORTE, haStanza, stanza, voglie, piace, comincia, finita } from './lavori.js';
import { casa, amicizia } from './vicini.js';
import { sf } from './sfide.js';
import { con } from './nomi.js';
import { S, save } from './save.js';
import { sfx } from './audio.js';
const PI = Math.PI, TAU = PI * 2, W0 = '#fffaf0', { sin, cos, min, max, hypot, atan2 } = Math, P0 = -1, { w: W, d: D, h: H } = NUOVA, SALA = stanze(1, P0)[0];
const prezzo = id => CAT[id]?.p || 0, resta = l => l.bg - l.m.reduce((n, o) => n + prezzo(o[0]), 0);
// ---------------------------------------------------------------- le cose che ci ha messo Bea
class Cose extends Mobilia {
  get f() { return 1; }
  leggi() { this.L = !this.l ? [] : this.l.m.filter(q => CAT[q[0]]).map(([id, v, x, z, ry, y]) => ({ id, a: CAT[id], v: v || 0, x, z, ry: ry || 0, p: P0, y: y || 0 })); return this; }
  scrivi(ora) { const n = v => Math.round(v * 1000) / 1000; this.l.m = this.L.map(o => [o.id, o.v, n(o.x), n(o.z), n(o.ry), n(o.y)]); save(ora); }
  luci() { }
  di(r, l) { this.r = this.casa = r; this.l = l; this.uni = []; this.leggi(); this.unisci(); this.legami(); return this; }
  // tutto in pochi disegni: uno per terra e uno per ogni parete
  unisci() {
    const r = this.r; for (const o of this.uni) { o.geometry.dispose(); o.removeFromParent(); } this.uni = []; const Q = new Map();
    for (const o of this.L) { const w = o.a.muro ? this.parete(o) : null, k = w ? r.lato(w.w) : -1; if (!Q.has(k)) Q.set(k, []); Q.get(k).push({ g: forma(o.id, o.v), x: o.x, y: o.y, z: o.z, ry: o.ry }); }
    for (const [k, l] of Q) this.uni.push(conLivelli(r.mesh(fondi(l, 0, 3), r.mats.both, k < 0 ? r.root : r.p[k].su, k < 0)));
  }
  legami() {
    const r = this.r, C = r.C; C.togli(this.U); this.U = []; r.things.splice(0, r.things.length, ...r.things.filter(t => !t.mob));
    for (const o of this.L) { const a = o.a; if (strato(a) === 'terra' && !a.passa && a.h) { const u = C.obox(o.x, o.z, o.ry, 0, 0, a.s[0], a.s[1], -.2, a.h); u.mob = 1; this.U.push(u); } this.azione(o, r); }
  }
  azione(o, r) {
    const a = o.a, k = a.az || o.id, A = AZIONI[k], g = this.g; if (!A || k === 'niente') return; const { x, z, ry } = o, w = a.muro ? .1 : 0;
    r.things.push({ mob: 1, x, z, y: a.soffitto || a.muro ? 0 : min(1, o.y), box: [x, z, ry, max(.05, a.s[0] - .04), a.muro ? .05 : max(.05, a.s[1] - .04)], vx: x + sin(ry) * w, vz: z + cos(ry) * w, r: A.box ?? .62, pr: A.pr || 0, icon: A.icon, label: A.label, fn: () => A.fn(g, r, { n: o.id, x, z, ry, v: o.v, y: 0, h: o.y || 0, px: g.p.x, pz: g.p.z }) });
  }
  sciogli() { this.raccogli(1); this.p = P0; for (const o of this.uni) o.visible = false; this.gr = new T.Group(); this.r.root.add(this.gr); for (const o of this.L) this.disegna(o); }
  raccogli(solo) { if (!this.gr) return; for (const o of this.L) o.m = null; this.gr.removeFromParent(); this.gr = null; this.p = null; if (solo) return; this.unisci(); this.legami(); this.g.st.ombre(this.r); }
}
// ---------------------------------------------------------------- la stanza
function nuova(g, j, tinta, come) {
  const l = stanza(j), n = casa(j).nome, notte = U.uNight.value > .45;
  const r = new Stanza(g, { nome: RICHIESTE[j].s, sotto: 'In casa ' + con('di', n), w: W, d: D, h: H, seed: j * 7 + 3, amb: notte ? .80 : .90, luci: { hi: notte ? 2.0 : 2.25, si: notte ? 1.3 : 1.7, cielo: notte ? '#dcd8ff' : '#ffffff', terra: notte ? '#b79cff' : '#ffe2ea', sole: notte ? '#ffe6c8' : '#fff8ee', bloom: .24 }, sfondo: notte ? sfumato('#20246a', '#6a58b8', '#b08ad0') : sfumato('#8fd0ff', '#ffe9d0') });
  r.ora = +notte; r.j = j; r.chi = 'v' + j; r.lavoro = l; r.coperta = 1; r.F.box(0, -.44, 0, W + .56, .42, D + .56, r.crema, { b: .06, skip: '', ao: .7 });
  for (const p of r.p) { p.su = new T.Group(); p.grp.add(p.su); p.G.box(0, H - .001, -.14, p.L + .56, .09, .30, r.crema, { skip: 'b', b: .02 }); for (const s of [-1, 1]) p.G.box(s * (p.L / 2 + .15), -.02, -.165, .28, H + .03, .27, r.crema, { skip: 'k' }); }
  r.finestra(0, 0, { t: tinta, w: 1.4, h: 1.35, y: 1.0 }); r.finestra(1, 0, { t: tinta, w: 1.2, h: 1.35, y: 1.0 }); for (const [x, z] of [[-1.9, .7], [1.9, .7], [0, -1.1]]) r.luce(x, 2.3, z, .40, 2.5);
  r.portaUscita(3, 0, { c: tinta, label: 'Torna ' + con('da', n) });
  // quale delle quattro pareti è il muro numero w della pianta
  const FA = pareti(1, P0, SALA), dove = new Map(FA.map(q => [q.T[0].w, r.p.findIndex(p => p.nx * q.n[0] + p.nz * q.n[1] > .9)])); r.lato = w => dove.get(w) ?? 0; r.nasc = []; for (const [w] of dove) r.nasc[w] = 0;
  // pareti, pavimento e soffitto si rifanno da soli quando Bea cambia carta
  const V = []; r.veste = () => {
    for (const o of V.splice(0)) { o.geometry.dispose(); o.removeFromParent(); } const c = CARTE[l.c] || CARTE.panna, pv = PAVI[l.p] || PAVI.miele, F = (fn, p) => { const G = new Geo(); fn(G); const o = r.mesh(ferma(G, r.lamp, r.amb), r.mats.both, p, false); V.push(o); return o; };
    for (const p of r.p) F(G => { G.at(p.x, 0, p.z, p.ry); parete(G, { x0: -p.L / 2 - .03, x1: p.L / 2 + .03, h: H, B: [], st: c, T: [{ a: -p.L / 2 - .03, b: p.L / 2 + .03, i: 0, w: 0 }], segna: (i, fn) => fn() }); G.up(); }, p.grp);
    F(G => pavimento(G, [[-W / 2, D / 2], [W / 2, D / 2], [W / 2, -D / 2], [-W / 2, -D / 2]], pv, (x, z) => 1 - .16 * Math.exp(-min(W / 2 - Math.abs(x), D / 2 - Math.abs(z)) / .3), .004, j + 5, [[-W / 2, -D / 2], [W / 2, D / 2]]), r.root); r.tetto = F(G => soffittoS(G, W, D, H, { c1: c.c[0], c2: c.c[1] }, j), r.root); r.tetto.visible = !r.doll;
  };
  r.veste(); r.mob = new Cose(g).di(r, l);
  // dall'alto, mentre si arreda: via il soffitto e i muri fra chi guarda e la stanza
  r.alto = su => { r.doll = !!su; r.tetto.visible = !su; if (!su) for (const p of r.p) p.grp.visible = true; }; r.upd.push(() => { for (const [w, k] of dove) r.nasc[w] = r.p[k].grp.visible ? 0 : 1; });
  // chi ci abita viene a vedere quando è finita, poi torna di là
  let a = null; r.arriva = (x, z) => { if (!a) { a = r.abita({ ...come, x: 0, z: D / 2 - .4, fn: null, muto: 1 }); a.o.updateMatrixWorld(true); } r.capo = a; a.o.visible = true; a.sposta(0, 0, D / 2 - .4); const h = atan2(x, z - D / 2 + .4), L = hypot(x, z - D / 2 + .4); let t = 0; a.guida = h; const passo = dt => { t = min(1, t + dt / max(.5, L * .8)); a.sposta(x * t, 0, D / 2 - .4 + (z - D / 2 + .4) * t); a.hop = Math.abs(sin(t * L * 5)) * .07; if (t < 1) return; a.hop = 0; a.guida = null; const i = r.upd.indexOf(passo); if (i >= 0) r.upd.splice(i, 1); a.col = r.C.cyl(x, z, .25 * a.s, -.5, .7); }; r.upd.push(passo); };
  r.via = () => { if (!a) return; if (a.col) { r.C.togli([a.col]); a.col = null; } a.sposta(0, -9, 0); a.o.visible = false; r.capo = null; };
  r.cuori = () => { const q = a || g.p; for (let i = 0; i < 16; i++) g.fx.add(q.x + (Math.random() - .5) * .7, 1 + Math.random() * .5, q.z + .3, (Math.random() - .5) * .5, .7 + Math.random() * .7, .2, ['#ff7f9d', '#ffb3c8', '#ff5f83'][i % 3], .15, 1.4, -.1); }; r.sale = () => amicizia(j);
  r.prima = () => { r.via(); r.capo = null; }; r.dopo = () => { if (l.b >= 0 && !S.seen.arredaaltri) { S.seen.arredaaltri = 1; save(); g.say('pet', 'È tutta vuota! Tocca «Arreda» e riempiamola.', 4200); } };
  return r.fatto();
}
// ---------------------------------------------------------------- le mani di Bea
const MOBILI = ['notte', 'salotto', 'cucina', 'bagno', 'studio', 'giochi', 'musica'], DETTAGLI = ['luci', 'tappeti', 'muro', 'piccole', 'verde'];
const VENDE = Object.keys(CAT).filter(id => { const a = CAT[id]; return a.p > 0 && !a.fg && !a.giard && a.r !== 'giardino' && id !== 'scatolone' && !a.scatto; }).sort((a, b) => CAT[a].p - CAT[b].p);
class Mani extends Arreda {
  get modi() { return false; } /* qui la stanza è già una sola */
  constructor(g) { super(g); this.G = g; this.rep = {}; }
  ic(x, z) { return [x, z]; } im(x, z) { return [x, z]; } vc(x, y, z) { return [x, y, z]; } get ry0() { return 0; } cassa() { } quota(a) { return a.soffitto ? a.y + H - 2.48 : 0; } battezza() { } vedi() { } prova() { }
  apri() {
    const g = this.G, r = g.inside; if (this.on || !r?.mob || g.busy || g.ride || g.act || g.cine || g.modal) return; this.on = 1; this.p = P0; this.r = r; this.l = r.lavoro; r.via();
    const c = Object.create(r); c.qui = SALA; c.piani = { [P0]: { g: r.nasc, gr: r.root, stanze: [SALA] } }; this.g = Object.create(g, { mobilia: { value: r.mob }, casa: { value: c } });
    g.modal++; document.body.classList.add('arredo'); g.v.set(0, 0, 0); g.nascosta = 1; g.hero.root.visible = g.pet.root.visible = false; g.ui.zitto(); g.ui.tq = []; g.ui.tvia(); g.mani = []; g.ui.scelte?.([]); g.ui.action(null); sfx.velluto(); g.ui.fade();
    this.c = { x: 0, z: 0, yaw: 0, pitch: innerHeight > innerWidth ? 1.13 : .98, dist: 9 }; this.giu = 0; this.te = 1; this.passi = []; this.sel = this.mano = null; this.P = new Map(); this.coda = []; this.scheda = this.l.b >= 0 ? 'voglie' : 'mobili'; this.st = SALA; r.alto(1); r.mob.sciogli(); this.ring(); this.avviso = 0; this.pagina(); this.c.dist = this.giusta(SALA); this.a = { ...this.c }; g.shot = dt => this.tic(dt); g.st.ombre(r);
  }
  chiudi() {
    if (!this.on) return; const g = this.G, r = this.r; this.molla(); this.scegli(null); this.on = 0; g.shot = null; g.cam.clearViewOffset(); document.body.classList.remove('arredo'); this.ui.remove(); this.ui = null; this.an?.removeFromParent(); r.mob.raccogli(); r.mob.scrivi(true); r.alto(0); this.g = g; g.nascosta = 0; g.hero.root.visible = g.pet.root.visible = true; g.fuso = 0; g.tele = 1; g.dk = 1; g.stretto = 0; this.posto(); const V = voglie(r.j, CAT), fatta = V.length && V.every(q => q.ok);
    if (fatta) this.finita(r); else { g.yaw = g.head + PI; g.modal = max(0, g.modal - 1); } g.ui.fade(); sfx.ok();
  }
  // tutto come voleva: chi ci abita entra a vedere
  finita(r) {
    const g = this.G, C = r.C, p = g.p; let B = null; for (let x = -2.6; x <= 2.6; x += .3) for (let z = -.4; z <= D / 2 - .7; z += .3) { const q = { x, z }; C.push(q, 0); const d = hypot(x - p.x, z - p.z); if (hypot(q.x - x, q.z - z) > .02 || d < 1.15) continue; const v = Math.abs(d - 1.7) + Math.abs(x) * .15; if (!B || v < B.v) B = { x, z, v }; }
    B ||= { x: .9, z: D / 2 - .8 }; g.head = atan2(B.x - p.x, B.z - p.z); { const fuori = y => { const x = p.x + sin(y) * 2.9, z = p.z + cos(y) * 2.9; return max(0, Math.abs(x) - W / 2 + .3) + max(0, Math.abs(z) - D / 2 + .3); }; g.yaw = [.6, -.6].map(k => g.head + PI + k).sort((a, b) => fuori(a) - fuori(b))[0]; } /* di sbieco: chi entra si vede accanto a Bea, non dietro */ r.arriva(B.x, B.z); sfx.porta(); g.hero.joy = 1.6; g.fx.burst(0, 1.6, 0, 30, ['#ffffff', '#ffd0e4', '#ffe9a0'], 3.2, .2, 1, 1.4);
    setTimeout(() => { g.modal = max(0, g.modal - 1); g.emit('arredata', r.j); if (!sf().a.some(x => x.c === 'v' + r.j)) finita(r.j); }, 1500);
  }
  foto() { this.g.mobilia.scrivi(); const l = this.l; this.passi.push(JSON.stringify([l.m, l.c, l.p])); if (this.passi.length > 30) this.passi.shift(); this.ui?.querySelector('.ar-indietro')?.classList.remove('spento'); }
  annulla() { const q = this.passi.pop(); if (!q) return; const l = this.l, M = this.g.mobilia, [m, c, p] = JSON.parse(q), carta = c !== l.c || p !== l.p; Object.assign(l, { m, c, p }); this.scegli(null); for (const o of M.L) o.m?.removeFromParent(); M.leggi(); for (const o of M.L) M.disegna(o); if (carta) this.r.veste(); this.dopo(); this.lista(); sfx.whoosh(); if (!this.passi.length) this.ui.querySelector('.ar-indietro').classList.add('spento'); }
  incassa(gia) { const o = this.sel, M = this.g.mobilia; if (!o) return; if (!gia) this.foto(); for (const q of [o, ...M.sopra(o)]) this.togli(q); this.sel = null; this.G.fx.burst(o.x, .5, o.z, 14, ['#ffe0b0', '#ffffff', '#ffd0e0'], 1.6, .16, .6, 2); sfx.petal(); this.dopo(); this.lista(); }
  tira(id, v, punto) { const c = prezzo(id), q = resta(this.l); if (c > q) { sfx.no?.(); return this.dice(this.l.m.length ? `Costa ${c}, ne restano ${q}. Tocca una cosa e mettila via.` : `Costa ${c}, e ne restano ${q}.`, 3600); } super.tira(id, v, punto); }
  dopo(o) { super.dopo(o); this.conto(); }
  // ================================================================ lo schermo
  // col telefono dritto le richieste stanno in alto e gli avvisi sopra la striscia: la stanza resta libera in mezzo
  get testa() { const b = this.ui?.querySelector('.ar-voglie'); return b && innerHeight > innerWidth ? max(64, b.offsetTop + b.offsetHeight) : 64; }
  dice(t, ms) { super.dice(t, ms); const b = this.ui?.querySelector('.ar-dice'), s = this.ui?.querySelector('.ar-giu'); if (!b || !s) return; const su = innerHeight > innerWidth; b.style.top = su ? 'auto' : ''; b.style.bottom = su ? innerHeight - s.offsetTop + 10 + 'px' : ''; }
  schede() { return [...(this.l.b >= 0 ? [['voglie', 'Richieste', IC.stella]] : []), ['mobili', 'Mobili', IC.divano || IC.casa], ['dettagli', 'Dettagli', IC.fiore || IC.stella], ['colori', 'Colori', IC.pennello]]; }
  pagina() { super.pagina(); this.ui.classList.add('vicino'); this.conto(1); }
  nome() { const n = this.ui?.querySelector('.ar-nome'); if (n) n.textContent = RICHIESTE[this.r.j].s; }
  // le voglie di chi ci abita, con la spunta, e le stelline che può ancora spendere
  conto(zitto) {
    if (!this.ui) return; let b = this.ui.querySelector('.ar-voglie'); if (!b) this.ui.append(b = el('div', 'ar-voglie')); const V = voglie(this.r.j, CAT), q = resta(this.l), k = JSON.stringify([V.map(w => w.ora + '' + w.ok), q]); if (b.dataset.k === k) return; const eran = b.dataset.f === '1', ok = V.length > 0 && V.every(w => w.ok); b.dataset.k = k; b.dataset.f = +ok; b.innerHTML = '';
    for (const w of V) { const r = el('p', w.ok ? 'si' : ''); r.append(el('i', '', w.ok ? IC.ok : '')); r.append(w.t + (w.n > 1 && !w.ok ? ` ${w.ora}/${w.n}` : '')); b.append(r); } b.append(el('p', 'soldi', IC.stella + '<span>Da spendere ' + max(0, q) + '</span>')); this.ui.querySelector('.ar-fatto')?.classList.toggle('chiama', ok); if (ok && !eran && !zitto) { sfx.star(); this.dice('È tutto come voleva. Quando ti piace, tocca «Fatto».', 4200); }
    // se per quello che manca non bastano più, si dice come si rimedia: una volta sola finché non cambia qualcosa
    const corto = V.some(w => !w.ok && w.q !== 'carta' && w.q !== 'pav' && min(...VENDE.filter(n => piace(w, n, CAT[n])).map(prezzo)) > q); if (corto && !this.avviso) setTimeout(() => this.on && this.dice('Per quello che manca non bastano: tocca una cosa e mettila via.', 4600), zitto ? 700 : 300); this.avviso = corto;
    for (const c of this.ui.querySelectorAll('.ar-c[data-p]')) c.classList.toggle('no', +c.dataset.p > q);
  }
  lista() {
    const li = this.ui?.querySelector('.ar-lista'); if (!li) return; const k = this.scheda, l = this.l, rep = this.rep[k] ||= k === 'mobili' ? MOBILI[0] : DETTAGLI[0], id = k + (k === 'mobili' || k === 'dettagli' ? rep : ''), x0 = li.dataset.k === id ? li.scrollLeft : 0, y0 = li.dataset.k === id ? li.scrollTop : 0, tutto = this.chiesto; li.dataset.k = id; this.occhio?.disconnect(); this.occhio = null; li.innerHTML = ''; this.coda.length = 0; const q = resta(l), fine = () => { super.filtra(); li.scrollLeft = x0; li.scrollTop = y0; };
    if (k === 'colori') { for (const [t, D0, c0] of [['c', CARTE, l.c], ['p', PAVI, l.p]]) for (const n in D0) { const c = el('button', 'ar-c' + (n === c0 ? ' on' : ''), '', () => this.applica(t, n)), f = el('div', 'ar-f'); c.append(f, el('span', '', D0[n].n)); this.pigro(f, () => campione(this.G, t, n)); li.append(c); } return fine(); }
    let L; if (k === 'voglie') { const V = voglie(this.r.j, CAT).filter(w => w.q !== 'carta' && w.q !== 'pav'), vi = new Set(); L = []; for (const w of [...V.filter(w => !w.ok), ...V.filter(w => w.ok)]) for (const n of VENDE) if (!vi.has(n) && piace(w, n, CAT[n])) { vi.add(n); L.push(n); } if (!L.length) { li.append(el('p', 'ar-vuoto', 'Guarda in «Colori»: pareti e pavimenti sono lì.')); return; } }
    else { const R = el('div', 'ar-rep'); for (const n of k === 'mobili' ? MOBILI : DETTAGLI) R.append(el('button', 'chip' + (n === rep && !tutto ? ' on' : ''), CATEG.find(c => c[0] === n)[1], () => { this.rep[k] = n; this.cercava = false; { const i = this.ui.querySelector('.ar-cerca input'); i.value = ''; } sfx.tick(); this.lista(); })); li.append(R); L = VENDE.filter(n => tutto ? (k === 'mobili' ? MOBILI : DETTAGLI).includes(CAT[n].r) : CAT[n].r === rep); }
    for (const n of L) { const a = CAT[n], c = el('button', 'ar-c' + (a.p > q ? ' no' : '')), f = el('div', 'ar-f'); c.dataset.p = a.p; c.append(f, el('span', '', a.n), el('em', '', IC.stella + a.p)); c.setAttribute('aria-label', a.n); c.dataset.t = parole(a); this.pigro(f, () => figura(this.G, n, 0)); this.mani(c, n, 0); li.append(c); } fine();
  }
  // cercando si guarda in tutti i reparti insieme
  filtra() { const q = !!this.chiesto; if (q !== !!this.cercava) { this.cercava = q; return this.lista(); } super.filtra(); }
  applica(t, id) { this.scopri(); const l = this.l, k = t === 'c' ? 'c' : 'p'; if (l[k] === id) return; this.foto(); l[k] = id; this.r.veste(); save(); sfx.ok(); this.G.fx.burst(0, 1.2, 0, 26, ['#ffffff', '#ffd0e4', '#ffe9a0'], 3.4, .22, .9, 1.4); this.lista(); this.conto(); }
}
// ---------------------------------------------------------------- nelle case: la porta accanto all'uscita
export function setup(g) {
  const M = new Mani(g);
  g.lavori = {
    // in una stanza da arredare: 1 si può, 2 c'è una richiesta che aspetta
    qui: () => g.inside?.mob && g.inside.lavoro && !M.on ? g.inside.lavoro.b >= 0 ? 2 : 1 : 0, apri: () => M.apri(), mani: M,
    comincia(j, i) { comincia(j, i, CAT); g.ui.toast(i ? 'Nella stanza accanto c’è qualcosa da cambiare.' : 'La stanza vuota è dietro la porta con la targhetta.', 'porta', 4200); },
    porta(r, j, tinta) {
      const u = PORTE[j]; if (u == null) return; const a = r.capo, c = mixc(tinta, '#3a5a9a', .42), come = { id: 'st' + j, k: a.k, cap: a.cap, capC: a.capC, nome: a.nome, s: a.s, seme: a.seme, opt: a.opt, extra: a.extra }, [x, z] = r.su(3, u, 1.15);
      const t = r.portaUscita(3, u, { c, label: '', fn: () => haStanza(j) ? g.entra('lav' + j, () => nuova(g, j, tinta, come), { x, y: 0, z, head: PI, yaw: 0 }) : g.say(a.chi, 'Lì c’è una stanza vuota. Prima o poi trovo qualcuno che me la arredi.', 3600) }); t.pr = -.2;
      Object.defineProperty(t, 'label', { get: () => !haStanza(j) ? 'Apri la porta' : stanza(j).b >= 0 ? 'Vai ad arredare' : RICHIESTE[j].s, enumerable: true, configurable: true }); r.insegna(RICHIESTE[j].s, { k: 3, u, y: 2.62, w: 1.35, c });
    }
  };
}
