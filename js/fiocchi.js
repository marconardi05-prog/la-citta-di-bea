// I nastri: tutto quello che Bea non ha ancora aperto è infiocchettato come un regalo, col lucchetto d'oro a cuore e il cartellino del prezzo.
// Qui ci sono i modelli, dove stanno, e il momento in cui il nastro si taglia.
import * as T from 'three';
import { Geo, NL, U, clamp, lerp, liv, OCCHIO, mixc } from './core.js';
import { telo, sagoma, bollo } from './tetti.js';
import { fiocco } from './facciate.js';
import { PONTE, PONTILI } from './map.js';
import { sfx, note, seq } from './audio.js';
import { VOCI, aperto, prezzo } from './crescendo.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, ss = k => k * k * (3 - 2 * k), RASO = '#8f5fe0', CHIARO = '#d6bfff', ORO = '#ffc83d', FERRO = '#d3dcf4', BUCO = '#7a3a12';
const orlo = (u, v) => v < .15 || v > .85 ? CHIARO : RASO;
// il contorno del cuore, largo .30: parte dalla fossetta in alto e gira, a passi tutti uguali così i lobi restano tondi
const CUO = (() => { const N = 240, P = [], L = [0]; for (let i = 0; i <= N; i++) { const a = 2 * PI * i / N, s = sin(a); P.push([.0094 * 16 * s * s * s, .0094 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) + .022]); if (i) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); } return u => { const l = (((u % 1) + 1) % 1) * L[N]; let i = 1; while (i < N && L[i] < l) i++; const k = clamp((l - L[i - 1]) / (L[i] - L[i - 1] || 1)); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; }; })(), CY = -.150, X1 = [1, 0, 0], Y1 = [0, 1, 0], ORO2 = '#ffd75e', ORO3 = '#e39a1c';
// ---------------------------------------------------------------- i pezzi: ognuno si può posare tante volte, e nel film si muove da solo
const PEZZI = {
  // un nastro teso davanti a una porta: alto uno, e si allunga quanto serve
  banda(G) { telo(G, (u, v) => [(.5 - v) * .15, u, .035 + .10 * Math.pow(sin(PI * clamp(u, .001, .999)), .35)], 16, 6, orlo); },
  // un nastro morbido fra due paletti: lungo uno
  festone(G) { telo(G, (u, v) => [u - .5, -.17 * (1 - (2 * u - 1) ** 2) + (v - .5) * .15, .02 * sin(u * 9)], 20, 6, orlo); },
  // il paletto d'oro con la pallina
  paletto(G) { G.kind(10, () => { G.lathe(0, 0, 0, [[.15, 0], [.155, .025], [.13, .05], [.05, .085], [.036, .13], [.032, .80], [.05, .84], [.055, .87], [.03, .90]], ORO, 16); G.ball(0, .945, 0, .062, RASO, 12); }); for (const y of [.30, .52]) G.lathe(0, y, 0, [[.034, 0], [.044, .012], [.044, .034], [.034, .046]], CHIARO, 12); },
  nodo(G) { fiocco(G, 0, 0, 0, .38, RASO); },
  // il lucchetto: un cuore d'oro bombato, con la serratura; l'archetto d'acciaio esce dai due lobi
  corpo(G) {
    G.kind(10, () => {
      const fuori = v => { const a = PI * (v - .5), k = Math.pow(Math.max(0, cos(a)), .62); return [.70 + .30 * k, -Math.sign(sin(a)) * Math.pow(Math.abs(sin(a)), .80) * .056]; };
      telo(G, (u, v) => { const [x, y] = CUO(u), [s, z] = fuori(v); return [x * s, CY + y * s, z]; }, 64, 9, (u, v) => v < .16 ? ORO2 : v > .72 ? ORO3 : ORO);
      const P = []; for (let i = 0; i < 40; i++) { const [x, y] = CUO(i / 40); P.push([x * .705, y * .705]); }
      sagoma(G, [0, CY, .0560], X1, Y1, P, ORO2); sagoma(G, [0, CY, -.0560], [-1, 0, 0], Y1, P, ORO3);
    });
    // la serratura, con la sua cornicina
    const cy = CY + .018; G.kind(10, () => G.ring(0, cy, .0575, .040, .0075, ORO3, 18, 6, true)); bollo(G, [0, cy, .0585], X1, Y1, .034, BUCO, 16); bollo(G, [0, cy + .009, .0595], X1, Y1, .0125, '#3a1606', 12); sagoma(G, [0, cy, .0595], X1, Y1, [[-.0065, .004], [-.0125, -.024], [.0125, -.024], [.0065, .004]], '#3a1606');
  },
  arco(G) { G.kind(10, () => { const P = [[-.062, CY + .075, 0]]; for (let i = 0; i <= 12; i++) { const a = PI - PI * i / 12; P.push([cos(a) * .062, .020 + sin(a) * .066, 0]); } P.push([.062, CY + .075, 0]); G.pipe(P, .0155, FERRO, 9); }); },
  cartoncino(G) { G.rod([-.15, .20, -.02], [-.115, .055, .0], .006, ORO, 4); G.rod([-.10, .20, -.02], [-.115, .055, .0], .006, ORO, 4); G.box(0, -.095, -.006, .345, .19, .010, '#fff8ea', { b: .004, skip: '' }); },
};
// dove stanno il lucchetto e il cartellino rispetto al nodo
const LUC = [0, -.165, .155], CAR = [.345, -.335, .10], INC = -.10;
const mazzo = G => { PEZZI.nodo(G); G.at(...LUC); PEZZI.corpo(G); PEZZI.arco(G); G.up(); G.at(CAR[0], CAR[1], CAR[2], 0, 1, 0, INC); PEZZI.cartoncino(G); G.up(); };
const forma = new Map(); function pezzo(k, k0) { let g = forma.get(k); if (!g) { const G = new Geo(); (k === 'mazzo' ? mazzo : PEZZI[k])(G); forma.set(k, g = G.build({ k0 })); } return g; }

// ---------------------------------------------------------------- dove stanno
// t: 'porta' (nastri in croce sulla porta), 'nastro' (fra due paletti), 'paletto' (uno solo), 'uscio' (solo il fiocco, sulla porta di un vicino)
export function luoghi(g) {
  const W = g.W, L = [], su = (id, t, x, y, z, ry, o = {}) => { if (VOCI[id]) L.push({ id, t, x, y, z, ry, w: .92, h: 1.80, ...o }); }, por = (id, p, dz = 0) => p && su(id, 'porta', p.x + sin(p.ry) * dz, p.y, p.z + cos(p.ry) * dz, p.ry, { w: p.w, h: p.h });
  for (const d of W.doors) if (d.j != null) su('v' + d.j, 'uscio', d.fx, d.y, d.fz, d.ry);
  por('cinema', g.cinePorta, .04); por('museo', g.portone, .04); por('baita', g.baitaPorta); por('slurp', g.slurpPorta); por('chianti', g.chiantiPorta); por('bilbo', g.bilboPorta);
  const terra = (x, z, y = 1) => W.solids.top(x, z, y + .6, 1.2).h;
  su('giostra', 'nastro', -14, terra(-14, 55.2), 55.2, 0, { w: 2.3 }); su('giostra', 'nastro', -14, terra(-14, 44.8), 44.8, PI, { w: 2.3 });
  su('ruota', 'nastro', -34, .40, -20.75, 0, { w: 2.0 }); su('volante', 'nastro', -30.72, 0, -16.47, -.95, { w: 1.9 }); su('kart', 'nastro', -43.6, 0, 64.0, .35, { w: 2.3 }); su('monte', 'nastro', -28.35, terra(-28.35, -92.4), -92.4, PI / 2, { w: 2.4 });
  su('maldive', 'nastro', -145.9, -.35, 38, PI / 2, { w: 1.9 });
  su('isola', 'nastro', PONTE.x, 0, PONTE.z0 - .45, PI, { w: PONTE.w * 2 - .3, alto: 4 });
  for (const p of PONTILI) { const [x, z] = p.w(-1.05, -1.15); su('barca', 'paletto', x, terra(x, z), z, p.ry + PI); }
  for (const o of g.fuori) { if (o.serra === 'pesca' && o.vx != null) { const a = Math.atan2(o.vx - o.x, o.vz - o.z); su('pesca', 'paletto', o.vx + cos(a) * .55 - sin(a) * .25, o.y, o.vz - sin(a) * .55 - cos(a) * .25, a + PI); } if (o.serra === 'cannocchiale') su('cannocchiale', 'paletto', o.x + .75, terra(o.x + .75, o.z + .2, o.y), o.z + .2, o.cry ?? 0); }
  for (const q of g.sfide || []) su(q.id, 'paletto', q.x, q.y, q.z, q.ry);
  return L;
}
// i pezzi di un nastro, con la loro posa: [pezzo, x, y, z, larghezza, altezza, gira] nel sistema della porta
function posa(l) {
  if (l.t === 'porta') { const gr = clamp(Math.min(l.w / .92, l.h / 1.8), .72, 1.7), y = l.h * .60; return { y, s: gr, z: .135 + .034 * gr, P: [['banda', 0, .02, 0, gr, l.h - .02, 0], ['banda', l.w / 2, y, .004, gr, l.w, PI / 2]] }; }
  if (l.t === 'nastro') return { y: .69, s: .92, z: .062, P: [['paletto', -l.w / 2, 0, 0, 1, 1, 0], ['paletto', l.w / 2, 0, 0, 1, 1, 0], ['festone', 0, .83, 0, l.w, 1, 0]] };
  if (l.t === 'paletto') return { y: .80, s: .78, z: .07, P: [['paletto', 0, 0, 0, 1, 1, 0]] };
  return { y: 1.16, s: .74, z: .085, P: [] };
}
const M0 = new T.Matrix4(), M1 = new T.Matrix4(), Q0 = new T.Quaternion(), E0 = new T.Euler(), V0 = new T.Vector3(), V1 = new T.Vector3();
const base = l => new T.Matrix4().makeRotationY(l.ry).setPosition(l.x, l.y, l.z);
const matrice = ([, x, y, z, a, b, rz]) => M1.compose(V0.set(x, y, z), Q0.setFromEuler(E0.set(0, 0, rz)), V1.set(a, b, 1));

// ---------------------------------------------------------------- i prezzi scritti sui cartellini: uno per ogni numero, in una tela sola
function cartellini(numeri) {
  const N = [...new Set(numeri)].sort((a, b) => a - b), c = document.createElement('canvas'), CW = 256, CH = 128, nx = 4; let ny = 4; while (nx * ny < N.length) ny *= 2; c.width = CW * nx; c.height = CH * ny; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const scrivi = () => { const k = c.getContext('2d'); N.forEach((n, i) => { const x = (i % nx) * CW, y = (i / nx | 0) * CH; k.save(); k.translate(x, y); k.fillStyle = '#fff8ea'; k.fillRect(0, 0, CW, CH); k.strokeStyle = '#ffc83d'; k.lineWidth = 9; k.strokeRect(8, 8, CW - 16, CH - 16); k.font = '700 78px Fredoka, sans-serif'; k.textBaseline = 'middle'; k.textAlign = 'left'; const w = k.measureText(n).width, X = (CW - w - 74) / 2; k.fillStyle = '#5b2f9a'; k.fillText(n, X + 74, CH / 2 + 5); k.translate(X + 33, CH / 2 + 2); k.beginPath(); for (let j = 0; j < 10; j++) { const a = -PI / 2 + PI * j / 5, r = j % 2 ? 15.5 : 33; k.lineTo(cos(a) * r, sin(a) * r); } k.closePath(); k.lineJoin = 'round'; k.lineWidth = 8; k.strokeStyle = '#e59f1e'; k.stroke(); k.fillStyle = '#ffc94d'; k.fill(); k.restore(); }); t.needsUpdate = true; };
  scrivi(); document.fonts?.load?.('700 78px Fredoka').then(scrivi, () => { }); return { t, uv: n => { const i = Math.max(0, N.indexOf(n)); return [(i % nx) / nx, 1 - ((i / nx | 0) + 1) / ny, 1 / nx, 1 / ny]; } };
}

export class Fiocchi {
  constructor(g) {
    this.g = g; const mo = g.W.motore, k0 = mo.k0, R = this.root = new T.Group(); g.world.add(R); this.L = luoghi(g).filter(l => !aperto(l.id)); this.k0 = k0; this.fermi = new Set(); this.at = 0;
    for (const l of this.L) { l.m = base(l); const p = l.p = posa(l); l.nodo = new T.Vector3(0, p.y, p.z).applyMatrix4(l.m); if (l.t === 'nastro') l.muro = [g.C.obox(l.x, l.z, l.ry, 0, 0, l.w / 2 + .05, .07, l.y - .2, l.y + (l.alto || .95))]; else if (l.t === 'paletto') l.muro = [g.C.cyl(l.x, l.z, .10, l.y - .2, l.y + .95)]; }
    // le copie: tre misure di dettaglio per ogni pezzo, scelte a ogni giro con la distanza
    this.I = {}; for (const k of ['banda', 'festone', 'paletto', 'mazzo']) { const g0 = pezzo(k, k0), Lv = g0.userData.L, n = Math.max(1, this.L.reduce((s, l) => s + (k === 'mazzo' ? 1 : l.p.P.filter(q => q[0] === k).length), 0)); this.I[k] = [k0, 2, 4].map(j => { const q = new T.BufferGeometry(); for (const a in g0.attributes) q.setAttribute(a, g0.attributes[a]); q.setIndex(g0.index); q.boundingSphere = g0.boundingSphere; q.setDrawRange(Lv[j * 2], Lv[j * 2 + 1]); const m = new T.InstancedMesh(q, mo.M.both, n); m.frustumCulled = false; m.count = 0; m.visible = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); R.add(m); return m; }); }
    this.ca = cartellini(Object.values(VOCI).filter(o => o.k !== 'magie').map(o => o.p)); this.mat = new T.MeshBasicMaterial({ map: this.ca.t }); this.car = null; this.scrivi(); this.fr = new T.Frustum(); this.sf = new T.Sphere(new T.Vector3(), 1.6);
  }
  // i cartellini di tutti i nastri ancora chiusi, in una rete sola
  scrivi() {
    const n = this.L.length, P = new Float32Array(n * 12), N = new Float32Array(n * 8), I = []; this.L.forEach((l, i) => { const s = l.p.s, [u, v, a, b] = this.ca.uv(prezzo(l.id)); M0.makeRotationZ(INC).setPosition(CAR[0], CAR[1], CAR[2]); M0.premultiply(M1.makeScale(s, s, s)).premultiply(M1.makeTranslation(0, l.p.y, l.p.z)).premultiply(l.m); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], j) => { V0.set(x * .1725, y * .095, .009).applyMatrix4(M0); P.set([V0.x, V0.y, V0.z], i * 12 + j * 3); N.set([u + a * (x + 1) / 2, v + b * (y + 1) / 2], i * 8 + j * 2); }); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    if (this.car) { this.root.remove(this.car); this.car.geometry.dispose(); this.car = null; } if (!n) return; const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(P, 3)); q.setAttribute('uv', new T.BufferAttribute(N, 2)); q.setIndex(I); this.car = new T.Mesh(q, this.mat); this.car.frustumCulled = false; this.root.add(this.car);
  }
  update(dt) {
    const g = this.g; this.root.visible = !g.inside || !!g.inside.fuori; if (!this.root.visible) return; this.mat.color.setScalar(lerp(1, .66, U.uNight.value));
    // ogni tanto un luccichio, così si notano
    if ((this.br = (this.br || 0) - dt) < 0) { this.br = .55; if (!g.nascosta) { const p = g.p, V = this.L.filter(l => (l.x - p.x) ** 2 + (l.z - p.z) ** 2 < 196 && !this.fermi.has(l.id)); if (V.length) { const l = V[Math.random() * V.length | 0], n = l.nodo; g.fx.add(n.x + (Math.random() - .5) * .6 * cos(l.ry), n.y + (Math.random() - .4) * .4, n.z - (Math.random() - .5) * .6 * sin(l.ry), 0, .25, 0, '#ffe27a', .13, .9, -.02); } } }
    const cam = g.cam, c = cam.position; if ((this.at -= dt) > 0 && this.lc && this.lc.distanceToSquared(c) < .09 && this.lq.dot(cam.quaternion) > .9995) return; this.at = .5; (this.lc ||= new T.Vector3()).copy(c); (this.lq ||= new T.Quaternion()).copy(cam.quaternion); this.conta();
  }
  conta() {
    const g = this.g, cam = g.cam, n = {}; for (const k in this.I) n[k] = [0, 0, 0]; cam.updateMatrixWorld(); this.fr.setFromProjectionMatrix(M0.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const l of this.L) { if (this.fermi.has(l.id)) continue; this.sf.center.copy(l.nodo); this.sf.radius = l.t === 'nastro' ? l.w / 2 + .9 : 1.4; if (!this.fr.intersectsSphere(this.sf)) continue; const d = Math.max(.5, l.nodo.distanceTo(cam.position) - .5); if (d > 130) continue; const k = liv(d * OCCHIO.m(d)), j = k <= 1 ? 0 : k <= 3 ? 1 : 2; for (const q of l.p.P) { const m = this.I[q[0]][j]; m.setMatrixAt(n[q[0]][j]++, M0.multiplyMatrices(l.m, matrice(q))); } const s = l.p.s, m = this.I.mazzo[j]; m.setMatrixAt(n.mazzo[j]++, M0.multiplyMatrices(l.m, M1.makeScale(s, s, s).setPosition(0, l.p.y, l.p.z))); }
    for (const k in this.I) this.I[k].forEach((m, j) => { m.count = n[k][j]; m.visible = n[k][j] > 0; if (m.visible) m.instanceMatrix.needsUpdate = true; });
  }
  di(id) { return this.L.filter(l => l.id === id); }
  // il nastro più vicino a Bea, fra quelli della stessa cosa
  vicino(id) { const p = this.g.p; return this.di(id).sort((a, b) => (a.x - p.x) ** 2 + (a.z - p.z) ** 2 - (b.x - p.x) ** 2 - (b.z - p.z) ** 2)[0] || null; }
  // da questo momento non c'è più: via i pezzi, i cartellini e gli ostacoli
  togli(id) { const V = this.di(id); for (const l of V) if (l.muro) this.g.C.togli(l.muro); this.L = this.L.filter(l => l.id !== id); this.fermi.delete(id); this.scrivi(); this.at = 0; this.conta(); return V; }

  // ---------------------------------------------------------------- il taglio del nastro
  // le stelline volano da Bea al lucchetto, il lucchetto scatta, il fiocco si scioglie, festa
  taglia(l, n) {
    const g = this.g, mo = g.W.motore, H = g.hero, cam = g.cam, G0 = new T.Group(), p = l.p, s = p.s, sn = sin(l.ry), cs = cos(l.ry), fuori = (x, y, z, v = new T.Vector3()) => v.set(l.x + x * cs + z * sn, l.y + y, l.z - x * sn + z * cs), k0 = this.k0; G0.applyMatrix4(l.m); g.world.add(G0); this.fermi.add(l.id); this.conta(); if (this.car) { const j = this.L.indexOf(l), a = this.car.geometry.attributes.position; if (j >= 0) { for (let i = 0; i < 4; i++) a.setXYZ(j * 4 + i, 0, -99, 0); a.needsUpdate = true; } }
    const mesh = (k, par = G0) => { const q = pezzo(k, k0), m = new T.Mesh(q, mo.M.both); q.setDrawRange(q.userData.L[k0 * 2], q.userData.L[k0 * 2 + 1]); par.add(m); return m; }, su = p.P.map(q => { const m = mesh(q[0]); m.position.set(q[1], q[2], q[3]); m.scale.set(q[4], q[5], 1); m.rotation.z = q[6]; m.userData.q = q; return m; }), noG = new T.Group(); noG.position.set(0, p.y, p.z); noG.scale.setScalar(s); G0.add(noG); const nodo = mesh('nodo', noG), lu = new T.Group(); lu.position.set(...LUC); noG.add(lu); const corpo = mesh('corpo', lu), arco = mesh('arco', lu), cart = mesh('cartoncino', noG); cart.position.set(...CAR); cart.rotation.z = INC;
    // Bea davanti al nastro, la tartarughina accanto, la telecamera di tre quarti
    const D = l.t === 'porta' || l.t === 'uscio' ? 1.35 : 1.25, A = fuori(-.30, 0, D), da = g.p.clone(), por = cam.aspect < .85 ? 1.32 : 1, occ = fuori(1.25 * por, p.y * .5 + .85, D + 2.15 * por), mir = fuori(-.02, p.y * .62 + .12, .3), E = cam.position.clone(), F = E.clone().addScaledVector(cam.getWorldDirection(V0), 4); A.y = g.C.top(A.x, A.z, l.y + .7, .8).h; for (let i = 0; i < 6 && g.C.hit(occ.x, occ.y, occ.z, .25, true); i++) occ.lerp(mir, .16);
    const NS = Math.min(16, 5 + Math.round(n / 12)), lucc = fuori(0, p.y + LUC[1] * s, p.z + .12), petto = new T.Vector3(); let t = 0, sc = 0, col = 0, ap = 0, vl = 0, fatto = 0; const T0 = .55, T1 = T0 + .85;
    g.modal++; g.v.set(0, 0, 0); g.ui.action?.(null);
    return new Promise(res => {
      const fine = () => { if (fatto) return; fatto = 1; g.world.remove(G0); g.cine = null; g.shot = null; g.petGo = null; g.modal = Math.max(0, g.modal - 1); this.togli(l.id); g.yaw = Math.atan2(cam.position.x - g.p.x, cam.position.z - g.p.z); g.pitch = .26; g.tele = 0; res(); };
      g.shot = dt => { const k = 1 - Math.exp(-dt * 5); E.lerp(occ, k); F.lerp(mir, k * 1.1 > 1 ? 1 : k * 1.1); cam.position.copy(E); cam.lookAt(F); };
      g.cine = dt => {
        t += dt; const ox = g.p.x, oz = g.p.z, e = ss(clamp(t / .5)); g.p.lerpVectors(da, A, e); g.p.y = lerp(da.y, A.y, e); const v = Math.hypot(g.p.x - ox, g.p.z - oz) / Math.max(dt, .001), verso = l.ry + PI; let d = (verso - g.head) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; g.head += d * Math.min(1, dt * 10); H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.update(dt, Math.min(3, v), 0, 0); const q = fuori(-1.05, .75 + sin(t * 3) * .05, D + .15); g.petGo = { x: q.x, y: g.p.y + q.y - l.y, z: q.z, ry: l.ry + PI };
        // le stelline partono una dietro l'altra
        petto.set(g.p.x, g.p.y + .72, g.p.z); while (sc < NS && t > T0 - .28 + sc * .85 / NS) { const i = sc++, t0 = t; const f = x => { const k = clamp((t - t0) / .42), a = ss(k); if (fatto) return true; const X = lerp(petto.x, lucc.x, a), Y = lerp(petto.y, lucc.y, a) + sin(k * PI) * (.45 + (i % 3) * .12), Z = lerp(petto.z, lucc.z, a) + cos(i * 2.4) * .18 * sin(k * PI); g.fx.add(X, Y, Z, 0, 0, 0, i % 2 ? '#ffd23f' : '#fff0a8', .24, .16, 0); if (k >= 1) { col++; vl = .30; note(67 + Math.min(17, col * 1.3 | 0), .10, .16); return true; } return false; }; (this.voli ||= []).push(f); }
        if (this.voli) this.voli = this.voli.filter(f => !f(dt)); vl = Math.max(0, vl - dt * 1.6); const tr = ap ? 0 : vl; lu.rotation.z = sin(t * 46) * tr * .55; lu.scale.setScalar(1 + tr * .45);
        if (t > T1 + .20 && !ap) { ap = t; sfx.scatto?.(); setTimeout(() => { sfx.velluto?.(); seq([72, 76, 79, 84, 88], .07, .16); }, 170); const w = lucc; g.fx.burst(w.x, w.y, w.z, 34, ['#ffe27a', '#ffffff', '#d6bfff', '#ffb3cf'], 2.8, .24, 1.1, 2.2); H.joy = 2; g.pet.joy = 2; }
        if (ap) { const k = t - ap, a = clamp(k / .22); arco.position.y = .06 * a; arco.rotation.y = 1.1 * a; const c = Math.max(0, k - .16); lu.position.set(LUC[0] + c * .5, LUC[1] + c * 1.5 - 4.6 * c * c, LUC[2] + c * .9); lu.rotation.set(c * 5, c * 3, c * 4); cart.position.set(CAR[0] + c * 1.1, CAR[1] + c * 1.0 - 3.6 * c * c, CAR[2] + c * .8); cart.rotation.set(c * 4, c * 2, INC + c * 3);
          const b = Math.max(0, k - .14), z = clamp(b / .7); nodo.position.set(-.10 * b, .9 * b - 2.9 * b * b, .8 * b); nodo.rotation.set(b * 2.2, b * 1.4, -b * 1.6); nodo.scale.setScalar(Math.max(.001, 1 - z * z)); lu.scale.setScalar(Math.max(.001, 1 - clamp((c - .55) / .3)));
          cart.scale.setScalar(Math.max(.001, 1 - clamp((c - .55) / .3)));
          for (const m of su) { const q = m.userData.q, r = ss(clamp(b / .55)); if (q[0] === 'banda') { if (q[6]) { m.scale.y = q[5] * Math.max(.001, 1 - r); m.position.x = q[1]; m.position.y = q[2] - r * .5; m.position.z = q[3] + r * .15; } else { m.scale.y = q[5] * Math.max(.001, 1 - r); m.position.z = q[3] + r * .2; } } else if (q[0] === 'festone') { m.scale.set(q[4] * (1 - r * .4), Math.max(.001, 1 - r * .9), 1); m.position.y = q[2] - r * .78; if (r >= 1) m.visible = false; } else { m.position.y = q[2] - ss(clamp((b - .35) / .6)) * 1.05; } }
          if (k > .05 && k < .8 && Math.random() < dt * 60) g.fx.add(lucc.x + (Math.random() - .5) * 1.4, lucc.y + 1.1 + Math.random() * .4, lucc.z + (Math.random() - .5) * .8, (Math.random() - .5) * .6, -.3, (Math.random() - .5) * .6, ['#ff7fb0', '#ffd23f', '#8f5fe0', '#7fd8ff', '#8ee07a'][Math.random() * 5 | 0], .12, 1.4, 1.2);
          if (k > .42 && !this.detto) { this.detto = 1; sfx.win(); g.ui.big(VOCI[l.id].k === 'vicini' ? 'Permesso?' : VOCI[l.id].n, VOCI[l.id].k === 'vicini' ? 'La porta è aperta' : 'Aperto per sempre!', 2300); }
          if (k > 1.75) { this.detto = 0; fine(); } }
      };
    });
  }
}
