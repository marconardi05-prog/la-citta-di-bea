// La rete dei passi: strade, ponti, piazze e porte collegate tra loro, per chi in città ci cammina da solo.
// Si costruisce un pezzetto per volta mentre si gioca, così non si sente.
import { ST, BR, P, PIAZZA, along, bridgeY, bordo } from './map.js';
const { sin, cos, hypot, ceil, floor, abs, PI } = Math, PASSO = 5, LARGO = 10;
export class Rete {
  constructor(g) {
    this.g = g; this.C = g.W.solids; const N = this.N = [], di = (x, z, y = 0, o = {}) => { if (bordo(x, z) < 2 && !o.ponte) return; const n = { i: N.length, x, z, y, v: [], ...o }; N.push(n); return n; };
    for (const s of ST) { const n = Math.max(1, ceil(s.len / PASSO)); for (let i = 0; i <= n; i++) { const q = along(s, s.len * i / n); for (const o of [0, .9, -.9, 1.7, -1.7]) { const x = q.x - q.dz * o, z = q.z + q.dx * o; if (this.libero(x, z, 0)) { di(x, z); break; } } } }
    for (const b of BR) { if (b.z1 - b.z0 < 14) continue; const n = 5; for (let i = -1; i <= n + 1; i++) { const z = b.z0 + (b.z1 - b.z0) * i / n; di(b.x, z, i < 0 || i > n ? 0 : bridgeY(b, z), { ponte: b }); } }
    for (const [c, r] of [[P.tower, 20.6], [P.tower, 8], [P.troc, 7.5], [PIAZZA, 7.4], [PIAZZA, 18.6], [P.caro, 8]]) { const n = ceil(r * 2 * PI / PASSO); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, x = c.x + sin(a) * r, z = c.z + cos(a) * r; if (this.libero(x, z, 0)) di(x, z); } }
    // davanti a ogni porta: un punto un po' più in là, e la soglia
    this.porte = new Map(); for (const d of g.W.doors) { if (d.museo || d.spec?.seed === 77 || (d.spec?.shop == null && d.spec?.j == null)) continue; const s = sin(d.ry), c = cos(d.ry), so = di(d.x + s * .75, d.z + c * .75, d.y, { porta: d }); if (!so) continue; let primo = 0; for (const l of [2.3, 3.2, 4.4, 6.5, 8.6, 11]) for (const k of primo && l > 6 ? [0, 3.5, -3.5] : [0]) { const x = d.x + s * l + c * k, z = d.z + c * l - s * k; if (!this.libero(x, z, 0) || (primo && l < 5)) continue; const f = di(x, z); if (f && !primo) { primo = 1; so.v.push([f, l]); f.v.push([so, l]); } } this.porte.set(d, so); }
    this.k = 0; this.pronta = false;
  }
  libero(x, z, y) { return !this.C.hit(x, y + .55, z, .34) && !this.C.hit(x, y + 1.1, z, .28); }
  tratto(a, b) { const L = hypot(b.x - a.x, b.z - a.z), n = ceil(L / .6); for (let i = 1; i < n; i++) { const t = i / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; if (a.ponte && a.ponte === b.ponte) continue; if (!this.libero(x, z, a.y + (b.y - a.y) * t) || bordo(x, z) < 1.2) return false; } return true; }
  // un po' di lavoro per ogni fotogramma: al massimo un millesimo di secondo
  passo() {
    if (this.pronta) return; const N = this.N, t0 = performance.now(); while (performance.now() - t0 < 1) { const a = N[this.k]; if (!a) { this.pronta = true; return; } if (!a.porta) for (let j = this.k + 1; j < N.length; j++) { const b = N[j]; if (b.porta || abs(b.x - a.x) > LARGO || abs(b.z - a.z) > LARGO) continue; const d = hypot(b.x - a.x, b.z - a.z); if (d > LARGO || abs(b.y - a.y) > 1.6 || (a.ponte && b.ponte && a.ponte !== b.ponte) || (!!a.ponte !== !!b.ponte && Math.max(a.y, b.y) > .2)) continue; if (this.tratto(a, b)) { a.v.push([b, d]); b.v.push([a, d]); } } this.k++; }
  }
  vicino(x, z, ok = () => 1) { let m = null, q = 1e9; for (const n of this.N) { if (!n.v.length || !ok(n)) continue; const d = hypot(n.x - x, n.z - z); if (d < q) { q = d; m = n; } } return m; }
  // la strada più corta da un punto all'altro (Dijkstra con stima in linea d'aria)
  via(a, b) {
    if (a === b) return [a]; const D = new Map([[a, 0]]), da = new Map(), A = [[hypot(a.x - b.x, a.z - b.z), a]], fatti = new Set(); let giri = 0;
    while (A.length && giri++ < 900) { let k = 0; for (let i = 1; i < A.length; i++) if (A[i][0] < A[k][0]) k = i; const [, n] = A.splice(k, 1)[0]; if (n === b) { const L = [b]; let q = b; while ((q = da.get(q))) L.unshift(q); return L; } if (fatti.has(n)) continue; fatti.add(n); const d = D.get(n); for (const [m, l] of n.v) { if (m.porta && m !== b) continue; const e = d + l; if (e < (D.get(m) ?? 1e9)) { D.set(m, e); da.set(m, n); A.push([e + hypot(m.x - b.x, m.z - b.z), m]); } } } return null;
  }
}
