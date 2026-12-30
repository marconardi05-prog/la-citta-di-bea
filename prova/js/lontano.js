// Quello che si vede in fondo al mare: dalla città l'isola delle Maldive, dalle Maldive la città con la sua Torre. Un pezzo solo ciascuna, leggerissimo.
import * as T from 'three';
import { U, RESA, Geo, col, mixc, rng, ss, clamp } from './core.js';
import { alt, norma, COLLE, AX, AZ } from './mare.js';
import { tuboV } from './spiaggia.js';
const { sin, cos, hypot, max, min, PI } = Math, TAU = PI * 2;

// una palma da lontano: tronco e sette foglie
function palma(G, x, y, z, h, verso, r) {
  const a = sin(verso), b = cos(verso), p = t => [x + a * h * .28 * t * t, y + h * t, z + b * h * .28 * t * t]; tuboV(G, [p(0), p(.35), p(.7), p(1)], [.26, .20, .17, .15].map(q => q * h / 5), ['#b98350', '#c99a63'], 6); const [X, Y, Z] = p(1);
  for (let k = 0; k < 8; k++) { const q = k / 8 * TAU + r() * .4, L = h * (.40 + r() * .10), dx = sin(q), dz = cos(q), su = .34 - (k % 3) * .16, f = t => [X + dx * L * t, Y + L * (su * t - (su + .62) * t * t), Z + dz * L * t], c = ['#2f9e4a', '#46b552', '#5cc65a'][k % 3];
    for (let i = 0; i < 4; i++) { const t0 = i / 4, t1 = (i + 1) / 4, w0 = L * .20 * sin(PI * (.12 + .85 * t0)), w1 = L * .20 * sin(PI * (.12 + .85 * t1)) * (i === 3 ? .1 : 1), A = f(t0), B = f(t1); for (const s of [-1, 1]) { const P = [A[0] + dz * s * w0, A[1] - w0 * .45, A[2] - dx * s * w0], Q = [B[0] + dz * s * w1, B[1] - w1 * .45, B[2] - dx * s * w1]; s > 0 ? G.quad(A, P, Q, B, c, [.9, 1.12, 1.12, .95]) : G.quad(B, Q, P, A, c, [.95, 1.12, 1.12, .9]); } } }
}
// una griglia a raggiera che segue la riva
function terra(G, n, m, riva, y, n3, tinta) {
  const L = [], C = c => typeof c === 'string' ? col(c) : c; for (let j = 0; j <= m; j++) { const t = (j / m) ** .8, R = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, [x, z] = riva(a, t), q = y(x, z, t); R.push(G.v(x, q, z, ...n3(x, z, t), C(tinta(x, q, z, t)))); } L.push(R); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) G.I.push(L[j][i], L[j + 1][i], L[j + 1][i + 1], L[j][i], L[j + 1][i + 1], L[j][i + 1]);
}

// ---------------------------------------------------------------- l'isola: la stessa forma di quella vera
export function isoletta() {
  const G = new Geo(), r = rng(11), S = col('#ffe2a6'), S2 = col('#ffd38c'), V = col('#8fd65c'), V2 = col('#5fbf4e'), orlo = a => 1 + .075 * sin(a * 3 + .7) + .045 * sin(a * 5 + 2.1);
  terra(G, 44, 11, (a, t) => { const k = orlo(a) * t * 1.10; return [sin(a) * AX * k, cos(a) * AZ * k]; }, (x, z) => max(alt(x, z), -.5), (x, z) => norma(x, z, .5), (x, y, z, t) => { const d = hypot((x - COLLE.x) / COLLE.r, (z - COLLE.z) / (COLLE.r * .86)), v = max(1 - ss(.75, 1.05, d), .55 * ss(.55, .30, hypot(x / AX, z / AZ)) * (.5 + .5 * sin(x * .8 + z * .5))); return mixc(mixc(S, S2, .5 + .5 * sin(x + z)), mixc(V, V2, .5 + .5 * sin(x * 1.3)), clamp(v)); });
  for (const [x, z, h, v] of [[-7.9, -6.6, 5.2, 3.9], [-5, -7.7, 4.4, 2.6], [-3.9, -5, 3.9, .7], [2, -4.9, 4.2, 2.9], [5.4, -3.9, 4, 1.2], [9.6, -3.2, 4.8, 1.5], [11.8, 4.9, 3.9, 1.15], [-12.4, -1.5, 4.5, -1.8], [-11.5, 1.2, 3.5, -.9], [-8.4, 7, 3.4, -2], [2.9, -10, 4.4, 3], [-1, -9, 4.9, 3.4]]) palma(G, x, max(alt(x, z), 0) - .2, z, h * 1.15, v, r);
  // il pontile e le capanne di paglia sull'acqua
  G.box(-.6, .35, 14.6, 1.5, .18, 9.5, '#c98a54', {}); for (const [x, z, s] of [[15.6, 9.6, 1.15], [19.6, 4.6, 1]]) { G.box(x, .5, z, 4.2 * s, .22, 4.2 * s, '#d9a066', { skip: '' }); for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(x + a * 1.6 * s, -.6, z + b * 1.6 * s, .24, 1.2, .24, '#a5623a', {}); G.box(x, .7, z, 2.9 * s, 1.75, 2.9 * s, '#fff1d6', {}); G.lathe(x, 2.3, z, [[2.55 * s, 0], [1.5 * s, 1.0], [.06, 2.05]], '#e3b04b', 12); }
  G.box(10.4, .42, 8.6, 9.6, .16, 1.1, '#c98a54', {});
  return G.build();
}

// ---------------------------------------------------------------- la città vera, fotografata dal mare di giorno e di notte: davanti l'isola di cioccolata, dietro tutto il resto. Un foglio ciascuna, sempre girato verso chi guarda
const FOTO = [ // file, larghezza in metri, riga dell'acqua su 512, metri per punto, quanto più avanti (a) e a destra (d) rispetto al centro della città
  { f: 'tex/citta-mare.webp', w: 384, r: 462, a: 0, d: 0, ord: 2.2 }, { f: 'tex/cioccolata-mare.webp', w: 104, r: 444, k: 2, a: 170.4, d: -94.4, ord: 2.4 }];
const VS = 'uniform float uL; varying vec2 vP; varying vec3 vW; void main() { vec3 c = modelMatrix[ 3 ].xyz; vec2 d = normalize( cameraPosition.xz - c.xz ); vP = position.xy; vW = vec3( c.x + d.y * position.x * uL, position.y, c.z - d.x * position.x * uL ); gl_Position = projectionMatrix * viewMatrix * vec4( vW, 1.0 ); }';
const FS = `uniform sampler2D tF; uniform vec3 uH; uniform vec4 uM; uniform float uC, uTime, uNight; varying vec2 vP; varying vec3 vW;
  vec4 foto( vec2 q ) { q.y = clamp( q.y, .002, .998 ); vec4 g = texture2D( tF, vec2( q.x, .5 + .5 * q.y ) ), n = texture2D( tF, vec2( q.x, .5 * q.y ) ); return mix( g, n, uNight ); }
  void main() { float y = abs( vP.y ), giu = step( vP.y, 0.0 ), x = vP.x + .5; if ( giu > .5 ) x += ( sin( y * 1.35 + uTime * 1.1 + vP.x * 34.0 ) * .5 + sin( y * 3.1 - uTime * 1.7 + vP.x * 90.0 ) * .3 ) * ( .10 + y * .055 ) / uM.y; if ( x < .001 || x > .999 ) discard;
    vec4 t = foto( vec2( x, uM.x + y * uM.z ) ); float al = t.a * uC; vec3 c = mix( t.rgb, uH, mix( .11, .07, uNight ) + .13 * exp( - y * .11 ) );
    if ( giu > .5 ) al *= .46 * exp( - y * .055 ) * ( .72 + .28 * sin( y * 2.3 + uTime * 1.4 + sin( vP.x * 60.0 ) ) ); else al *= smoothstep( - .02, .10, y );
    if ( al < .004 ) discard; gl_FragColor = vec4( c, al );
    #include <tonemapping_fragment>
    gl_FragColor = linearToOutputTexel( gl_FragColor );
    ${RESA}
  }`;
let foto = null;
// si caricano mentre si vola, così quando le nuvole si aprono la città c'è già
export const cittaPronta = () => foto ||= Promise.all(FOTO.map(async q => { const t = await new T.TextureLoader().loadAsync(q.f); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; })).catch(() => { foto = null; return null; });
export function cittaDalMare(root, C, cielo) {
  const l = hypot(C.x, C.z), ax = -C.x / l, az = -C.z / l, U1 = { value: 0 }, L = []; let T2 = null;
  for (const q of FOTO) { const m = q.w / (512 * 4 / (q.k || 1)), su = q.r * m, p = new Float32Array([-.5, -su, 0, .5, -su, 0, .5, 0, 0, -.5, 0, 0, -.5, 0, 0, .5, 0, 0, .5, su, 0, -.5, su, 0]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), q.w * .6);
    const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, vertexShader: VS, fragmentShader: FS, uniforms: { ...U, ...cielo, tF: { value: null }, uL: { value: q.w }, uC: U1, uM: { value: new T.Vector4(1 - q.r / 512, q.w, 1 / (512 * m), 0) } } })); o.name = 'cittadalmare'; o.renderOrder = q.ord; o.visible = false; o.position.set(C.x + ax * q.a + az * q.d, 0, C.z + az * q.a - ax * q.d); root.add(o); L.push(o); }
  cittaPronta().then(t => { if (!t || !L[0].parent) return; T2 = t; L.forEach((o, i) => { o.material.uniforms.tF.value = t[i]; o.visible = true; }); });
  return { o: L, vivi(dt) { if (T2 && U1.value < 1) U1.value = min(1, U1.value + dt * 1.6); }, butta() { for (const o of L) { o.geometry.dispose(); o.material.dispose(); o.removeFromParent(); } T2?.forEach(t => t.dispose()); } };
}
