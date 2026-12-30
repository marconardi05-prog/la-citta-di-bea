// Un dono passa di mano: Bea si avvicina, l'oggetto vola dalle sue mani alle zampe di chi lo riceve, che lo tiene stretto mentre parla.
import * as T from 'three';
import { Geo, clamp, lerp } from './core.js';
import { sfx } from './audio.js';
const { sin, cos, PI, hypot, atan2, min, max, abs } = Math, V = new T.Vector3(), io = x => x * x * (3 - 2 * x);
// giro: da che parte sta la camera (0 = davanti alla stanza, verso +z)
export function consegna(g, r, a, forma, lungo, parla, giro = 0) {
  const H = g.hero, mo = g.W.motore, P = g.p, st = g.inside === r ? r.root : g.world, D = .52 + .30 * a.s, por = innerWidth < innerHeight;
  // da che parte si mette: di fianco, dove non ci sono mobili, così dalla camera si vedono tutti e due
  const ora = atan2(P.x - a.x, P.z - a.z); let th = PI / 2, meglio = 1e9; for (const h of [PI / 2, -PI / 2, 1.15, -1.15, .75, -.75, .3, -.3]) { const k = h + giro, q = new T.Vector3(a.x + sin(k) * D, P.y, a.z + cos(k) * D), x = q.x, z = q.z; r.C?.push(q, P.y, .24, .9, .3); const v = hypot(q.x - x, q.z - z) * 9 + abs(abs(h) - PI / 2) * .5 + (sin(h) * sin(ora - giro) < 0 ? .4 : 0); if (v < meglio) { meglio = v; th = k; } }
  const A = [a.x + sin(th) * D, a.z + cos(th) * D], dl = hypot(P.x - A[0], P.z - A[1]) || .01, u = min(1, 1.1 / dl), B = [lerp(A[0], P.x, u), lerp(A[1], P.z, u)];
  // l'oggetto
  const G = new Geo(); forma(G); const geo = G.build(); geo.computeBoundingBox(); const b = geo.boundingBox, s = lungo / (max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) || 1); geo.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2); geo.boundingBox = null; geo.computeBoundingSphere();
  const m = mo.mobile(geo, 'both', H.body); m.castShadow = true; m.scale.setScalar(s); m.position.set(0, .262, .262); H.regge = 1; mo.pr = 0; mo.P.x = 1e9;
  let t = 0, f = 0, tf = 0; const da = new T.Vector3(), mid = new T.Vector3((a.x + A[0]) / 2, P.y, (a.z + A[1]) / 2), c0 = g.cam.position.clone(), q0 = g.cam.quaternion.clone(), fv = g.cam.fov, C = new T.Vector3(), L = new T.Vector3(), Q = new T.Matrix4(), q1 = new T.Quaternion();
  const zampe = () => V.set(a.x + sin(th) * .30 * a.s, P.y + .20 * a.s, a.z + cos(th) * .30 * a.s);
  g.modal++; const lato = sin(th - giro) > 0 ? 1 : -1, sg = sin(giro), cg = cos(giro); P.x = B[0]; P.z = B[1];
  g.petGo = { x: A[0] + lato * .55 * cg - .25 * sg, y: P.y + .62, z: A[1] - lato * .55 * sg - .25 * cg, ry: atan2(a.x - A[0], a.z - A[1]) };
  g.cine = dt => {
    t += dt; tf += dt; const k = io(clamp(t / .7)), va = k < 1 ? 2.2 : 0; P.x = lerp(B[0], A[0], k); P.z = lerp(B[1], A[1], k); g.head = atan2(a.x - P.x, a.z - P.z); g.v?.set(0, 0, 0); H.root.position.set(P.x, P.y, P.z); H.root.rotation.y = g.head; H.update(dt, va, 0, 0);
    if (f === 0 && t > .95) { f = 1; tf = 0; m.updateWorldMatrix(true, false); da.setFromMatrixPosition(m.matrixWorld); st.add(m); H.regge = 0; sfx.whoosh?.(); }
    if (f === 1) { const e = clamp(tf / .5), w = io(e); zampe(); m.position.lerpVectors(da, V, w); m.position.y += sin(e * PI) * .22; m.rotation.y = g.head + w * PI * 2; if (e >= 1) { f = 2; tf = 0; sfx.pop(); a.salto = 1; g.fx.burst(V.x, V.y + .1, V.z, 10, ['#ffe08a', '#ff9dba', '#ffffff'], .7, .10, .8, -.2); parla(() => { f = 3; tf = 0; }); } }
    if (f === 2) { zampe(); m.position.copy(V); m.position.y += a.m?.position.y * a.s || 0; m.rotation.y = th + sin(t * 1.4) * .22; }
    if (f === 3) { const e = clamp(tf / .3); m.scale.setScalar(s * (1 - e)); if (e >= 1) { f = 4; mo.togli(m); g.cine = null; g.shot = null; g.petGo = null; g.cam.fov = fv; g.cam.updateProjectionMatrix(); g.modal = max(0, g.modal - 1); mo.pr = 0; mo.P.x = 1e9; } }
  };
  g.shot = () => { const e = io(clamp(t / .8)), d = por ? 3.5 : 2.5; C.set(mid.x - lato * .62 * cg + d * sg, P.y + 1.02, mid.z + lato * .62 * sg + d * cg); L.set(mid.x, P.y + (por ? .30 : .34), mid.z); Q.lookAt(C, L, V.set(0, 1, 0)); q1.setFromRotationMatrix(Q); g.cam.position.lerpVectors(c0, C, e); g.cam.quaternion.slerpQuaternions(q0, q1, e); g.cam.fov = lerp(fv, por ? 50 : 42, e); g.cam.updateProjectionMatrix(); };
}
