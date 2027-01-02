// Il volo della collina: un giro della città in volo. Guida Bea, libera, come con l'idrovolante: si gira, si sale, si scende, si torna indietro a riprendere un anello;
// ogni anello è una nota di «Au clair de la lune»: chi li prende tutti suona la canzone intera. Non si cade mai.
import * as T from 'three';
import { Geo, clamp, lerp, ss } from './core.js';
import { S } from './save.js';
import { sfx, note, seq, mood } from './audio.js';
const PI = Math.PI, TAU = PI * 2;
// la rotta: collina, tetti, Trocadéro, ponte, sotto la Torre, giostra, Senna, piramide, e di nuovo la collina
const PT = [[14, 17.6, -85.6], [14, 20.4, -76], [12, 21, -62], [2, 20.5, -50], [-14, 20, -46], [-32, 19.5, -48], [-50, 18.5, -46], [-64, 16, -38], [-73, 12, -24], [-74, 7.8, -9], [-69, 6, 4], [-66, 5.8, 18], [-66, 5.8, 32], [-66, 5.8, 46], [-66, 6.6, 60], [-59, 9, 72], [-45, 12, 75], [-31, 13.5, 66], [-18, 13.8, 53], [-6, 12.6, 39], [3, 9, 25], [8, 9, 10], [9, 13.5, -4], [9, 16.5, -20], [10, 17, -38], [13, 17.5, -54], [18, 20.5, -70], [21.8, 21, -79], [22.9, 19.8, -84.4], [22.7, 17.9, -87.3]];
const PASSO = 5.9, VIA = 28, BOCCA = 2.05, VOLO = 8.8, TETTO = 36; export const MINIMO = 26;
// la canzone: [battito, nota]; quattro frasi A A B A da sedici battiti
const FA = [[0, 72], [1, 72], [2, 72], [3, 74], [4, 76], [6, 74], [8, 72], [9, 76], [10, 74], [11, 74], [12, 72]], FB = [[0, 74], [1, 74], [2, 74], [3, 74], [4, 69], [6, 69], [8, 74], [9, 72], [10, 71], [11, 69], [12, 67]];
const DO = [48, 60, 64, 67], SOL = [43, 59, 62, 67], RE = [50, 57, 66, 69], AA = { 0: DO, 4: DO, 6: SOL, 8: DO, 10: SOL, 12: DO }, AB = { 0: SOL, 4: RE, 6: RE, 8: SOL, 10: RE, 12: SOL };
// il nastro degli anelli, battito per battito: prima dritto, poi onde sempre più ampie, alla fine una spirale
const onda = b => { const f = clamp(b, -2, 62), w = f < 3 ? 0 : (f - 3) * .36 + Math.max(0, f - 30) * .10 + Math.max(0, f - 46) * .10, am = ss(2, 11, f), fi = 1 - ss(60.5, 63, b); return [am * lerp(2.5, 3.1, ss(12, 30, f)) * Math.sin(w) * fi, ss(10, 20, f) * lerp(.9, 1.55, ss(24, 48, f)) * Math.sin(f < 46 ? w * .62 + .8 : w + PI / 2 - (46 * .36 - 1.08 + 1.6) * .38 + .8 - PI / 2) * fi * .72]; };
const TINTA = { 67: '#b98bff', 69: '#6fb4ff', 71: '#ff9f6e', 72: '#ff7fa8', 74: '#ffc53d', 76: '#5fd6a0' };
export const ANELLI = [FA, FA, FB, FA].flatMap((f, q) => f.map(([b, n]) => { const o = onda(q * 16 + b); return { s: VIA + (q * 16 + b) * PASSO, n, x: o[0], y: o[1] }; }));
const BASSI = [AA, AA, AB, AA].flatMap((f, q) => Object.entries(f).map(([b, c]) => ({ s: VIA + (q * 16 + +b) * PASSO, c })));
// la rotta misurata a passi di mezzo metro
let TAB = null; const tab = () => { if (TAB) return TAB; const c = new T.CatmullRomCurve3(PT.map(q => new T.Vector3(...q)), false, 'centripetal'); c.arcLengthDivisions = 900; const L = c.getLength(), n = Math.ceil(L * 2), P = [], D = []; for (let i = 0; i <= n; i++) { P.push(c.getPointAt(i / n)); D.push(c.getTangentAt(i / n)); } return TAB = { L, n, P, D }; };
export const lunga = () => tab().L;
export const punto = (s, p, d) => { const { L, n, P, D } = tab(), u = clamp(s / L) * n, i = Math.min(n - 1, u | 0), k = u - i; p.lerpVectors(P[i], P[i + 1], k); d?.lerpVectors(D[i], D[i + 1], k).normalize(); if (s < 0) p.addScaledVector(D[0], s); return p; };
const sposta = (p, d, x, y) => { const k = Math.hypot(d.x, d.z) || 1; p.x -= d.z / k * x; p.z += d.x / k * x; p.y += y; return p; };
const giri = { n: 0 }, GEO = {}, anello = () => { const G = new Geo(); G.kind(10, () => G.ring(0, 0, 0, 2.12, .15, '#ffffff', 44, 9, true)); for (let k = 0; k < 8; k++) { const b = k / 8 * TAU; G.shape('stella', { oro: '#fff6cf' }, Math.sin(b) * 2.12, Math.cos(b) * 2.12, 0, .5); } return G.build(); };
const cuorone = () => { const G = new Geo(), L = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, s = Math.sin(a); L.push([s * s * s * 2.9, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .18 + .4, 0]); } G.kind(10, () => G.pipe(L, .2, '#ff7fa8', 9)); for (let i = 0; i < 40; i += 4) G.shape('stella', { oro: '#ffe48a' }, L[i][0], L[i][1], 0, .6); return G.build(); };
const DETTI = [[6, ['Se ne salti uno, puoi tornare a prenderlo.', 'Seconda volta? Allora oggi acrobazie!', 'Cintura allacciata. Cioè: tieniti al guscio.']], [104, ['Guarda i tetti: sembrano biscotti.', 'Da quassù anche i camini salutano.']], [196, ['Sotto la Torre? Sotto la Torre!', 'Giù la testa! No, scherzavo. Ci passiamo.']], [292, ['Ciao, Senna!', 'Che bella la città tutta accesa.']], [372, ['Eccola, la nostra collina. Dritta dentro il cuore!', 'Manca solo il cuore grande!']]];

export function volo(g, vinto, perso) {
  const mo = g.W.motore, { ui, fx } = g, L = lunga(), P = new T.Vector3(), D = new T.Vector3(), Q = new T.Vector3(), E = new T.Vector3(), O = new T.Vector3(), Z = new T.Vector3(), M4 = new T.Matrix4();
  let VE = null; const mat = {}, luce = c => mat[c] ||= new T.MeshStandardMaterial({ vertexColors: true, color: c, roughness: .32, emissive: c, emissiveIntensity: .42 });
  const F = ANELLI, C = g.C, B = new T.Vector3(), CU = new T.Vector3(), sg = (a, b) => { let d = b - a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return d; };
  let R = [], cu = null, sc = null, s = 0, v = 0, vy = 0, w = 0, hd = 0, cy = 0, k = 0, presi = 0, fila = 0, basso = 0, detto = 0, t0 = 0, mosso = 0, rollio = 0, fine = 0, apre = 0, n0 = S.n.volo || 0, bat = 0, corta = 1;
  const NS = 26, metti = (m, a) => { punto(a.s, P, D); sposta(P, D, a.x, a.y); m.position.copy(P); m.rotation.set(-Math.asin(clamp(D.y, -.9, .9)) * .6, Math.atan2(D.x, D.z), 0, 'YXZ'); };
  // a che punto del giro è: il pezzo di strada più vicino, cercato lì intorno
  const dove = () => { let m = 1e9, q = s; for (let a = s - 10; a <= s + 22; a += 1) { punto(a, Q); const d = Q.distanceToSquared(B); if (d < m) { m = d; q = a; } } if (m < 26 * 26) s = clamp(q, 0, L); };
  const giro = { muto: 1, ovunque: 1, d: 1, largo: 0, pet: { x: 0, y: 0, z: 0, ry: 0 }, off() {},
    occhio(e) { const i = ss(0, 2.2, t0 - 1.1), d = lerp(3.4, g.cam.aspect < .85 ? 5.6 : 4.8, i), h = lerp(1.0, 1.55, i) - vy * .10, X = Math.sin(cy), Zz = Math.cos(cy); let q = 1; for (let a = .3; a <= 1.001; a += .1) if (C.hit(B.x - X * d * a, B.y + h * a, B.z - Zz * d * a, .28, true)) { q = Math.max(.28, a - .1); break; } corta += (q - corta) * (q < corta ? .5 : .05); e.set(B.x - X * d * corta, B.y + h * corta, B.z - Zz * d * corta); },
    guarda() { return O.set(B.x + Math.sin(cy) * 5, B.y + .25 + vy * .20, B.z + Math.cos(cy) * 5); },
    update(dt, t) {
      if (g.modal) return; t0 += dt; const H = g.hero, [ix, iy] = t0 > 1 ? g.stick() : [0, 0], zo = a => Math.abs(a) < .10 ? 0 : Math.sign(a) * (Math.abs(a) - .10) / .90; if (ix || iy) mosso = 1;
      // tre note, un saltello e via
      if (t0 < 1.15) { const c = Math.floor(t0 / .36) + 1; if (c > bat && c < 4) { bat = c; note([67, 71, 74][c - 1], .24, .5); } } else if (bat < 9) { bat = 9; vy = 3.2; sfx.jump(); sfx.whoosh(); H.joy = 1.1; }
      // la guida è tutta sua: a destra e a sinistra si gira, su si sale, giù si scende; senza toccare niente si plana dritti
      const via = t0 >= 1.15; v += ((via ? VOLO + Math.min(fila, 12) * .06 : 0) - v) * (1 - Math.exp(-dt * 1.9)); w += (-zo(ix) * 1.55 * (via ? 1 : 0) - w) * (1 - Math.exp(-dt * 5.5)); hd += w * dt; vy += (zo(iy) * 5.2 - vy) * (1 - Math.exp(-dt * (iy ? 5 : 2.6))); B.x += Math.sin(hd) * v * dt; B.z += Math.cos(hd) * v * dt; B.y += (via ? vy : 0) * dt;
      // case, alberi e terra sono solidi: ci si striscia contro senza farsi male. Lontano sul mare si torna verso la città
      if (via) { C.push(B, B.y - .35, .42, .7, .2); const h = Math.max(.1, C.top(B.x, B.z, B.y + .5, .4).h) + .72; if (B.y > TETTO) { B.y = TETTO; vy = Math.min(vy, 0); } if (B.y < h) { B.y = h; vy = Math.max(vy, 0); } const dx = B.x + 20, dz = B.z + 5, d = Math.hypot(dx, dz); if (d > 150) { hd += clamp(sg(hd, Math.atan2(-dx, -dz)), -1, 1) * dt * ss(150, 185, d) * 2.6; } }
      cy += sg(cy, hd) * (1 - Math.exp(-dt * 4.2)); if (via) dove();
      // le note: ogni anello preso suona la sua; quello mancato si può tornare a prenderlo
      while (basso < BASSI.length && BASSI[basso].s <= s) { BASSI[basso++].c.forEach((n, i) => setTimeout(() => note(n, i ? .055 : .11, 1.7), i * 70)); }
      for (let i = Math.max(0, k - 6); i < Math.min(F.length, k + 7); i++) { const q = F[i], r = R[i]; if (r.p || B.distanceTo(r.m.position) > BOCCA) continue; presi++; fila = i === k ? fila + 1 : 1; k = Math.max(k, i + 1); r.p = 1; note(q.n, .34, 1.7); note(q.n - 12, .09, 1.2); fx.burst(r.m.position.x, r.m.position.y, r.m.position.z, 18, [TINTA[q.n], '#ffffff', '#ffe48a'], 5, .42, .8, 1.2); if (fila === 11 || fila === 22 || fila === 33) { ui.toast({ 11: 'Undici di fila!', 22: 'Ventidue! Che orecchio!', 33: 'Trentatré! È magia!' }[fila], 'nota'); H.joy = 1.2; } A.show(`Anelli: ${presi} di ${F.length}`, presi / F.length); }
      while (k < F.length && F[k].s < s - 4) { k++; fila = 0; }
      const pro = ss(1.2, 2.4, t0), sa = Math.asin(clamp(vy / Math.max(7, v), -.7, .7)), th = pro * 1.02 - sa * pro * .8, terra = 1.02; D.set(Math.sin(hd), 0, Math.cos(hd)); rollio += (clamp(-w * .50, -.8, .8) - rollio) * Math.min(1, dt * 6);
      const c = Math.cos(th), n = Math.sin(th), fxd = D.x, fzd = D.z; g.p.set(B.x - fxd * n * .55, B.y - lerp(terra, c * .55, pro), B.z - fzd * n * .55); g.head = hd; g.v.set(0, 0, 0); g.glide = 0; g.spd = 0; g.ground = false;
      const rt = H.root; rt.position.copy(g.p); rt.rotation.set(th, hd, rollio * pro, 'YXZ'); H.update(dt, 0, clamp(pro * 1.2), 0); H.leg.forEach((l, i) => { l.rotation.x += Math.sin(t * 8 + i * PI) * .26 * pro; });
      // la tartarughina sta sulla schiena di Bea
      const al = lerp(.62, .47, pro), la = 1 - pro; Object.assign(giro.pet, { x: B.x + D.x * v / 26 + fzd * .72 * la + Math.sin(rollio) * fzd * .2 * pro, y: B.y + al * .62 * pro + la * (-terra + .52) + vy / 26, z: B.z + D.z * v / 26 - fxd * .72 * la - Math.sin(rollio) * fxd * .2 * pro, ry: hd });
      giro.largo = clamp((v - 5) / 4) * 6 * pro; if (Math.random() < dt * 34 * pro) fx.add(g.p.x - fxd * .3 + (Math.random() - .5) * .5, B.y + (Math.random() - .5) * .4, g.p.z - fzd * .3 + (Math.random() - .5) * .5, D.x * 2, .3, D.z * 2, ['#ffd76a', '#ffb3cf', '#ffffff', '#bfe6ff'][Math.random() * 4 | 0], .26, 1.1, .5);
      // anelli e lucine: si vedono solo quelli vicini nel giro; il prossimo pulsa
      for (let i = 0; i < R.length; i++) { const r = R[i], d = F[i].s - s; if (r.p) { r.t = (r.t || 0) + dt; const q = r.t < .10 ? 1 + r.t * 3 : 1.3 * (1 - ss(.10, .34, r.t)); r.m.visible = q > .02; r.m.scale.setScalar(Math.max(q, .01)); } else { const q = (1 - ss(50, 64, d)) * ss(-34, -26, d); r.m.visible = q > .02; r.m.scale.setScalar(Math.max(.01, q * (i === k ? 1.04 + .06 * Math.sin(t * 8) : 1))); r.v.material = i === k ? VE[1] : VE[0]; } }
      cu.visible = L - 24 - s < 90; cu.scale.setScalar(1 + .04 * Math.sin(t * 4));
      const da = Math.ceil((s + 1.4) / 2); for (let i = 0; i < NS; i++) { const q = (da + i) * 2, w = q > VIA - 14 && q < L - 26 ? .16 * (1 - ss(38, 50, q - s)) * (1 + .25 * Math.sin(t * 7 - q)) : 0; if (w > .001) { punto(q, P, D); const e = onda((q - VIA) / PASSO); sposta(P, D, e[0], e[1]); } M4.makeScale(w || 1e-4, w || 1e-4, w || 1e-4).setPosition(P); sc.setMatrixAt(i, M4); } sc.instanceMatrix.needsUpdate = true;
      if (detto < DETTI.length && s > DETTI[detto][0]) { const q = DETTI[detto++][1]; g.say('pet', q[n0 % q.length], 3000); } if (!mosso && t0 > 4.5) { mosso = 1; g.say('pet', 'Guidi tu! Di lato per girare, su per salire, giù per scendere.', 4200); }
      // il cuorone in fondo al giro: ci si passa dentro e il volo è finito; poi Bea plana dove vuole
      if (s > L - 70 && B.distanceTo(CU) < 3.1) { fine = 1; seq([72, 76, 79, 84], .09, .26); fx.burst(CU.x, CU.y, CU.z, 40, ['#ff9db3', '#ffd76a', '#ffffff'], 6, .5, 1.4, 1.5); H.joy = 1.4; S.n.volo = n0 + 1; const pr = presi, rec = S.n.anelli || 0; if (pr > rec) S.n.anelli = pr; const serve = Math.max(1, MINIMO - 9 * (giri.n || 0)); if (pr >= serve) { giri.n = 0; vinto(pr, F.length, rec); } else { giri.n = (giri.n || 0) + 1; perso(pr, Math.max(1, serve - 9)); } }
    } };
  const A = { begin() {
    ui.fade(); punto(0, B, D); hd = cy = Math.atan2(D.x, D.z); GEO.a ||= anello(); GEO.v ||= new T.CircleGeometry(1.98, 40); VE = [.13, .34].map(o => mat['v' + o] = new T.MeshBasicMaterial({ color: '#fff4cf', transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide })); GEO.c ||= cuorone(); GEO.l ||= new T.IcosahedronGeometry(1, 1);
    R = ANELLI.map(a => { const m = mo.mobile(GEO.a, luce(TINTA[a.n]), g.world); metti(m, a); m.visible = false; const v = new T.Mesh(GEO.v, VE[0]); v.renderOrder = 2; m.add(v); return { m, v, p: 0 }; }); cu = mo.mobile(GEO.c, luce('#ffffff'), g.world); metti(cu, { s: L - 24, x: 0, y: 0 }); CU.copy(cu.position); cu.material.emissiveIntensity = .12; cu.visible = false;
    sc = new T.InstancedMesh(GEO.l, mat.lucine = new T.MeshBasicMaterial({ color: '#fff1b8' }), NS); sc.frustumCulled = false; g.world.add(sc); mood.zitto = 1; g.tele = 1; g.ride = giro; document.body.classList.add('invola'); giro.update(0, g.t);
  }, stop() {
    mood.zitto = 0; document.body.classList.remove('invola'); for (const o of [...R.map(r => r.m), cu, sc]) o?.parent?.remove(o); sc?.dispose(); Object.values(mat).forEach(m => m.dispose()); if (g.ride === giro) g.ride = null; const rt = g.hero.root; rt.rotation.set(0, g.head, 0); g.yaw = cy + PI; g.pitch = .3; g.camT = .4;
g.p.set(B.x, B.y - .5, B.z); g.v.set(Math.sin(hd) * 6, 1.2, Math.cos(hd) * 6); g.ground = false; g.glide = 1; rt.position.copy(g.p);
  } };
  A.mira = () => { const q = k < F.length ? R[k]?.m.position : CU; return t0 > 3 && q && B.distanceTo(q) > 17 ? [q.x, q.y, q.z] : null; }; A.stato = () => ({ s, L, v, k, presi, fila, p: [B.x, B.y, B.z], hd, meta: (k < F.length ? R[k].m.position : CU).toArray() }); return A;
}
