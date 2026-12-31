// Il bagno: nel mare, nella Senna, alla spiaggia. Bea nuota a pelo d'acqua, la tartarughina le sta accanto, e per uscire basta andare verso riva.
import * as T from 'three';
import { U, clamp, lerp, ss } from './core.js';
import { H, bordo, dRiver, suIsola, FOCI } from './map.js';
import { onda, lungoCosta, MARE } from './acquamare.js';
import { sfx } from './audio.js';
import { LOOK0 } from './figure.js';
import { S } from './save.js';
import { aperto } from './crescendo.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, hypot, max, min } = Math, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const GIU = .385; // quanto sta sotto il pelo dell'acqua quando galleggia dritta
const SPR = ['#ffffff', '#dff7ff', '#b9ecff'], LONTANO = 34;
// che acqua c'è in quel punto: lv il pelo, f il fondo. null dove non c'è acqua
export function acqua(g, x, z) {
  const In = g.inside; if (In) return In.acqua ? In.acqua(x, z) : null;
  const pi = g.piscina?.acqua(x, z); if (pi) return pi; const b = bordo(x, z); if (b > 0) return dRiver(x, z) < 0 ? { lv: MARE, f: -3 } : null; if (suIsola(x, z)) return null;
  const f = H(x, z), sh = lungoCosta(x, z); if (f > MARE + .16) return null; return { lv: onda(x, z, U.uTime.value, sh), f, sh };
}
export const profonda = (g, p) => { const a = acqua(g, p.x, p.z); return a && a.lv - a.f > .74 ? a : null; };
// anelli che si allargano intorno a chi nuota, e la scia dietro
export class Anelli {
  constructor(scene, r = 2.6) {
    this.u = { uTime: U.uTime, uNight: U.uNight, uQ: { value: new T.Vector4(0, 0, 0, 0) }, uP: { value: new T.Vector3() } }; const n = 14, P = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) P.push((i / n * 2 - 1) * r, 0, (j / n * 2 - 1) * r); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; I.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I);
    this.o = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: `uniform vec4 uQ; uniform vec3 uP; varying vec2 vQ; void main() { vQ = position.xz; float c = cos( uP.x ), s = sin( uP.x ); vec3 p = vec3( position.x * c + position.z * s, 0.0, - position.x * s + position.z * c ); p.y = uP.y * p.x + uP.z * p.z + .035; gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 ); }`,
      fragmentShader: `uniform float uTime, uNight; uniform vec4 uQ; varying vec2 vQ; void main() { float d = length( vQ ), a = 0.0, v = uQ.y; float w = d * 5.2 - uTime * 3.4 + .5 * sin( atan( vQ.x, vQ.y ) * 3.0 + uTime ); a += smoothstep( .80, .98, sin( w ) ) * smoothstep( ${r.toFixed(2)}, .5, d ) * smoothstep( .16, .34, d ) * ( .62 - .34 * v );
      a = max( a, smoothstep( .10, .02, abs( d - .27 - .02 * sin( uTime * 2.6 ) ) ) * .75 );
      /* la scia: due baffi di schiuma che si aprono dietro */ float z = - vQ.y, k = abs( vQ.x ) - ( .10 + z * .42 ), g = smoothstep( .10 + z * .05, .0, abs( k ) ) * smoothstep( - .1, .3, z ) * smoothstep( ${r.toFixed(2)}, .8, z ); a = max( a, g * v * ( .55 + .45 * sin( z * 9.0 - uTime * 7.0 + vQ.x * 6.0 ) ) ); a = max( a, smoothstep( .30, .0, abs( vQ.x ) ) * smoothstep( .1, .5, z ) * smoothstep( 1.9, .5, z ) * v * .42 * ( .6 + .4 * sin( z * 13.0 - uTime * 9.0 + sin( vQ.x * 30.0 ) ) ) );
      if ( a * uQ.x < .004 ) discard; gl_FragColor = vec4( mix( vec3( 1.0 ), vec3( .66, .68, .96 ), uNight ), a * uQ.x ); }` })); this.o.renderOrder = 3; this.o.frustumCulled = false; this.o.visible = false; scene.add(this.o);
  }
  // k quanto si vede, v quanto corre, ry dove va
  posa(x, y, z, ry, k, v, liv) { this.o.visible = k > .01; if (!this.o.visible) return; this.o.position.set(x, y, z); this.u.uQ.value.set(k, v, 0, 0); const e = .6, f = liv || (() => y); this.u.uP.value.set(ry, clamp((f(x + e, z) - f(x - e, z)) / (2 * e), -.4, .4), clamp((f(x, z + e) - f(x, z - e)) / (2 * e), -.4, .4)); }
}
// il costume: lo indossa da sola quando entra in acqua, e torna ai suoi vestiti quando si allontana dalla riva
export const costume = () => ({ ...LOOK0, ...(S.look || {}), beret: false, testa: '', dorso: '', sciarpa: '', mare: S.look?.costume || 'corallo' });
export function vesti(g, mare) { const l = mare ? costume() : { ...LOOK0, ...(S.look || {}) }, h = g.hero; if ((h.abito || 'citta') === (mare ? 'mare' : 'citta') && (mare ? h.firma === JSON.stringify(l) : true)) return; h.cambia(mare ? 'mare' : 'citta', l); const p = g.p; for (let i = 0; i < 16; i++) { const a = Math.random() * TAU; g.fx.add(p.x + sin(a) * .35, p.y + .2 + Math.random() * .8, p.z + cos(a) * .35, sin(a) * .7, .6 + Math.random(), cos(a) * .7, ['#ffd76a', '#ffffff', '#ff9fc0'][i % 3], .16, .7, .6); } }
export function setup(g) { let via = 0; g.ups.push(dt => { const In = g.inside, h = g.hero; if (g.nuota) { if (h.abito !== 'mare') vesti(g, true); via = 0; } else if (In?.spiaggia || !In && g.p.y < -.06 && g.piscina?.vicina(-.2)) { if (h.abito !== 'mare') vesti(g, true); via = 0; } else if (h.abito === 'mare') { via += dt * (!In && g.piscina?.vicina(7) ? 0 : In || g.ride || g.cine ? 99 : bordo(g.p.x, g.p.z) > 3 ? 3 : bordo(g.p.x, g.p.z) > 0 ? 1 : .25); if (via > 3) vesti(g, false); } }); g.vesti = v => vesti(g, v); }
const spruzzo = (g, x, y, z, n, f = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (.5 + Math.random()) * 1.5 * f; g.fx.add(x + sin(a) * .2, y, z + cos(a) * .2, sin(a) * v, (1.4 + Math.random() * 2.2) * f, cos(a) * v, SPR[Math.random() * 3 | 0], .13 + Math.random() * .12, .5 + Math.random() * .4, 8); } };
export function entra(g, a) {
  const v = g.v, tuffo = v.y < -5; g.nuota = { t: 0, lv: a.lv, vy: tuffo ? v.y * .34 : v.y * .3, spinta: 0, k: 0, st: 0, m: 0 }; v.y = 0; g.ground = false; g.on = null; g.glide = 0; g.coy = 0; g.jb = 0; const p = g.p; if (tuffo) { sfx.splash(); spruzzo(g, p.x, a.lv, p.z, 26, 1.5); } else { sfx.guazza(); spruzzo(g, p.x, a.lv, p.z, 9, .8); }
  const pis = !g.inside && !!g.piscina?.acqua(p.x, p.z); if (pis) S.n.piscina = (S.n.piscina || 0) + 1; else S.n.nuota = (S.n.nuota || 0) + 1; g.emit('nuota', g.inside?.id || (pis ? 'piscina' : bordo(p.x, p.z) > 0 ? 'senna' : 'mare')); if (tuffo) g.emit('tuffo'); g.bagnata?.(true);
}
export function esci(g) { if (!g.nuota) return; g.nuota = null; g.anelli?.posa(0, 0, 0, 0, 0, 0); g.hero.nuota = 0; g.bagnata?.(false); }
// dove si può nuotare: non dentro la riva, non nell'isola di cioccolata se è ancora chiusa, non oltre il largo
function passa(g, x, z, lv) { if (g.C.top(x, z, lv - .2, .25, .02).h > lv + .10 && H1(g, x, z) > lv + .10) return false; if (!g.inside && z > 138 && !aperto('isola') && hypot(x + 66, z - 186) < 42.5) return false; return true; }
const H1 = (g, x, z) => g.inside ? g.inside.fondo?.(x, z) ?? -9 : bordo(x, z) < 0 && suIsola(x, z) ? 0 : H(x, z);
// un passo in acqua. Torna false quando Bea non nuota più
export function nuota(g, on, dt) {
  const N = g.nuota, p = g.p, v = g.v; N.t += dt; const [ix, iy] = on ? g.stick() : [0, 0], mag = min(1, hypot(ix, iy)), sy = sin(g.yaw), cy = cos(g.yaw), sp = 3.7 * (g.passo || 1), wx = (-sy * iy + cy * ix) * sp, wz = (-cy * iy - sy * ix) * sp, k = 1 - Math.exp(-dt * (mag > .1 ? 3.2 : 1.7)); v.x += (wx - v.x) * k; v.z += (wz - v.z) * k;
  const a = acqua(g, p.x, p.z); if (!a) { esci(g); g.ground = false; return true; } N.lv = a.lv;
  /* al largo la corrente riporta indietro */
  if (!g.inside && a.sh > LONTANO - 6) { const e = 2, gx = lungoCosta(p.x + e, p.z) - lungoCosta(p.x - e, p.z), gz = lungoCosta(p.x, p.z + e) - lungoCosta(p.x, p.z - e), l = hypot(gx, gz) || 1, f = ss(LONTANO - 6, LONTANO, a.sh), out = (v.x * gx + v.z * gz) / l; if (out > 0) { v.x -= gx / l * out * f; v.z -= gz / l * out * f; } v.x -= gx / l * f * 1.6 * dt * 3; v.z -= gz / l * f * 1.6 * dt * 3; if (f > .6 && !g._largo) { g._largo = 1; g.say('pet', 'Più al largo si va in volo, non a nuoto.'); } }
  /* si muove, e scivola lungo le rive */
  { const dx = v.x * dt, dz = v.z * dt, x0 = p.x, z0 = p.z; p.x += dx; p.z += dz; g.C.push(p, a.lv - .42, .30, .7, .25); let urto = hypot(p.x - x0 - dx, p.z - z0 - dz) > .004; if (!passa(g, p.x, p.z, a.lv)) { urto = true; const ok = (x, z) => passa(g, x, z, a.lv); if (ok(x0 + dx, z0)) { p.x = x0 + dx; p.z = z0; v.z *= .5; } else if (ok(x0, z0 + dz)) { p.x = x0; p.z = z0 + dz; v.x *= .5; } else { p.x = x0; p.z = z0; v.x *= .3; v.z *= .3; } }
    /* contro un molo o una banchina: dopo un attimo ci sale da sola */
    N.spinta = urto && mag > .4 ? N.spinta + dt : 0; if (N.spinta > .28 && on) { const h = Math.atan2(wx, wz); for (const d of [.7, 1.0, 1.35, 1.7]) { const x = p.x + sin(h) * d, z = p.z + cos(h) * d, t = g.C.top(x, z, a.lv + 1.7, .2, .04).h; if (t > a.lv + .05 && t < a.lv + 1.75 && !g.C.hit(x, t + .6, z, .24)) { salta(g, a.lv, Math.sqrt(2 * 24 * (t - a.lv + GIU + .42)), h, 2.6 + d); return true; } } } }
  /* galleggia */
  N.vy += ((a.lv - GIU - p.y) * 46 - N.vy * 7.5) * dt; p.y += N.vy * dt; g.ground = false; g.on = null; g.coy = 0; g.glide = 0;
  const f = g.C.top(p.x, p.z, a.lv + .1, .35, .06).h; if (a.lv - f < .66) { p.y = f; v.y = 0; v.x *= .8; v.z *= .8; esci(g); g.ground = true; sfx.guazza(); spruzzo(g, p.x, a.lv, p.z, 6, .6); return true; }
  if (g.jb > 0 && on) { g.jb = 0; salta(g, a.lv, 8.2, g.head, max(2.2, hypot(v.x, v.z) * 1.15)); return true; }
  /* il corpo, le bracciate, gli schizzi */
  const spd = hypot(v.x, v.z), h0 = g.head; if (spd > .35) g.head += dAng(g.head, Math.atan2(v.x, v.z)) * min(1, 5 * dt); const turn = dAng(h0, g.head) / max(dt, .001); g.spd = spd; g.air = 0; N.k = min(1, N.k + dt * 4); N.m = lerp(N.m, clamp(spd / 2.4), min(1, dt * 5)); const R = g.hero.root; R.position.copy(p); R.rotation.y = g.head; g.hero.nuota = N.k; g.hero.nm = N.m; g.hero.update(dt, spd, 0, clamp(turn, -3, 3));
  N.st += dt * (N.m > .2 ? .92 : .4); if (N.st > 1) { N.st -= 1; if (N.m > .2) { sfx.guazza(); for (const s of [-1, 1]) spruzzo(g, p.x + sin(g.head) * .45 + cos(g.head) * s * .42, a.lv, p.z + cos(g.head) * .45 - sin(g.head) * s * .42, 3, .55); } else if (Math.random() < .5) sfx.guazza(); }
  if (N.m > .5 && Math.random() < dt * 22) g.fx.add(p.x - sin(g.head) * .75 + (Math.random() - .5) * .3, a.lv + .03, p.z - cos(g.head) * .75 + (Math.random() - .5) * .3, (Math.random() - .5) * .8, .8 + Math.random() * .9, (Math.random() - .5) * .8, SPR[Math.random() * 3 | 0], .11, .45, 7);
  g.anelli ||= new Anelli(g.st.scene); if (g.anelli.o.parent !== g.st.scene) g.st.scene.add(g.anelli.o); g.anelli.posa(p.x + sin(g.head) * .30 * N.m, a.lv, p.z + cos(g.head) * .30 * N.m, g.head, N.k, N.m, (x, z) => acqua(g, x, z)?.lv ?? a.lv);
  if (on && mag > .15 && Math.abs(ix) > .1) g.yaw -= ix * dt * 1.0 * min(1, spd / 3); return true;
}
function salta(g, lv, vy, h, vo) { const v = g.v, p = g.p; esci(g); v.set(sin(h) * vo, vy, cos(h) * vo); g.head = h; g.ground = false; g.on = null; g.coy = 0; g.asciutto = .45; p.y = max(p.y, lv - .45); sfx.splash(); spruzzo(g, p.x, lv, p.z, 18, 1.15); g.hero.squash?.(); g.emit('balzo'); }
