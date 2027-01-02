// Le ombre vere di chi si muove (solo nella grafica Alta): Bea, la tartarughina, la gente e gli animali lì intorno, ridisegnate a ogni fotogramma
// in un riquadro che la segue. Le ombre della città restano quelle disegnate una volta sola.
import * as T from 'three';
import { LUCE, VIVA, buio } from './motore.js';

const LATO = 1536, R = 9, BIAS = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), P = new T.Vector3(), SU = new T.Vector3(0, 1, 0), X = new T.Vector3(), Y = new T.Vector3();
export class OmbreVive {
  constructor() {
    const d = new T.DepthTexture(LATO, LATO, T.UnsignedShortType, undefined, undefined, undefined, T.LinearFilter, T.LinearFilter); d.compareFunction = T.LessEqualCompare; this.rt = new T.WebGLRenderTarget(LATO, LATO, { format: T.RedFormat, type: T.UnsignedByteType, depthTexture: d, generateMipmaps: false }); this.cam = new T.OrthographicCamera(-R, R, R, -R, 1, 50); this.S = new T.Scene(); this.S.matrixWorldAutoUpdate = false; this.m = buio(0); this.doppi = new Map(); this.giro = 0; VIVA.uOv.value = d; VIVA.uOvP.value.set(1 / LATO, .0009, 0, 1);
  }
  // il doppio di un pezzo: stessa forma e stessa posizione, disegnato solo come sagoma
  doppio(o) { let q = this.doppi.get(o); if (!q) { q = new T.Mesh(o.geometry, this.m); q.matrixAutoUpdate = q.matrixWorldAutoUpdate = q.frustumCulled = false; q.matrixWorld = o.matrixWorld; this.doppi.set(o, q); this.S.add(q); } if (q.geometry !== o.geometry) q.geometry = o.geometry; q.visible = true; q.giro = this.giro; }
  // centro: dove sta lei; interi: chi si disegna tutto (lei, la tartarughina); altri: le cose che si muovono, solo quelle vicine
  disegna(r, centro, interi, altri) {
    const c = this.cam, d = LUCE.uDir.value; this.giro++; X.crossVectors(SU, d).normalize(); Y.crossVectors(d, X).normalize(); const passo = 2 * R / LATO, a = Math.round(centro.dot(X) / passo) * passo, b = Math.round(centro.dot(Y) / passo) * passo, z = centro.dot(d); P.copy(X).multiplyScalar(a).addScaledVector(Y, b).addScaledVector(d, z); c.position.copy(P).addScaledVector(d, 25); c.up.copy(SU); c.lookAt(P); c.updateMatrixWorld(true);
    const visita = o => { if (!o.visible) return; if (o.isMesh && !o.isInstancedMesh && o.castShadow !== false && !o.material.transparent) this.doppio(o); for (const f of o.children) visita(f); }; for (const o of interi) if (o.visible) { o.updateWorldMatrix(true, true); visita(o); }
    let n = 0; for (const o of altri) { if (n > 60 || !o.layers.mask || !o.geometry.boundingSphere) continue; const e = o.matrixWorld.elements; if (Math.abs(e[12] - centro.x) + Math.abs(e[14] - centro.z) > 16) continue; const s = Math.hypot(e[0], e[1], e[2]), q = o.geometry.boundingSphere.radius * s; if (q < .10 || q > 7 || Math.hypot(e[12] - centro.x, e[14] - centro.z) > R + q) continue; let v = o.visible, u = o.parent; while (v && u) { v = u.visible; u = u.parent; } if (!v || !e[15]) continue; n++; this.doppio(o); }
    for (const [o, q] of this.doppi) if (q.giro !== this.giro) { q.visible = false; if (this.giro - q.giro > 900) { this.S.remove(q); this.doppi.delete(o); } }
    const t = r.getRenderTarget(); r.setRenderTarget(this.rt); r.render(this.S, c); r.setRenderTarget(t); VIVA.uOvM.value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); VIVA.uOvP.value.z = 1; this.n = n;
  }
}

// Le ombre del sole, nitide, nei venticinque metri intorno a lei. Si ridisegnano solo quando si è spostata di qualche passo, con dentro solo le cose lì vicino
const RV = 26, LV = 2048, PASSO = 4.5;
export class OmbraVicina {
  constructor() {
    const d = new T.DepthTexture(LV, LV, T.UnsignedShortType, undefined, undefined, undefined, T.LinearFilter, T.LinearFilter); d.compareFunction = T.LessEqualCompare; this.rt = new T.WebGLRenderTarget(LV, LV, { format: T.RedFormat, type: T.UnsignedByteType, depthTexture: d, generateMipmaps: false }); this.cam = new T.OrthographicCamera(-RV, RV, RV, -RV, 1, 130); this.S = new T.Scene(); this.S.matrixWorldAutoUpdate = false; this.m = [buio(0), buio(1)]; this.tipi = new Map(); this.uni = new Map(); this.dove = new T.Vector3(1e9, 0, 0); this.n = -1; VIVA.uOn.value = d;
  }
  via() { VIVA.uOnP.value.z = 0; this.dove.x = 1e9; }
  segui(r, mo, p) {
    const d = LUCE.uDir.value; if (this.n === mo.nOmbre && Math.abs(p.x - this.dove.x) + Math.abs(p.z - this.dove.z) < PASSO && Math.abs(p.y - this.dove.y) < 6) { VIVA.uOnP.value.z = 1; return false; } this.n = mo.nOmbre; this.dove.copy(p);
    const c = this.cam; X.crossVectors(SU, d).normalize(); Y.crossVectors(d, X).normalize(); const q = 2 * RV / LV, a0 = Math.round(p.dot(X) / q) * q, b0 = Math.round(p.dot(Y) / q) * q; P.copy(X).multiplyScalar(a0).addScaledVector(Y, b0).addScaledVector(d, p.dot(d)); c.position.copy(P).addScaledVector(d, 70); c.up.copy(SU); c.lookAt(P); c.updateMatrixWorld(true); const dentro = (x, y, z, r) => Math.abs(x * X.x + y * X.y + z * X.z - a0) < RV + r && Math.abs(x * Y.x + y * Y.y + z * Y.z - b0) < RV + r;
    for (const t of this.tipi.values()) t.o.count = 0; for (const o of this.uni.values()) o.visible = false;
    for (const k of mo.L) { const s = k.s; if (!s || !dentro(s.center.x, s.center.y, s.center.z, s.radius)) continue;
      for (const v of k.vic) { if (!dentro(v.s.center.x, v.s.center.y, v.s.center.z, v.s.radius)) continue; const g0 = v.gc || v.g, L = g0.userData.L, n = L[5] ? 2 : 1; if (!L[n * 2 + 1]) continue; let o = this.uni.get(v); if (!o) { o = new T.Mesh(g0, this.m[0]); o.matrixAutoUpdate = o.matrixWorldAutoUpdate = o.frustumCulled = false; o.onBeforeRender = () => g0.setDrawRange(L[n * 2], L[n * 2 + 1]); this.uni.set(v, o); this.S.add(o); } o.visible = true; }
      for (const e of k.cop) { if (e.r < .10 || !dentro(e.x, e.y, e.z, e.r)) continue; const t = e.T, L = t.g.userData.L, n = e.r < .5 ? 3 : 2; if (!L[n * 2 + 1]) continue; let w = this.tipi.get(t); if (!w || w.o.count >= w.max) { const max = w ? w.max * 2 : 16, o = new T.InstancedMesh(t.g, this.m[t.m === 'foglie' ? 1 : 0], max); o.matrixAutoUpdate = o.matrixWorldAutoUpdate = o.frustumCulled = false; o.onBeforeRender = () => t.g.setDrawRange(L[n * 2], L[n * 2 + 1]); o.count = 0; if (w) { o.instanceMatrix.array.set(w.o.instanceMatrix.array); o.count = w.o.count; this.S.remove(w.o); w.o.dispose(); } this.S.add(o); this.tipi.set(t, w = { o, max }); } w.o.setMatrixAt(w.o.count++, e.M); } }
    for (const t of this.tipi.values()) { t.o.visible = t.o.count > 0; if (t.o.visible) t.o.instanceMatrix.needsUpdate = true; }
    // porte, gente e altre cose appoggiate: la loro ombra di quando sono state messe lì
    if (this.fermi !== mo.mossi) { if (this.F) this.S.remove(this.F); this.F = new T.Group(); this.F.matrixWorldAutoUpdate = false; this.fermi = mo.mossi; for (const g of mo.mossi || []) { g.updateWorldMatrix(true, true); g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.userData.L || !o.geometry.boundingSphere) return; const L = o.geometry.userData.L, s = o.geometry.boundingSphere, M = o.matrixWorld.clone(), w = new T.Mesh(o.geometry, this.m[0]); w.matrixAutoUpdate = w.matrixWorldAutoUpdate = w.frustumCulled = false; w.matrixWorld.copy(M); w.onBeforeRender = () => o.geometry.setDrawRange(L[4], L[5]); w.c = s.center.clone().applyMatrix4(M); w.r = s.radius * M.getMaxScaleOnAxis(); this.F.add(w); }); } this.S.add(this.F); } for (const w of this.F.children) w.visible = dentro(w.c.x, w.c.y, w.c.z, w.r);
    const t = r.getRenderTarget(); r.setRenderTarget(this.rt); r.clear(); r.render(this.S, c); r.setRenderTarget(t); VIVA.uOnM.value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); VIVA.uOnP.value.set(1 / LV, .00035, 1, 2.1); return true;
  }
}
