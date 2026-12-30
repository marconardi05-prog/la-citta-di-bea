// Il fiuto della tartarughina: acqua, fuochino, fuoco. Un termometro dice quanto si è vicini; quando è rosso si scava, con una pala vera.
import * as T from 'three';
import { Geo, clamp, lerp, ss, rng } from './core.js';
import { H, dRiver, dStreet, bordo, inViale, inPodere } from './map.js';
import { sfx, note } from './audio.js';
import { el } from './ui.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, SC = ['Acqua…', 'Tiepido', 'Fuochino', 'Fuoco!', 'Qui sotto!'], CL = ['#4fa8ff', '#5fd0c0', '#ffc23f', '#ff7a3a', '#ff3f5f'], TERRA = ['#a8683a', '#c08250', '#7fd84a'];

// ---------------------------------------------------------------- la pala: Bea la tiene con due mani, la pianta e solleva
function modello(G) {
  G.kind(4, () => G.rod([0, -.36, 0], [0, .34, 0], .0155, '#c98a4e', 9)); G.kind(10, () => { G.rod([-.062, .345, 0], [.062, .345, 0], .017, '#ff5f7a', 8); for (const s of [-1, 1]) G.ball(s * .064, .345, 0, .021, '#ff5f7a', 8); G.cyl(0, -.40, 0, .024, .09, '#8d97b8', 10); });
  const n = 7, m = 6, p = (u, v) => { const w = .092 * (v < .62 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - .62) / .38) ** 2)) * .98 + .02), x = (u - .5) * 2; return [x * w, -.385 - v * .235, .030 * x * x - .012 + .018 * v * v]; };
  G.kind(10, () => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = p(i / n, j / m), b = p((i + 1) / n, j / m), c = p((i + 1) / n, (j + 1) / m), d = p(i / n, (j + 1) / m), k = j > 3 ? '#cfd8ee' : '#aab6d6'; G.quad(d, c, b, a, k); G.quad(a, b, c, d, k); } });
}
export class Pala {
  constructor(g) { this.g = g; this.e = 0; this.su = 0; this.f = 0; }
  // fuori = 1 quando la tiene in mano; giri = quante palate al secondo
  passo(dt, fuori, giri = 1.5) {
    const h = this.g.hero; if (!this.o) { if (!fuori) return; const G = new Geo(); modello(G); this.o = new T.Group(); this.g.W.motore.mobile(G.build(), 'both', this.o); this.o.rotation.order = 'YXZ'; }
    if (this.o.parent !== h.body) h.body.add(this.o); this.e += ((fuori ? 1 : 0) - this.e) * Math.min(1, dt * 9); this.o.visible = this.e > .03; h.regge = fuori ? 1 : 0; if (!this.o.visible) return;
    const pr = this.f; this.f = (this.f + dt * giri) % 1; const f = this.f, giu = ss(0, .28, f) * (1 - ss(.40, .72, f)), alza = ss(.40, .66, f) * (1 - ss(.80, 1, f)); this.o.position.set(0, .275 - giu * .055 + alza * .06, .285 + giu * .03); this.o.rotation.set(-.62 - giu * .12 - alza * .62, alza * .5, 0); this.o.scale.setScalar(this.e); h.body.rotation.x += giu * .22 - alza * .08; this.colpo = pr < .30 && f >= .30; this.lancio = pr < .62 && f >= .62;
  }
  via() { if (this.o) { this.o.visible = false; this.e = 0; } this.g.hero.regge = 0; }
}

// ---------------------------------------------------------------- dove si può nascondere qualcosa: terra libera, raggiungibile a piedi
export function posti(g, c, n, { r0 = 6, r1 = 27, dist = 12, porta = null } = {}) {
  const W = g.W, C = W.solids, L = []; let RG = null;
  if (porta) { RG = new Set(); const k = .7, q = [[Math.round(porta.x / k), Math.round(porta.z / k)]], lib = (i, j) => { const X = i * k, Z = j * k; return Math.hypot(X - c.x, Z - c.z) < r1 + 4 && !C.hit(X, H(X, Z) + .55, Z, .34); }; RG.add(q[0].join()); while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const s = (i + a) + ',' + (j + b); if (RG.has(s) || !lib(i + a, j + b)) continue; RG.add(s); q.push([i + a, j + b]); } } }
  for (let i = 0; i < 5000 && L.length < n; i++) { const a = Math.random() * TAU, d = r0 + Math.sqrt(Math.random()) * (r1 - r0), x = c.x + sin(a) * d, z = c.z + cos(a) * d, y = H(x, z); if (C.near(x, z).some(o => o.r != null ? Math.hypot(o.x - x, o.z - z) < o.r + .9 : 0) || C.hit(x, y + 1.0, z, .95) || C.top(x, z, 3, 4).h > y + .1 || dRiver(x, z) < 4 || (W.beds || []).some(b => Math.hypot(b.x - x, b.z - z) < 1.0) || (W.cespi || []).some(b => Math.hypot(b.x - x, b.z - z) < .9 * b.s + .7) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < dist)) continue; if (RG ? !RG.has(Math.round(x / .7) + ',' + Math.round(z / .7)) : bordo(x, z) < 3 || dStreet(x, z) < 1.2 || inViale(x, z) || inPodere(x, z) || Math.max(...W.maskAt(x, z).slice(0, 2)) > 60) continue; L.push([+x.toFixed(2), +z.toFixed(2), 0]); }
  return L;
}

export class Fiuto {
  constructor(g) {
    this.g = g; this.L = []; this.vis = 0; this.liv = -1; this.pala = new Pala(g); const w = this.w = el('div', 'fuochino', '<i><b></b></i><span></span><small></small>'); document.body.append(w); const mo = g.W.motore, B = new Geo(); B.lathe(0, 0, 0, [[.78, 0], [.70, .10], [.48, .17], [.34, .10], [.20, .02], [.01, .0]], '#a8683a', 18); { const r = rng(5); for (let i = 0; i < 14; i++) { const a = r() * TAU, d = .5 + r() * .5; B.ball(sin(a) * d, .03, cos(a) * d, .05 + r() * .06, i % 2 ? '#8a5230' : '#c08250', 6, .7); } }
    const bg = B.build(); this.buche = [0, 1, 2].map(() => { const m = mo.mobile(bg, 'both', g.world); m.visible = false; return m; }); this.nb = 0;
    this.cosa = g.thing({ x: 0, z: 0, y: 0, r: 1.6, pr: 2, icon: 'pala', label: 'Scava qui', when: () => !!this.q && !this.sc && this.vis > 0, fn: () => this.scava() }); g.ups.push((dt, t) => this.passo(dt, t));
  }
  // o: { c: {x, z}, R, attivo(), punti() → [[x, z, fatto]], oggetto(n) → mesh, nota(n), trovato(n, i), entra() }
  cerca(o) { this.L.push(o); return o; }
  passo(dt, t) {
    this.anim?.(dt); const g = this.g, o = this.sc ? this.o : this.L.find(o => !g.inside && Math.hypot(g.p.x - o.c.x, g.p.z - o.c.z) < o.R && o.attivo()); if (!o) { if (this.vis) { this.vis = 0; this.q = null; this.w.classList.remove('on'); g.petGo = null; } return; } if (o !== this.o || !this.vis) { this.o = o; this.vis = 1; this.liv = -1; o.entra?.(); }
    let q = null, d = 1e9; for (const p of o.punti()) { if (p[2]) continue; const e = Math.hypot(g.p.x - p[0], g.p.z - p[1]); if (e < d) { d = e; q = p; } } if (this.sc) { this.w.classList.remove('on'); return; } this.q = q; if (!q) return; const y = H(q[0], q[1]); Object.assign(this.cosa, { x: q[0], z: q[1], y });
    const k = d < 1.7 ? 4 : d < 5 ? 3 : d < 10 ? 2 : d < 17 ? 1 : 0, w = this.w; w.classList.toggle('on', !g.modal && !g.cine); w.style.setProperty('--k', 1 - clamp((d - 1) / 24)); if (k !== this.liv) { if (this.liv >= 0) note([55, 62, 69, 76, 84][k], .10, .3); this.liv = k; w.style.setProperty('--c', CL[k]); w.querySelector('span').textContent = SC[k]; w.classList.toggle('caldo', k > 2); } w.querySelector('small').textContent = o.nota?.() || '';
    g.petGo = d < 4.2 && g.spd < 2 ? { x: q[0] + .5, y: y + .35 + Math.abs(sin(t * 6)) * .16, z: q[1], ry: -PI / 2 } : null;
  }
  mostra(i, q) { const b = this.buche[i % 3]; b.visible = true; b.position.set(q[0], H(q[0], q[1]), q[1]); b.scale.setScalar(1); }
  scava() {
    const { g, o, q } = this, C = g.W.solids, y = H(q[0], q[1]), n = o.punti().filter(a => a[2]).length, i = o.punti().indexOf(q), a0 = Math.hypot(g.p.x - q[0], g.p.z - q[1]) > .2 ? Math.atan2(g.p.x - q[0], g.p.z - q[1]) : 0, bu = this.buche[this.nb++ % 3], ogg = o.oggetto(n); this.sc = 1; g.head = a0 + PI; g.p.set(q[0] + sin(a0) * 1.05, y, q[1] + cos(a0) * 1.05); g.petGo = { x: q[0] + sin(a0 + 1.9) * .95, y: y + .02, z: q[1] + cos(a0 + 1.9) * .95, ry: a0 + 1.9 + PI };
    const CE = (g.W.cespi || []).filter(b => Math.hypot(b.x - q[0], b.z - q[1]) < 5), copre = (x, z) => CE.some(b => { const u = clamp(((b.x - q[0]) * (x - q[0]) + (b.z - q[1]) * (z - q[1])) / ((x - q[0]) ** 2 + (z - q[1]) ** 2), .15, 1.12); return Math.hypot(b.x - lerp(q[0], x, u), b.z - lerp(q[1], z, u)) < .85 * b.s; }); let E = null; for (const [k, r, h] of [[.95, 3.0, 1.45], [-.95, 3.0, 1.45], [1.5, 2.8, 1.6], [-1.5, 2.8, 1.6], [.4, 3.3, 2.1], [2.4, 2.8, 1.9], [-2.4, 2.8, 1.9], [PI, 2.9, 1.8]]) { const x = q[0] + sin(a0 + k) * r, z = q[1] + cos(a0 + k) * r; if (!copre(x, z) && ![0, .4, .75].some(u => C.hit(lerp(x, q[0], u), y + lerp(h, .7, u), lerp(z, q[1], u), .2))) { E = [x, y + h, z]; break; } } E ||= [q[0] + sin(a0 + .4) * 1.4, y + 3.4, q[1] + cos(a0 + .4) * 1.4];
    let t = 0, su = 0; const VIA = 2.7; g.film([[0, E, [q[0], y + .42, q[1]]], [n ? 4.6 : 5.0, E, [q[0], y + .5, q[1]]]], () => { this.sc = 0; this.anim = null; this.pala.via(); g.petGo = null; q[2] = 1; this.q = null; if (ogg) setTimeout(() => { ogg.visible = false; }, 2600); o.trovato(n, i); }, false);
    g.cine = dt => { g.hero.root.position.copy(g.p); g.hero.root.rotation.set(0, g.head, 0); g.hero.update(dt, 0, 0, 0); this.pala.passo(dt, t < VIA, 1.55); if (t < VIA && this.pala.colpo) sfx.dig?.(); if (t < VIA && this.pala.lancio) { const l = a0 + PI / 2; for (let k = 0; k < 16; k++) g.fx.add(q[0], y + .25, q[1], sin(l) * (1.2 + Math.random() * 1.2) + (Math.random() - .5) * .8, 2 + Math.random() * 1.3, cos(l) * (1.2 + Math.random() * 1.2) + (Math.random() - .5) * .8, (o.terra || TERRA)[Math.random() * 3 | 0], .15, .8, 9); } };
    this.anim = dt => { t += dt; bu.visible = t > .35; bu.position.set(q[0], y, q[1]); bu.scale.setScalar(clamp((t - .35) / 2.1)); if (t > VIA + .1 && !su) { su = 1; sfx.pop(); g.pet.joy = 1; g.hero.joy = 1; g.fx.burst(q[0], y + .6, q[1], 18, ['#ffe08a', '#ffffff', '#ff9fc0'], 2.6, .3, .9, 3); } if (su && ogg) { ogg.visible = true; const e = clamp((t - VIA - .1) / .5); ogg.position.set(q[0], y + .12 + sin(e * PI * .5) * .10 + sin(e * PI) * .5, q[1]); ogg.rotation.y = a0 + .4 + (1 - e) * 5; ogg.scale.setScalar((.4 + .9 * e) * (ogg.userData.k || 1)); } };
  }
}
