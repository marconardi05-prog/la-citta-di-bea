// La gioielleria vera intorno al gioco delle gemme: il tavoliere d'oro e velluto, Madame Perla in persona e la collana che le si riempie al collo.
// Le regole stanno in gemmeregole.js, le gemme del tavoliere e gli effetti in collana.js: qui c'è tutto quello che è di pietra, d'oro e di pelo.
import * as T from 'three';
import { col, clamp } from './core.js';
import { palco } from './palco.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, max, min, abs, hypot, floor } = Math, ORO = '#ffc62e', ORO2 = '#e79a1c';
// ---------------------------------------------------------------- una pietra tagliata a faccette, rivolta verso chi guarda: k sagoma, C [scuro, pieno, chiaro, luce]
const giro = (n, r, r2 = r, a0 = PI / 2) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, q = i % 2 ? r2 : r; return [cos(a) * q, sin(a) * q]; });
const SAG = [Array.from({ length: 18 }, (_, i) => { const t = i / 18 * TAU; return [-(sin(t) ** 3) * .98, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 15.6 + .10]; }), giro(10, 1, .54), [[-.56, .76], [-.98, .18], [0, -.98], [.98, .18], [.56, .76]], [[-.56, .96], [-.88, .62], [-.88, -.62], [-.56, -.96], [.56, -.96], [.88, -.62], [.88, .62], [.56, .96]], giro(12, .95), Array.from({ length: 25 }, (_, i) => { const a = PI / 2 + i / 25 * TAU, r = .66 + .32 * abs(cos(2.5 * (a - PI / 2))); return [cos(a) * r, sin(a) * r]; })];
export function pietra(G, k, C, r = 1) {
  const P = SAG[k].map(p => p.map(v => v * r)), n = P.length, t = k === 1 ? .46 : .60, h = .36 * r, Q = P.map((p, i) => { const q = P[(i + 1) % n]; return [(p[0] + q[0]) / 2 * t, (p[1] + q[1]) / 2 * t]; }), L = C.map(col);
  const tri = (a, b, c, cl) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; G.tri(G.v(...a, ...N, cl), G.v(...b, ...N, cl), G.v(...c, ...N, cl)); };
  // ogni faccetta prende il tono dal lato in cui guarda, come nelle gemme del tavoliere
  const tono = (x, y, d = 0) => { const l = hypot(x, y) || 1, v = clamp((-x / l * .5 + y / l * .86 + 1) / 2 + d, 0, 1); return v < .5 ? L[0].clone().lerp(L[1], v * 2) : L[1].clone().lerp(L[2], (v - .5) * 2); };
  G.kind(10, () => { for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = P[i], q = P[j], a = Q[i], b = Q[j]; tri([...p, 0], [...q, 0], [...a, h], tono(a[0], a[1], i % 2 ? .12 : -.06)); tri([...a, h], [...q, 0], [...b, h], tono(q[0], q[1], i % 2 ? .22 : .04)); tri([...a, h], [...b, h], [0, 0, h * 1.04], i % 2 ? L[2] : L[2].clone().lerp(L[3], .6)); tri([...q, 0], [...p, 0], [p[0] * .9, p[1] * .9, -.10 * r], L[0]); tri([...q, 0], [p[0] * .9, p[1] * .9, -.10 * r], [q[0] * .9, q[1] * .9, -.10 * r], L[0]); } });
}
// ---------------------------------------------------------------- la collana: undici castoni d'oro appoggiati sul petto, quello in mezzo è il più grande
export const PN = 11; const castone = i => { const a = (i / (PN - 1) - .5) * 2, f = a * 1.34; return { x: sin(f) * .124, y: .244 - cos(f) * .116, z: .050 + cos(f) * .088, ry: f * .62, rx: .16, r: i === 5 ? .0270 : .0182 - abs(i - 5) * .0004 }; };
const catena = G => { const L = Array.from({ length: PN }, (_, i) => castone(i)), a = L[0], b = L[PN - 1]; G.kind(10, () => { G.pipe([[a.x * .86, a.y + .050, a.z - .012], ...L.map(q => [q.x, q.y, q.z - .006]), [b.x * .86, b.y + .050, b.z - .012]], .0042, ORO2, 6); for (const q of L) { G.at(q.x, q.y, q.z, q.ry, 1, q.rx); G.at(0, 0, 0, 0, 1, PI / 2); G.lathe(0, -.010, 0, [[.001, 0], [q.r * 1.02, 0], [q.r * 1.24, .004], [q.r * 1.26, .009], [q.r * 1.12, .012], [q.r * 1.02, .010]], ORO, 18); G.lathe(0, -.0005, 0, [[q.r * 1.03, 0], [.001, .0006]], '#5a2c96', 16); G.up(); G.up(); } }); };
// ---------------------------------------------------------------- il tavoliere: un'unità è una casella; dentro velluto a cuscinetti, attorno un cordone d'oro con le perle agli angoli
function tavoliere(G, celle, c_e, C, R) {
  const X = c => c - C / 2, Y = r => R / 2 - r, e = .105, rc = .115;
  for (const [r, c] of celle) { const x = X(c) + .5, y = Y(r) - .5; G.box(x, y - .5, -.17, 1, 1, .22, '#35125f', { b: 0 }); G.box(x, y - .64, -.20, 1.28, 1.28, .20, ORO2, { b: 0 }); G.box(x, y - .47, -.045, .94, .94, .055, (r + c) % 2 ? '#6b38b4' : '#5a2aa0', { b: .05 }); }
  G.kind(10, () => { const angoli = new Map(), nodo = (x, y, fuori) => angoli.set(x.toFixed(2) + ',' + y.toFixed(2), [x, y, fuori]);
    for (const [r, c] of celle) for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { if (c_e(r + dr, c + dc)) continue; const oriz = dr !== 0, fuori = [dc * e, -dr * e], fissa = oriz ? Y(r + (dr > 0 ? 1 : 0)) + fuori[1] : X(c + (dc > 0 ? 1 : 0)) + fuori[0], E = [];
      for (const s of [-1, 1]) { const vic = oriz ? c_e(r, c + s) : c_e(r + s, c), diag = oriz ? c_e(r + dr, c + s) : c_e(r + s, c + dc), base = oriz ? X(c + (s > 0 ? 1 : 0)) : Y(r + (s > 0 ? 1 : 0)), v = !vic ? base + (oriz ? s : -s) * e : diag ? base - (oriz ? s : -s) * e : base; E.push(v); if (!vic || diag) nodo(oriz ? v : fissa, oriz ? fissa : v, !vic); }
      const a = oriz ? [E[0], fissa] : [fissa, E[0]], b = oriz ? [E[1], fissa] : [fissa, E[1]]; G.rod([...a, .02], [...b, .02], rc, ORO, 12); G.rod([a[0] + fuori[0] * .55, a[1] + fuori[1] * .55, -.10], [b[0] + fuori[0] * .55, b[1] + fuori[1] * .55, -.10], rc * 1.05, ORO2, 10); G.rod([...a, .02 + rc * .86], [...b, .02 + rc * .86], .026, '#fff2b4', 6); }
    for (const [x, y, fuori] of angoli.values()) { G.ball(x, y, .02, rc * 1.02, ORO, 12); G.ball(x + Math.sign(x) * e * .45, y + Math.sign(y) * e * .45, -.10, rc * 1.12, ORO2, 10); if (fuori) { G.kind(8, () => G.ball(x, y, .11, .120, '#ffffff', 16)); } } });
}
// il banco su cui è appoggiato: un drappo rosa col pizzo, gemme sciolte, una scatolina
const banco = G => { const W = 12; G.box(0, -.12, 0, W, .12, 7, '#ff9fc4', { b: .03 }); for (let i = 0; i < 24; i++) { G.at(-W / 2 + .25 + i * .5, .004, .62, 0); G.disc(0, 0, 0, .27, i % 2 ? '#ffe3ee' : '#fff6fb', 14); G.up(); } G.box(0, .001, -1.6, W, .008, 4.4, '#fff6fb', { b: 0 }); };
const sciolte = GEM => G => { [[-2.95, 1.15, 0, .3, .30], [-2.1, 1.62, 4, 1.2, .24], [-3.3, 1.95, 2, 2.2, .27], [2.35, 1.30, 3, .8, .27], [3.05, 1.72, 1, .1, .30], [1.75, 1.95, 5, 1.9, .25], [-1.25, 1.28, 5, 2.6, .20]].forEach(([x, z, k, a, r]) => { G.at(x, .03, z, a, 1, -1.05); pietra(G, k, GEM[k], r); G.up(); }); G.kind(8, () => { for (let i = 0; i < 15; i++) G.ball(-.75 + i * .15, .08, 1.62 + sin(i * .7) * .13, .078, '#ffffff', 10); }); };
// ---------------------------------------------------------------- tutto insieme
export async function gioielleria(g, GEM) {
  const ca = { o: [-1.17, .77, -.56, .46], v: [-.39, .85, -1.06, .10] }, P = await palco(g, { k: 9, dove: () => [0, 0, .30, 0], vista: { o: { c: [0, 1.36, 0], w: 1.2, h: 1.02, alza: .17 }, v: { c: [0, 1.12, .92], w: .74, h: 1.0, alza: .42 } }, bea: { o: [1.7, 2.1, PI], v: [1.7, 2.1, PI] }, tarta: { o: [-1.7, 0, 2.1, PI], v: [-1.7, 0, 2.1, PI] }, capo: ca, lascia: [0, .9] });
  if (!P) return null; const M = P.r.capo, V = new T.Vector3(), Qb = new T.Quaternion(), vis = { v: null };
  return { P,
    // una partita: il tavoliere con la forma di quella collana, e la collana vuota al collo di Madame
    apri(k, B, C, R) {
      const Q = P.scena(k), tav = Q.gruppo(), sotto = Q.gruppo(), collo = new T.Group(), gem = Array(PN).fill(null), su = Array(PN).fill(0); M.o.add(collo); Q.mk(G => tavoliere(G, B.celle(), (r, c) => B.c_e(r, c), C, R), { p: tav }); Q.mk(banco, { p: sotto }); Q.mk(sciolte(GEM), { p: sotto }); Q.mk(catena, { p: collo, om: 0 }); const fine0 = Q.fine; let m = .002, felice = 0, chiusa = 0, tx = 0, ty = 0, W0 = null;
      return { Q,
        // il tavoliere vero sta esattamente dietro alle gemme: X, Y, z sono in punti dello schermo; mx, my, px dicono dove e quanto grande si vede Madame
        sistema({ X, Y, z, mx, my, px }) { if (chiusa) return; const d = 1.22, c = P.piano(X + C * z / 2, Y + R * z / 2, d); m = c.m; tav.position.copy(W0 = c.p); tav.quaternion.copy(c.q); tav.scale.setScalar(z * m); const b = P.piano(X + C * z / 2, Y + R * z + z * .32, d); sotto.position.copy(b.p); sotto.scale.setScalar(z * m * .85); const e = P.distanza(px), n = P.piano(mx, my, e), A = [n.p.x, n.p.y - .30 * 1.78, n.p.z - .10, Math.atan2(P.occhio().x - n.p.x, P.occhio().z - n.p.z) * .8]; for (const q of ['o', 'v']) ca[q].splice(0, 4, ...A); if (!vis.v) M.o.position.copy(P.mondo(A[0], A[1], A[2])); },
        trema(x, y) { if (!W0) return; tx = x; ty = y; tav.position.copy(W0); if (x || y) tav.position.add(V.set(x * m, -y * m, 0).applyQuaternion(tav.quaternion)); },
        // dove si vede, sullo schermo, il castone numero i
        dove(i) { const q = castone(i); collo.updateWorldMatrix(true, false); V.set(q.x, q.y, q.z).applyMatrix4(collo.matrixWorld); P.base.worldToLocal(V); return P.schermo(V.x, V.y, V.z); },
        metti(i, t) { if (gem[i]) Q.no(gem[i]); const q = castone(i); gem[i] = Q.mk(P.forma('g' + t, G => pietra(G, t, GEM[t], 1)), { p: collo, om: 0, s: 0 }); gem[i].position.set(q.x, q.y, q.z + .001); gem[i].rotation.set(q.rx, q.ry, 0, 'YXZ'); su[i] = 1.4; const [a, b, c] = [q.x, q.y, q.z]; V.set(a, b, c + .03).applyMatrix4(collo.matrixWorld); g.fx.burst(V.x, V.y, V.z, 6, GEM[t].slice(1), .5, .035, .5, 1.2); },
        batti(i, v = .5) { su[i] = max(su[i], v); }, gioia(v = 1) { felice = max(felice, v); if (!(M.salto > .2)) M.salto = 1; },
        passo(dt) { felice = max(0, felice - dt); if (chiusa && tav.visible && (chiusa += dt) > 1.35) tav.visible = sotto.visible = false; if (felice > 0 && !(M.salto > .05)) M.salto = 1; for (let i = 0; i < PN; i++) { su[i] = max(0, su[i] - dt * 3.4); if (gem[i]) gem[i].scale.setScalar(castone(i).r * (1 + .9 * sin(min(1, su[i]) * PI) * (su[i] > 0 ? .5 : 0)) * (su[i] > 1 ? 1 - (su[i] - 1) / .4 : 1)); } },
        // alla fine si guarda lei, da vicino, con la collana finita
        ammira() { if (chiusa) return; chiusa = 1; const c = ca.o, p = [c[0], c[1] + .34 * 1.78, c[2] + .1]; vis.v = { o: { c: [p[0] + .10, p[1] - .02, p[2]], w: 1.0, h: 1.22, alza: .06, f: 40 }, v: { c: [p[0], p[1] - .02, p[2]], w: .86, h: 1.3, alza: .05, f: 50 } }; P.guarda(vis.v); },
        fine() { collo.removeFromParent(); vis.v = null; P.guarda(null); } };
    } };
}
