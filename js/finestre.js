// Affacciarsi: da ogni finestra della casa di Bea lo sguardo esce appena fuori dal davanzale, e si vede la città vera com'è in quel momento. Il dito muove lo sguardo.
import * as T from 'three';
import { U, clamp, lerp, ss } from './core.js';
import { inMondo } from './villa.js';
import { MURO, SCALA } from './pianta.js';
import { S, save } from './save.js';
import { sfx } from './audio.js';
const { sin, cos, PI, hypot, abs, max, atan2 } = Math, TAU = PI * 2, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const GIORNO = ['Da qui si sente il mare.', 'Guarda, passa gente. Faccio ciao con la pinna.', 'La città vista da casa è ancora più bella.'], NOTTE = ['Quante luci. Contiamole piano.', 'Di notte la città parla sottovoce.', 'Resto sveglia ancora un pochino, va bene?'];
export function setup(g) {
  const casa = () => g.casa, p = g.p, V = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(); let mie = [], fatta = null;
  // le finestre vicine della stessa stanza (la torretta, il bovindo) hanno un pulsante solo, che sceglie quella più vicina a lei
  function trova(c) {
    const L = []; for (const q of c.piani) if (q) for (const m of q.M) { if (!m.fuori || m.aria || m.vetro) continue; for (const a of m.ap) { if (a.k !== 'fin') continue; const x = m.m[0] + m.u[0] * a.u, z = m.m[1] + m.u[1] * a.u, s = m.st[0]; /* sopra i gradini non ci si affaccia */ if (q.p === 0 && c.f >= SCALA.f && z < SCALA.z1 && x > SCALA.x1 - .4 && x < SCALA.x0 + .4) continue; /* se subito fuori c'è un muro o una pianta, da lì non si vede niente */ { const [X, Z] = inMondo(x + m.n[0] * (MURO / 2 + .30), z + m.n[1] * (MURO / 2 + .30)); if (c.C.hit(X, (q.p ? 2.80 : 0) + 1.35, Z, .08)) continue; } L.push({ x, z, n: m.n, w: a.w, y: q.p ? 2.80 : 0, alto: a.y + a.h, giu: a.y, p: q.p, s: s?.id }); } }
    return L;
  }
  function lega(c) {
    const C = mie.filter(q => c.things.includes(q)); for (const q of C) c.things.splice(c.things.indexOf(q), 1); mie = [];
    const G = []; for (const f of trova(c)) { const q = G.find(q => q[0].s === f.s && q[0].p === f.p && q.some(e => hypot(e.x - f.x, e.z - f.z) < 1.3)); if (q) q.push(f); else G.push([f]); }
    for (const L of G) { const sta = f => inMondo(f.x - f.n[0] * (MURO / 2 + .52), f.z - f.n[1] * (MURO / 2 + .52)), vicina = () => { if (L.length === 1) return L[0]; let b = L[0], d = 1e9; for (const f of L) { const [X, Z] = sta(f), e = hypot(X - p.x, Z - p.z); if (e < d) { d = e; b = f; } } return b; };
      const o = { y: L[0].y, r: .85, pr: -.25, icon: 'occhio', label: 'Affacciati', when: () => !g.ride && !g.cine && !c.aperta && abs(p.y - L[0].y) < 1, fn: () => affaccia(vicina()) }; Object.defineProperties(o, { x: { get: () => sta(vicina())[0], enumerable: true }, z: { get: () => sta(vicina())[1], enumerable: true } }); mie.push(o); c.things.push(o); }
  }
  function affaccia(f) {
    const [nx, nz] = (() => { const [a, b] = inMondo(f.x + f.n[0], f.z + f.n[1]), [c, d] = inMondo(f.x, f.z); return [a - c, b - d]; })(), [X, Z] = inMondo(f.x, f.z), h0 = atan2(nx, nz), lx = cos(h0), lz = -sin(h0), off = f.w * .25, y = f.y + clamp(f.giu + .62, 1.18, f.alto - .22), da = p.clone(), hd = g.head, [sx, sz] = [X - nx * (MURO / 2 + .46), Z - nz * (MURO / 2 + .46)], libera = !g.C.hit(sx, p.y + .5, sz, .2), DUR = 1.5;
    const P0 = g.cam.position.clone(), D0 = g.cam.getWorldDirection(new T.Vector3()), W = new T.Vector3(X - nx * .75 + lx * off, y + .08, Z - nz * .75 + lz * off), E = new T.Vector3(X + nx * (MURO / 2 + .30) + lx * off, y, Z + nz * (MURO / 2 + .30) + lz * off); /* da ogni lato si gira fin dove non c'è una pianta attaccata al naso */ const lim = s => { for (let a = .15; a <= 1.2; a += .15) for (const d of [.5, .9, 1.3]) if (g.W.solids.near(E.x, E.z).some(o => o.r != null && o.r < 1.1 && o.y1 > y - .5 && o.y0 < y + .5 && hypot(E.x + sin(h0 + s * a) * d - o.x, E.z + cos(h0 + s * a) * d - o.z) < o.r + .22)) return max(.12, a - .62); return 1.2; }, su = lim(1), giu = lim(-1); let t = 0; g.v.set(0, 0, 0); g.petGo = null; sfx.maniglia?.(); setTimeout(() => sfx.velluto?.(), 380); g.yaw = h0 - PI; g.pitch = .22; g.camT = 0;
    const notte = U.uNight.value > .45, L = notte ? NOTTE : GIORNO, k = notte ? 'finn' : 'fing', i = S.n[k] = (S.n[k] || 0) + 1; save(); if (i <= 3) setTimeout(() => g.ride === R && g.say('pet', L[i - 1], 3000), 1900);
    const R = g.ride = { label: 'Rientra', icon: 'porta', pet: { x: X + nx * 2.4 - lx * .95, y: y - .30, z: Z + nz * 2.4 - lz * .95, ry: h0 + PI - .4 }, largo: 4,
      off() { g.ride = null; g.pitch = .22; g.yaw = g.head + PI; g.tele = 1; },
      update(dt) { t += dt; const e = libera ? ss(0, .7, t) : 0; p.set(lerp(da.x, sx, e), da.y, lerp(da.z, sz, e)); g.head = hd + dAng(hd, h0) * ss(0, .6, t); const B = g.hero.root; B.position.copy(p); B.rotation.set(0, g.head, 0); g.spd = 0; g.ground = true; g.hero.update(dt, e > 0 && e < 1 ? 1.6 : 0, 0, 0); /* si guarda a destra, a sinistra, in su e in giù: non dentro il muro */ const d = dAng(h0, g.yaw + PI); if (d > su || d < -giu) g.yaw = h0 - PI + clamp(d, -giu, su); },
      occhio(e) { const s = ss(0, DUR, t); A.lerpVectors(P0, W, s); B.lerpVectors(W, E, s); e.lerpVectors(A, B, s); /* lo sguardo si sporge un poco verso dove guarda */ const d = clamp(dAng(h0, g.yaw + PI) / 1.2, -1, 1); e.x += lx * d * .14 * s; e.z += lz * d * .14 * s; V.copy(e); },
      guarda() { const h = g.yaw + PI, q = g.pitch - .22, v = q < 0 ? -q / .64 * 1.1 : -q / 1.03 * .95 - .05, s = ss(0, DUR * .8, t); D.set(sin(h) * cos(v), sin(v), cos(h) * cos(v)).lerp(D0, 1 - s).normalize(); return V.clone().add(D); } };
  }
  g.ups.push(() => { const c = casa(); if (!c || g.inside !== c || g.ride) return; if (fatta !== c.f || mie.length && !c.things.includes(mie[0])) { fatta = c.f; lega(c); } });
}
