// Il podere di Bea: la sua casa e il suo giardino, nella città vera. metti(f) toglie la fase che c'era e costruisce la nuova:
// muri, prato, vialetto, ostacoli, luci della sera, fumo, vetri. Tutto quello che si vede e si tocca intorno a casa passa da qui.
import * as T from 'three';
import { Geo, lampade, fotoLampi, mixc, col, U } from './core.js';
import { CASA, TINTA, PORTA, inMondo, casaZone, casaParte } from './villa.js';
import { giardino, arco, PISCINA, cuorePolare } from './giardino.js';
import { giri, stanze, aperture, MURO, H0, H1, Y1, TORRE, TORRE2 } from './pianta.js';
import { vasche } from './acqua.js';
import { PODERE } from './map.js';
import { S } from './save.js';
const PI = Math.PI, S3 = 310, W0 = '#fffaf0', GOLD = '#ffc83d', LEAF = ['#2f9e44', '#46b84f', '#6fcf4a', '#2b8a55'], FL = ['#ff3f66', '#ffc21f', '#ffffff', '#a558ff', '#ff7a2a', '#ff7fb0', '#4f9cff'];
export const E0 = H0 + .10, E1 = Y1 + H1 + .05;
export const fase = () => Math.max(1, Math.min(6, S.villa?.lv || 1));
// la porta di casa è sempre nello stesso punto, dalla casetta alla villa
export const portaDiBea = (i, spec) => { const [x, z] = inMondo(0, 2.74 + .75), [fx, fz] = inMondo(0, 2.77); return { i, x, z, y: .07, ry: CASA.ry, spec, fx, fz, c: TINTA.porta, arco: 0, stile: 'villa', w: PORTA.w, h: PORTA.h, muro: 0 }; };

// il terreno intorno a casa: un foglietto che ricopre la sua parte della cartina grande (world.js), così si può ridipingere anche dopo che quella è già sulla scheda grafica
export class Prato {
  constructor(k) {
    const s = this.s = k.width / S3, X = v => Math.floor((v + S3 / 2) * s), x = this.x = X(PODERE.x - PODERE.hx - 1), y = this.y = X(PODERE.z - PODERE.hz - 1), c = this.c = document.createElement('canvas'); this.k = k; c.width = X(PODERE.x + PODERE.hx + 1) - x; c.height = X(PODERE.z + PODERE.hz + 1) - y; const g = this.g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(k, -x, -y);
    // si parte dal prato: via quello che c'era dipinto intorno alla casetta di prima
    const P = []; for (let a = -30; a <= 30; a += 3) { const [u, v] = arco(a), q = 1 - .10 / Math.hypot(u, v - 21.4); P.push([u * q, 21.4 + (v - 21.4) * q]); } P.push([9.78, 8.62], [13.6, 5.18], [15.9, 6.6], [15.9, -17.6], [-15.9, -17.6], [-15.9, 6.6], [-13.6, 5.18], [-9.78, 8.62]); this.dipingi('#000', P); this.base = g.getImageData(0, 0, c.width, c.height); this.invia();
  }
  nuovo() { this.g.putImageData(this.base, 0, 0); }
  // un poligono in coordinate della casa: '#f00' ciottoli, '#0f0' pietra, '#00f' terra battuta, '#000' prato
  dipingi(c, P) { const { g, s, x, y } = this; g.fillStyle = c; g.beginPath(); for (const [u, v] of P) { const [X, Z] = inMondo(u, v); g.lineTo((X + S3 / 2) * s - x, (Z + S3 / 2) * s - y); } g.closePath(); g.fill(); }
  invia(r) { const k = this.k, t = U.uMask?.value; if (k.width) { k.getContext('2d').drawImage(this.c, this.x, this.y); if (t) t.needsUpdate = true; } else if (r && t) r.copyTextureToTexture(this.t ||= new T.CanvasTexture(this.c), t, null, new T.Vector2(this.x, this.y)); }
}
export class Podere {
  constructor(W, mo, scene) {
    Object.assign(this, { W, mo, scene, f: 0, pezzi: [], urti: [], copre: [], posti: {}, foglie: [], casa: [], parti: [], aperto: null }); const R = this.root = new T.Group(); R.position.set(CASA.x, 0, CASA.z); R.rotation.y = CASA.ry; R.name = 'podere'; scene.add(R); R.updateMatrixWorld(true); (W.ombrosi ||= []).push(R);
  }
  libera() { const { W, mo } = this; for (const o of this.pezzi) { mo.togli(o); if (o.isMesh && !o.geometry.userData.L) o.geometry.dispose(); } for (const o of this.copre) mo.togli(o); W.solids.togli(this.urti); this.spegni?.(); this.pezzi = []; this.copre = []; this.urti = []; this.foglie = []; this.casa = []; this.aperto = null; for (const o of this.parti || []) if (o) mo.togli(o); this.parti = []; }
  // un ostacolo in coordinate della casa
  urto(o) { const [X, Z] = inMondo(o.x, o.z), C = this.W.solids; const u = o.r != null ? C.cyl(X, Z, o.r, o.y0, o.y1) : C.obox(X, Z, CASA.ry + (o.ry || 0), 0, 0, o.hx, o.hz, o.y0, o.y1); u.pod = 1; this.urti.push(u); return u; }
  // la casa aperta come una casa di bambola: null chiusa, 0 si vede il piano terra, 1 il piano di sopra (e sotto restano i muri veri)
  apri(p) {
    if (p === this.aperto) return; const { mo } = this; this.aperto = p; for (const o of this.casa) o.visible = p == null; for (const o of this.copre) { const i = mo.occ.indexOf(o); if (p == null && i < 0) mo.occ.push(o); else if (p != null && i >= 0) mo.occ.splice(i, 1); }
    for (const k of [0, 1]) { if (p === k && !this.parti[k]) { const o = this.parti[k] = mo.mobile(casaParte(this.f, mo.k0 || 0, k), 'both', this.root); o.updateMatrixWorld(true); } if (this.parti[k]) this.parti[k].visible = p === k; } mo.P.x = 1e9; mo.pr = 0;
  }
  metti(f = fase()) {
    this.libera(); const { W, mo, root } = this, k0 = mo.k0 || 0, t0 = performance.now(), su = (g, m = 'both') => { const o = mo.mobile(g, m, root); o.updateMatrixWorld(true); this.pezzi.push(o); return o; }; this.f = f;
    // ---- la casa
    const C = casaZone(f, k0); for (const g of C.zone) this.casa.push(su(g)); if (C.vetri.length) { const o = W.vetri(C.vetri.map(v => [...v.slice(0, 4), v[4] ?? .8])); root.add(o); this.pezzi.push(o); this.casa.push(o); } if (C.fumo.length) { const o = W.fumi(C.fumo.map(([x, y, z]) => { const [X, Z] = inMondo(x, z); return [X, y, Z]; })); this.pezzi.push(o); this.casa.push(o); }
    // muri che fermano, tetti su cui si può atterrare, e quello che la casa nasconde dietro di sé (così il telefono non lo disegna)
    const M = MURO / 2 + .06; for (const s of stanze(f)) { if (s.aria) continue; const y0 = s.p ? Y1 - .3 : -2, y1 = s.p ? E1 : E0; if (s.parti[0].length === 8) { const [cx, cz] = s.id === 'torre' || s.id === 'torresu' ? TORRE : TORRE2; this.urto({ x: cx, z: cz, r: 2.0 + M + .08, y0, y1: y1 + (s.p || f < 5 ? 1.2 : 0) }); if (!s.vetro) this.copri(cx, cz, 1.65, 1.65, y1); continue; } for (const P of s.parti) { const xs = P.map(p => p[0]), zs = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs), t = P.length === 4 && P[0][0] !== -6.5; this.urto({ x: (a + b) / 2, z: (c + d) / 2, hx: (b - a) / 2 + (t ? M : -.05), hz: (d - c) / 2 + M, y0, y1 }); if (t && !s.vetro) this.copri((a + b) / 2, (c + d) / 2, (b - a) / 2 - .2, (d - c) / 2 - .2, y1); if (t && !s.vetro && !stanze(f).some(q => q.p > s.p && q.parti.some(Q => Q.length === 4 && Q[0][0] === P[0][0] && Q[0][1] === P[0][1]))) this.urto({ x: (a + b) / 2, z: (c + d) / 2, hx: (b - a) * .22, hz: (d - c) * .30, y0: y1, y1: y1 + 1.5 }); } }
    // il portico: un gradino, le colonne, e dal secondo piano in su il balcone
    const pw = f < 4 ? 1.12 : 2.05; this.urto({ x: 0, z: 3.30, hx: pw, hz: .60, y0: -1, y1: .07 }); for (const s of [-1, 1]) { this.urto({ x: s * (f < 4 ? .98 : 1.72), z: 3.72, r: .13, y0: -1, y1: 2.6 }); if (f < 4) this.urto({ x: s * 1.42, z: 3.14, r: .22, y0: -1, y1: 1.1 }); } this.urto({ x: 0, z: f < 4 ? 3.35 : 3.30, hx: pw, hz: .72, y0: 2.30, y1: 2.86 });
    // ---- il giardino
    const g = giardino(f, { k0 }); for (const z of g.zone) { if (z.g) su(z.g); if (z.l) this.foglie.push(su(z.l, 'foglie')); } for (const u of g.urti) this.urto(u); this.posti = g.posti; if (f === 6) { const n = root.children.length; vasche(root, [[PISCINA.x, PISCINA.y, PISCINA.z, cuorePolare]], W.waterMat); for (const o of root.children.slice(n)) { o.updateMatrixWorld(true); this.pezzi.push(o); } }
    // ---- il terreno: niente erba sotto la casa e sotto le cose larghe
    const te = W.prato; te.nuovo(); for (const G of giri(f, 0, -.05)) if (G.chiuso) te.dipingi('#00f', G.lati.map(l => l.a)); const q = (x0, z0, x1, z1) => te.dipingi('#00f', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]), tondo = (x, z, r) => te.dipingi('#00f', Array.from({ length: 20 }, (_, i) => [x + Math.sin(i * .314) * r, z + Math.cos(i * .314) * r])); q(-pw + .2, 2.6, pw - .2, 4.1); if (f > 1) { const w = [0, 0, .62, .62, .85, .85, 1.0][f]; q(-w, 4.1, w, 6.9); } if (this.posti.gazebo) tondo(...this.posti.gazebo, 1.55); if (f === 6) q(-4.6, -14.0, 4.6, -7.5); if (this.posti.orto) { const [x, z] = this.posti.orto; q(x - .32, z - 3.0, x + .32, z + 1.2); } te.invia(mo.Q.r);
    // ---- le luci della sera: la porta, il vialetto, le finestre
    const foto = fotoLampi(PODERE.x - PODERE.hx - 6, PODERE.z - PODERE.hz - 6, PODERE.x + PODERE.hx + 6, PODERE.z + PODERE.hz + 6); lampade([...g.luci, ...aperture(f, 0).filter(a => a.k === 'fin' && Math.abs(a.z - 2.6) < .3 && a.x).map(a => [a.x, .6, 3.6, 3.0, .45])].map(([x, y, z, R, k]) => { const [X, Z] = inMondo(x, z); return [X, y, Z, R, k]; })); this.spegni = () => { foto(); this.spegni = null; };
    this.posta(); this.ms = Math.round(performance.now() - t0); mo.pr = 0; return this;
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
