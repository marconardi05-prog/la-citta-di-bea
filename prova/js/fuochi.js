// Fuochi d'artificio disegnati dalla scheda grafica: ogni scoppio è fatto di raggi, ogni raggio ha la sua scia che si accorcia mentre rallenta.
import * as T from 'three';
import { U } from './core.js';
const { sin, cos, sqrt, PI, floor, random } = Math, TAU = PI * 2, SL = 10, RA = 90, CO = 7, N = SL * RA * CO;
const sfera = i => { const u = 1 - 2 * (i + .5) / RA, a = i * 2.39996, w = sqrt(1 - u * u); return [w * cos(a), u, w * sin(a)]; }, crudo = h => new T.Color().setHex(parseInt(h.slice(1), 16), T.LinearSRGBColorSpace);
// le forme: dove va ogni raggio (h = la direzione che chi guarda vede come orizzontale)
export const FORME = {
  palla: i => sfera(i).map(v => v * (i % 3 ? 1 : .5)),
  cuore: (i, h) => { const u = i / RA * TAU, q = sin(u) ** 3, y = (13 * cos(u) - 5 * cos(2 * u) - 2 * cos(3 * u) - cos(4 * u)) / 16; return [cos(h) * q, y, -sin(h) * q]; },
  stella: (i, h) => { const u = i / RA * 10, k = floor(u), f = u - k, P = j => { const r = j % 2 ? .46 : 1.05, a = j / 10 * TAU; return [sin(a) * r, cos(a) * r]; }, a = P(k), b = P(k + 1), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; return [cos(h) * x, y, -sin(h) * x]; },
  anello: (i, h) => { if (i % 3 === 0) return sfera(i).map(v => v * .42); const a = i / RA * TAU, x = cos(a), z = sin(a); return [cos(h) * x + sin(h) * z, .34 * x + .22 * z, -sin(h) * x + cos(h) * z]; },
  salice: i => { const q = sfera(i); return [q[0] * .9, q[1] * .55 + .5, q[2] * .9]; } };
export class Fuochi {
  constructor(scene, W) {
    const g = this.g = new T.BufferGeometry(), D = this.D = new Float32Array(N * 3), Q = new Float32Array(N * 3); for (let s = 0, k = 0; s < SL; s++) for (let i = 0; i < RA; i++) { const r = random(); for (let j = 0; j < CO; j++, k++) { Q[k * 3] = s; Q[k * 3 + 1] = j; Q[k * 3 + 2] = i ? r : -1; } }
    this.a = new T.BufferAttribute(D, 3).setUsage(T.DynamicDrawUsage); g.setAttribute('position', this.a); g.setAttribute('aQ', new T.BufferAttribute(Q, 3)); const v4 = () => Array.from({ length: SL }, () => new T.Vector4(0, 0, 0, -99)), c3 = () => Array.from({ length: SL }, () => new T.Color());
    this.u = { uTime: U.uTime, uPx: { value: 1 }, uC: { value: v4() }, uP: { value: v4() }, uA: { value: c3() }, uB: { value: c3() } }; this.i = 0; this.fine = 0;
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: this.u, vertexShader: `attribute vec3 aQ; uniform float uTime, uPx; uniform vec4 uC[${SL}], uP[${SL}]; uniform vec3 uA[${SL}], uB[${SL}]; varying vec4 vC; varying float vH;
      void main() { int i = int( aQ.x + .5 ); vec4 c = uC[ i ], q = uP[ i ]; float t0 = uTime - c.w, r = max( aQ.z, 0.0 ), L = q.y * ( .78 + .44 * r ); gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); gl_PointSize = 0.0; vC = vec4( 0.0 ); vH = 0.0;
        if ( aQ.z < 0.0 ) { if ( t0 >= 0.0 && t0 < .45 && aQ.y < .5 ) { vec4 mv = viewMatrix * vec4( c.xyz, 1.0 ); float k = 1.0 - t0 / .45; gl_Position = projectionMatrix * mv; gl_PointSize = min( 420.0, uPx * q.x * 1.5 * ( 1.4 - k * .4 ) / - mv.z ); vC = vec4( mix( uA[ i ], vec3( 1.0 ), .55 ), k * k * .42 ); } return; }
        float t = t0 - aQ.y * .052; if ( t < 0.0 || t > L ) return; float e = 1.0 - exp( - 2.7 * t ); vec3 p = c.xyz + position * q.x * e * ( .94 + .12 * r ); p.y -= q.z * t * t;
        float w = 1.0 - aQ.y / ${CO.toFixed(1)}, f = smoothstep( 0.0, .42, 1.0 - t / L ), tw = mix( 1.0, .25 + .75 * step( .45, fract( t * 7.0 + r * 9.0 ) ), smoothstep( .45, .75, t / L ) * q.w );
        vec4 mv = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * ( .22 + .58 * w ) * ( .75 + .25 * f ) / - mv.z; vH = aQ.y < .5 ? 1.0 - smoothstep( .5, 1.8, t ) * .55 : 0.0; vC = vec4( mix( mix( vec3( 1.0 ), uA[ i ], smoothstep( 0.0, .16, t ) ), uB[ i ], smoothstep( .6, 1.5, t ) ), f * tw * ( .20 + .80 * w ) ); }`,
      fragmentShader: 'varying vec4 vC; varying float vH; void main() { float d = length( gl_PointCoord - .5 ) * 2.0; gl_FragColor = vec4( mix( vC.rgb, vec3( 1.0 ), vH * smoothstep( .50, .05, d ) ), vC.a * smoothstep( 1.0, .22, d ) ); }' });
    (W.px ||= []).push(m); this.o = new T.Points(g, m); this.o.frustumCulled = false; this.o.visible = false; this.o.renderOrder = 7; scene.add(this.o);
  }
  // k: la forma; a, b: i colori all'inizio e alla fine; r: quanto si apre
  scoppia(x, y, z, k, a, b, { r = 8, vita = k === 'salice' ? 3.4 : k === 'cuore' || k === 'stella' ? 2.7 : 2.3, peso = k === 'salice' ? 1.15 : .42, h = 0 } = {}) {
    const s = this.i, F = FORME[k] || FORME.palla, D = this.D; this.i = (s + 1) % SL; for (let i = 0, o = s * RA * CO * 3; i < RA; i++) { const q = F(i, h); for (let j = 0; j < CO; j++) { D[o++] = q[0]; D[o++] = q[1]; D[o++] = q[2]; } }
    this.a.addUpdateRange?.(s * RA * CO * 3, RA * CO * 3); this.a.needsUpdate = true; const u = this.u; u.uC.value[s].set(x, y, z, U.uTime.value); u.uP.value[s].set(r, vita, peso, k === 'cuore' || k === 'stella' ? .4 : 1); u.uA.value[s].copy(crudo(a)); u.uB.value[s].copy(crudo(b)); this.o.visible = true; this.fine = U.uTime.value + vita * 1.3 + .4;
  }
  update() { if (this.o.visible && U.uTime.value > this.fine) this.o.visible = false; }
}
