// Il volo della collina: un giro della città in volo. Bea va avanti da sola, il dito la sposta dentro gli anelli;
// ogni anello è una nota di «Au clair de la lune»: chi li prende tutti suona la canzone intera. Non si cade mai.
import * as T from 'three';
import { Geo, clamp, lerp, ss } from './core.js';
import { S } from './save.js';
import { sfx, note, seq, mood } from './audio.js';
const PI = Math.PI, TAU = PI * 2;
// la rotta: collina, tetti, Trocadéro, ponte, sotto la Torre, giostra, Senna, piramide, e di nuovo la collina
const PT = [[14, 17.6, -85.6], [14, 20.4, -76], [12, 21, -62], [2, 20.5, -50], [-14, 20, -46], [-32, 19.5, -48], [-50, 18.5, -46], [-64, 16, -38], [-73, 12, -24], [-74, 7.8, -9], [-69, 6, 4], [-66, 5.8, 18], [-66, 5.8, 32], [-66, 5.8, 46], [-66, 6.6, 60], [-59, 9, 72], [-45, 12, 75], [-31, 13.5, 66], [-18, 13.8, 53], [-6, 12.6, 39], [3, 9, 25], [8, 9, 10], [9, 13.5, -4], [9, 16.5, -20], [10, 17, -38], [13, 17.5, -54], [18, 20.5, -70], [21.8, 21, -79], [22.9, 19.8, -84.4], [22.7, 17.9, -87.3]];
const PASSO = 5.9, VIA = 28, LARGO = 3.4, SU = 2.1, GIU = 1.9, BOCCA = 1.98; export const MINIMO = 26;
// la canzone: [battito, nota]; quattro frasi A A B A da sedici battiti
const FA = [[0, 72], [1, 72], [2, 72], [3, 74], [4, 76], [6, 74], [8, 72], [9, 76], [10, 74], [11, 74], [12, 72]], FB = [[0, 74], [1, 74], [2, 74], [3, 74], [4, 69], [6, 69], [8, 74], [9, 72], [10, 71], [11, 69], [12, 67]];
const DO = [48, 60, 64, 67], SOL = [43, 59, 62, 67], RE = [50, 57, 66, 69], AA = { 0: DO, 4: DO, 6: SOL, 8: DO, 10: SOL, 12: DO }, AB = { 0: SOL, 4: RE, 6: RE, 8: SOL, 10: RE, 12: SOL };
// il nastro degli anelli, battito per battito: prima dritto, poi onde sempre più ampie, alla fine una spirale
const onda = b => { const f = clamp(b, -2, 62), w = f < 3 ? 0 : (f - 3) * .36 + Math.max(0, f - 30) * .10 + Math.max(0, f - 46) * .10, am = ss(2, 11, f), fi = 1 - ss(60.5, 63, b); return [am * lerp(2.5, 3.1, ss(12, 30, f)) * Math.sin(w) * fi, ss(10, 20, f) * lerp(.9, 1.55, ss(24, 48, f)) * Math.sin(f < 46 ? w * .62 + .8 : w + PI / 2 - (46 * .36 - 1.08 + 1.6) * .38 + .8 - PI / 2) * fi]; };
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
const DETTI = [[6, ['Ci sono io! Tu dimmi solo dove andare.', 'Seconda volta? Allora oggi acrobazie!', 'Cintura allacciata. Cioè: tieniti al guscio.']], [104, ['Guarda i tetti: sembrano biscotti.', 'Da quassù anche i camini salutano.']], [196, ['Sotto la Torre? Sotto la Torre!', 'Giù la testa! No, scherzavo. Ci passiamo.']], [292, ['Ciao, Senna!', 'Che bella la città tutta accesa.']], [372, ['Eccola, la nostra collina. Atterriamo piano piano.', 'Casa! Zampe pronte per l’atterraggio.']]];

export function volo(g, vinto, perso) {
  const mo = g.W.motore, { ui, fx } = g, L = lunga(), P = new T.Vector3(), D = new T.Vector3(), Q = new T.Vector3(), E = new T.Vector3(), O = new T.Vector3(), Z = new T.Vector3(), M4 = new T.Matrix4();
  const mat = {}, luce = c => mat[c] ||= new T.MeshStandardMaterial({ vertexColors: true, color: c, roughness: .32, emissive: c, emissiveIntensity: .42 });
  let R = [], cu = null, sc = null, s = 0, v = 0, x = 0, y = 0, vx = 0, vy = 0, k = 0, presi = 0, fila = 0, basso = 0, detto = 0, t0 = 0, mosso = 0, rollio = 0, fine = 0, apre = 0, vivo = 0, n0 = S.n.volo || 0, bat = 0;
  const NS = 26, metti = (m, a, b) => { punto(a.s, P, D); sposta(P, D, a.x, a.y); m.position.copy(P); m.rotation.set(-Math.asin(clamp(D.y, -.9, .9)) * .6, Math.atan2(D.x, D.z), 0, 'YXZ'); };
  const giro = { muto: 1, ovunque: 1, d: 1, largo: 0, pet: { x: 0, y: 0, z: 0, ry: 0 }, off() {},
    occhio(e) { const i = ss(0, 26, s), f = 1 - ss(L - 16, L, s), q = lerp(3.3, 4.7, i) - (1 - f) * .9; punto(s - q, E, Z); sposta(E, Z, x * .5, y * .45 + lerp(1.0, 1.55, i)); e.copy(E); },
    guarda() { punto(Math.min(L, s + 8), O, Z); sposta(O, Z, x * .8, y * .75 + lerp(-.2, .15, ss(0, 20, s))); if (s > L - 8) { punto(L, Q); O.y = lerp(O.y, Q.y + .2, .5); } return O; },
    update(dt, t) {
      if (g.modal) return; t0 += dt; const H = g.hero, F = ANELLI, ix = t0 > 1 ? g.stick() : [0, 0];
      // tre note, un saltello e via; alla fine si rallenta e si atterra accanto al cuore
      if (t0 < 1.15) { const c = Math.floor(t0 / .36) + 1; if (c > bat && c < 4) { bat = c; note([67, 71, 74][c - 1], .24, .5); } } else if (bat < 9) { bat = 9; sfx.jump(); sfx.whoosh(); g.hero.joy = 1.1; }
      const meta = t0 < 1.15 ? 0 : s > L - 24 ? lerp(2.4, 10.4, clamp((L - s) / 24)) : 10.4 + Math.min(fila, 12) * .17; v += (meta - v) * (1 - Math.exp(-dt * (s > L - 24 ? 3.4 : 1.9))); const s1 = Math.min(L, s + v * dt);
      // il dito sposta Bea; l'anello più vicino la chiama un poco a sé, se il dito non dice il contrario
      const a = F[k]; let tx = ix[0] * 5.4, ty = ix[1] * 3.9; if (ix[0] || ix[1]) { mosso = 1; vivo = .5; } else vivo -= dt;
      if (a) { const d = a.s - s, ex = a.x - x, ey = a.y - y, l = Math.hypot(ex, ey); if (vivo > 0 && d < 9 && l < 2.8) { const f = 1.9 * (1 - d / 11); if (ix[0] * ex >= -.15) tx += ex * f; if (ix[1] * ey >= -.15) ty += ey * f; } } else { tx = -x * 1.6; ty = -y * 1.6; }
      vx += (tx - vx) * (1 - Math.exp(-dt * 8)); vy += (ty - vy) * (1 - Math.exp(-dt * 8)); const am = ss(1, 14, s); x = clamp(x + vx * am * dt, -LARGO, LARGO); y = clamp(y + vy * am * dt, -GIU, SU);
      // le note
      while (basso < BASSI.length && BASSI[basso].s <= s1) { BASSI[basso++].c.forEach((n, i) => setTimeout(() => note(n, i ? .055 : .11, 1.7), i * 70)); }
      while (k < F.length && F[k].s <= s1) { const q = F[k], r = R[k]; k++; if (Math.hypot(q.x - x, q.y - y) < BOCCA) { presi++; fila++; r.p = 1; note(q.n, .34, 1.7); note(q.n - 12, .09, 1.2); fx.burst(r.m.position.x, r.m.position.y, r.m.position.z, 18, [TINTA[q.n], '#ffffff', '#ffe48a'], 5, .42, .8, 1.2); if (fila === 11 || fila === 22 || fila === 33) { ui.toast({ 11: 'Undici di fila!', 22: 'Ventidue! Che orecchio!', 33: 'Trentatré! È magia!' }[fila], 'nota'); H.joy = 1.2; } } else { fila = 0; r.p = -1; } A.show(`Anelli: ${presi} di ${F.length}`, presi / F.length); }
      s = s1; punto(s, P, D); sposta(P, D, x, y); const dir = Math.atan2(D.x, D.z), pro = ss(3, 13, s) * (1 - ss(L - 12, L - 2, s)), terra = 1.02 - .47 * pro, th = pro * 1.02 - Math.asin(clamp(D.y, -.9, .9)) * pro * .8;
      const cur = (() => { punto(Math.min(L, s + 5), O, Z); let d = Math.atan2(Z.x, Z.z) - dir; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return d; })(); rollio += (clamp(vx * .11 - cur * .7, -.75, .75) - rollio) * Math.min(1, dt * 6);
      const c = Math.cos(th), n = Math.sin(th), pw = Math.hypot(D.x, D.z) || 1, fxd = D.x / pw, fzd = D.z / pw; g.p.set(P.x - fxd * n * .55, P.y - (pro > .001 ? lerp(terra, c * .55, pro) : terra), P.z - fzd * n * .55); g.head = dir; g.v.set(0, 0, 0); g.glide = 0; g.spd = 0; g.ground = false;
      const rt = H.root; rt.position.copy(g.p); rt.rotation.set(th, dir, rollio * pro, 'YXZ'); H.update(dt, 0, clamp(pro * 1.2), 0); H.leg.forEach((l, i) => { l.rotation.x += Math.sin(t * 8 + i * PI) * .26 * pro; });
      // la tartarughina pilota dal guscio di Bea
      const al = lerp(.62, .47, pro), la = 1 - pro; Object.assign(giro.pet, { x: P.x + D.x * v / 26 + fzd * .72 * la + Math.sin(rollio) * fzd * .2 * pro, y: P.y + al * .62 * pro + la * (-terra + .52) + D.y * v / 26, z: P.z + D.z * v / 26 - fxd * .72 * la - Math.sin(rollio) * fxd * .2 * pro, ry: dir });
      giro.largo = clamp((v - 7) / 5.4) * 7 * pro; if (Math.random() < dt * 34 * pro) fx.add(g.p.x - fxd * .3 + (Math.random() - .5) * .5, P.y + (Math.random() - .5) * .4, g.p.z - fzd * .3 + (Math.random() - .5) * .5, D.x * 2, .3, D.z * 2, ['#ffd76a', '#ffb3cf', '#ffffff', '#bfe6ff'][Math.random() * 4 | 0], .26, 1.1, .5);
      // anelli e lucine: si vedono solo quelli che stanno per arrivare
      for (let i = 0; i < R.length; i++) { const r = R[i], d = F[i].s - s; if (r.p) { r.t = (r.t || 0) + dt; const q = r.p > 0 ? (r.t < .10 ? 1 + r.t * 3 : 1.3 * (1 - ss(.10, .34, r.t))) : 1 - ss(0, .3, r.t); r.m.visible = q > .02 && d > -9; r.m.scale.setScalar(Math.max(q, .01)); } else { const q = 1 - ss(50, 64, d); r.m.visible = q > .02; r.m.scale.setScalar(Math.max(.01, q * (i === k ? 1 + .05 * Math.sin(t * 9) : 1))); } }
      cu.visible = L - 24 - s < 90 && s < L - 21; cu.scale.setScalar((1 + .04 * Math.sin(t * 4)) * (1 - ss(L - 25, L - 21.5, s)) + .001); if (!apre && s > L - 24) { apre = 1; seq([72, 76, 79, 84], .09, .26); fx.burst(cu.position.x, cu.position.y, cu.position.z, 40, ['#ff9db3', '#ffd76a', '#ffffff'], 6, .5, 1.4, 1.5); H.joy = 1.4; }
      const da = Math.ceil((s + 1.4) / 2); for (let i = 0; i < NS; i++) { const q = (da + i) * 2, w = q > VIA - 14 && q < L - 26 ? .16 * (1 - ss(38, 50, q - s)) * (1 + .25 * Math.sin(t * 7 - q)) : 0; if (w > .001) { punto(q, P, D); const e = onda((q - VIA) / PASSO); sposta(P, D, e[0], e[1]); } M4.makeScale(w || 1e-4, w || 1e-4, w || 1e-4).setPosition(P); sc.setMatrixAt(i, M4); } sc.instanceMatrix.needsUpdate = true;
      if (detto < DETTI.length && s > DETTI[detto][0]) { const q = DETTI[detto++][1]; g.say('pet', q[n0 % q.length], 3000); } if (!mosso && s > 62 && s < 90) { mosso = 1; g.say('pet', 'Appoggia il dito e spostalo: vado dove vuoi tu!', 3600); }
      if (s >= L - .05 || (s > L - 1.2 && v < 2.6)) { fine = 1; sfx.land(); S.n.volo = n0 + 1; const pr = presi, rec = S.n.anelli || 0; if (pr > rec) S.n.anelli = pr; const serve = Math.max(1, MINIMO - 9 * (giri.n || 0)); if (pr >= serve) { giri.n = 0; vinto(pr, F.length, rec); } else { giri.n = (giri.n || 0) + 1; perso(pr, Math.max(1, serve - 9)); } }
    } };
  const A = { begin() {
    ui.fade(); GEO.a ||= anello(); GEO.c ||= cuorone(); GEO.l ||= new T.IcosahedronGeometry(1, 1);
    R = ANELLI.map(a => { const m = mo.mobile(GEO.a, luce(TINTA[a.n]), g.world); metti(m, a); m.visible = false; return { m, p: 0 }; }); cu = mo.mobile(GEO.c, luce('#ffffff'), g.world); metti(cu, { s: L - 24, x: 0, y: 0 }); cu.material.emissiveIntensity = .12; cu.visible = false;
    sc = new T.InstancedMesh(GEO.l, mat.lucine = new T.MeshBasicMaterial({ color: '#fff1b8' }), NS); sc.frustumCulled = false; g.world.add(sc); mood.zitto = 1; g.tele = 1; g.ride = giro; document.body.classList.add('invola'); giro.update(0, g.t);
  }, stop() {
    mood.zitto = 0; document.body.classList.remove('invola'); for (const o of [...R.map(r => r.m), cu, sc]) o?.parent?.remove(o); sc?.dispose(); Object.values(mat).forEach(m => m.dispose()); if (g.ride === giro) g.ride = null; const rt = g.hero.root; rt.rotation.set(0, g.head, 0); g.yaw = g.head + PI; g.pitch = .3; g.camT = .4;
    if (fine) { g.p.y = g.C.top(g.p.x, g.p.z, g.p.y + 1, .4).h; g.v.set(0, 0, 0); g.ground = true; } else { punto(s, P, D); g.v.set(D.x * 6, 1.5, D.z * 6); g.ground = false; g.glide = 1; } rt.position.copy(g.p);
  } };
  A.stato = () => ({ s, L, v, x, y, k, presi, fila }); return A;
}
