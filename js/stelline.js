// Stelline da raccogliere: girano piano, brillano, e ogni giorno tornano al loro posto.
import * as T from 'three';
import { Geo } from './core.js';
import { luce } from './motore.js';
import { S, save, today } from './save.js';
import { sfx } from './audio.js';
const M4 = new T.Matrix4(); let GEO, MAT;
export class Stelline {
  // L: [[x, y, z], …]; id: nome della raccolta; onda: galleggiano sull'acqua
  constructor(g, id, L, { r = 1.05, s = .62, mondo, geo, voce } = {}) {
    GEO ||= (() => { const G = new Geo(); G.lit(.42, () => G.shape('stella', { oro: '#ffc21f' })); return G.build(); })(); MAT ||= luce({ mossa: 'float fa = uTime * 1.7 + wm[ 3 ].x * .9 + wm[ 3 ].z * 1.3; p.xz = mat2( cos( fa ), - sin( fa ), sin( fa ), cos( fa ) ) * p.xz; p.y += sin( uTime * 2.1 + wm[ 3 ].x ) * .16;' });
    Object.assign(this, { g, id, L, r, s, voce, tq: 0 }); const q = S.stelle?.[id], d = today(); this.pr = new Set(q?.d === d ? q.l : []); const g0 = geo || GEO, lv = g0.userData.L, mk = k => { const q = new T.BufferGeometry(); for (const n in g0.attributes) q.setAttribute(n, g0.attributes[n]); q.setIndex(g0.index); if (lv) q.setDrawRange(lv[k * 2], lv[k * 2 + 1]); q.boundingSphere = g0.boundingSphere; const m = new T.InstancedMesh(q, MAT, L.length); m.frustumCulled = false; m.count = 0; (mondo || g.world).add(m); return m; }; this.m = mk(0); this.m2 = mk(3); g.ups.push((dt, t) => this.passo(dt)); }
  get prese() { return this.pr.size; } get tutte() { return this.L.length; }
  passo(dt) { const g = this.g; if (g.inside) return; const p = g.p, c = g.cam.position; if ((this.tq -= dt) < 0) { this.tq = .25; if (S.stelle?.[this.id]?.d !== today() && this.pr.size) this.pr.clear(); let n = 0, n2 = 0; for (let i = 0; i < this.L.length; i++) { if (this.pr.has(i)) continue; const q = this.L[i], dx = Math.abs(q[0] - c.x), dz = Math.abs(q[2] - c.z); if (dx > 110 || dz > 110) continue; M4.makeScale(this.s, this.s, this.s).setPosition(q[0], q[1], q[2]); dx + dz < 15 ? this.m.setMatrixAt(n++, M4) : this.m2.setMatrixAt(n2++, M4); } for (const [m, k] of [[this.m, n], [this.m2, n2]]) { m.count = k; m.visible = k > 0; m.instanceMatrix.needsUpdate = true; } }
    const R = this.r + (g.ride ? .75 : 0); for (let i = 0; i < this.L.length; i++) { const q = this.L[i]; if (Math.abs(q[0] - p.x) > R || Math.abs(q[2] - p.z) > R || Math.abs(q[1] - p.y - .6) > 1.5 || this.pr.has(i)) continue; this.prendi(i); } }
  prendi(i) { const q = this.L[i], g = this.g, d = today(); this.pr.add(i); this.tq = 0; S.stelle ||= {}; S.stelle[this.id] = { d, l: [...this.pr] }; (this.voce || sfx.star)(); g.gain(1, q[0], q[1] + .2, q[2]); g.emit('stellina', this.id); if (this.pr.size === this.L.length) this.fine?.(); save(); }
}
