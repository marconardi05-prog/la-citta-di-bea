// Il podere di Bea: la sua casa e il suo giardino, nella città vera. metti(f) toglie il livello che c'era e costruisce quello nuovo:
// muri, prato, viale, ostacoli, luci della sera, fumo, vetri, acqua. Tutto quello che si vede e si tocca intorno a casa passa da qui.
import * as T from 'three';
import { Geo, lampade, fotoLampi, mixc, col, U } from './core.js';
import { CASA, TINTA, PORTA, inMondo, inCasa, casaZone, casaParte, vernicia, E0, E1 } from './villa.js';
import { giardino, CORTE, LARGO, FONTANA, XG, ZG, curvaV } from './giardino.js';
import { giri, stanze, aperture, MURO, Y1, ANGOLO, T3 } from './pianta.js';
import { vasche, acqua, cascata, lastra } from './acqua.js';
import { VASCHE, PELO, bordo, dentroV, fondoV, CONCHIGLIA } from './vasca.js';
import { orto } from './ortoforme.js';
import { giardinoCresce, angoloTarta } from './angoliforme.js';
import { passo } from './crescono.js';
import { PODERE, PIAZZA, SCAVO } from './map.js';
import { S } from './save.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, S3 = 310, W0 = '#fffaf0', GOLD = '#ffc83d', LEAF = ['#2f9e44', '#46b84f', '#6fcf4a', '#2b8a55'], FL = ['#ff3f66', '#ffc21f', '#ffffff', '#a558ff', '#ff7a2a', '#ff7fb0', '#4f9cff'];
export { E0, E1 };
export const fase = () => Math.max(1, Math.min(6, S.villa?.lv || 1));
// la porta di casa è sempre nello stesso punto, dalla casetta alla villa
export const USCIO = [-.95, 2.6];
export const portaDiBea = (i, spec) => { const [x, z] = inMondo(USCIO[0], USCIO[1] + .89), [fx, fz] = inMondo(USCIO[0], USCIO[1] + .17); return { i, x, z, y: .05, ry: CASA.ry, spec, fx, fz, c: TINTA.porta, arco: 0, stile: 'villa', w: PORTA.w, h: PORTA.h, muro: 0 }; };

// il terreno intorno a casa: un foglietto che ricopre la sua parte della cartina grande (world.js), così si può ridipingere anche dopo che quella è già sulla scheda grafica
export class Prato {
  constructor(k) {
    const s = this.s = k.width / S3, X = v => Math.max(0, Math.min(k.width, Math.floor((v + S3 / 2) * s))), G = k.getContext('2d'), linea = (P, w, c) => { G.strokeStyle = c; G.lineWidth = w * s; G.lineCap = 'butt'; G.beginPath(); P.forEach(([x, z], i) => G[i ? 'lineTo' : 'moveTo']((x + S3 / 2) * s, (z + S3 / 2) * s)); G.stroke(); };
    // dove una volta c'era la casetta torna il prato (la piazza resta com'è), e dalla strada parte il viale nuovo
    { const q = [X(-152), X(35), X(-126) - X(-152), X(57) - X(35)]; G.save(); G.beginPath(); G.rect(...q); G.clip(); G.fillStyle = '#000'; G.beginPath(); G.rect(...q); G.arc((PIAZZA.x + S3 / 2) * s, (PIAZZA.z + S3 / 2) * s, (PIAZZA.R + .6) * s, 0, TAU); G.fill('evenodd'); G.restore(); } G.fillStyle = '#0f0'; G.beginPath(); G.arc((PIAZZA.x + S3 / 2) * s, (PIAZZA.z + S3 / 2) * s, (PIAZZA.R + .6) * s, PI * .80, PI * 1.20); G.arc((PIAZZA.x + S3 / 2) * s, (PIAZZA.z + S3 / 2) * s, 13 * s, PI * 1.20, PI * .80, true); G.fill();
    linea(PODERE.viale, 5.0, '#0f0'); linea(PODERE.viale, 3.5, '#f00');
    const x = this.x = X(PODERE.x - PODERE.hx), y = this.y = X(PODERE.z - PODERE.hz), c = this.c = document.createElement('canvas'); this.k = k; c.width = X(PODERE.x + PODERE.hx) - x; c.height = X(PODERE.z + PODERE.hz) - y; const g = this.g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(k, -x, -y); this.base = g.getImageData(0, 0, c.width, c.height); this.invia();
  }
  nuovo() { this.g.putImageData(this.base, 0, 0); }
  // un poligono in coordinate della casa: '#f00' ciottoli, '#0f0' pietra, '#00f' terra battuta, '#000' prato
  dipingi(c, P) { const { g, s, x, y } = this; g.fillStyle = c; g.beginPath(); for (const [u, v] of P) { const [X, Z] = inMondo(u, v); g.lineTo((X + S3 / 2) * s - x, (Z + S3 / 2) * s - y); } g.closePath(); g.fill(); }
  tondo(c, x, z, r) { this.dipingi(c, Array.from({ length: 32 }, (_, i) => [x + sin(i / 32 * TAU) * r, z + cos(i / 32 * TAU) * r])); }
  riga(c, x0, z0, x1, z1) { this.dipingi(c, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]); }
  invia(r) { const k = this.k, t = U.uMask?.value; if (k.width) { k.getContext('2d').drawImage(this.c, this.x, this.y); if (t) t.needsUpdate = true; } else if (r && t) r.copyTextureToTexture(this.t ||= new T.CanvasTexture(this.c), t, null, new T.Vector2(this.x, this.y)); if (this.t) this.t.needsUpdate = true; }
}
export class Podere {
  constructor(W, mo, scene) {
    Object.assign(this, { W, mo, scene, f: 0, pezzi: [], urti: [], copre: [], posti: {}, foglie: [], casa: [], parti: {}, aperto: null }); const R = this.root = new T.Group(); R.position.set(CASA.x, 0, CASA.z); R.rotation.y = CASA.ry; R.name = 'podere'; scene.add(R); R.updateMatrixWorld(true); (W.ombrosi ||= []).push(R);
  }
  libera() { const { W, mo } = this; mo.divisi(this.unaCasa); mo.divisi(this.unGiardino); for (const o of this.pezzi) { mo.togli(o); if (o.isMesh && !o.geometry.userData.L) o.geometry.dispose(); } for (const o of this.copre) mo.togli(o); W.solids.togli(this.urti); this.spegni?.(); if (this.ortoO) { for (const o of this.ortoO) { if (this.pezzi.includes(o)) continue; mo.togli(o); o.geometry.dispose(); } W.solids.togli(this.ortoU); this.ortoO = null; } this.viaAngoli(); this.pezzi = []; this.copre = []; this.urti = []; this.foglie = []; this.casa = []; this.aperto = null; for (const o of Object.values(this.parti || {})) if (o) mo.togli(o); this.parti = {}; }
  // un ostacolo in coordinate della casa
  urto(o) { const [X, Z] = inMondo(o.x, o.z), C = this.W.solids; const u = o.r != null ? C.cyl(X, Z, o.r, o.y0, o.y1) : C.obox(X, Z, CASA.ry + (o.ry || 0), 0, 0, o.hx, o.hz, o.y0, o.y1); u.pod = 1; this.urti.push(u); return u; }
  // la casa quando Bea è dentro: null da fuori; 'dentro' tetti, torri e balconi al loro posto, ma i muri sono quelli di casa.js; 0 e 1, per arredare, solo quello che sta sotto il piano che si guarda
  apri(p) {
    if (p === this.aperto) return; const { mo } = this; this.aperto = p; for (const o of this.casa) o.visible = p == null || p === 'dentro' && o.material !== mo.M.both && o.material !== mo.V?.both; for (const o of this.copre) { const i = mo.occ.indexOf(o); if (p == null && i < 0) mo.occ.push(o); else if (p != null && i >= 0) mo.occ.splice(i, 1); }
    for (const k of [0, 1, 'dentro']) { if (p === k && !this.parti[k]) { const o = this.parti[k] = mo.mobile(casaParte(this.f, mo.k0 || 0, k), 'both', this.root); o.updateMatrixWorld(true); } if (this.parti[k]) this.parti[k].visible = p === k; } mo.P.x = 1e9; mo.pr = 0;
  }
  // la casa vista da fuori, con i colori scelti da Bea
  pelle(f) {
    const { W, mo, root } = this, su = (g, m = 'both') => { const o = mo.mobile(g, m, root); o.updateMatrixWorld(true); this.pezzi.push(o); this.casa.push(o); return o; }, C = casaZone(f, mo.k0 || 0); for (const g of C.zone) su(g); for (const g of C.foglie) this.foglie.push(su(g, 'foglie')); if (C.vetri.length) { const o = W.vetri(C.vetri.map(v => [...v.slice(0, 4), v[4] ?? .8])); root.add(o); this.pezzi.push(o); this.casa.push(o); } if (C.fumo.length) { const o = W.fumi(C.fumo.map(([x, y, z]) => { const [X, Z] = inMondo(x, z); return [X, y, Z]; })); this.pezzi.push(o); this.casa.push(o); }
    this.unaCasa = mo.insieme(this.casa, root);
  }
  // colori nuovi: si rifà solo la casa, il giardino resta com'è
  ridipingi() {
    const { mo } = this, via = new Set(this.casa), a = this.aperto; mo.divisi(this.unaCasa); vernicia(); for (const o of via) { mo.togli(o); if (o.isMesh && !o.geometry.userData.L) o.geometry.dispose(); } this.pezzi = this.pezzi.filter(o => !via.has(o)); this.foglie = this.foglie.filter(o => !via.has(o)); this.casa = []; for (const o of Object.values(this.parti)) if (o) mo.togli(o); this.parti = {}; this.pelle(this.f); this.aperto = null; for (const o of this.casa) o.visible = true; if (a != null) this.apri(a); mo.pr = 0; mo.P.x = 1e9;
  }
  metti(f = fase()) {
    { let a = 9e3, b = 9e3, c = -9e3, d = -9e3; for (const p of [0, 1]) for (const s of stanze(f, p)) if (!s.aria) for (const P of s.parti) for (const [u, v] of P) { const [x, z] = inMondo(u, v); a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); } U.uCasa.value.set(a, b, c, d); }
    this.libera(); vernicia(); const { W, mo, root } = this, k0 = mo.k0 || 0, t0 = performance.now(), su = (g, m = 'both') => { const o = mo.mobile(g, m, root); o.updateMatrixWorld(true); this.pezzi.push(o); return o; }; this.f = f;
    // ---- la casa
    this.pelle(f);
    // muri che fermano, tetti su cui si può atterrare, e quello che la casa nasconde dietro di sé (così il telefono non lo disegna)
    const M = MURO / 2 + .06; for (const s of stanze(f)) {
      if (s.aria) continue; const y0 = s.p ? Y1 - .3 : -2, y1 = s.p ? E1 : E0; if (s.tonda) { const [cx, cz, a] = s.tonda, alto = !stanze(f).some(q => q.p > s.p && q.tonda === s.tonda); this.urto({ x: cx, z: cz, r: a + M + .06, y0, y1: y1 + (alto ? 1.2 : 0) }); if (!s.vetro && !(s.p && s.tonda === T3)) this.copri(cx, cz, a * .82, a * .82, y1); continue; }
      for (const P of s.parti) { if (P.length > 4) { this.urto({ x: (ANGOLO.x0 + ANGOLO.x1) / 2, z: ANGOLO.z, r: ANGOLO.d + M, y0, y1 }); continue; } const xs = P.map(p => p[0]), zs = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs), x = (a + b) / 2, z = (c + d) / 2; this.urto({ x, z, hx: (b - a) / 2 + M, hz: (d - c) / 2 + M, y0, y1 }); if (s.vetro || s.id === 'galleria') continue; this.copri(x, z, (b - a) / 2 - .2, (d - c) / 2 - .2, y1); if (!stanze(f).some(q => q.p > s.p && !q.tonda && q.parti.some(Q => Q.length === 4 && Q[0][0] === P[0][0] && Q[1][0] === P[1][0]))) this.urto({ x, z, hx: (b - a) * .22, hz: (d - c) * .30, y0: y1, y1: y1 + 1.5 }); } }
    // il gradino, i vasi ai lati della porta, e dal quarto livello il balcone con le sue colonne
    const xp = f < 4 ? -.95 : -1.37; this.urto({ x: xp, z: 2.80, r: f < 4 ? 1.5 : 2.4, y0: -1, y1: .07 }); for (const s of [-1, 1]) this.urto({ x: xp + s * (f < 4 ? 1.25 : 2.2), z: f < 4 ? 3.35 : 4.15, r: .22, y0: -1, y1: 1.1 }); if (f >= 4) { this.urto({ x: -1.36, z: 3.30, hx: 1.71, hz: .68, y0: E0 - .3, y1: E0 + .18 }); for (const x of [-2.86, .12]) this.urto({ x, z: 3.78, r: .22, y0: -1, y1: E0 }); }
    if (f === 6) { const R = T3[2] + .06; for (let i = 0; i < 8; i++) { const t = (i + .5) / 8 * TAU; this.urto({ x: T3[0] + sin(t) * R, z: T3[1] + cos(t) * R, r: .24, y0: -1, y1: E0 }); } for (const z of [1.0, -1.2]) this.urto({ x: -7.52, z, r: .26, y0: -1, y1: E0 }); }
    // ---- il giardino
    const g = giardino(f, { k0 }); for (const z of g.zone) { if (z.g) su(z.g); if (z.l) this.foglie.push(su(z.l, 'foglie')); } for (const u of g.urti) this.urto(u); this.posti = g.posti; const C2 = CORTE(f); if (C2) { const n = root.children.length, q = FONTANA; vasche(root, [[C2.x, q.y, C2.z, () => q.r], [C2.x, q.y2, C2.z, () => q.r2]], W.waterMat); for (const o of root.children.slice(n)) { o.updateMatrixWorld(true); this.pezzi.push(o); } }
    if (C2) this.pezzi.push(W.zampilli([[C2.x, 1.90, C2.z, .62, .72]].map(([x, y, z, r, h]) => { const [X, Z] = inMondo(x, z); return [X, y, Z, r, h]; }))); this.piscina(f);
    // ---- il terreno: niente erba sotto la casa, sul viale e nella corte
    const te = W.prato; te.nuovo(); for (const G of giri(f, 0, -.05)) if (G.chiuso) te.dipingi('#00f', G.lati.map(l => l.a)); te.tondo('#00f', xp, 2.8, f < 4 ? 1.35 : 2.25); const w = LARGO[f] / 2; if (f > 1) te.riga('#0f0', XG - w, 3.6, XG + w, ZG + 1); else for (let z = 4; z < ZG + .8; z += .5) te.tondo('#00f', curvaV(z), z, .30); te.riga('#0f0', XG - Math.max(w, 1.2), ZG - .2, XG + Math.max(w, 1.2), ZG + 1.4); if (C2) te.tondo('#0f0', C2.x, C2.z, C2.r - .05); if (f === 6) te.tondo('#0f0', T3[0], T3[1], T3[2] + .3); const V = VASCHE[f]; if (V) { const giro = d => Array.from({ length: 96 }, (_, i) => bordo(V, i / 96, d)); te.dipingi('#0f0', giro(-V.b - (f < 5 ? .9 : f < 6 ? 1.3 : 1.8))); te.dipingi('#ff0', giro(-V.b * .5)); for (const [x, z] of g.posti.sassi || []) te.tondo('#00f', x, z, .42); } this.gliAngoli(); this.nudo = te.g.getImageData(0, 0, te.c.width, te.c.height); this.terraA(); this.sotto = te.g.getImageData(0, 0, te.c.width, te.c.height); this.lOrto(); te.invia(mo.Q.r);
    // ---- le luci della sera: la porta, il viale, le finestre
    this.fisse0 = [[USCIO[0], 1.5, 3.7, 3.6, .85], ...g.luci, ...aperture(f, 0).filter(a => a.k === 'fin' && a.z > 1.5 && a.w > .7).map(a => [a.x, .6, a.z + 1.0, 3.0, .45])]; this.fisse = [...this.fisse0, ...this.orto.luci, ...this.fisseA]; this.lampioni([]);
    { const ca = new Set(this.casa); this.unGiardino = mo.insieme(this.pezzi.filter(o => !ca.has(o)), root); }
    this.posta(); this.ms = Math.round(performance.now() - t0); mo.pr = 0; return this;
  }
  // l'orto, a destra del giardino: si può rifare da solo quando diventa più grande (js/orto.js)
  lOrto(v = Math.max(1, Math.min(6, S.orto?.v || 1)), solo) {
    const { W, mo, root } = this, te = W.prato; for (const o of this.ortoO || []) { mo.togli(o); o.geometry.dispose(); } W.solids.togli(this.ortoU || []); const O = this.orto = orto(this.f, v, { k0: mo.k0 || 0 }), m = mo.mobile(O.g, 'both', root); m.castShadow = true; m.updateMatrixWorld(true); this.ortoO = [m]; if (O.vetri.length) { const q = W.vetri(O.vetri); root.add(q); q.updateMatrixWorld(true); this.ortoO.push(q); }
    const n = this.urti.length; for (const u of O.urti) { this.urto(u).vetro = 1; /* la telecamera passa: vetri, recinti e aiuole non la fermano */ } this.ortoU = this.urti.splice(n); if (solo) te.g.putImageData(this.sotto, 0, 0); for (const [c, P] of O.terra) te.dipingi(c, P); if (solo) { te.invia(mo.Q.r); this.fisse = [...this.fisse0, ...O.luci, ...this.fisseA]; } mo.pr = 0; mo.P.x = 1e9; this.dopoOrto?.(); return O;
  }
  // il giardino che cresce e l'angolo della tartaruga: si rifanno da soli quando vanno avanti di un passo (js/angoli.js). prova: i passi che si stanno solo guardando
  viaAngoli() { for (const o of this.angO || []) this.mo.togli(o); this.W.solids.togli(this.angU || []); this.angO = this.angU = null; }
  terraA() { for (const [c, P] of this.tarta.terra) this.W.prato.dipingi(c, P); }
  gliAngoli(solo) {
    this.viaAngoli(); const { W, mo, root } = this, k0 = mo.k0 || 0, p = k => this.prova?.[k] || passo(k), A = giardinoCresce(this.f, p('giardino'), { k0 }), B = this.tarta = angoloTarta(this.f, p('tarta'), { k0 }), O = this.angO = [];
    for (const g of [A.g, B.g]) if (g) { const m = mo.mobile(g, 'both', root); m.castShadow = true; m.updateMatrixWorld(true); O.push(m); } this.angM = [A.g ? O[0] : null, O.at(-1)]; if (B.acque.length) { const n = root.children.length; vasche(root, B.acque, W.waterMat); for (const o of root.children.slice(n)) { o.updateMatrixWorld(true); O.push(o); } }
    const n = this.urti.length; for (const u of [...A.urti, ...B.urti]) this.urto(u).vetro = 1; this.angU = this.urti.splice(n); this.fisseA = [...A.luci, ...B.luci]; if (solo) { this.fisse = [...this.fisse0, ...this.orto.luci, ...this.fisseA]; const te = W.prato; te.g.putImageData(this.nudo, 0, 0); this.terraA(); this.sotto = te.g.getImageData(0, 0, te.c.width, te.c.height); for (const [c, P] of this.orto.terra || []) te.dipingi(c, P); te.invia(mo.Q.r); } mo.pr = 0; mo.P.x = 1e9; this.dopoAngoli?.();
  }
  // le luci fisse della casa, più quelle che Bea ha messo in giardino: [x, y, z, raggio, forza] in coordinate della casa
  lampioni(L) { this.spegni?.(); const foto = fotoLampi(92, 16, 156, 86); lampade([...this.fisse, ...L].map(([x, y, z, R, k]) => { const [X, Z] = inMondo(x, z); return [X, y, Z, R, k]; })); this.spegni = () => { foto(); this.spegni = null; }; }
  // l'acqua della piscina e lo scavo nel terreno: chi ci cammina dentro si ritrova a nuotare (js/piscina.js)
  piscina(f) {
    const V = this.vasca = VASCHE[f] || null; if (!V) { SCAVO.fn = null; return; } SCAVO.fn = (X, Z) => { const [x, z] = inCasa(X, Z); if (Math.abs(x - V.x) > 3.4 * V.s || Math.abs(z - V.z) > 3.2 * V.s) return null; const d = dentroV(V, x, z); return d > 0 ? fondoV(V, x, z) : d > -V.b ? .07 : null; };
    const P = [], S = [], I = [], m = 96, n = 7; for (let i = 0; i < m; i++) for (let j = 0; j <= n; j++) { const b = bordo(V, i / m, 0), t = j / n, x = b[0] + (V.x - b[0]) * t, z = b[1] + (V.z - b[1]) * t; P.push(x, PELO, z); S.push(Math.max(0, dentroV(V, x, z)), 99, 99, 99); if (j < n) { const A = i * (n + 1) + j, B = (i + 1) % m * (n + 1) + j; I.push(A, A + 1, B + 1, A, B + 1, B); } }
    const su = (g, m) => { const o = new T.Mesh(g, m); this.root.add(o); o.updateMatrixWorld(true); this.pezzi.push(o); return o; }, W = this.W; su(lastra(P, S, new Array(P.length / 3).fill(0), I), this.acquaM ||= acqua('piscina')).renderOrder = 2;
    if (f === 6) { // il velo d'acqua che scende dalla conchiglia
      const C = CONCHIGLIA(V), P = [], S = [], I = [], a = 10, b = 12; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const t = j / b, u = i / a; P.push(C.x + (u - .5) * C.l * (1 + t * .22), C.y + .08 + .05 * t - (C.y - PELO + .14) * t ** 2.5, C.z + .34 + 1.78 * t); S.push(u, t * .62, 0, 0); if (i < a && j < b) { const A = j * (a + 1) + i; I.push(A, A + a + 1, A + a + 2, A, A + a + 2, A + 1); } } su(lastra(P, S, new Array(P.length / 3).fill(0), I), this.velo ||= cascata()).renderOrder = 3; }
  }
  copri(x, z, hx, hz, t) { const [X, Z] = inMondo(x, z), c = Math.cos(CASA.ry), s = Math.sin(CASA.ry); this.copre.push(this.mo.occlude(X, Z, c, s, hx, hz, t)); }
  // la cassetta delle lettere, accanto al cancello: la bandierina si alza quando c'è posta nuova
  posta() {
    const [x, z] = this.posti.posta, R = '#ff5f8a'; if (!this.cassetta) { const G = new Geo(), B = new Geo(), sin = Math.sin, cos = Math.cos; G.lathe(0, 0, 0, [[.13, 0], [.14, .03], [.05, .06], [.045, .74], [.07, .78]], W0, 12); for (let i = 0; i < 6; i++) { const a = i * 2.4; G.bolla(sin(a) * .13, .06 + (i % 2) * .03, cos(a) * .13, .062, LEAF[i % 4], 7); G.bolla(sin(a) * .15, .12 + (i % 2) * .04, cos(a) * .15, .038, FL[(i * 3) % 7], 7); }
      G.box(0, .78, 0, .34, .21, .48, R, { b: .02 }); G.at(0, .985, 0, 0, 1, PI / 2); { const n = 12; for (let i = 0; i < n; i++) { const a = PI * i / n, b = PI * (i + 1) / n, X = t => cos(t) * .17, Z = t => -sin(t) * .15; G.quad([X(b), .24, Z(b)], [X(a), .24, Z(a)], [X(a), -.24, Z(a)], [X(b), -.24, Z(b)], mixc(R, '#ffffff', .10)); G.tri(G.v(0, .24, 0, 0, 1, 0, col(R)), G.v(X(a), .24, Z(a), 0, 1, 0, col(R)), G.v(X(b), .24, Z(b), 0, 1, 0, col(R))); G.tri(G.v(0, -.24, 0, 0, -1, 0, col(R)), G.v(X(b), -.24, Z(b), 0, -1, 0, col(R)), G.v(X(a), -.24, Z(a), 0, -1, 0, col(R))); } } G.up(); G.box(0, .955, .245, .24, .022, .012, '#8a2a4a'); G.shape('cuore', { rosa: W0 }, 0, .875, .245, .12);
      B.rod([0, 0, 0], [0, .24, 0], .012, GOLD, 6); B.box(0, .15, .045, .014, .09, .10, GOLD, { b: .004 }); const k0 = this.mo.k0 || 0, c = this.cassetta = this.mo.mobile(G.build({ k0 }), 'both', this.root), b = this.bandiera = this.mo.mobile(B.build({ k0 }), 'both', this.root); b.rotation.order = 'YXZ'; c.rotation.y = b.rotation.y = 0; b.rotation.x = PI / 2; }
    this.cassetta.position.set(x, 0, z); this.bandiera.position.set(x + .185, .90, z + .10); this.root.updateMatrixWorld(true); this.urto({ x, z, r: .22, y0: -1, y1: 1.1 });
  }
  // da vicino le chiome davanti agli occhi si fanno trasparenti, come gli alberi della città
  passo(p) { const { mo } = this; for (const o of this.foglie) { const s = o.geometry.boundingSphere, [X, Z] = inMondo(s.center.x, s.center.z), vic = Math.hypot(p.x - X, p.z - Z) < s.radius + 7; const m = vic ? mo.V.foglie : mo.M.foglie; if (o.material !== m) o.material = m; } }
}
