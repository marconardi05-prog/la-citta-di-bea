// Il cesto di vimini di Bea: quello che ha pescato, raccolto e cucinato si vede davvero, con le code che spuntano fuori.
// Lo porta al braccio; se nuota lo lascia a riva, se si siede lo posa accanto, in casa lo mette vicino ai fornelli, e in viaggio sta nel bagagliaio.
import * as T from 'three';
import { Geo, clamp, lerp, col } from './core.js';
import { S, save } from './save.js';
import { cesto } from './merce.js';
import { forma3, pesce3 } from './pesci.js';
import { conchiglia } from './spiaggia.js';
import { piatto } from './piattibea.js';
import { stanzaIn } from './pianta.js';
import { PIANO } from './interno.js';
import { inMondo, inCasa } from './villa.js';
import { CAT } from './catalogo.js';
import { STIVA } from './idrovolante.js';
import { sfx } from './audio.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, hypot, abs } = Math, exp = (k, dt) => 1 - Math.exp(-k * dt), W0 = '#fffaf2', RX = .092, RZ = .122, H = .105;
// ---------------------------------------------------------------- com'è fatto: vimini intrecciato, bordo a treccia, manico col fiocco
function vimini() {
  const G = new Geo(), n = 44, m = 7, P = [], C = ['#c98a4a', '#e0aa66', '#d69a56', '#eabb7c'], r = v => .80 + .20 * v ** .7;
  G.disc(0, .004, 0, .070, '#b87a3e', 20);
  const i0 = G.I.length, q = (i, j, dr) => { const v = i / m, a = j / n * TAU, k = r(v) + dr; return [sin(a) * RX * k, .004 + v * H, cos(a) * RZ * k]; };
  for (const dentro of [0, 1]) { const V = []; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const jj = j % n, su = (i + (jj >> 1)) % 2 ? 1 : -1, p = q(i, j, dentro ? -.07 : su * .028), a = j / n * TAU, s = dentro ? -1 : 1, l = hypot(sin(a) / RX, cos(a) / RZ); V.push(G.v(...p, s * sin(a) / RX / l, su * .25, s * cos(a) / RZ / l, col(dentro ? '#8f5c30' : C[(su > 0 ? 1 : 0) + ((i * 7 + (jj >> 1) * 3) % 5 ? 0 : 2)]), dentro ? .7 : su > 0 ? 1 : .82)); }
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = V[i * (n + 1) + j], b = a + 1, d = a + n + 1, e = d + 1; if (dentro) G.I.push(a, d, b, b, d, e); else G.I.push(a, b, d, b, e, d); } }
  const treccia = (f, w, L, c1, c2, giri) => { for (const k of [0, 1]) { const Q = []; for (let i = 0; i <= L; i++) { const u = i / L, a = u * giri * TAU + k * PI, [x, y, z, nx, ny, nz, bx, by, bz] = f(u); Q.push([x + (nx * cos(a) + bx * sin(a)) * w, y + (ny * cos(a) + by * sin(a)) * w, z + (nz * cos(a) + bz * sin(a)) * w]); } G.pipe(Q, w * 1.05, k ? c1 : c2, 6); } };
  treccia(u => { const a = u * TAU; return [sin(a) * RX, H + .006, cos(a) * RZ, sin(a), 0, cos(a), 0, 1, 0]; }, .0072, 64, C[0], C[3], 11);
  treccia(u => { const a = lerp(-1, 1, u) * PI / 2, x = sin(a), y = cos(a); return [x * RX * .98, H - .01 + y * .135, 0, x, y, 0, 0, 0, 1]; }, .0062, 40, C[0], C[1], 8);
  // il fiocco rosso sul manico
  { const x = RX * .74, y = H + .088; G.at(x, y, 0, PI / 2, 1, 0, 0); for (const s of [-1, 1]) { G.at(s * .021, .003, .008, 0, [.022, .014, .009], 0, s * .35); G.ball(0, 0, 0, 1, '#f0455c', 10); G.up(); G.pipe([[s * .004, 0, .009], [s * .014, -.026, .013], [s * .020, -.050, .008]], .0052, '#d8344c', 5); } G.ball(0, .002, .012, .0085, '#d8344c', 9); G.up(); }
  // il tovagliolo a quadretti che esce dal bordo
  { const N = 40, i1 = [], f = (j, k) => { const a = lerp(.55, 2.75, j / N), su = [1.0, 1.10, 1.17, 1.19][k], y = [H + .006, H + .020, H - .008, H - .042 - .012 * sin(j / N * PI * 5) ** 2][k]; return [sin(a) * RX * su, y, cos(a) * RZ * su, a]; }; for (let k = 0; k < 3; k++) for (let j = 0; j < N; j++) { const A = f(j, k), B = f(j + 1, k), D = f(j, k + 1), E = f(j + 1, k + 1), c = ((j >> 1) + k) % 2 ? '#ff7f93' : W0; G.quad([A[0], A[1], A[2]], [D[0], D[1], D[2]], [E[0], E[1], E[2]], [B[0], B[1], B[2]], c); G.quad([B[0], B[1], B[2]], [E[0], E[1], E[2]], [D[0], D[1], D[2]], [A[0], A[1], A[2]], c); } }
  return G;
}
// quello che c'è dentro: fino a otto cose, le ultime messe
function dentro(L) {
  const G = new Geo(), A = L.slice(-8), F = A.filter(m => m.t === 'pesce'), D = A.filter(m => m.t === 'piatto').slice(-2), K = A.filter(m => m.t === 'conch').slice(-3);
  G.at(0, H * .55, 0, 0, [RX * .84, 1, RZ * .84]); G.disc(0, 0, 0, 1, '#6fcf7a', 18); G.up(); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = .22 + (i % 3) * .19; G.at(sin(a) * RX * d, H * .6, cos(a) * RZ * d, a, [1, .4, 1.7], -.5); G.ball(0, 0, 0, .020, i % 2 ? '#4fb85a' : '#7fd977', 7); G.up(); }
  F.forEach((m, i) => { const n = F.length, a = i / max(n, 1) * TAU + .5, d = n > 1 ? .46 : 0, s = m.i === 8 || m.i === 4 ? .155 : .185; G.at(sin(a) * RX * d, H * .86, cos(a) * RZ * d, a, s, PI / 2 + .30 + (i % 3) * .10); forma3(G, m.i); G.up(); });
  D.forEach((m, i) => { G.at(i ? .012 : -.010, H + .012 + i * .030, (i ? -.034 : .030) * (F.length ? 1.3 : 1), i * 1.4, F.length ? .26 : .34, .12 * (i ? -1 : 1)); piatto(G, m); G.up(); });
  K.forEach((m, i) => { const a = -1.0 - i * .55; G.at(sin(a) * RX * 1.06, H - .012, cos(a) * RZ * 1.06, a, .30, PI / 2 - .15); for (let j = 0; j < 12; j++) { const b = j / 12 * TAU; if (j % 3) G.ball(sin(b) * .125, 0, cos(b) * .125, .020, W0, 7); else conchiglia(G, sin(b) * .125, 0, cos(b) * .125, .42, b, j % 2, ['#ff8fae', '#ffb45a', '#a98bff', '#5fd0c0'][j / 3 | 0]); } G.up(); });
  return G;
}

let FORMA = null;
export class Cestino {
  constructor(g) { this.g = g; this.o = new T.Group(); this.o.name = 'cestino'; this.o.rotation.order = 'YXZ'; this.v = new T.Vector3(); this.da = new T.Vector3(); this.st = 'niente'; this.firma = ''; this.c = null; this.b = null; this.asc = new T.Vector3(); this.pend = [0, 0, 0, 0]; this.secco = null; this.t = 0; this.mo = 0; this.og = 1; }
  pieno() { return this.roba().length > 0; }
  // dall'isola a casa i pesci e i braccialetti viaggiano nel cesto; quando lei esce di nuovo stanno già nello zainetto
  roba() { return S.cesta ? cesto().filter(m => m.t !== 'piatto') : []; }
  // il disegno si rifà solo quando cambia quello che c'è dentro
  riempi() {
    const mo = this.g.W.motore, L = this.roba(), f = L.length + (L.length ? JSON.stringify(L.slice(-8).map(m => [m.t, m.i ?? m.r, m.cm || m.q])) : ''); if (!this.b) { FORMA ||= vimini().build({ tieni: 1 }); this.b = mo.mobile(FORMA, 'both', this.o); this.b.castShadow = true; }
    if (f === this.firma) return; this.firma = f; if (this.c) mo.togli(this.c); this.c = null; if (L.length) { this.c = mo.mobile(dentro(L).build(), 'both', this.o); this.c.castShadow = true; } mo.pr = 0;
  }
  padre(p) { if (this.o.parent !== p) p.add(this.o); }
  mondo() { return this.g.inside ? this.g.inside.root : this.g.world; }
  // dov'è adesso, nel mondo
  qui(v = new T.Vector3()) { this.o.updateWorldMatrix(true, false); return v.setFromMatrixPosition(this.o.matrixWorld); }
  // lo mette in un punto del mondo (anche dentro la casa di Bea, che è girata)
  posa(x, y, z, ry = 0, s = 1.16) { const P = this.mondo(); this.padre(P); P.updateWorldMatrix(true, false); this.v.set(x, y, z); P.worldToLocal(this.v); this.o.position.copy(this.v); this.o.rotation.set(0, ry - (P.rotation?.y || 0), 0, 'YXZ'); this.o.scale.setScalar(s); this.o.visible = true; }
  // vola in un arco fino al punto dato da dove(), poi resta nello stato n
  va(dove, n, dur = .5, alto = .35) { this.riempi(); this.qui(this.da); this.volo = { dove, n, t: 0, dur, alto, s0: this.st === 'braccio' ? 1 : this.o.scale.x || 1 }; this.st = 'volo'; }
  // nel bagagliaio dell'aereo A: volando (fly) oppure già lì
  inStiva(A, fly) { const o = this.o, dentro = () => { this.st = 'aereo'; A.o.add(o); o.position.set(...STIVA); o.rotation.set(0, .35, 0); o.scale.setScalar(1.14); }; this.riempi(); this.g.hero.cesta = 0; if (!fly) return dentro(); this.va(() => { A.o.updateMatrixWorld(true); const v = this.asc.set(...STIVA).applyMatrix4(A.o.matrixWorld); return [v.x, v.y, v.z, A.o.rotation.y + .35, 1.14]; }, 'aereo', .55, .42); this.poi = dentro; }
  // torna al braccio di Bea, da dovunque sia
  alBraccio() { this.o.updateWorldMatrix(true, false); this.o.visible = true; this.va(() => { const h = this.g.head, p = this.g.p; return [p.x - cos(h) * .20 + sin(h) * .08, p.y + .16, p.z + sin(h) * .20 + cos(h) * .08, h, 1]; }, 'braccio', .5, .42); }
  // mentre pesca sta aperto accanto a lei, sul pontile
  pesca(x, y, z, ry) { this.firma = ''; if (this.st === 'niente') { this.riempi(); this.posa(x, y, z, ry); this.dov = [x, y, z, ry]; this.st = 'pesca'; } else this.va(() => [x, y, z, ry], 'pesca', .45, .22); }
  // un punto accanto a Bea, dove il cesto sta in piedi
  accanto(l = -.36, a = .10) { const g = this.g, p = g.p, h = g.head, x = p.x + cos(h) * l + sin(h) * a, z = p.z - sin(h) * l + cos(h) * a, t = (g.inside?.solidi || g.C)?.top?.(x, z, p.y + .5, .6); const y = t && Number.isFinite(t.h) && abs(t.h - p.y) < .5 ? t.h : p.y; return [x, y, z]; }
  // vicino ai fornelli di casa: di fianco, dove non c'è già un mobile
  fornelli() {
    const g = this.g, M = g.mobilia; if (!M?.casa || g.inside !== M.casa) return null; const L = M.L.filter(o => CAT[o.id]?.az === 'cucina' && o.a?.s); if (!L.length) return null; const [px, pz] = inCasa(g.p.x, g.p.z), pn = g.p.y > 1.4 ? 1 : 0; let best = null;
    for (const o of L) { if ((o.p || 0) !== pn) continue; const [hx, hz] = o.a.s, d = hypot(o.x - px, o.z - pz); if (best && best.d < d) continue; const c = cos(o.ry), s = sin(o.ry), st = stanzaIn(M.f, pn, o.x, o.z, 0), P = [[hx + .17, 0], [-hx - .17, 0], [hx - .14, hz + .20], [-hx + .14, hz + .20]].map(([a, b]) => [o.x + a * c + b * s, o.z - a * s + b * c]), ok = P.find(([x, z]) => stanzaIn(M.f, pn, x, z, .14) === st && st && !M.L.some(q => q !== o && (q.p || 0) === pn && q.a?.s && !q.a.tap && !q.a.muro && !q.a.soffitto && (() => { const C = cos(q.ry), Z = sin(q.ry), X = x - q.x, Y = z - q.z; return abs(X * C - Y * Z) < q.a.s[0] + .10 && abs(X * Z + Y * C) < q.a.s[1] + .12; })())) || P[2]; best = { d, p: ok, ry: o.ry, y: PIANO[pn] }; }
    if (!best) return null; const [X, Z] = inMondo(...best.p); return { d: best.d, x: X, y: best.y, z: Z, ry: best.ry };
  }
  // un pesce che salta dentro
  salta(i, s, da, m) { const g = this.g, q = this.pesce = { o: new T.Mesh(pesce3(i), m), t: 0, da: da.clone(), s }; q.o.rotation.order = 'YXZ'; q.o.frustumCulled = false; this.mondo().add(q.o); this.aspetta = 1; }
  upd(dt, t) {
    const g = this.g, H1 = g.hero, L = this.roba().length, o = this.o; if (this.pesce) { const q = this.pesce; q.t += dt; const k = clamp(q.t / .55), a = this.qui(this.v); q.o.position.set(lerp(q.da.x, a.x, k), lerp(q.da.y, a.y + .10, k) + sin(k * PI) * .45, lerp(q.da.z, a.z, k)); q.o.rotation.set(lerp(-.8, 1.5, k), q.t * 5, 0); q.o.scale.setScalar(lerp(q.s, .20, k)); if (k >= 1) { q.o.removeFromParent(); this.pesce = null; this.aspetta = 0; this.mo = 1; sfx.pop(); g.fx.burst(a.x, a.y + .15, a.z, 7, ['#ffffff', '#c9f4ff'], .9, .10, .5, 3); } }
    this.mo = max(0, this.mo - dt * 2.6); if (!this.aspetta && (L || this.st !== 'niente')) this.riempi();
    if (this.st === 'volo') { const V = this.volo; V.t += dt; const k = clamp(V.t / V.dur), e = k * k * (3 - 2 * k), [x, y, z, ry = 0, s = 1.16] = V.dove(); H1.cesta = 0; this.posa(lerp(this.da.x, x, e), lerp(this.da.y, y, e) + sin(k * PI) * V.alto, lerp(this.da.z, z, e), ry, lerp(V.s0, s, e)); if (k >= 1) { this.st = V.n; this.volo = null; this.dov = [x, y, z, ry, s]; this.poi?.(); this.poi = null; if (V.n !== 'braccio') sfx.land?.(); } return; }
    if (g.nuota) { /* a riva resta dov'era l'ultimo passo all'asciutto */ } else if (g.ground && !g.ride && !g.cine) { this.secco ||= []; const a = this.accanto(); this.secco = a; }
    // che cosa deve fare adesso
    const cu = this.st === 'casa'; if (this.st === 'aereo' || this.st === 'pesca') { if (this.st === 'pesca') { const [x, y, z, ry] = this.dov; this.posa(x, y, z, ry, 1.16 * (1 + .10 * sin(this.mo * PI))); if (!g.cine) this.st = L ? 'riva' : 'niente'; } return; }
    if (!L) { if (this.st !== 'niente') { this.st = 'niente'; o.visible = false; } H1.cesta = 0; return; }
    const In = g.inside, cambio = this.dentro !== In; this.dentro = In; if (cambio) { if (cu) { S.cesta = 0; save(); this.st = 'niente'; o.visible = false; H1.cesta = 0; return; } this.st = 'braccio'; }
    this.t -= dt; if (In && In === g.mobilia?.casa && !g.cine && !g.act && (this.st === 'braccio' || cu) && this.t < 0) { this.t = .4; const f = this.fornelli(); if (this.st === 'braccio' && f && f.d < 1.7) { this.va(() => [f.x, f.y, f.z, f.ry], 'casa', .45, .22); return; } if (cu) { if (!f) this.st = 'braccio'; else if (hypot(f.x - this.dov[0], f.z - this.dov[2]) > .05) { this.dov = [f.x, f.y, f.z, f.ry, 1.16]; } } }
    if (cu) { this.posa(...this.dov); H1.cesta = 0; return; }
    const giu = g.nuota || g.act || g.zainoSi?.() === false; if (giu && this.st === 'braccio') { const a = g.nuota ? this.secco || this.accanto() : this.accanto(g.act ? -.62 : -.36, .30); this.va(() => [...a, g.head], 'riva', .4, .2); return; }
    if (this.st === 'riva') { H1.cesta = 0; if (giu || g.cine) { this.posa(...this.dov); return; } const a = this.qui(this.v); if (hypot(a.x - g.p.x, a.z - g.p.z) > 3.2) { /* se è rimasto lontano, lo riporta la tartarughina */ this.posa(g.pp.x, g.pp.y - .2, g.pp.z); } this.va(() => { const h = g.head, p = g.p; return [p.x - cos(h) * .20 + sin(h) * .08, p.y + .16, p.z + sin(h) * .20 + cos(h) * .08, h, 1]; }, 'braccio', .42, .25); return; }
    // al braccio: segue Bea e dondola
    this.st = 'braccio'; const vede = !g.ride && !(H1.siede > .2) && !(H1.nuota > .1) && !H1.regge && !H1.vassoi; H1.cesta = vede ? 1 : 0; if (o.parent !== H1.body) { H1.body.add(o); o.scale.setScalar(1); } o.visible = vede; const w = H1.cs || 0, P = this.pend, sp = g.spd || 0, ph = H1.ph || 0, go = clamp(sp / 3), bx = sin(ph) * .16 * go + clamp(-sp * .035, -.22, 0), bz = cos(ph) * .07 * go; P[2] += ((bx - P[0]) * 120 - P[2] * 10) * min(dt, .033); P[3] += ((bz - P[1]) * 120 - P[3] * 10) * min(dt, .033); P[0] += P[2] * min(dt, .033); P[1] += P[3] * min(dt, .033);
    const g0 = POSA; o.position.set(g0[0], g0[1] + .02 * (1 - w), g0[2]); const y0 = .232; o.rotation.set(P[0], 0, P[1] + .05, 'YXZ'); /* gira intorno al manico, non al fondo */ o.position.x += sin(P[1] + .05) * y0; o.position.y += (1 - cos(P[0]) * cos(P[1])) * y0; o.position.z -= sin(P[0]) * y0;
  }
}
export const POSA = [-.205, .118, .098];
export function setup(g) { const C = g.cestino = new Cestino(g); g.ups.push((dt, t) => C.upd(dt, t)); }
