// La crêpe viva: si allarga sotto il dito, rosola, vola, si piega in quattro. Una superficie sola, due facce.
import * as T from 'three';
import { Geo, clamp, lerp, mixc, col } from './core.js';
import { TEMPI, SETT } from './fila.js';
import { bacca } from './chianti.js';
import { fetta, fragolina } from './slurpcibi.js';
const { sin, cos, abs, min, max, sqrt, floor, PI } = Math, TAU = PI * 2, NA = 48, RI = [0, .24, .45, .63, .78, .89, .96, 1], NJ = RI.length, FI = NJ * (NA + 1), NOC = '#6b3418';
export const RC = .298; // raggio di una crêpe tutta aperta
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, eio = k => k * k * (3 - 2 * k);
const caso = (a, b, s) => { const q = sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return q - floor(q); }, rumo = (x, z, s) => { const a = floor(x), b = floor(z), u = eio(x - a), v = eio(z - b); return lerp(lerp(caso(a, b, s), caso(a + 1, b, s), u), lerp(caso(a, b + 1, s), caso(a + 1, b + 1, s), u), v); };
const C = c => col(c).clone(), K = { crudo: C('#fff4d8'), opaco: C('#ffe6ac'), orlo: C('#e6ac58'), bolla: C('#f0cb84'), pallida: C('#ffe2a4'), oro: C('#f6c468'), pizzo: C('#c47a30'), nero: C('#54352c'), carbone: C('#2f2428') }, Q = new T.Color();

export class Crespella {
  constructor(g, padre, seme) {
    const nv = FI * 2; this.seme = seme; this.P = new Float32Array(nv * 3); this.N = new Float32Array(nv * 3); this.C = new Float32Array(nv * 4).fill(1); this.rag = new Float32Array(NA + 1); const I = [], q = this.q = new T.BufferGeometry();
    for (let s = 0; s < 2; s++) for (let j = 1; j < NJ; j++) for (let i = 1; i <= NA; i++) { const a = s * FI + j * (NA + 1) + i, b = a - 1, c = a - NA - 1, d = c - 1; s ? I.push(d, c, a, d, a, b) : I.push(d, a, c, d, b, a); }
    q.setAttribute('position', new T.BufferAttribute(this.P, 3).setUsage(T.DynamicDrawUsage)); q.setAttribute('normal', new T.BufferAttribute(this.N, 3).setUsage(T.DynamicDrawUsage)); q.setAttribute('color', new T.BufferAttribute(this.C, 4).setUsage(T.DynamicDrawUsage)); q.setAttribute('aK', new T.BufferAttribute(new Uint8Array(nv * 4), 4, true)); q.setIndex(I); q.boundingSphere = new T.Sphere(new T.Vector3(), 1.2);
    this.m = new T.Mesh(q, g.W.mats.both); this.m.visible = false; padre.add(this.m); this.st = ''; this.tc = -1; this.g = null; this.b = 0;
  }
  // le punte dei sedici spicchi diventano un orlo morbido
  orlo(R) { for (let i = 0; i <= NA; i++) { const f = i / NA * SETT - .5, k = floor(f), t = f - k, a = R[(k - 1 + SETT * 2) % SETT], b = R[(k + SETT) % SETT], c = R[(k + 1) % SETT], d = R[(k + 2) % SETT]; this.rag[i] = max(.05, .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)) * (1 + .012 * sin(i * 1.7 + this.seme)); } this.rag[NA] = this.rag[0]; }
  forma(sp, b = 0, p1 = 0, p2 = 0) {
    const { P, N, rag } = this, a1 = PI * p1, a2 = PI * p2, c1 = cos(a1), s1 = sin(a1), c2 = cos(a2), s2 = sin(a2); let n = 0;
    for (let s = 0; s < 2; s++) for (let j = 0; j < NJ; j++) for (let i = 0; i <= NA; i++, n += 3) { const a = i / NA * TAU, r = RI[j] * rag[i] * RC, w = RI[j]; let x = cos(a) * r, z = sin(a) * r, y = (s ? .0015 : .0015 + sp * (.25 + .75 * sqrt(max(0, 1 - w * w)))) + b * r * r, nx = w * cos(a) * .35 * (s ? 0 : w), nz = w * sin(a) * .35 * (s ? 0 : w), ny = s ? -1 : 1;
      if (a1 && x > 0) { const d = .010 * p1; [x, y] = [x * c1 - y * s1, x * s1 + y * c1 + d]; [nx, ny] = [nx * c1 - ny * s1, nx * s1 + ny * c1]; } if (a2 && z < 0) { const d = .016 * p2; [z, y] = [z * c2 + y * s2, -z * s2 + y * c2 + d]; [nz, ny] = [nz * c2 + ny * s2, -nz * s2 + ny * c2]; }
      P[n] = x; P[n + 1] = y; P[n + 2] = z; N[n] = nx; N[n + 1] = ny; N[n + 2] = nz; }
    this.q.attributes.position.needsUpdate = this.q.attributes.normal.needsUpdate = true;
  }
  // faccia ancora cruda: da crema lucida a opaca, con le bollicine e l'orlo che prende colore
  cruda(s, cot) { const k = clamp(cot / TEMPI.cotta), t = clamp((cot - TEMPI.scura) / (TEMPI.brucia - TEMPI.scura)); this.tinge(s, (x, z, w) => { Q.copy(K.crudo).lerp(K.opaco, k * .9); if (rumo(x * 34, z * 34, this.seme) > .74) Q.lerp(K.bolla, k * .8); Q.lerp(K.orlo, ss(.72, 1, w) * (.25 + .75 * k) * (.6 + .4 * rumo(x * 20, z * 20, 3))); if (t) Q.lerp(K.nero, t * ss(.35, 1, w) * .95); }); }
  // faccia rosolata: pizzo dorato, più scuro più ci è stata
  cotta(s, cot) { const k = clamp((cot - TEMPI.molle * .7) / (TEMPI.cotta - TEMPI.molle * .7)), t = clamp((cot - TEMPI.scura) / (TEMPI.brucia - TEMPI.scura)); this.tinge(s, (x, z, w) => { const n = rumo(x * 21, z * 21, this.seme + 5) * .62 + rumo(x * 47, z * 47, this.seme) * .38, giri = .5 + .5 * sin(w * 21 + n * 5); Q.copy(K.pallida).lerp(K.oro, .35 + .65 * k); Q.lerp(K.pizzo, clamp(ss(.46, .74, n) * .85 + giri * .22) * (.25 + .75 * k)); Q.lerp(K.pizzo, ss(.86, 1, w) * .55 * k); if (t) Q.lerp(K.nero, t * (.35 + .65 * n)); }); }
  tinge(s, f) { const { C } = this; let n = s * FI * 4; for (let j = 0; j < NJ; j++) for (let i = 0; i <= NA; i++, n += 4) { const a = i / NA * TAU, r = RI[j] * RC; f(cos(a) * r, sin(a) * r, RI[j]); C[n] = Q.r; C[n + 1] = Q.g; C[n + 2] = Q.b; } this.q.attributes.color.needsUpdate = true; }
  // p = lo stato della piastra nelle regole
  passo(p, dt, t) {
    const { m } = this, nuovo = p.st !== this.st; if (nuovo) { const prima = this.st; this.st = p.st; this.tc = -1; m.visible = p.st !== 'vuota'; m.scale.setScalar(1); if (p.st === 'pastella') { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); this.cruda(0, 0); this.cruda(1, 0); this.b = 0; } if (p.st === 'vola') { this.cotta(1, p.c1); this.g1 = p.forza > .55 ? 3 : 1; } if (p.st === 'cuoce2') { m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); this.cotta(0, p.c1); this.cruda(1, 9); this.orlo(p.R); this.forma(.012); this.molla = 1; } if (p.st === 'bruciata') this.tinge(0, (x, z, w) => { Q.copy(K.carbone).lerp(K.nero, .4 * rumo(x * 30, z * 30, 2)); }); if (p.st === 'cuoce' && prima === 'pastella') this.molla = .6; }
    if (!m.visible) return; if (p.st === 'pastella' || p.st === 'cuoce') { if (this.apre === undefined || p.st === 'pastella' || nuovo) { this.orlo(p.R); this.forma(.020 - .006 * (p.m || .4)); } if (p.st === 'cuoce' && p.cot - this.tc > .12) { this.tc = p.cot; this.cruda(0, p.cot); } if (p.st === 'cuoce' && p.cot > TEMPI.cotta && p.cot < TEMPI.scura) m.position.y = .004 + .004 * sin(t * 15); }
    else if (p.st === 'vola') { const u = clamp(p.t / TEMPI.vola), h = .46 + .30 * p.forza, y = 4 * u * (1 - u), v = 1 - 2 * u; m.position.set(0, y * h, -.05 * sin(PI * u)); m.rotation.x = -PI * this.g1 * (u + .07 * sin(TAU * u) / this.g1); const b = -2.1 * v * (1 - .3 * p.forza) * cos(m.rotation.x); this.orlo(p.R); this.forma(.012, b); }
    else if (p.st === 'piega') { const u = clamp(p.t / TEMPI.piega); this.forma(.012, 0, eio(clamp(u / .5)), eio(clamp((u - .45) / .5))); m.scale.setScalar(1 - .1 * ss(.7, 1, u)); }
    if (this.molla > 0) { this.molla = max(0, this.molla - dt * 2.8); const k = sin(this.molla * 16) * this.molla * .07; m.scale.set(1 + k, 1 - k * 4, 1 + k); }
  }
}
// quello che ci si mette sopra mentre è ancora aperta
export const FARCIA = {
  nocciola(G) { G.lathe(0, .012, 0, [[.200, 0], [.205, .006], [.165, .013], [.001, .012]], NOC, 22); const P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 2.6, r = .02 + .165 * i / 40; P.push([sin(a) * r, .030, cos(a) * r]); } G.pipe(P, .011, '#8a4a28', 5); for (const [x, z] of [[-.10, .08], [.12, .04], [.0, -.12]]) bacca(G, x, .045, z, .026, '#d9a05e', 8, .85); },
  fragola(G) { for (const [x, z, r] of [[0, 0, .075], [-.10, .03, .055], [.10, -.02, .055]]) bacca(G, x, .032, z, r, '#fffaf0', 10, .6); for (const [x, z, s] of [[-.13, -.05, .050], [.0, .11, .054], [.13, .07, .050], [.05, -.12, .050], [-.10, .13, .046]]) { G.at(x, .046, z, x * 9, 1, 1.1); fragolina(G, 0, 0, 0, s); G.up(); } },
  limone(G) { for (const [x, z, r] of [[-.10, .04, .078], [.09, .07, .074], [.02, -.10, .080]]) fetta(G, x, .030, z, r, 'limone', { rx: -PI / 2 + .08 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .042 * sqrt(i); G.box(sin(a) * r, .016, cos(a) * r, .013, .010, .013, '#ffffff', { skip: 'b' }); } },
  banana(G) { for (const [x, z] of [[-.13, -.02], [-.05, -.12], [.07, -.11], [.13, .01], [.06, .12], [-.06, .11], [0, 0]]) fetta(G, x, .024, z, .052, 'banana', { rx: -PI / 2 + .06 }); G.pipe([[-.19, .046, -.05], [-.11, .046, .12], [-.04, .046, -.14], [.03, .046, .14], [.10, .046, -.13], [.18, .046, .08]], .010, NOC, 6); },
  bosco(G) { for (const [x, z, r] of [[0, 0, .07], [-.11, .02, .05], [.10, .03, .052]]) bacca(G, x, .030, z, r, '#fffaf0', 10, .6); for (const [x, z, r, c] of [[-.12, -.07, .034, '#5a4fd0'], [-.04, .11, .036, '#d8286a'], [.05, -.10, .035, '#4a3fb8'], [.13, .07, .034, '#e8386f'], [.02, .02, .036, '#6a5ae0'], [-.13, .09, .030, '#d8286a'], [.15, -.05, .030, '#5a4fd0'], [-.03, -.14, .030, '#e8386f']]) { bacca(G, x, .055, z, r, c, 9); bacca(G, x + r * .25, .055 + r * .62, z + r * .5, r * .28, '#ffffff', 5); } },
};
