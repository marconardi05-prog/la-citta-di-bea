// La casa di Bea da dentro, al suo posto nella città vera: stesso spazio, stessi muri, stesse finestre dell'esterno. Ci si sta dentro davvero:
// muri fermi, soffitto sopra la testa, la telecamera nella stanza alle spalle di Bea, e dalle finestre il giardino e il cielo di quel momento.
// Solo quando si arreda (aperta) la stanza si guarda dall'alto, senza soffitto e senza i muri che stanno davanti.
import * as T from 'three';
import { libera, lerp, clamp, ss, U } from './core.js';
import { luce } from './motore.js';
import { Solids } from './world.js';
import { CASA, inMondo, inCasa } from './villa.js';
import { MURO, Y1, SCALA, stanze, muri, dentroP, stanzaIn, scatola } from './pianta.js';
import { PIANO, ALTO, BASSO, PORTE, guscio, struttura, scalone, stileDi } from './interno.js';
import { fase, USCIO } from './podere.js';
import { H } from './map.js';
import { villa } from './mobilia.js';
import { S } from './save.js';
const NT = PORTE * 2, AL = (PIANO[1] - PIANO[0]) / SCALA.n, RU = (SCALA.x0 - SCALA.x1) / SCALA.n;
// la luce di dentro: un foglietto visto dall'alto con il sole che entra dalle finestre e le lampade accese, un piano per colore
const LX = 115, LZ = 30.5, LW = 13, LD = 29, NX = 104, NZ = 232;
const PARS = 'uniform sampler2D uLume;', DOPO = `{ vec4 q4 = texture2D( uLume, vec2( ( vW.x + ${(-LX).toFixed(1)} ) / ${LW.toFixed(1)}, ( vW.z - ${LZ.toFixed(1)} ) / ${LD.toFixed(1)} ) ); vec2 q2 = vW.y > 2.70 ? q4.ba : q4.rg; float gi = 1.0 - uNight; o += a * ( vec3( 1.0, .92, .74 ) * q2.x * smoothstep( .3, .9, N.y ) * gi * .55 + vec3( 1.0, .64, .32 ) * q2.y * ( .10 * gi + uNight * 1.05 ) ); }`;
const TESTA = `uniform vec4 uGiu[ ${NT / 4} ]; uniform float uPiano; uniform float uAlto;`, MOSSA = `{ int wi = int( aK.z * 255.0 + .5 ); if ( wi == 255 ) p.y -= uAlto; else if ( wi > 0 ) p.y = min( p.y, max( p.y - uGiu[ ( wi - 1 ) >> 2 ][ ( wi - 1 ) & 3 ], uPiano - ( wi > ${PORTE} ? .05 : 0.0 ) ) ); }`;
let NERO; const nero = () => { if (NERO) return NERO; NERO = new T.DataTexture(new Uint8Array(4), 1, 1); NERO.needsUpdate = true; NERO.keep = 1; return NERO; };

// dentro casa ci sono due pavimenti e una scala; di fuori la telecamera non deve finire nelle case vicine
class MuriCasa extends Solids {
  constructor(c) { super(); this.c = c; }
  top(x, z, y, step = .5, pad = .12) {
    const c = this.c, [u, v] = inCasa(x, z), lim = y + step; let h = PIANO[0], on = null; if (c.f >= SCALA.f) { if (u < SCALA.x0 && u > SCALA.x1 && v > SCALA.z0 - .2 && v < SCALA.z1 + .04) { const r = PIANO[0] + Math.min(PIANO[1] - PIANO[0], ((SCALA.x0 - u) / RU + .5) * AL); if (r <= lim) h = r; } else if (PIANO[1] <= lim && c.sopra(u, v)) h = PIANO[1]; }
    const T1 = o => { if (o.y1 > lim || o.y1 <= h) return; let q; if (o.r != null) q = Math.hypot(x - o.x, z - o.z) < o.r + pad; else { const [a, b] = Solids.loc(o, x, z); q = Math.abs(a) < o.hx + pad && Math.abs(b) < o.hz + pad; } if (q) { h = o.y1; on = o; } }; for (const o of this.near(x, z)) if (!o.alzata) T1(o); for (const o of this.dyn) if (!o.off) T1(o); return { h, on };
  }
  hit(x, y, z, r = .15, fini = false) {
    const c = this.c, f = c.f, [u, v] = inCasa(x, z), T0 = PIANO[0] + ALTO[0], T1 = PIANO[1] + ALTO[1], b = SCALA.buco, vano = f >= SCALA.f && u > b[0] && u < b[2] && v > b[1] - .2 && v < b[3];
    if (!vano && y > T0 - r && y < PIANO[1] + r && stanzaIn(f, 0, u, v, 0) || y > T1 - r && y < T1 + 2 && f >= SCALA.f && chiusa(stanzaIn(f, 1, u, v, 0))) return true;
    for (const o of this.near(x, z)) { if (y > o.y1 + r || y < o.y0 - r) continue; if (o.r != null) { if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true; } else { const [a, q] = Solids.loc(o, x, z), R = o.basso ? .15 : r; if (Math.abs(a) < o.hx + R && Math.abs(q) < o.hz + R) return true; } }
    if (y < H(x, z) + r && y > -1) return true; for (const o of this.c.g.W.solids.near(x, z)) { if (o.pod || y > o.y1 + r || y < o.y0 - r) continue; if (o.r != null) { if (fini && o.r < .62) continue; if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true; } else { const [a, b] = Solids.loc(o, x, z); if (Math.abs(a) < o.hx + r && Math.abs(b) < o.hz + r) return true; } } return false; }
}
const chiusa = s => !!s && !s.aria, DIETRO = 3.0; // quanto sta dietro a Bea la telecamera
export class Casa {
  constructor(g) {
    const W = g.W, R = new T.Group(); Object.assign(this, { g, nome: '', sotto: '', vera: 1, fuori: g.world, dist: DIETRO, pitch: .22, aperta: 0, sp: 4.0, salto: 5.4, morbido: true, tieni: true, ritmo: 0, things: [], upd: [], tex: [], piani: [], f: 0, piano: 0, qui: null, root: R, sole: [-58, 84, 40], rot: CASA.ry });
    R.position.set(CASA.x, 0, CASA.z); R.rotation.y = CASA.ry; R.visible = false; R.updateMatrixWorld(true); this.C = new MuriCasa(this); { const [x, z] = inMondo(0, 0); this.cx = x; this.cz = z; }
    // la luce dentro
    this.lume = new T.DataTexture(new Uint8Array(NX * NZ * 4), NX, NZ, T.RGBAFormat); this.lume.magFilter = this.lume.minFilter = T.LinearFilter; this.lume.keep = 1; const veste = m => { Object.assign(m.uniforms, { uLume: { value: this.lume }, uNeve: { value: 0 }, uLampi: { value: nero() } }); return m; }, dopo = DOPO, pars = PARS;
    this.alto = { value: 0 }; /* chi arreda guarda da sopra: soffitti, travi e cornici spariscono */ this.giu = [0, 1].map(() => new Float32Array(NT)); this.muro = [0, 1].map(p => { const m = veste(luce({ sveglio: 1, pars, dopo, testa: TESTA, mossa: MOSSA })); m.uniforms.uGiu = { value: this.giu[p] }; m.uniforms.uPiano = { value: PIANO[p] }; m.uniforms.uAlto = this.alto; return m; });
    this.appesi = [0, 1].map(p => { const m = veste(luce({ sveglio: 1, due: 1, pars, dopo, testa: TESTA, mossa: MOSSA })); m.uniforms.uGiu = this.muro[p].uniforms.uGiu; m.uniforms.uPiano = this.muro[p].uniforms.uPiano; m.uniforms.uAlto = this.alto; return m; });
    this.mats = { ...W.mats, solid: veste(luce({ sveglio: 1, pars, dopo })), both: veste(luce({ sveglio: 1, due: 1, pars, dopo })) }; this.metti();
  }
  // le ombre dei mobili si disegnano dall'alto: solo quelle del piano dove sta Bea
  getta(o) { const A = this.piani[this.piano ? 0 : 1]; if (!A) return true; for (let q = o; q; q = q.parent) if (q === A.gr) return false; return true; }
  // luci di dentro: di giorno chiare, la sera calde (n: quanto è notte)
  luci(n) { return { cielo: n > .4 ? '#ffdcc0' : '#fffaf4', terra: n > .4 ? '#e6a08a' : '#ffdcc4', hi: lerp(2.30, 1.22, n), sole: n > .4 ? '#ffc890' : '#fff0d2', si: lerp(1.75, .62, n), bloom: lerp(.14, .30, n) }; }
  // si entra già di un paio di passi, così la stanza si vede intera; se lì davanti c'è un mobile, un po' meno
  get ingresso() { for (const d of [1.75, 1.4, 1.05]) { const [x, z] = inMondo(USCIO[0], USCIO[1] - d), q = { x, z }; this.C.push(q, PIANO[0]); if (d < 1.1 || Math.hypot(q.x - x, q.z - z) < .02) return [x, PIANO[0], z, CASA.ry + Math.PI, CASA.ry]; } }
  loc(x, z) { return inMondo(x, z); }
  sopra(u, v) { const b = SCALA.buco; if (u > b[0] && u < b[2] + .2 && v > b[1] - .2 && v < b[3]) return false; for (const s of this.su1) for (const P of s.parti) if (dentroP(P, u, v, -.03)) return true; return false; }
  mesh(g, m, p, sh = true) { const o = new T.Mesh(g, m || this.mats.both); o.castShadow = sh; o.receiveShadow = true; (p || this.root).add(o); return o; }
  cosa(o) { const q = { r: 1.1, y: PIANO[0], ...o }; this.things.push(q); return q; }
  stile(s) { return stileDi(s, S); }
  // ---------------------------------------------------------------- costruisce la casa di quella fase
  metti(f = fase()) {
    const t0 = performance.now(); this.svuota(); this.f = f; this.su1 = stanze(f, 1); this.things.length = 0;
    for (const p of [0, 1]) { const L = stanze(f, p); if (!L.length) { this.piani[p] = null; continue; } const gr = new T.Group(), M = muri(f, p); gr.visible = p === 0; this.root.add(gr); const q = this.piani[p] = { p, gr, M, stanze: L, g: new Float32Array(M.length), via: new Float32Array(M.length), gusci: new Map(), ch: new Map() }; q.ossa = this.mesh(libera(struttura(f, p)), this.muro[p], gr, false); for (const s of L) if (!s.aria) this.rifai(s); this.urti(q); }
    if (f >= SCALA.f) { this.scala = this.mesh(libera(scalone().build({ k1: 0, tieni: false })), this.mats.solid, this.root, true); this.gradini(); }
    { const [x, z] = inMondo(USCIO[0], USCIO[1] - .55), [vx, vz] = inMondo(USCIO[0], USCIO[1] + 1); this.cosa({ x, z, vx, vz, r: .95, icon: 'porta', label: 'Esci', pr: -.3, fn: () => this.g.esci() }); }
    { const b = new T.Box3(); for (const s of stanze(f)) { const q = scatola(s), [x0, z0] = inMondo(q.x0, q.z0), [x1, z1] = inMondo(q.x1, q.z1); b.expandByPoint(new T.Vector3(x0, -.2, z0)).expandByPoint(new T.Vector3(x1, f < SCALA.f ? 3.2 : 6, z1)); } this.scatola = b.expandByVector(new T.Vector3(.5, 0, .5)); }
    this.qui = null; if (this.g.mobilia) this.g.mobilia.dentro(this); else this.finestre(); this.ms = Math.round(performance.now() - t0); return this;
  }
  svuota() { for (const q of this.piani) if (q) { q.gr.traverse(o => o.isMesh && o.geometry.dispose()); q.gr.removeFromParent(); } if (this.scala) { this.scala.geometry.dispose(); this.scala.removeFromParent(); this.scala = null; } this.piani = []; this.C.g.clear(); this.C.dyn.length = 0; }
  // una stanza sola: carta, pavimento, tende
  rifai(s) { const q = this.piani[s.p], v = q.gusci.get(s.id); if (v) { v.geometry.dispose(); v.removeFromParent(); } q.gusci.set(s.id, this.mesh(libera(guscio(this.f, s, this.stile(s))), this.muro[s.p], q.gr, false)); }
  // ---------------------------------------------------------------- quello che ferma: i muri coi varchi, le ringhiere, i gradini
  linea(a, b, h, y0, y1, più) { const [x, z] = inMondo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), o = this.C.obox(x, z, CASA.ry + Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0, 0, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, h, y0, y1); return Object.assign(o, più); }
  urti(q) {
    const p = q.p, y0 = p ? PIANO[1] - .2 : -1, y1 = PIANO[p] + ALTO[p], L = (m, u) => [m.m[0] + m.u[0] * u, m.m[1] + m.u[1] * u];
    for (const m of q.M) { if (m.aria) { if (!m.st[1]) this.linea(m.a, m.b, .14, y0, PIANO[1] + 1.0, { basso: 1 }); continue; } let u = -m.L / 2; for (const a of m.ap.filter(a => a.k !== 'fin').sort((a, b) => a.u - b.u)) { if (a.u - a.w / 2 - u > .02) this.linea(L(m, u), L(m, a.u - a.w / 2), MURO / 2, y0, y1, { muro: 1 }); u = a.u + a.w / 2; if (a.k === 'porta') { const c = L(m, a.u); this.linea([c[0] - m.u[0] * .7 + m.n[0] * .34, c[1] - m.u[1] * .7 + m.n[1] * .34], [c[0] + m.u[0] * .7 + m.n[0] * .34, c[1] + m.u[1] * .7 + m.n[1] * .34], .1, y0, y1, { muro: 1 }); } else this.linea(L(m, a.u - a.w / 2), L(m, a.u + a.w / 2), MURO / 2, (p ? Y1 : 0) + (a.y || 0) + a.h, y1, { muro: 1 }); } if (m.L / 2 - u > .02) this.linea(L(m, u), L(m, m.L / 2), MURO / 2, y0, y1, { muro: 1 }); }
    if (p) { const b = SCALA.buco; this.linea([b[0] + .03, b[3]], [b[2], b[3]], .06, y0, PIANO[1] + .95, { basso: 1 }); }
  }
  gradini() { for (let i = 0; i < SCALA.n; i++) { const x = SCALA.x0 - (i + .5) * RU, y = PIANO[0] + (i + 1) * AL; this.linea([x - RU / 2, (SCALA.z0 + SCALA.z1) / 2], [x + RU / 2, (SCALA.z0 + SCALA.z1) / 2], (SCALA.z1 - SCALA.z0) / 2, -1, y, { alzata: 1 }); if (i < SCALA.n - 1) this.linea([x - RU / 2, SCALA.z1 - .055], [x + RU / 2, SCALA.z1 - .055], .04, y - .3, y + .85, { basso: 1 }); } }
  // ---------------------------------------------------------------- luce: il sole che entra dalle finestre (canali 0 e 2) e le lampade di ogni stanza (1 e 3). lampade: [{p, x, z, r, f, s: stanza}]
  finestre(lampade = this.lampade || []) {
    this.lampade = lampade; const D = this.lume.image.data; D.fill(0); const px = LW / NX, pz = LD / NZ, ogni = (X, Z, R, fn) => { for (let j = Math.max(0, Math.floor((Z - R - LZ) / pz)); j <= Math.min(NZ - 1, (Z + R - LZ) / pz); j++) for (let i = Math.max(0, Math.floor((X - R - LX) / px)); i <= Math.min(NX - 1, (X + R - LX) / px); i++) { const wx = LX + (i + .5) * px, wz = LZ + (j + .5) * pz, [u, v] = inCasa(wx, wz); fn((j * NX + i) * 4, u, v); } }, più = (k, v) => { D[k] = 255 - (255 - D[k]) * (1 - Math.min(1, v)); };
    for (const q of this.piani) if (q) for (const m of q.M) if (m.fuori && !m.aria) for (const a of m.vetro ? [{ u: 0, w: m.L - .5, y: .46, h: 1.9, k: 'fin' }] : m.ap) { if (a.k === 'porta') continue; const c = [m.m[0] + m.u[0] * a.u, m.m[1] + m.u[1] * a.u], n = [-m.n[0], -m.n[1]], l0 = MURO / 2 + .18, l1 = l0 + (a.k === 'vetro' ? 2.4 : 1.75), [X, Z] = inMondo(c[0] + n[0] * 1.2, c[1] + n[1] * 1.2), s = m.st[0]; ogni(X, Z, 2.6 + a.w / 2, (k, u, v) => { const du = u - c[0], dv = v - c[1], t = du * n[0] + dv * n[1], w = Math.abs(du * m.u[0] + dv * m.u[1] - (t - l0) * .16), b = .5 * a.w + (t - l0) * .12, e = ss(l0 - .15, l0 + .22, t) * (1 - ss(l1 - .75, l1, t)) * (1 - ss(b - .22, b + .12, w)); if (e > .004 && s.parti.some(P => dentroP(P, u, v, 0))) più(k + q.p * 2, e * .95); }); }
    for (const l of lampade) { const [X, Z] = inMondo(l.x, l.z), s = l.s || stanzaIn(this.f, l.p, l.x, l.z, -.1), R = l.r || 2.4; ogni(X, Z, R, (k, u, v) => { const d = Math.hypot(u - l.x, v - l.z) / R; if (d < 1 && (!s || s.parti.some(P => dentroP(P, u, v, -.16)))) più(k + l.p * 2 + 1, (l.f ?? .8) * (1 - d * d) ** 2); }); }
    this.lume.needsUpdate = true;
  }
  // ---------------------------------------------------------------- si entra e si esce
  mostra() { if (this.f !== fase()) this.metti(); this.piano = 0; this.qui = null; this.aperta = 0; this.vedi(0, 1); }
  // chi arreda guarda dall'alto: apre(1) toglie tetto, soffitti e il piano che non c'entra; apre(0) richiude tutto
  apre(si) { this.aperta = si ? 1 : 0; this.vedi(this.piano, 1); if (si) this.muovi(0, this.g.cam); }
  via() { this.g.W.podere?.apri(null); }
  // in che piano è Bea. In casa i due piani ci sono sempre tutti e due; quando si arreda resta solo quello, e di sopra si vede la sala dal vano della scala
  vedi(p) {
    this.piano = p; this.alto.value = this.aperta ? 90 : 0; const [A, B] = this.piani; if (!this.aperta) { for (const q of this.piani) if (q) { q.gr.visible = true; for (const o of q.gr.children) o.visible = true; q.g.fill(0); q.via.fill(0); } for (const v of this.giu) v.fill(0); this.g.W.podere?.apri('dentro'); return; } if (B) B.gr.visible = p === 1; A.gr.visible = true; for (const o of A.gr.children) o.visible = p === 0 || o === A.gusci.get('scala') || !!o.userData.pozzo; this.g.W.podere?.apri(p); const q = this.piani[p]; q.g.fill(0); q.via.fill(0); if (p) this.giu[0].fill(0);
  }
  sali(p) { this.vedi(p); this.muovi(0, this.g.cam); this.g.st.ombre(this); this.g.emit('piano', p); }
  // ---------------------------------------------------------------- i muri si fanno da parte: quelli che la telecamera ha davanti
  muovi(dt, cam) {
    if (!this.aperta) return;
    const q = this.piani[this.piano], P = this.g.p, [cu, cv] = inCasa(cam.position.x, cam.position.z), cy = cam.position.y, [u, v] = inCasa(P.x, P.z), y = PIANO[this.piano], T1 = y + ALTO[this.piano], F = this.fuoco, L = F ? [[F[0], F[1], y + .5]] : [[u, v, P.y + .9], [u, v, P.y + .2]], b = this.qui && scatola(this.qui); if (b) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) L.push([lerp(b.x0 + .7, b.x1 - .7, i), lerp(b.z0 + .7, b.z1 - .7, j), y + .1]);
    /* chi arreda guardando di fronte: i muri che stanno tutti prima di quello che guarda si abbassano */ const dav = this.davanti, D = dav != null && cam.getWorldDirection(new T.Vector3()), prima = m => [-1, 1].every(s => { const [X, Z] = inMondo(m.m[0] + m.u[0] * s * m.L / 2, m.m[1] + m.u[1] * s * m.L / 2); return (X - cam.position.x) * D.x + (Z - cam.position.z) * D.z < dav; });
    q.M.forEach((m, i) => {
      if (m.aria) return; const dc = (cu - m.m[0]) * m.n[0] + (cv - m.m[1]) * m.n[1], era = q.via[i]; let giu = m.fuori && dc > (era ? -.25 : .05) || D && prima(m); if (!giu) for (const [a, c, h] of L) { const dt2 = (a - m.m[0]) * m.n[0] + (c - m.m[1]) * m.n[1]; if (dc * dt2 >= 0) continue; const t = dc / (dc - dt2), x = cu + (a - cu) * t, z = cv + (c - cv) * t, w = Math.abs((x - m.m[0]) * m.u[0] + (z - m.m[1]) * m.u[1]); if (w < m.L / 2 + (era ? .35 : .10) && cy + (h - cy) * t < T1 + (era ? .5 : .15)) { giu = true; break; } }
      q.via[i] = q.g[i] = giu ? 1 : 0; const e = q.g[i]; /* di colpo: niente muri che salgono e scendono da soli */ this.giu[this.piano][i] = e * (ALTO[this.piano] - BASSO); this.giu[this.piano][i + PORTE] = e * (ALTO[this.piano] + .1);
    });
  }
  update(dt, t, cam) {
    const P = this.g.p, F = this.fuoco; if (this.f >= SCALA.f && !F) { if (!this.piano && P.y > 2.25) this.sali(1); else if (this.piano && P.y < 2.05) this.sali(0); }
    const [u, v] = F || inCasa(P.x, P.z), s = stanzaIn(this.f, this.piano, u, v, .02) || this.qui || this.piani[this.piano].stanze[0]; if (s !== this.qui) { const era = this.qui; this.qui = s; const b = scatola(s), [x, z] = inMondo(b.cx, b.cz); this.meta = [x, z, clamp(4.7 + .38 * Math.max(b.w, b.d), 6.0, 7.3)]; if (!era) { [this.cx, this.cz, this.dist] = this.meta; } else this.g.emit('stanzaCasa', s.id); }
    if (!this.aperta) { this.dist = DIETRO; for (const f of [...this.upd]) f(dt, t, cam); return; }
    const k = 1 - Math.exp(-dt * 3.2); this.cx += (this.meta[0] - this.cx) * k; this.cz += (this.meta[1] - this.cz) * k; this.dist += (this.meta[2] - this.dist) * k; this.muovi(dt, cam); for (const f of [...this.upd]) f(dt, t, cam);
  }
  butta() { this.svuota(); this.root.removeFromParent(); }
}
export function setup(g) {
  const W = g.W; g.miaCasa = () => (g.casa ||= new Casa(g));
  // la casa passa a un'altra fase: fuori, dentro, giardino e ombre della città
  g.cambiaFase = f => { const c = g.casa, qui = c && g.inside === c, p = c?.piano || 0; villa().lv = f; W.podere.metti(f); const via = g.mobilia.controlla(); g.mobilia.fuori(); g.st.acqua?.aggiorna(); g.st.citta(W.motore, [...W.ruota, W.caroG, ...(W.ombrosi || [])]); if (c) { c.metti(f); if (qui) { c.vedi(c.piani[p] ? p : 0, 1); c.muovi(0, g.cam); g.st.dentro(c); } } W.motore.pr = 0; return { fuori: W.podere.ms, dentro: c?.ms, via }; };
}
