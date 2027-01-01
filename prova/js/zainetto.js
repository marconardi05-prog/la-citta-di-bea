// Lo zainetto che Bea porta sulle spalle: quattro modelli, uno più capiente dell'altro. Chiuso sta sulla schiena, sopra i capelli;
// aperto si appoggia per terra accanto a lei. Il fondo è a y = 0, lo schienale a z = 0, la tasca davanti guarda +z.
import * as T from 'three';
import { Geo, col, lerp, clamp } from './core.js';
import { S } from './save.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos } = Math, W0 = '#fffaf2', ORO = '#ffd36a', CU = '#b9713f', CU2 = '#d08a52', BUIO = '#6b3350';

// i quattro zainetti: quante caselle tengono e quanto costano
export const ZAINI = [
  { id: 'zaino:rosa', t: 'zaino', k: 'rosa', n: 'Zainetto rosa', p: 0, posti: 20, d: 'Il primo. Le tasche ci sono, i segreti pure.' },
  { id: 'zaino:fragola', t: 'zaino', k: 'fragola', n: 'Zainetto a fragola', p: 90, posti: 30, d: 'Trenta caselle. Profuma di fragola, ma non si mangia.' },
  { id: 'zaino:guscio', t: 'zaino', k: 'guscio', n: 'Zainetto a guscio', p: 240, posti: 42, d: 'Quarantadue caselle. Così siamo in due ad averlo.' },
  { id: 'zaino:stelle', t: 'zaino', k: 'stelle', n: 'Zainetto di stelle', p: 520, posti: 60, d: 'Sessanta caselle. Dentro è grande come la notte.' },
];
const mio = z => !z.p || S.own.includes(z.id);
// tiene quanto il più grande che ha, anche se addosso ne porta un altro
export const posti = () => Math.max(...ZAINI.filter(mio).map(z => z.posti));
export const portato = () => { const k = S.look?.zaino; return (ZAINI.find(z => z.k === k && mio(z)) || ZAINI[0]).k; };

const fibbia = (G, x, y, z, c = CU) => { G.box(x, y - .034, z, .024, .072, .008, c, { b: .003 }); G.ring(x, y - .012, z + .006, .013, .0032, ORO, 14, 5, true); G.ball(x, y - .044, z + .005, .0045, ORO, 7); };
const manico = (G, y, z, c = CU) => G.pipe([[-.032, y - .006, z], [-.029, y + .022, z], [-.012, y + .032, z], [.012, y + .032, z], [.029, y + .022, z], [.032, y - .006, z]], .0068, c, 7);
const margherita = (G, x, y, z, r = .012) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; G.ball(x + sin(a) * r, y + cos(a) * r, z, r * .52, W0, 6); } G.ball(x, y, z + r * .35, r * .55, '#ffc83d', 7); };
// la tartarughina portachiavi, appesa alla fibbia
const pendente = (G, x, y, z) => { G.pipe([[x, y + .038, z - .006], [x + .002, y + .024, z]], .0018, ORO, 5); G.ball(x, y + .024, z, .0035, ORO, 6); G.ball(x, y, z, .0165, '#ff9f8c', 11, .82); G.ring(x, y - .004, z, .0165, .0036, '#ffe2b8', 14, 5); G.ball(x, y - .002, z + .017, .0095, '#a8e3c4', 9); for (const s of [-1, 1]) { G.ball(x + s * .0038, y + .001, z + .0255, .0018, '#2a2440', 5); G.ball(x + s * .015, y - .009, z + .008, .0052, '#a8e3c4', 6); } };
// un cuscino: come il tornio, ma con la pianta di un quadrato molto arrotondato. prof: [quanto è largo da 0 a 1, altezza]
function soffice(G, x, y, z, hw, hd, prof, c, { e = 3.4, n = 32 } = {}) {
  const cs = Array.isArray(c) ? c.map(col) : null, c1 = cs ? null : col(c), m = prof.length, v0 = G.n, i0 = G.I.length, R = [], hm = (hw + hd) / 2;
  for (let i = 0; i < m; i++) { const p = prof[Math.max(0, i - 1)], q = prof[Math.min(m - 1, i + 1)], dr = (q[0] - p[0]) * hm, dy = q[1] - p[1], l = Math.hypot(dr, dy) || 1, row = []; for (let k = 0; k <= n; k++) { const a = k / n * TAU, s = sin(a), o = cos(a), sx = Math.sign(s) * Math.abs(s) ** (2 / e), sz = Math.sign(o) * Math.abs(o) ** (2 / e); let nx = Math.sign(s) * Math.abs(sx) ** (e - 1) / hw, nz = Math.sign(o) * Math.abs(sz) ** (e - 1) / hd; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl; row.push(G.v(x + sx * hw * prof[i][0], y + prof[i][1], z + sz * hd * prof[i][0], nx * dy / l, -dr / l, nz * dy / l, cs ? cs[i] : c1)); } R.push(row); }
  for (let i = 0; i < m - 1; i++) for (let k = 0; k < n; k++) { const a = R[i][k], b = R[i][k + 1], d = R[i + 1][k + 1], f = R[i + 1][k]; if (prof[i][0] > 1e-4) G.I.push(a, b, d); if (prof[i + 1][0] > 1e-4) G.I.push(f, a, d); } G.seg(2, v0, m, n, i0);
}
// il sacco con la patta: rosa e stelle hanno la stessa forma, vestita in due modi
function sacco(G, ap, C, tasca) {
  const HW = .100, HD = .058, Z = .060, F = C.fondo, B = C.corpo;
  soffice(G, 0, 0, Z, HW, HD, [[.001, 0], [.72, 0], [.90, .008], [.99, .024], [1.02, .044], [1.02, .046], [1, .048], [1.03, .090], [1.01, .132], [.95, .168], [.93, .176]], [F, F, F, F, F, F, B, B, B, B, B]); soffice(G, 0, 0, Z, HW, HD, [[1.02, .042], [1.045, .046], [1.02, .050]], C.orlo);
  soffice(G, 0, .028, .116, .068, .022, [[.001, 0], [.80, 0], [.97, .010], [1.03, .030], [1, .064], [.94, .072]], C.tasca, { n: 24 }); soffice(G, 0, .088, .117, .071, .024, [[1.02, 0], [1.05, .004], [1.02, .012], [.86, .020], [.001, .022]], [C.orlo, C.orlo, C.patta, C.patta, C.patta], { n: 24 }); tasca();
  for (const s of [-1, 1]) { soffice(G, s * .108, .026, .058, .020, .030, [[.001, 0], [.75, 0], [.98, .010], [1, .058], [.94, .064]], C.tasca, { e: 2.6, n: 16 }); soffice(G, s * .108, .088, .058, .020, .030, [[.94, 0], [1.10, .003], [1.04, .009], [.80, .009]], C.patta, { e: 2.6, n: 16 }); }
  if (ap) { soffice(G, 0, 0, Z, HW, HD, [[.92, .168], [1.01, .172], [1.03, .180], [.98, .187], [.86, .186], [.84, .176], [.001, .172]], [C.orlo, C.orlo, C.orlo, C.orlo, C.orlo, BUIO, BUIO], { n: 32 }); G.at(0, .196, .006, 0, 1, -1.95); } else G.at(0, .134, .002);
  /* la patta */ soffice(G, 0, 0, Z - .002, HW, HD, [[.001, .010], [1.02, .010], [1.03, .002], [1.075, .004], [1.08, .010], [1.06, .015], [1.055, .036], [1.00, .056], [.84, .069], [.50, .074], [.001, .075]], [C.fodera, C.fodera, C.orlo, C.orlo, C.orlo, C.patta, C.patta, C.patta, C.patta, C.patta, C.patta]); fibbia(G, 0, .026, .1235, C.pelle); G.up(); manico(G, .200, .014, C.pelle);
}
const luna = (G, x, y, z, R, c) => { for (let i = 0; i <= 38; i++) { const u = i / 38, q = -.95 + u * 4.0; G.ball(x - sin(q) * R, y + cos(q) * R, z, R * .44 * sin(PI * (u * .94 + .03)) + .0006, c, 8); } };
const FORME = {
  rosa(G, ap) { sacco(G, ap, { corpo: '#ff9fbe', fondo: CU2, tasca: '#ffbdd3', patta: '#ff7ea6', orlo: '#fff0e2', fodera: '#ffd9e6', pelle: CU }, () => { G.shape('cuore', { rosa: '#ff4f7c' }, 0, .062, .139, .046); });
    /* la bottiglietta in una tasca, una margherita nell'altra */ G.lathe(-.106, .050, .058, [[.014, 0], [.016, .006], [.016, .050], [.008, .062], [.008, .074]], '#8fd6ff', 12); G.ball(-.106, .128, .058, .010, CU2, 8); G.rod([.106, .060, .058], [.110, .118, .060], .0028, '#4fae55', 5); margherita(G, .111, .124, .066, .012); pendente(G, .068, .052, .143); },
  fragola(G, ap) {
    const P = [[.001, 0], [.030, .006], [.066, .034], [.092, .078], [.104, .126], [.100, .162], [.080, .188], [.050, .198]]; G.at(0, 0, .064, 0, [1.04, 1, .62]); G.lathe(0, 0, 0, P, ['#e8344e', '#f03d55', '#f8475e', '#ff5066', '#ff566c', '#ff5b70', '#ff5b70', '#ff5b70'], 28); if (ap) { G.lathe(0, .186, 0, [[.074, 0], [.001, .001]], BUIO, 24); G.ring(0, .192, 0, .072, .010, '#ff8a9a', 26, 6); } G.up();
    for (let j = 0; j < 5; j++) { const y = .040 + j * .030, i0 = P.findIndex(p => p[1] > y), [r0, y0] = P[i0 - 1], [r1, y1] = P[i0], r = lerp(r0, r1, (y - y0) / (y1 - y0)), n = 6 + j * 2; for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) / n * TAU, x = sin(a) * r * 1.04, z = .064 + cos(a) * r * .62; if (z < .012) continue; G.at(x, y, z + (cos(a) > 0 ? .001 : 0), a, [.62, 1.15, .5]); G.ball(0, 0, 0, .0072, '#ffe08a', 7); G.up(); } }
    /* il ciuffo di foglie fa da coperchio */ G.at(0, ap ? .196 : .190, ap ? .014 : .064, 0, 1, ap ? -1.75 : 0); if (ap) G.at(0, 0, .050); G.ball(0, .004, 0, .040, '#3fae4d', 14, .42); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, l = i % 2 ? .078 : .092; G.at(sin(a) * .030, .008, cos(a) * .030 * .8, a, [.40, .16, 1], .42); G.ball(0, 0, l * .45, l * .55, i % 2 ? '#58c763' : '#46b653', 9); G.up(); } G.pipe([[-.026, .012, 0], [-.024, .040, 0], [0, .052, 0], [.024, .040, 0], [.026, .012, 0]], .0068, '#3a9a46', 7); if (ap) G.up(); G.up();
    G.box(0, .066, .126, .016, .086, .006, CU, { b: .002, skip: '' }); G.ring(0, .102, .131, .012, .003, ORO, 14, 5, true); },
  guscio(G, ap) {
    const T0 = '#f2988a', P1 = '#ffb9a2', BO = '#ffe2b8'; G.at(0, .108, .010, 0, [1, 1, 1], PI / 2); /* da qui y va in fuori, z in basso */
    G.lathe(0, 0, 0, [[.001, -.004], [.104, -.002], [.116, .010], [.112, .040], [.092, .078], [.058, .102], [.024, .112], [.001, .114]], [BO, BO, BO, T0, T0, T0, T0, T0], 30); G.ring(0, .014, 0, .113, .0145, BO, 34, 8);
    const pl = (x, z, r, c) => { const q = Math.hypot(x, z), h = q < .03 ? .1125 : q < .07 ? .091 : .055, t = q < .03 ? 0 : q < .075 ? .62 : 1.0, a = Math.atan2(x, z); G.at(x, h, z, a, [1, 1, 1], t); G.lathe(0, -.006, 0, [[r, 0], [r * .94, .009], [r * .60, .0125], [.001, .013]], c, 6); G.up(); }; pl(0, 0, .036, P1); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; pl(sin(a) * .064, cos(a) * .064, .031, i % 2 ? P1 : '#ffc4ae'); } G.up();
    G.shape('cuore', { rosa: '#ff5f83' }, 0, .110, .137, .034); /* codina e zampette: è uno zaino, ma ci crede */ G.ball(0, .000, .024, .014, '#a8e3c4', 9); for (const s of [-1, 1]) { G.at(s * .098, .036, .028, 0, [1.25, .9, .6], 0, s * -.7); G.ball(0, 0, 0, .022, '#a8e3c4', 10); G.up(); G.at(s * .096, .180, .028, 0, [1.25, .9, .6], 0, s * .7); G.ball(0, 0, 0, .021, '#a8e3c4', 10); G.up(); }
    if (ap) { G.at(0, .214, .040, 0, [1, .5, .62]); G.ring(0, 0, 0, .058, .012, BO, 22, 7); G.lathe(0, -.006, 0, [[.056, 0], [.001, .001]], BUIO, 20); G.up(); } manico(G, .222, .012, CU); },
  stelle(G, ap) { const N = '#4d3fae'; sacco(G, ap, { corpo: '#6a57d6', fondo: '#392c8a', tasca: '#8272ea', patta: N, orlo: ORO, fodera: '#a493ff', pelle: '#c99a3c' }, () => { /* la luna sulla tasca */ luna(G, .004, .062, .140, .021, ORO); });
    G.lit(.8, () => { for (const [x, y, z, s, r] of [[-.072, .118, .118, .020, 0], [.074, .140, .118, .016, 0], [.058, .046, .137, .013, 0], [-.052, .096, .139, .010, 0], [-.105, .120, .040, .017, -PI / 2], [.105, .128, .066, .019, PI / 2], [-.044, ap ? .02 : .196, ap ? .134 : .118, .012, 0]]) { G.at(x, y, z, r); G.shape('stella', { oro: '#ffe07a' }, 0, 0, 0, s); G.up(); } }); G.ball(-.106, .104, .058, .013, '#ffe9a8', 9); G.rod([.106, .070, .058], [.112, .132, .058], .003, ORO, 6); G.shape('stella', { oro: ORO }, .113, .144, .058, .026); },
};
export function zaino(G, k = 'rosa', ap = 0) { (FORME[k] || FORME.rosa)(G, ap); }
// le bretelle, nelle misure di Bea: scendono sul cappotto e tornano dietro sotto le braccia
const BRET = { rosa: ['#ff7ea6', CU], fragola: ['#ff5b70', '#46b653'], guscio: ['#ffb9a2', CU], stelle: ['#4d3fae', ORO] };
function bretelle(G, k) { const [c, c2] = BRET[k] || BRET.rosa; for (const s of [-1, 1]) { G.pipe([[s * .070, .440, -.085], [s * .082, .452, -.020], [s * .088, .438, .050], [s * .090, .402, .112], [s * .093, .350, .143], [s * .100, .292, .150], [s * .117, .240, .134], [s * .140, .205, .080], [s * .150, .190, .010], [s * .130, .190, -.080]], .0105, c, 8); G.box(s * .0935, .330, .152, .030, .017, .010, c2, { b: .003, skip: '' }); } }

// ---------------------------------------------------------------- addosso
const POLSO = [.052, -.128, .004];
const Y0 = .215, Z0 = -.262; // dove sta lo schienale: appena fuori dai capelli
export class Addosso {
  constructor(g) { this.g = g; this.k = ''; this.o = new T.Group(); this.via = 0; this.d = 0; this.v = 0; this.f = 0; }
  fa(k) { const mo = this.g.W.motore; for (const m of [...this.o.children]) mo.togli(m); this.k = k; const A = new Geo(), B = new Geo(); A.at(0, 0, 0, PI); zaino(A, k); A.up(); bretelle(B, k); this.z = mo.mobile(A.build(), 'both', this.o); this.b = mo.mobile(B.build(), 'both', this.o); this.z.position.set(0, Y0, Z0); this.z.scale.setScalar(1.14); this.z.castShadow = true; }
  // il braccialetto di conchiglie, sopra il polsino della mano sinistra
  polsino() { const H = this.g.hero, su = S.look?.polso && (S.merce || []).some(m => m.t === 'conch'); if (this.p && (!su || this.p.parent !== H.arm?.[1])) { this.g.W.motore.togli(this.p); this.p = null; } if (!su || this.p || !H.arm) return; const G = new Geo(), C = ['#ff8fae', '#ffb45a', '#a98bff', '#5fd0c0']; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = sin(a), z = cos(a); if (i % 4) G.ball(x * .046, 0, z * .046, .0068, W0, 7); else { G.at(x * .049, 0, z * .049, a, [1, 1, .55]); G.ball(0, 0, 0, .0125, C[i / 4], 9); G.up(); } } this.p = this.g.W.motore.mobile(G.build(), 'both', H.arm[1]); this.p.position.set(...POLSO); this.p.rotation.z = .12; }
  // in costume, con le ali, il mantello o quando si siede, lo zainetto si toglie
  si() { const g = this.g, H = g.hero, l = S.look || {}; if (this.prova) return true; return !(this.via || l.dorso || H.look?.mare || g.act || g.nuota || H.nuota > .05 || H.siede > .35 || S.senza?.zaino || !g.zainoSi?.()); }
  upd(dt) {
    if ((this.f -= dt) < 0) { this.f = .5; this.polsino(); } const H = this.g.hero, k = this.prova || portato(); if (!H?.body) return; const si = this.si(); this.o.visible = si; if (!si) return; if (this.k !== k) this.fa(k); if (this.o.parent !== H.body) H.body.add(this.o);
    /* rimbalza un pochino a ogni passo */ const s = this.g.spd || 0, a = -Math.abs(sin(H.ph || 0)) * .010 * clamp(s / 3) + (this.g.ground ? 0 : .008); this.v += ((a - this.d) * 260 - this.v * 18) * Math.min(dt, .033); this.d += this.v * Math.min(dt, .033); this.d = clamp(this.d, -.02, .02); this.z.position.y = Y0 + this.d; this.z.rotation.x = -this.d * 2.2;
  }
}
