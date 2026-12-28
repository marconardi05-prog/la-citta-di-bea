// Il cielo di Bea: di notte parte vuoto, e ogni cosa che fa ci rimette una stella. Mille in tutto, e venti figure che si accendono man mano.
import * as T from 'three';
import { U } from './core.js';
import { COST } from './giochi4.js';
const PI = Math.PI, { sin, cos } = Math, R = PI / 180;
// le figure che si vedono solo da questa città: spezzate da percorrere con gli occhi
const NOSTRE = {
  Cuore: [[[0, -.9], [-.75, -.15], [-.8, .4], [-.42, .72], [0, .38], [.42, .72], [.8, .4], [.75, -.15], [0, -.9]]],
  Tartarughina: [[[-.70, -.14], [-.50, .34], [-.02, .56], [.44, .34], [.60, -.14], [-.70, -.14]], [[.60, -.14], [.74, .26], [1.06, .24], [1.02, -.08], [.60, -.14]], [[-.42, -.14], [-.44, -.46]], [[.34, -.14], [.34, -.46]]],
  Croissant: [[[-1, -.38], [-.82, .12], [-.42, .48], [.1, .58], [.58, .40], [.92, .02], [1.02, -.42], [.62, -.12], [.18, .04], [-.28, 0], [-.66, -.18], [-1, -.38]], [[-.42, .48], [-.28, 0]], [[.1, .58], [.18, .04]], [[.58, .4], [.62, -.12]]],
  Gatto: [[[-.62, .82], [-.70, -.05], [-.42, -.55], [0, -.72], [.42, -.55], [.70, -.05], [.62, .82], [.26, .46], [-.26, .46], [-.62, .82]]],
  Nota: [[[-.42, -.62], [-.42, .62], [.52, .86], [.52, -.36]], [[-.42, -.62], [-.72, -.74], [-.66, -.42], [-.42, -.62]], [[.52, -.36], [.22, -.48], [.28, -.16], [.52, -.36]]],
  Mongolfiera: [[[-.16, -.72], [-.62, .02], [-.56, .56], [0, .92], [.56, .56], [.62, .02], [.16, -.72], [-.16, -.72]], [[-.16, -.72], [-.14, -1.02], [.14, -1.02], [.16, -.72]]],
  Fiore: [[[0, .1], [-.2, .62], [0, .92], [.2, .62], [0, .1], [.56, .32], [.86, .06], [.5, -.12], [0, .1], [.3, -.42], [0, -.62], [-.3, -.42], [0, .1], [-.5, -.12], [-.86, .06], [-.56, .32], [0, .1]]],
  Corona: [[[-.8, -.5], [-.9, .42], [-.42, -.02], [0, .66], [.42, -.02], [.9, .42], [.8, -.5], [-.8, -.5]]],
};
// dove stanno, in ordine di accensione: nome, gradi attorno (0 = sud, 90 = est), gradi in su, grandezza. La Luna è a 140, 27: le si lascia posto
export const POSTI = [['Tartarughina', -70, 25, 7.5], ['Cuore', -16, 27, 7], ['Croissant', 26, 24, 7.5], ['Grande Carro', 178, 34, 9], ['Fiore', 64, 22, 6.5], ['Gatto', -112, 24, 7], ['Cassiopea', 98, 39, 7.5], ['Nota', 46, 45, 6], ['Orione', 206, 22, 9], ['Mongolfiera', -42, 44, 7], ['Cigno', -92, 47, 8], ['Lira', 4, 47, 5], ['Corona', 83, 18, 5.5], ['Leone', -152, 44, 8.5], ['Delfino', 172, 14, 5], ['Pegaso', -130, 66, 9], ['Corona Boreale', 60, 66, 7], ['Gemelli', 128, 58, 8], ['Tartaruga', -20, 70, 7], ['Cuore ', 158, 76, 7]];
// quante stelle devono esserci perché ogni figura sia intera
export const TAPPE = [10, 25, 45, 70, 100, 135, 175, 220, 270, 325, 385, 450, 515, 580, 645, 710, 775, 840, 905, 970];
export const NOMI = POSTI.map(p => p[0].trim() === 'Cuore' && p[0] !== 'Cuore' ? 'Cuore grande' : p[0]);
const dir = (az, el) => [sin(az * R) * cos(el * R), sin(el * R), cos(az * R) * cos(el * R)];
function figura([nome, az, el, s]) {
  const q = NOSTRE[nome], P = [], E = [], chi = (x, y) => { let i = P.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < .01); if (i < 0) i = P.push([x, y]) - 1; return i; };
  if (q) for (const l of q) for (let i = 0; i < l.length; i++) { const a = chi(...l[i]); if (i) E.push([chi(...l[i - 1]), a]); } else { const c = COST.find(o => o.n === nome.trim()); for (const p of c.P) P.push([p[0], -p[1]]); E.push(...c.E); }
  const su = ([x, y]) => dir(az - x * s / cos(el * R), el + y * s); return { P: P.map(su), E };
}
// l'elenco intero, sempre lo stesso: prima un po' di stelle sparse, poi una figura, e così via
function mille() {
  let seme = 7; const r = () => (seme = seme * 16807 % 2147483647) / 2147483647, F = POSTI.map(figura), pos = [], for_ = [], linee = [], tappa = [], occ = [];
  for (const f of F) for (const p of f.P) occ.push(p); const M = dir(140, 25), dd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sparsa = () => { for (let k = 0; k < 60; k++) { const p = dir(r() * 360, 7 + 78 * Math.pow(r(), 1.35)); if (dd(p, M) > .965 || occ.some(q => dd(p, q) > .99985)) continue; occ.push(p); return p; } return dir(r() * 360, 20 + r() * 60); };
  F.forEach((f, i) => { while (pos.length + f.P.length < TAPPE[i]) { pos.push(sparsa()); for_.push(.42 + .5 * r() * r()); } const i0 = pos.length; for (const p of f.P) { pos.push(p); for_.push(1 + .25 * r()); } for (const [a, b] of f.E) linee.push(pos[i0 + a], pos[i0 + b]); tappa.push(linee.length); }); while (pos.length < 1000) { pos.push(sparsa()); for_.push(.42 + .5 * r() * r()); } return { pos, for_, linee, tappa };
}
const VERT = 'vec4 p = projectionMatrix * mat4( mat3( viewMatrix ) ) * vec4( position, 1.0 ); gl_Position = p.xyww;';
export class Cielo {
  constructor(scene, cielo) {
    // il cielo di prima aveva stelle dipinte: adesso ci sono solo quelle vere
    if (cielo) { const m = cielo.material, a = '( .04 + 1.16 * uNight )'; if (m.fragmentShader.includes(a)) { m.fragmentShader = m.fragmentShader.replace(a, '0.0'); m.needsUpdate = true; } }
    const D = this.D = mille(), g = new T.BufferGeometry(), a = new Float32Array(1000 * 2); D.for_.forEach((f, i) => { a[i * 2] = f; a[i * 2 + 1] = (i * .618) % 1; }); g.setAttribute('position', new T.BufferAttribute(new Float32Array(D.pos.flat()), 3)); g.setAttribute('aS', new T.BufferAttribute(a, 2));
    const m = new T.ShaderMaterial({ uniforms: { ...U, uPx: { value: 1 }, uNuova: { value: 9999 } }, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, vertexShader: `attribute vec2 aS; varying float vA; varying float vC; uniform float uTime, uNight, uPx; void main() { ${VERT} float tw = .80 + .20 * sin( uTime * ( .8 + aS.y * 2.4 ) + aS.y * 40.0 ); vA = tw * smoothstep( .25, .85, uNight ) * smoothstep( .02, .16, position.y ) * min( 1.0, .30 + aS.x * .75 ); vC = aS.y; gl_PointSize = uPx * ( 5.0 + 19.0 * aS.x ); }`, fragmentShader: 'varying float vA; varying float vC; void main() { vec2 q = gl_PointCoord - .5; float d = length( q ) * 2.0; float n = pow( max( 0.0, 1.0 - d * 2.7 ), .8 ), h = pow( max( 0.0, 1.0 - d ), 3.2 ) * .42, r = max( 0.0, 1.0 - d * 1.1 ) * ( .0022 / ( .0022 + q.x * q.x ) + .0022 / ( .0022 + q.y * q.y ) ) * .16; vec3 c = mix( vec3( 1.0, .90, .68 ), vec3( .86, .90, 1.0 ), step( .7, vC ) ); gl_FragColor = vec4( ( vec3( 1.0, .98, .93 ) * n + c * ( h + r ) ) * vA, 1.0 );\n#include <colorspace_fragment>\n }' });
    this.m = m; this.o = new T.Points(g, m); const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(D.linee.flat()), 3)); this.l = new T.LineSegments(lg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, vertexShader: `varying float vA; uniform float uNight; void main() { ${VERT} vA = smoothstep( .35, .9, uNight ); }`, fragmentShader: 'varying float vA; void main() { gl_FragColor = vec4( vec3( 1.0, .86, .58 ) * .34 * vA, 1.0 );\n#include <colorspace_fragment>\n }' }));
    for (const o of [this.o, this.l]) { o.frustumCulled = false; o.renderOrder = -9; scene.add(o); } this.n = -1; this.metti(0);
  }
  // quante se ne vedono: le figure intere hanno anche le loro righe
  metti(n) { n = Math.max(0, Math.min(1000, n)); if (n === this.n) return; this.n = n; this.o.geometry.setDrawRange(0, n); let k = 0; while (k < TAPPE.length && TAPPE[k] <= n) k++; this.k = k; this.l.geometry.setDrawRange(0, k ? this.D.tappa[k - 1] : 0); }
  // si guarda solo di notte: di giorno non costa niente
  passo(alto, dpr) { const v = U.uNight.value > .25; this.o.visible = v && this.n > 0; this.l.visible = v && this.k > 0; this.m.uniforms.uPx.value = alto / 390 * dpr * .92; }
  // verso dove guardare per vedere la stella i, o la figura k
  verso(i) { return this.D.pos[Math.max(0, Math.min(999, i))]; }
  figura(k) { const [, az, el] = POSTI[k]; return dir(az, el); }
}
