// Il mare intorno alla città: azzurro fino all'orizzonte, onde che arrivano a riva, schiuma, e la Senna che ci finisce dentro senza un gradino.
import * as T from 'three';
import { U, VOLTA_R, LIFE, RESA, clamp, ss } from './core.js';
import { LUCE } from './motore.js';
import { bordo, dRiver, SCI, CIO, orlo, FOCI, RIVA0, zr, wr } from './map.js';
export const MARE = -1.25; // lo stesso livello della Senna
/* le Maldive viste dalla città, a sud, in mezzo al mare: stanno proprio dove si arriva volando, a grandezza vera. giro: di quanto è voltata l'isola rispetto alla città, così il sole è nello stesso punto del cielo di qua e di là */ export const ISOLA = { x: 104, z: 582, r: 18, e: 1.268, giro: .32 }, ISO = { value: new T.Vector3(104, 582, 18) };
const LATO = 480, CZ = -5, NT = 480; // il quadrato di mare che conosce la costa
// quanto è lontana la costa: sopra zero in acqua (anche nel fiume, alle foci), sotto zero sulla terra
export function costa(x, z) {
  const b = bordo(x, z), q = -b - RIVA0; let s = q > 60 ? 60 : q; const u = x - CIO.x, v = z - CIO.z, r = Math.hypot(u, v); if (r < 70) s = Math.min(s, r - orlo(Math.atan2(u, v)) - .4);
  if (z < -90) { const h = SCI.h(x, z); if (h > -90) { const e = .8, f = (a, c) => { const w = SCI.h(a, c); return w < -90 ? h : w; }, g = Math.hypot(f(x + e, z) - f(x - e, z), f(x, z + e) - f(x, z - e)) / (2 * e); s = Math.min(s, (MARE - h) / Math.max(.5, g)); } }
  return Math.max(s, Math.min(8, -dRiver(x, z) - .1));
}
let CAMPO = null;
export const lungoCosta = (x, z) => { if (!CAMPO) return costa(x, z); const u = clamp((x / LATO + .5) * NT - .5, 0, NT - 1.001), v = clamp(((z - CZ) / LATO + .5) * NT - .5, 0, NT - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NT + i, F = CAMPO; return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + NT] * (1 - a) + F[k + NT + 1] * a) * b; };
const TX = { value: null }; export { TX as COSTA };
function campo() { const F = CAMPO = new Float32Array(NT * NT), H = new Uint16Array(NT * NT), h = T.DataUtils.toHalfFloat; for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) { const x = ((i + .5) / NT - .5) * LATO, z = ((j + .5) / NT - .5) * LATO + CZ, m = Math.max(Math.abs(x), Math.abs(z - CZ)) / (LATO / 2), v = clamp(costa(x, z), -9, 40); F[j * NT + i] = m > .90 ? v + (40 - v) * ss(.90, .985, m) : v; } for (let i = 0; i < F.length; i++) H[i] = h(F[i]); const t = new T.DataTexture(H, NT, NT, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; TX.value = t; }
// le onde lunghe: le stesse qui e nella scheda grafica, così barche, delfini e idrovolante ci galleggiano sopra
const O = [[.21, .13, .90, .105], [-.17, .25, 1.12, .075], [.41, -.31, 1.65, .045]];
/* davanti alle foci l'acqua è calma */
/* al bordo del quadrato le onde si spengono: più in là il mare è piatto, com'è disegnato */ const calma = (x, z) => { const L = LATO / 2, bq = 1 - ss(L - 44, L - 6, Math.max(Math.abs(x), Math.abs(z - CZ))); if (bq <= 0) return 0; const o = Math.abs(z - zr(clamp(x, FOCI[0], FOCI[1]))) - wr(0) - 1, a = Math.max(FOCI[0] - x, x - FOCI[1]); return bq * Math.max(ss(0, 7, o), ss(3, 18, a)); };
export function onda(x, z, t, sh = lungoCosta(x, z)) { const F = calma(x, z); if (F <= 0) return MARE; let h = 0; for (const [a, b, w, k] of O) h += k * Math.sin(a * x + b * z + w * t); const l = ss(1, 11, sh), r = .5 + .5 * Math.sin(sh * .62 + t * .80 + .5 * Math.sin(x * .09 + z * .07)); return MARE + F * (h * l + .15 * r ** 5 * ss(.2, 3, sh) * (1 - ss(8, 16, sh)) + .055 * Math.sin(t * .80 + .5 * Math.sin(x * .09 + z * .07) + .9) * (1 - ss(1, 5, sh))); }
// il colore del mare: lo usa anche la Senna nell'ultimo tratto, dove si mescolano
export const MARE_VAR = `uniform sampler2D uCosta; uniform vec3 uIso; float costaA( vec2 p ) { float s = texture2D( uCosta, clamp( ( p - vec2( 0.0, ${CZ.toFixed(1)} ) ) / ${LATO.toFixed(1)} + .5, .001, .999 ) ).r, l; vec2 q = p - uIso.xy; q = vec2( q.x * ${Math.cos(ISOLA.giro).toFixed(5)} + q.y * ${Math.sin(ISOLA.giro).toFixed(5)}, q.y * ${Math.cos(ISOLA.giro).toFixed(5)} - q.x * ${Math.sin(ISOLA.giro).toFixed(5)} ); l = ( length( q * vec2( 1.0, ${ISOLA.e.toFixed(3)} ) ) - uIso.z ) * .30; return min( s, l ); }`;
export const MARE_FN = `
vec3 mareC( vec2 p, vec3 V, float D, float sh, vec2 pe, float cr, out float al ) {
  float t = uTime, lon = smoothstep( 24.0, 190.0, D ), vic = 1.0 - smoothstep( 14.0, 60.0, D );
  vec4 a = texture2D( uOnde, p * .046 + t * vec2( .010, .006 ) ), b = texture2D( uOnde, p.yx * vec2( .071, -.066 ) + t * vec2( -.008, .012 ) ), d = texture2D( uOnde, p * .25 + t * vec2( -.021, .029 ) ), e = texture2D( uOnde, p * .0105 + t * vec2( .0026, .0018 ) );
  vec2 n = ( a.xy + b.yx - 1.0 ) * .95 + ( d.xy - .5 ) * .62 * ( 1.0 - lon ) + ( e.xy - .5 ) * .5; float h = a.a * .5 + b.a * .5;
  vec3 N = normalize( vec3( ( n.x * .30 + pe.x ), 1.0, ( n.y * .30 + pe.y ) ) * vec3( mix( 1.0, .24, lon ), 1.0, mix( 1.0, .24, lon ) ) );
  /* il fondo che scende: sabbia, turchese, azzurro, blu */
  float pr = sh + ( h - .5 ) * 2.4; vec3 c = mix( vec3( .50, .93, .80 ), vec3( .10, .84, .80 ), smoothstep( -.2, 2.6, pr ) ); c = mix( c, vec3( .012, .60, .90 ), smoothstep( 2.0, 9.0, pr ) ); c = mix( c, vec3( .008, .37, .84 ), smoothstep( 8.0, 30.0, pr ) ); c *= .83 + .34 * mix( h, .5, lon * .72 ); c = mix( c, c * vec3( .72, 1.10, 1.06 ), smoothstep( .52, .74, e.a ) * smoothstep( 6.0, 18.0, sh ) * .75 );
  /* la rete di luce sul fondo basso */
  float w = texture2D( uOnde, p * .135 + n * .030 + t * vec2( .010, .013 ) ).b, w2 = texture2D( uOnde, p.yx * .165 - n * .026 - t * vec2( .012, .008 ) ).b, web = w * w2 * 1.25 + .16 * max( w, w2 ); c += vec3( .42, .95, .86 ) * web * ( .10 + .50 * smoothstep( 10.0, .5, sh ) ) * clamp( 1.25 - D * .018, 0.0, 1.0 );
  /* la luce attraverso la cresta */
  c = mix( c, vec3( .30, .95, .88 ), clamp( cr * 1.1 + ( h - .62 ) * .7, 0.0, .55 ) * ( 1.0 - lon * .7 ) );
  c = mix( c, c * vec3( .26, .30, .62 ), uNight ); c *= 1.0 - .60 * uVoltaK.y;
  float nv = max( dot( N, V ), 0.0 ), fr = pow( 1.0 - nv, 4.2 ); vec3 rd = reflect( - V, N ); vec3 sk = cieloA( abs( rd.y ) * .9 + .06 ); float cl = texture2D( uNoise, rd.xz / ( .35 + abs( rd.y ) ) * .16 + t * .0016 ).r; sk = mix( sk, mix( vec3( 1.0, .97, .97 ), vec3( .52, .42, .78 ), uNight ), smoothstep( .50, .68, cl ) * .50 ); sk = voltaR( sk, rd );
  c = mix( c, sk, clamp( .04 + fr * .52, 0.0, .40 ) );
  float so = max( dot( rd, uDir ), 0.0 ); c += uSole * ( pow( so, 220.0 ) * .9 + pow( so, 26.0 ) * .045 ) * ( 1.0 - lon * .5 );
  /* linee sottili, come disegnate a mano: le stesse del fiume */
  { float li = h * 5.0 + ( d.a - .5 ) * .9, fw = fwidth( li ), lm = smoothstep( .50, .64, texture2D( uNoise, p * .021 + .37 ).r ); c += vec3( .85, 1.0, 1.0 ) * smoothstep( .055 + fw, .055 - fw * .2, abs( fract( li ) - .5 ) ) * lm * smoothstep( .55, .12, fw ) * .26 * ( 1.0 - .55 * uNight ); }
  /* schiuma: il bordo che va e viene, le onde che si stendono verso riva, qualche ricciolo al largo */
  vec3 sp = mix( vec3( 1.0 ), vec3( .62, .62, .92 ), uNight ); float nz = texture2D( uOnde, p * .17 + t * vec2( .012, -.010 ) ).a - .5, nz2 = texture2D( uOnde, p * .046 ).a - .5, fase = t * .80 + .5 * sin( p.x * .09 + p.y * .07 );
  float q1 = sh - .42 - .34 * sin( fase + .9 ) - nz * .95, f1 = max( fwidth( q1 ), .004 ), sf = 1.0 - smoothstep( - f1, f1 + .10, q1 );
  { float q = sh * .62 + fase + nz * 1.0 + nz2 * 2.2, s = fract( q / 6.28318 - .25 ), f2 = fwidth( q ) / 6.28318, orl = smoothstep( .055 + f2, .012, abs( s - .035 ) ), scia = smoothstep( .34, .02, s ) * smoothstep( .30, .62, w * .9 + nz * .5 + .1 ); sf = max( sf, max( orl, scia * .72 ) * smoothstep( 11.5, 3.0, sh ) * smoothstep( .0, .5, sh ) * smoothstep( -.34, .06, nz2 + nz * .5 ) * smoothstep( .35, .06, f2 ) ); }
  { float q = a.a * .55 + b.a * .45 + ( d.a - .5 ) * .22 + cr * .10; sf = max( sf, smoothstep( .800, .845, q ) * .70 * smoothstep( 8.0, 22.0, sh ) * ( 1.0 - lon * .6 ) ); }
  c = mix( c, sp, sf * .94 );
  { vec2 g = p / 2.4, ce = floor( g ); float hh = h2( ce + 7.0 ), tw = smoothstep( .88, 1.0, sin( t * ( .7 + hh * 1.3 ) + hh * 60.0 ) ); if ( tw > 0.0 && D < 90.0 ) { vec2 o = ( vec2( fract( hh * 31.3 ), fract( hh * 77.7 ) ) - .5 ) * .6, k = ( fract( g ) - .5 - o ) * 2.4, ri = normalize( vec2( V.z, - V.x ) + 1e-4 ); float x = abs( dot( k, ri ) ), y = abs( dot( k, vec2( - ri.y, ri.x ) ) ) * max( V.y, .10 ), sz = .15 + .005 * D; c += vec3( 1.0, .97, .86 ) * max( 0.0, 1.0 - sqrt( x / sz ) - sqrt( y / sz ) ) * tw * 2.0 * smoothstep( 90.0, 40.0, D ); } }
  al = clamp( smoothstep( -.25, 3.4, sh ) * .55 + .42 + fr * .5 + sf, 0.0, 1.0 ) * smoothstep( -1.6, -.5, sh );
  return c;
}`;
// la foschia azzurra all'orizzonte: la stessa nel mare lontano e sotto la linea del cielo
export const LARGO = `vec3 largo( float n, float tr ) { vec3 c = mix( vec3( .33, .70, .93 ), vec3( .61, .55, .81 ), n ); return mix( c, vec3( .84, .58, .74 ), tr * .85 ); }`;
const VAR = `varying vec3 vW; varying vec3 vP; `;
/* di: il mare della città rifatto intorno alle Maldive. I suoi punti restano quelli della città (la mesh è girata e spostata), l'occhio glielo si dice in quelle misure, e svanisce avvicinandosi all'isola */
function materia(tra, di) {
  return new T.ShaderMaterial({ transparent: !!(tra || di), depthWrite: !tra && !di, fog: false, uniforms: { ...U, ...LUCE, uCosta: TX, uIso: ISO, ...di }, vertexShader: `${VAR} uniform float uTime; ${MARE_VAR} attribute float aC, aF;
    ${di ? 'uniform vec3 uOcc;' : ''} void main() { vec4 w = ${di ? '' : 'modelMatrix * '}vec4( position, 1.0 ); vec2 p = w.xz; float t = uTime, sh = aC, l = smoothstep( 1.0, 11.0, sh ) * aF * smoothstep( 150.0, 60.0, length( p - ${di ? 'uOcc' : 'cameraPosition'}.xz ) ), h = 0.0; vec2 d = vec2( 0.0 );
      ${O.map(([a, b, w, k]) => `{ float f = ${a.toFixed(3)} * p.x + ${b.toFixed(3)} * p.y + ${w.toFixed(3)} * t; h += ${k.toFixed(3)} * sin( f ); d += ${k.toFixed(3)} * cos( f ) * vec2( ${a.toFixed(3)}, ${b.toFixed(3)} ); }`).join(' ')}
      float fa = t * .80 + .5 * sin( p.x * .09 + p.y * .07 ), r = pow( .5 + .5 * sin( sh * .62 + fa ), 5.0 ) * smoothstep( .2, 3.0, sh ) * ( 1.0 - smoothstep( 8.0, 16.0, sh ) ); r *= aF; w.y += h * l + .15 * r + .055 * sin( fa + .9 ) * ( 1.0 - smoothstep( 1.0, 5.0, sh ) ) * aF - .02 * ( 1.0 - aF ); vW = w.xyz; vP = vec3( - d * l * 1.6, r ); gl_Position = projectionMatrix * ${di ? 'modelViewMatrix' : 'viewMatrix'} * w; }`, fragmentShader: `${VAR} uniform vec3 uSole, uDir, uNebC; uniform vec2 uNeb; uniform sampler2D uOnde; uniform float uAlba; ${LIFE} ${MARE_VAR} ${LARGO}
    float h2( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5 ); }
    vec3 cieloA( float y ) { vec3 a = mix( vec3( .86, .90, .96 ), vec3( .50, .80, 1.0 ), smoothstep( .02, .26, y ) ); a = mix( a, vec3( .12, .46, .95 ), smoothstep( .25, .9, y ) ); vec3 b = mix( vec3( .62, .38, .66 ), vec3( .22, .20, .55 ), smoothstep( .02, .4, y ) ); float tr = smoothstep( .02, .36, uNight ) * ( 1.0 - smoothstep( .50, .88, uNight ) ); a = mix( a, b, uNight ); return mix( a, vec3( 1.0, .55, .38 ), tr * smoothstep( .5, .05, y ) * .8 ); }
    ${VOLTA_R}
    ${MARE_FN}
    ${di ? 'uniform vec3 uOcc; uniform float uVia;' : ''} void main() { vec3 V = ${di ? 'uOcc' : 'cameraPosition'} - vW; float D = length( V ), al; V /= D; vec3 c = mareC( vW.xz, V, D, costaA( vW.xz ), vP.xy, vP.z, al ); gl_FragColor = vec4( c, ${di ? 'mix( uVia, step( .0005, uVia ), smoothstep( 26.0, 38.0, distance( vW.xz, uIso.xy ) ) * ( 1.0 - smoothstep( 420.0, 800.0, distance( vW.xz, uIso.xy ) ) ) )' /* sotto sta piena: chi sfuma è il mare dell'isola, che le sta sopra. Così in mezzo non si vede mai il fondo */ : tra ? 'al' : '1.0'} );
      #include <tonemapping_fragment>
      gl_FragColor = linearToOutputTexel( gl_FragColor );
      float tr = smoothstep( .02, .36, uNight ) * ( 1.0 - smoothstep( .50, .88, uNight ) ); vec3 lg = largo( uNight, tr ) * ( 1.0 - vec3( .72, .74, .60 ) * uVoltaK.y );
      #ifndef TONE_MAPPING
        lg = lg * lg * ( .305306011 * lg + .682171111 ) + .012522878 * lg;
      #endif
      gl_FragColor.rgb = mix( gl_FragColor.rgb, lg, smoothstep( 90.0, 620.0, D ) );
      ${RESA}
    }` });
}
// un disco piatto, grande fino all'orizzonte, nelle misure della città: lo tiene un gruppo girato e spostato come serve
export function mareLargo(uVia) {
  const uOcc = { value: new T.Vector3() }, inv = new T.Matrix4(), P = [], A = [], I = [], R = [0, 150, 300, 420, 540, 660, 800, 1000, 1300, 1900], n = 64; for (const r of R) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; P.push(Math.sin(a) * r, MARE, Math.cos(a) * r); A.push(0); } for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(A, 1)); g.setAttribute('aF', new T.Float32BufferAttribute(A, 1)); g.setIndex(I); const o = new T.Mesh(g, materia(0, { uVia, uOcc, uDir: { value: new T.Vector3(-66, 82, 50).normalize() } })); o.renderOrder = 1.8; o.frustumCulled = false; o.onBeforeRender = (r, s, c) => { uOcc.value.copy(c.position).applyMatrix4(inv.copy(o.matrixWorld).invert()); }; return o;
}
export function mare(scene, W) {
  campo(); const pieno = materia(0), riva = materia(1), st = 3, NC = 160, B = 32, x0 = -LATO / 2, z0 = CZ - LATO / 2; W.mare = []; const metti = (P, A, I, m) => { const g = new T.BufferGeometry(), F = new Float32Array(A.length); for (let i = 0; i < F.length; i++) F[i] = calma(P[i * 3], P[i * 3 + 2]); g.setAttribute('aF', new T.BufferAttribute(F, 1)); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(A, 1)); g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere(); g.boundingSphere.radius += .5; const o = new T.Mesh(g, m); o.matrixAutoUpdate = false; if (m === riva) o.renderOrder = 1; scene.add(o); W.mare.push(o); };
  const VC = new Float32Array((NC + 1) ** 2); for (let j = 0; j <= NC; j++) for (let i = 0; i <= NC; i++) VC[j * (NC + 1) + i] = lungoCosta(x0 + i * st, z0 + j * st); const nelFiume = x => x > FOCI[0] && x < FOCI[1];
  for (let u = 0; u < NC; u += B) for (let v = 0; v < NC; v += B) for (const tra of [0, 1]) { const P = [], A = [], I = [], id = new Map(), q = (i, j) => { const k = j * (NC + 1) + i; let n = id.get(k); if (n == null) { n = P.length / 3; id.set(k, n); P.push(x0 + i * st, MARE, z0 + j * st); A.push(VC[k]); } return n; }; for (let i = u; i < u + B; i++) for (let j = v; j < v + B; j++) { const k = j * (NC + 1) + i, c = [VC[k], VC[k + 1], VC[k + NC + 1], VC[k + NC + 2]], mx = Math.max(...c), mn = Math.min(...c); if (mx < -1.4 || (mn < 4.2 ? 1 : 0) !== tra) continue; const xa = x0 + i * st, za = z0 + j * st; if (nelFiume(xa) && nelFiume(xa + st) && bordo(xa + st / 2, za + st / 2) > -RIVA0 && dRiver(xa + st / 2, za + st / 2) < 4) continue; const a = q(i, j), b = q(i, j + 1), d = q(i + 1, j + 1), e = q(i + 1, j); I.push(a, b, d, a, d, e); } if (I.length) metti(P, A, I, tra ? riva : pieno); }
  /* oltre il quadrato: piatto fino all'orizzonte */
  { const P = [], A = [], I = [], L = LATO / 2, rag = [0, 60, 180, 420, 800, 1400], g = (k, r) => { const a = k / 32 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), m = Math.max(Math.abs(s), Math.abs(c)); return [s / m * L + s * r, MARE, c / m * L + c * r + CZ]; }; for (let r = 0; r < rag.length; r++) for (let k = 0; k <= 32; k++) { P.push(...g(k, rag[r])); A.push(0); } for (let r = 0; r < rag.length - 1; r++) for (let k = 0; k < 32; k++) { const a = r * 33 + k; I.push(a, a + 33, a + 34, a, a + 34, a + 1); } metti(P, A, I, pieno); }
}
