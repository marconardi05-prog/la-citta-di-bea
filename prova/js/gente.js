// La gente in giro: i vicini escono, entrano nelle botteghe, tornano con la spesa in mano, si fermano a parlare e la sera accendono la lanterna.
// Sono sempre intorno a Bea, così la città è viva dovunque lei vada e altrove non pesa.
import * as T from 'three';
import { S } from './save.js';
import { U } from './core.js';
import { sfx } from './audio.js';
import { Rete } from './rete.js';
import { Porta, anta } from './porte.js';
import { spesa, lanterna } from './spesa.js';
import { DISCORSI, SPESA } from './chiacchiere.js';
import { fumetto, parlaOra } from './fumetti.js';
import { sentita, segna } from './frasi.js';
import { PIAZZA } from './map.js';
import { accettate } from './sfide.js';
const { sin, cos, hypot, atan2, min, max, abs, random, PI } = Math, V = new T.Vector3(), CORSIA = .55;
export function setup(g) { if (g.mercato?.gente) g.gente = new Gente(g); }
class Gente {
  constructor(g) { this.g = g; this.L = []; this.t = 0; this.prossimo = 1.5; this.incontro = 9; this.porte = new Map(); this.quanti0 = { leggera: 3, media: 4, alta: 5 }; g.ups.push(dt => this.passo(dt)); }
  quanti() { const p = this.g.p, n = this.quanti0[this.g.st.Q.name] || 4, m = hypot(p.x - PIAZZA.x, p.z - PIAZZA.z) < 40 ? 2 : n; return max(1, m - (U.uNight.value > .6 ? 1 : 0)); }
  lontano(n) { return hypot(n.x - this.g.p.x, n.z - this.g.p.z); }
  visto(x, z) { const c = this.g.cam; if (hypot(x - c.position.x, z - c.position.z) > 58) return false; V.set(x, .6, z).project(c); return V.z < 1 && abs(V.x) < 1.15 && abs(V.y) < 1.3; }
  // ---------------------------------------------------------------- arrivano e se ne vanno
  liberi() { const M = this.g.mercato.gente, occ = new Set(accettate().map(x => x.c)); return M.tutti.filter(a => !a.giro && !M.fuori.includes(a) && !occ.has('v' + a.j)); }
  arriva() {
    const R = this.rete, F = this.liberi(); if (!F.length) return; const a = F[random() * F.length | 0], prima = !this.L.length;
    // qualcuno esce da una bottega con la spesa già fatta, gli altri spuntano da dietro un angolo
    if (random() < .4 && U.uNight.value < .6) { const D = [...R.porte].filter(([d, n]) => d.spec.neg != null && d.spec.neg !== 9 && n.v.length && this.lontano(n) < 42 && this.lontano(n) > 5 && this.sgombra(d)); if (D.length) { const [d, n] = D[random() * D.length | 0]; this.dentro(a); a.o.visible = false; a.sposta(n.x, n.y, n.z); a.soglia = [d, n]; a.st = 'dentro'; a.att = .5 + random() * 2; return; } }
    const L = R.N.filter(n => n.v.length && !n.ponte && !n.porta && this.lontano(n) > (prima ? 9 : 16) && this.lontano(n) < 44 && !this.visto(n.x, n.z)); if (!L.length) return; const n = L[random() * L.length | 0]; this.dentro(a); a.sposta(n.x, n.y, n.z); a.o.visible = true; a.qui = n; this.decide(a);
  }
  dentro(a) { a.giro = this; a.via = null; a.att = 0; a.asp = 0; a.hop = 0; a.guida = undefined; a.quiete = 6; a.con = null; this.mano(a, null); this.L.push(a); }
  via(a) { a.giro = null; a.o.visible = false; a.con = null; a.hop = 0; a.guida = undefined; this.mano(a, null); this.L.splice(this.L.indexOf(a), 1); }
  // la spesa in una zampa, la lanterna nell'altra
  mano(a, k) { const mo = this.g.W.motore; if (a.sp != null && a.sp !== k) { a.oggetti[a.sp].visible = false; } a.sp = k; if (k == null) return; const m = (a.oggetti ||= {})[k] ||= mo.mobile(spesa(k), 'both', a.m); m.visible = true; }
  luce(a) { const si = U.uNight.value > .5; if (!si && !a.lan) return; (a.lan ||= this.g.W.motore.mobile(lanterna(), 'both', a.m)).visible = si; }
  // ---------------------------------------------------------------- dove andare
  decide(a) {
    const R = this.rete, L = [], met = (n, p, q) => n && n.v.length && L.push([n, p, q]);
    for (const [d, n] of R.porte) { const sp = d.spec, e = hypot(n.x - a.x, n.z - a.z); if (sp.neg != null) { if (sp.neg !== 9 && a.sp == null && e < 85 && this.lontano(n) < 60 && a.ultima !== d && U.uNight.value < .7) met(n, 2.2, d); } else if (sp.j === a.j && a.sp != null && e < 120) met(n, 7, d); }
    for (let i = 0; i < 3; i++) { const n = R.N[random() * R.N.length | 0]; if (!n.porta && !n.ponte && this.lontano(n) < 48 && this.lontano(n) > 6 && hypot(n.x - a.x, n.z - a.z) > 12) met(n, 1.6); }
    for (let q = 0; L.length && q < 3; q++) { let r = random() * L.reduce((s, l) => s + l[1], 0), i = 0; while (i < L.length - 1 && (r -= L[i][1]) > 0) i++; const [n, , d] = L.splice(i, 1)[0]; if (this.verso(a, n, d)) return true; } a.via = null; a.st = 'via'; a.att = 1; return false;
  }
  verso(a, n, d) { const da = a.qui || this.rete.vicino(a.x, a.z, m => !m.porta), P = da && this.rete.via(da, n); if (!P) return false; a.via = P.map((q, i) => { const u = P[i + 1] || q, w = P[i - 1] || q, dx = u.x - w.x, dz = u.z - w.z, l = hypot(dx, dz) || 1, k = q.porta || i >= P.length - 1 || (P[i + 1]?.porta) ? 0 : q.ponte ? .4 : CORSIA; return [q.x - dz / l * k, q.z + dx / l * k, q]; }); a.fine = d || null; a.st = 'via'; a.guida = undefined; return true; }
  sgombra(d) { return hypot(d.fx - this.g.p.x, d.fz - this.g.p.z) > 2.6 && !this.L.some(b => b.soglia?.[0] === d); }
  porta(d) { let p = this.porte.get(d); if (!p) { p = new Porta(this.g, anta(d, d.spec.neg != null ? 'bottega' : 'casa')); this.porte.set(d, p); } return p; }
  // ---------------------------------------------------------------- un passo alla volta
  muovi(a, dt) {
    const g = this.g, p = g.p; if (!a.o.visible && a.st !== 'dentro' && a.st !== 'esce') return; a.quiete = max(0, a.quiete - dt); this.luce(a);
    if (a.st === 'parla') { a.hop = 0; if (a.con) a.guida = atan2(a.con.x - a.x, a.con.z - a.z); return; }
    if (a.st === 'soglia') { const [d, n] = a.soglia, P = a.P; a.att += dt; const s = sin(d.ry), c = cos(d.ry); a.guida = d.ry + PI; if (a.att < .45) { a.hop = 0; return; } const v = 1.25 * dt; a.sposta(a.x - s * v, a.y, a.z - c * v); this.passetto(a, v); if ((a.x - d.fx) * s + (a.z - d.fz) * c < .02) { a.o.visible = false; P.meta = 0; a.st = 'dentro'; a.att = d.spec.j != null ? 1e9 : 5 + random() * 7; if (a.att > 1e8) this.via(a); } return; }
    if (a.st === 'dentro') { a.att -= dt; const [d, n] = a.soglia; if (a.att > 0) return; if (!this.sgombra2(a, d)) { a.att = 1; return; } a.P = this.porta(d); a.P.meta = 1; a.st = 'esce'; a.att = 0; const s = sin(d.ry), c = cos(d.ry); a.sposta(d.fx - s * .1, n.y, d.fz - c * .1); a.o.rotation.y = a.ry0 = d.ry; this.mano(a, d.spec.neg); a.ultima = d; if (a.d < 9) sfx.cigola?.(); return; }
    if (a.st === 'esce') { const [d, n] = a.soglia; a.att += dt; a.guida = d.ry; if (a.att < .4) return; a.o.visible = true; const v = 1.2 * dt, dx = n.x - a.x, dz = n.z - a.z, L = hypot(dx, dz); this.passetto(a, v); a.sposta(a.x + dx / (L || 1) * min(L, v), n.y, a.z + dz / (L || 1) * min(L, v)); if (L < .12) { a.P.meta = 0; a.soglia = null; a.qui = n; a.guida = undefined; if (a.d < 11 && !parlaOra(a)) { const f = SPESA[d.spec.neg]?.find(q => !sentita(q)); if (f) fumetto(g, a, f, undefined, v => v && segna(f)); } this.decide(a); } return; }
    // arriva una macchina: due passi di lato, e poi si riparte
    if (a.scansa?.t > 0) { a.scansa.t -= dt; const v = 2.6 * dt; V.set(a.x + a.scansa.x * v, 0, a.z + a.scansa.z * v); g.W.solids.push(V, a.y, .24, .9, .4); const y = g.W.solids.top(V.x, V.z, a.y, .5, .08).h; if (abs(y - a.y) < .5) a.sposta(V.x, y, V.z); this.passetto(a, v); return; }
    // chi parla con Bea si gira e la guarda; poi riprende la sua strada
    if (parlaOra(a) && a.d < 6) { a.hop = 0; a.guida = undefined; return; }
    if (a.st === 'aspetta') { a.hop = 0; a.att -= dt; a.guida = undefined; if (a.att <= 0) this.decide(a); return; }
    const m = a.via?.[0]; if (!m) { a.hop = 0; if ((a.att -= dt) <= 0) this.decide(a) || (a.att = 2); return; }
    const dx = m[0] - a.x, dz = m[1] - a.z, L = hypot(dx, dz), ult = a.via.length === 1; if (L < (ult ? .14 : .34)) { a.qui = m[2]; a.via.shift(); if (ult) this.arrivato(a); return; }
    const bx = p.x - a.x, bz = p.z - a.z, bd = hypot(bx, bz); let ux = dx / L, uz = dz / L; if (abs(p.y - a.y) < 1.5 && bd < 1.5 && (bx * ux + bz * uz) / (bd || 1) > .35) { a.asp += dt; if (a.asp < 1.4) { a.hop = 0; a.guida = undefined; return; } const s = bx * uz - bz * ux > 0 ? -1 : 1, k = 1.5 - bd; ux += uz * s * k * 1.3; uz += -dx / L * s * k * 1.3; const q = hypot(ux, uz) || 1; ux /= q; uz /= q; } else a.asp = max(0, a.asp - dt);
    const v = min(L, a.v * dt); V.set(a.x + ux * v, 0, a.z + uz * v); if (!m[2].porta) g.W.solids.push(V, a.y, .24, .9, .4); const y = g.W.solids.top(V.x, V.z, a.y, .5, .08).h; a.guida = atan2(ux, uz); a.fermo = hypot(V.x - a.x, V.z - a.z) < v * .25 ? (a.fermo || 0) + dt : 0; a.sposta(V.x, y > a.y - 1.2 ? a.y + (y - a.y) * min(1, dt * 12) : a.y, V.z); this.passetto(a, v); if (a.fermo > 1.5) { a.fermo = 0; a.via.shift(); if (!a.via.length) this.decide(a); }
  }
  passetto(a, v) { a.f = (a.f || 0) + v * 7.5; a.hop = abs(sin(a.f)) * .035; }
  sgombra2(a, d) { const p = this.g.p; return hypot(d.fx - p.x, d.fz - p.z) > 1.9 && !this.g.busy; }
  arrivato(a) {
    if (a.meta) { a.st = 'aspetta'; a.att = 9; a.meta = 0; return; } const d = a.fine; a.fine = null; if (!d) { a.st = 'aspetta'; a.att = 1.2 + random() * 2.5; return; }
    if (!this.sgombra(d) || this.g.busy) { a.st = 'aspetta'; a.att = 2; return; } a.soglia = [d, a.qui]; a.P = this.porta(d); a.P.meta = 1; a.st = 'soglia'; a.att = 0; if (d.spec.j == null) this.mano(a, null); if (a.d < 9) sfx.cigola?.();
  }
  // ---------------------------------------------------------------- due che si incontrano
  parlano(a, b) {
    const D = this.zitti > 0 ? [] : DISCORSI.filter(q => !sentita(q.t) && (!q.se || q.se()) && !q.no?.includes(a.j) && !q.no?.includes(b.j)), d = D.length && (D.find(q => q.se && DISCORSI.indexOf(q) < 12) || D[random() * D.length | 0]); for (const q of [a, b]) { q.prima = q.st; q.st = 'parla'; } a.con = b; b.con = a; a.quiete = b.quiete = 30;
    const fine = () => { for (const q of [a, b]) { if (q.con && q.giro) { q.salto = 1; q.st = 'via'; if (!q.via?.length) this.decide(q); } q.con = null; q.guida = undefined; } }; if (!d) { a.salto = b.salto = 1; this.dopo = [1.1, fine]; return; } let i = 0;
    const avanti = v => { if (i === 1) { if (!v) return fine(); segna(d.t); this.incontro = 40 + random() * 25; this.zitti = 38; } if (!a.giro || !b.giro || i >= d.t.length) return fine(); fumetto(this.g, i % 2 ? b : a, d.t[i++], undefined, avanti); }; avanti();
  }
  incontri(dt) {
    this.zitti = max(0, (this.zitti || 0) - dt);
    if (this.dopo && (this.dopo[0] -= dt) < 0) { const f = this.dopo[1]; this.dopo = null; f(); }
    const L = this.L.filter(a => a.o.visible && !a.con && !a.quiete && (a.st === 'via' || a.st === 'aspetta') && !a.qui?.ponte && !a.qui?.porta); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (hypot(a.x - b.x, a.z - b.z) < 1.9 && a.d < 17 && !this.dopo && !this.L.some(q => q.con)) return this.parlano(a, b); }
    // ogni tanto due si danno appuntamento dove Bea li può vedere
    if ((this.incontro -= dt) > 0 || L.length < 2) return; this.incontro = 14; const c = this.g.cam, dx = this.g.p.x - c.position.x, dz = this.g.p.z - c.position.z, l = hypot(dx, dz) || 1, n = this.rete.vicino(this.g.p.x + dx / l * 6, this.g.p.z + dz / l * 6, q => !q.porta && !q.ponte && this.lontano(q) > 3.5 && this.lontano(q) < 12); if (!n) return; L.sort((a, b) => a.d - b.d); let k = 0; for (const a of L) if (a.d < 34 && k < 2 && this.verso(a, n)) { a.meta = 1; k++; }
  }
  passo(dt) {
    const g = this.g; if (g.inside) return; this.rete ||= new Rete(g); if (!this.rete.pronta) return this.rete.passo(); for (const p of this.porte.values()) p.root.visible = p.k > .004 || p.meta > 0;
    this.t += dt; if (this.t > .3) { const e = this.t; this.t = 0; for (const a of [...this.L]) if (this.lontano(a) > 64) this.via(a); if (!(g.modal > 0)) this.incontri(e); }
    if ((this.prossimo -= dt) < 0) { this.prossimo = this.L.length < 2 ? .8 : 3 + random() * 5; if (this.L.length < this.quanti()) this.arriva(); else if (this.L.length > this.quanti() + 1) { const a = this.L.find(q => q.o.visible && !q.con && q.st === 'via' && !this.visto(q.x, q.z)); if (a) this.via(a); } }
  }
}
