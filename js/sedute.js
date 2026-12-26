// Sedersi: panchine, muretti, sdraio. Bea si accomoda, la tartarughina le si mette accanto, la telecamera gira piano.
import { clamp, lerp } from './core.js';
import { S } from './save.js';
import { sfx } from './audio.js';
const PI = Math.PI, TAU = PI * 2, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const PENSIERI = ['Che bello stare qui senza fare niente.', 'Se ascolti bene, la città canta piano.', 'Le nuvole oggi sembrano panna montata.', 'Restiamo ancora cinque minuti. O anche dieci.', 'Questo è uno di quei posti da ricordare.', 'Ho contato sette palloncini. Tu?', 'Mi piace quando ci fermiamo.', 'Secondo me quella nuvola è una balena. Ah no: è proprio una balena.'];
// un posto libero accanto al sedile dove rimettere i piedi: davanti, ai lati, dietro, o da dove si era partiti
export function posto(g, X, Z, y, ry, da) { const s = Math.sin(ry), c = Math.cos(ry), In = g.inside; for (const [a, b] of [[.72, 0], [.35, .72], [.35, -.72], [0, .80], [0, -.80], [-.80, 0]]) { const x = X + s * a + c * b, z = Z + c * a - s * b, q = { x, z }; if (In?.w && (Math.abs(x) > In.w / 2 - .32 || Math.abs(z) > In.d / 2 - .32)) continue; g.C.push(q, y); if (Math.hypot(q.x - x, q.z - z) > .06 || g.C.top(x, z, y + .1, .5, .2).h > y + .16) continue; return [x, z]; } return [da.x, da.z]; }
// q: { x, y, z, ry, h: altezza del sedile, lato, vista: da che parte guarda la telecamera }
export function siediti(g, q) {
  if (g.ride || g.act || g.cine) return; const h = q.h ?? .5, c = Math.cos(q.ry), s = Math.sin(q.ry), l = q.lato ?? -.28, X = q.x + c * l, Z = q.z - s * l, da = g.p.clone(), h0 = g.head; let t = 0, detto = 0; g.v.set(0, 0, 0); g.glide = 0; sfx.pop();
  const r = { label: 'Alzati', d: q.d || .92, pet: q.pet || { x: q.x - c * (l * -1 - .02) + c * .56, y: q.y + h + .02, z: q.z + s * (l * -1 - .02) - s * .56, ry: q.ry }, off() { g.ride = null; g.hero.siede = 0; { const [x, z] = posto(g, X, Z, q.y, q.ry, da); g.p.set(x, Math.max(da.y > q.y + .3 ? q.y : da.y, q.y), z); } g.head = q.ry; g.v.set(0, 0, 0); g.ground = true; sfx.pop(); },
    update(dt) { t += dt; const k = clamp(t / .45), e = k * k * (3 - 2 * k), R = g.hero.root; g.p.set(lerp(da.x, X, e), lerp(da.y, q.y + h, e) + Math.sin(k * PI) * .22, lerp(da.z, Z, e)); g.head = h0 + dAng(h0, q.ry) * e; g.hero.siede = clamp((t - .15) * 4); g.hero.mani = q.mani ?? -.55; R.position.copy(g.p); R.rotation.set(0, g.head, 0); g.hero.update(dt, 0, 0, 0); g.spd = 0; g.ground = true; if (g.camT <= 0) { g.yaw += dAng(g.yaw, q.yaw ?? q.ry + (q.vista ?? .62) + Math.sin(t * .09) * .55) * Math.min(1, dt * 1.1); g.pitch += ((q.alto ?? .16) - g.pitch) * Math.min(1, dt); } if (t > 5 && !detto) { detto = 1; const n = S.n.siede = (S.n.siede || 0) + 1; g.say('pet', q.frase || PENSIERI[n % PENSIERI.length]); g.emit('siede'); } if (Math.hypot(...(g.modal ? [0, 0] : g.stick())) > .6 && t > .7 || g.jb > 0 && t > .7) { g.jb = 0; r.off(1); } } };
  g.ride = r;
}
export const panchina = (g, q) => g.thing({ x: q.x + Math.sin(q.ry) * .55, z: q.z + Math.cos(q.ry) * .55, y: q.y, r: 1.15, icon: 'panca', label: q.label || 'Siediti', fn: () => siediti(g, q) });
