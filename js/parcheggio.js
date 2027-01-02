// Il parcheggio dell'idrovolante. Vicino al molo l'aereo si disegna da solo una strada sull'acqua, curve larghe e tratti dritti come farebbe una barca,
// la percorre rallentando e si ferma accanto alla zattera, già rivolto verso il mare. Poi dalla zattera scorre fuori la passerella.
import * as T from 'three';
import { Geo, clamp, ss } from './core.js';
import { sfx } from './audio.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot, atan2, sqrt, ceil } = Math, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const ALLARGO = 2.62, PASSO = .3; // quanto sta lontano dalla zattera l'asse dell'aereo: sotto l'ala ci passa il galleggiante

// ---------------------------------------------------------------- la strada: una curva, un tratto dritto, una curva. s1 e s2 sono i versi delle due curve
const tondo = a => { a = ((a % TAU) + TAU) % TAU; return a > TAU - .01 ? 0 : a; };
export function traccia(x0, z0, h0, x1, z1, h1, R, s1, s2, passo = PASSO) { /* passo 0: solo quanto è lunga */
  const ax = x0 + R * s1 * cos(h0), az = z0 - R * s1 * sin(h0), bx = x1 + R * s2 * cos(h1), bz = z1 - R * s2 * sin(h1), dx = bx - ax, dz = bz - az, D = hypot(dx, dz); let L = D, hm = D < 1e-4 ? h0 : atan2(dx, dz);
  if (s1 !== s2) { if (D < 2 * R) return null; L = sqrt(D * D - 4 * R * R); hm += s1 * atan2(2 * R, L); }
  const a1 = tondo(s1 * (hm - h0)), a2 = tondo(s2 * (h1 - hm)), P = [], quanti = l => passo ? ceil(l / passo) : 0, arco = (cx, cz, s, h, a) => { const n = quanti(a * R); for (let i = 0; i < n; i++) { const k = h + s * a * i / n; P.push([cx - R * s * cos(k), cz + R * s * sin(k)]); } };
  arco(ax, az, s1, h0, a1); { const n = quanti(L), x = ax - R * s1 * cos(hm), z = az + R * s1 * sin(hm); for (let i = 0; i < n; i++) P.push([x + sin(hm) * L * i / n, z + cos(hm) * L * i / n]); } arco(bx, bz, s2, hm, a2); return { P, giri: a1 + a2, L: L + (a1 + a2) * R };
}
/* da dov'è (x, z, direzione, velocità) al posto del molo b: { ax, az, mete: [le direzioni in cui può fermarsi], dritto: l'ultimo tratto diritto }. ost dice quanti punti toccano qualcosa: 0 è libera */
export function strada(x, z, hd, v, b, libera) {
  const lato = (x, z, h) => hypot(x - b.ax, z - b.az) < 12 || [-2.2, 2.2].every(k => libera(x + cos(h) * k, z - sin(h) * k)); let M = null, voto = 1e9;
  if (hypot(x - b.ax, z - b.az) < 1.2) for (const h of b.mete) if (abs(dAng(hd, h)) < .25) return { P: [[x, z], [b.ax, b.az]], hd, meta: h, ost: 0, L: hypot(x - b.ax, z - b.az) };
  const fr = max(0, (v * v - 20) / 7); // chi arriva veloce prima frena, dritto
  for (const h of b.mete) for (const R of [8, 6.5, 5, 4]) for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
    const q = traccia(x + sin(hd) * fr, z + cos(hd) * fr, hd, b.ax - sin(h) * b.dritto, b.az - cos(h) * b.dritto, h, R, s1, s2); if (!q) continue; const P = [], n = ceil(fr / PASSO), m = ceil(b.dritto / PASSO); for (let i = 0; i < n; i++) P.push([x + sin(hd) * fr * i / n, z + cos(hd) * fr * i / n]); P.push(...q.P); for (let i = m; i >= 0; i--) P.push([b.ax - sin(h) * b.dritto * i / m, b.az - cos(h) * b.dritto * i / m]);
    let ost = 0; for (let i = 4; i < P.length - 3; i += 4) { const [px, pz] = P[i], k = atan2(P[i + 1][0] - px, P[i + 1][1] - pz); if (hypot(px - b.ax, pz - b.az) > 3.2 && (!libera(px, pz) || !lato(px, pz, k))) ost++; } /* il molo dove si ferma non è un ostacolo */ const w = q.L + 5 * q.giri + (8 - R) * 3 + ost * 60; if (w < voto) { voto = w; M = { P, hd, meta: h, ost, L: q.L + fr + b.dritto }; }
  }
  return M;
}
/* la percorre: passo(dt) sposta x, z, hd, v, w e dice quando è ferma */
export class Percorso {
  constructor(q, v) {
    let P = q.P.map(p => [...p]); const n = P.length; for (let k = 0; k < 40; k++) { const Q = P.map(p => [...p]); for (let i = 1; i < n - 1; i++) for (let j = 0; j < 2; j++) Q[i][j] = (P[i - 1][j] + 2 * P[i][j] + P[i + 1][j]) / 4; P = Q; } // gli attacchi fra curva e dritto si ammorbidiscono
    const S = [0], H = [], V = new Array(n).fill(11); for (let i = 1; i < n; i++) S.push(S[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); for (let i = 0; i < n; i++) { const a = P[max(0, i - 2)], c = P[min(n - 1, i + 2)]; H.push(i === n - 1 ? q.meta : i === 0 ? q.hd : hypot(c[0] - a[0], c[1] - a[1]) < 1e-4 ? q.meta : atan2(c[0] - a[0], c[1] - a[1])); }
    for (let i = 2; i < n - 2; i++) { const k = abs(dAng(H[i - 2], H[i + 2])) / max(.01, S[i + 2] - S[i - 2]); V[i] = min(11, .68 / max(k, .01)); } V[n - 1] = 0; for (let i = n - 2; i >= 0; i--) V[i] = min(V[i], sqrt(V[i + 1] ** 2 + 2.7 * (S[i + 1] - S[i])));
    this.P = P; this.S = S; this.H = H; this.V = V; this.L = S[n - 1]; this.s = 0; this.i = 0; this.v = v; this.hd = q.hd; this.meta = q.meta; this.w = 0; this.x = P[0][0]; this.z = P[0][1];
  }
  get resta() { return this.L - this.s; }
  passo(dt) {
    const { P, S, H, V } = this, n = P.length; this.v += clamp(max(.22, V[this.i]) - this.v, -6 * dt, 2.4 * dt); this.s = min(this.L, this.s + this.v * dt); while (this.i < n - 2 && S[this.i + 1] <= this.s) this.i++;
    const i = this.i, k = clamp((this.s - S[i]) / max(1e-5, S[i + 1] - S[i])), h0 = this.hd; this.x = P[i][0] + (P[i + 1][0] - P[i][0]) * k; this.z = P[i][1] + (P[i + 1][1] - P[i][1]) * k; const h = H[i] + dAng(H[i], H[i + 1]) * k; this.hd = h0 + dAng(h0, h) * min(1, dt * 9); this.w = dAng(h0, this.hd) / max(dt, .001);
    if (this.s < this.L - .01) return false; this.v = 0; this.hd = this.meta; return true;
  }
}

/* da dove si guarda Bea appena scesa: di fianco all'aereo, mai da dietro, così non le sta davanti. esce: verso dove si va via; out: dalla parte del mare */
export const fianco = (esce, out, k = .24) => atan2(-esce[0] + out[0] * k, -esce[1] + out[1] * k);

// ---------------------------------------------------------------- la zattera: assi di traverso su due file di galleggianti colorati
export function zattera(G, C, { x0, x1, z0, z1, y, pelo, assi, punte, salta = 99 }) {
  const lx = x1 - x0, lz = z1 - z0, lungo = lx > lz, L = lungo ? lx : lz, W = lungo ? lz : lx, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, n = Math.round(L / .24), m = max(2, Math.round(L / 2.1));
  G.kind(4, () => { for (let i = 0; i < n; i++) { const a = -L / 2 + (i + .5) * L / n, w = W - .03 + (i * 5 % 3) * .015; G.box(cx + (lungo ? a : 0), y - .07, cz + (lungo ? 0 : a), lungo ? L / n - .024 : w, .07, lungo ? w : L / n - .024, assi[(i * 5 + 1) % assi.length], { b: .012, skip: '' }); } });
  for (let i = 0; i < m; i++) { const a = -L / 2 + (i + .5) * L / m, r = W / 2 - .12, y1 = pelo + .15; G.kind(10, () => G.pipe(lungo ? [[cx + a, y1, cz - r], [cx + a, y1, cz + r]] : [[cx - r, y1, cz + a], [cx + r, y1, cz + a]], .17, punte[i % punte.length], 12)); }
  C.box(cx, cz, lx / 2, lz / 2, -4, y);
}
/* la passerella: x, z il bordo della zattera, verso la direzione dell'aereo. Quando l'aereo è fermo scorre fuori fino allo sportello; se riparte rientra */
export class Passerella {
  constructor({ mo, C, padre, x, z, y, verso, assi, c }) {
    const L = ALLARGO - .66, G = new Geo(), n = 8; G.kind(4, () => { for (let i = 0; i < n; i++) G.box(0, .008, (i + .5) * L / n, .80, .035, L / n - .02, assi[i % assi.length], { b: .010, skip: '' }); for (const s of [-1, 1]) G.box(s * .385, .036, L / 2, .05, .035, L - .02, assi[(s + 3) % assi.length], { b: .010, skip: '' }); }); G.kind(10, () => G.pipe([[-.36, .035, L - .02], [.36, .035, L - .02]], .042, c, 10)); // in punta un rotolo morbido, per non graffiare lo scafo
    const o = this.o = new T.Group(); this.m = mo.mobile(G.build(), 'both', o); this.m.receiveShadow = true; o.position.set(x, y, z); o.rotation.y = verso; padre.add(o); const lx = abs(sin(verso)) * L / 2, lz = abs(cos(verso)) * L / 2; this.b = C.box(x + sin(verso) * L / 2, z + cos(verso) * L / 2, max(lx, .40), max(lz, .40), -4, y + .043); this.y = y + .043; this.L = L; this.k = 0; this.giu = 0; this.va(0);
  }
  subito(v) { this.k = this.giu = v; this.va(0); }
  va(dt) { const a = this.k; this.k = clamp(this.k + clamp(this.giu - this.k, -dt / .45, dt / .65)); this.m.position.z = (ss(0, 1, this.k) - 1) * (this.L - .02); this.b.y1 = this.k > .9 ? this.y : -4; if (a < 1 && this.k >= 1 && dt) sfx.tonfo?.(); }
}
