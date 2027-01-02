// Il mare dell'isola del tesoro: acqua turchese che lascia vedere il fondo, schiuma che va e viene, sabbia, cielo grande.
import * as T from 'three';
import { U, RESA, Geo, clamp, lerp, ss, col, mixc, rng } from './core.js';
import { LUCE, luce } from './motore.js';
const PI = Math.PI, TAU = PI * 2;

// ---------------------------------------------------------------- la forma dell'isola
export const AX = 18, AZ = 14.2, LATO = 96; // semiassi, e quanto mare conosce la mappa del fondale
const CUR = [[-1.42, -5.4], [-1.18, -3.6], [-.98, -2.25], [-.62, -1.85], [-.32, -1.55], [-.15, -.92], [-.06, -.34], [0, 0], [.06, .26], [.16, .58], [.30, .84], [.50, 1.0], [1.05, 1.12]];
const curva = s => { if (s <= CUR[0][0]) return CUR[0][1]; for (let i = 1; i < CUR.length; i++) if (s <= CUR[i][0]) { const [a, p] = CUR[i - 1], [b, q] = CUR[i], m = (q - p) / (b - a), m0 = i > 1 ? .5 * (m + (p - CUR[i - 2][1]) / (a - CUR[i - 2][0])) : m, m1 = i < CUR.length - 1 ? .5 * (m + (CUR[i + 1][1] - q) / (CUR[i + 1][0] - b)) : m, t = (s - a) / (b - a), h = b - a, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * m1; } return CUR.at(-1)[1]; };
export const dentro = (x, z) => { const a = Math.atan2(x / AX, z / AZ); return 1 - Math.hypot(x / AX, z / AZ) / (1 + .075 * Math.sin(a * 3 + .7) + .045 * Math.sin(a * 5 + 2.1)); };
export const COLLE = { x: -6.2, z: -5.6, r: 5.0, h: 2.5 };
export const alt = (x, z) => { const s = dentro(x, z); let h = curva(s); if (s > 0) { const k = ss(.05, .3, s), d = Math.hypot((x - COLLE.x) / COLLE.r, (z - COLLE.z) / (COLLE.r * .86)); h += k * (.085 * Math.sin(x * .62 + z * .35 + .4) + .06 * Math.sin(z * .83 - x * .28)) + COLLE.h * (1 - ss(.22, 1, d)) * ss(0, .2, s); } return h; };
export const norma = (x, z, e = .18) => { const a = (alt(x + e, z) - alt(x - e, z)) / (2 * e), b = (alt(x, z + e) - alt(x, z - e)) / (2 * e), l = Math.hypot(a, 1, b); return [-a / l, 1 / l, -b / l]; };

// ---------------------------------------------------------------- la sabbia: increspata dal vento, bagnata dove arriva l'onda, con i riflessi sul fondo
export async function sabbia(re) {
  const G = new Geo(), C1 = col('#ffe2a6'), C2 = col('#ffd38c'), C3 = col('#ffeec6'), V = col('#8fd65c'), V2 = col('#5fbf4e'), F = col('#ffe9bd'), F2 = col('#bfeee0'), c = new T.Color(), N = 132, L = 43, Q = [], r = rng(4);
  for (let j = 0; j <= N; j++) { if (j % 12 === 11) await re(); for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, v = j / N * 2 - 1, x = Math.sign(u) * Math.abs(u) ** 1.30 * L, z = Math.sign(v) * Math.abs(v) ** 1.30 * L, y = alt(x, z), n = norma(x, z), d = Math.hypot((x - COLLE.x) / COLLE.r, (z - COLLE.z) / (COLLE.r * .86)), k = .5 + .5 * Math.sin(x * .9 + Math.sin(z * .7) * 1.7), ver = 1 - ss(.70, .93, d + .07 * Math.sin(x * 2.1 + z * 1.3) + .05 * Math.sin(z * 3.3)); c.copy(C1).lerp(k > .5 ? C3 : C2, Math.abs(k - .5) * .8); if (y < 0) c.lerp(F, ss(0, -.5, y)).lerp(F2, ss(-.6, -2.6, y) * .8); if (ver > 0) c.lerp(V, ver).lerp(V2, ver * (.5 + .5 * Math.sin(x * 1.7 - z * 2.1)) * .55); Q.push(G.v(x, y, z, ...n, c, .97 + r() * .05)); } }
  await re();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = Q[j * (N + 1) + i], b = Q[j * (N + 1) + i + 1], d = Q[(j + 1) * (N + 1) + i], e = Q[(j + 1) * (N + 1) + i + 1]; G.I.push(a, d, b, b, d, e); }
  await re(); const g = G.build(), m = luce({ rim: .06, pars: 'uniform vec3 uFia[ 7 ];', dopo: `if ( uNight > .02 ) { float ca = 0.0; for ( int i = 0; i < 7; i ++ ) { vec2 q = vW.xz - uFia[ i ].xy; ca += uFia[ i ].z * exp( - dot( q, q ) * .42 ) * ( 1.0 + .10 * sin( uTime * 9.0 + float( i ) * 2.0 ) ); } o += a * vec3( 1.25, .62, .20 ) * ca * uNight; }`, extra: `{ a = mix( a, a * vec3( 1.02, .80, .98 ) + vec3( .05, .0, .05 ), uNight ); float y = vW.y, on = .07 * sin( uTime * .75 ) + .05 * sin( uTime * .43 + vW.x * .2 ), n1 = texture2D( uNoise, vW.xz * .055 ).r, n2 = texture2D( uNoise, vW.xz * .72 ).g, n3 = texture2D( uNoise, vW.xz * 4.3 ).r, ds = length( cameraPosition - vW ), er = smoothstep( .02, .10, a.g - a.r );
      float ri = sin( dot( vW.xz, vec2( .46, .89 ) ) * 8.5 + n1 * 16.0 + sin( vW.x * .8 ) * .8 ), vi = 1.0 - smoothstep( 9.0, 26.0, ds );
      a *= 1.0 + ( .055 * ri * vi * smoothstep( .28, .62, y ) + .12 * ( n2 - .5 ) + .16 * ( n3 - .5 ) * vi ) * ( 1.0 - er );
      a *= mix( vec3( 1.0 ), vec3( .80, .72, .66 ), smoothstep( .30, .04, y - on ) * smoothstep( -.9, -.05, y ) );
      if ( y < .06 ) { float w = texture2D( uOnde, vW.xz * .16 + uTime * vec2( .012, .015 ) ).b * texture2D( uOnde, vW.zx * .19 - uTime * vec2( .010, .013 ) ).b; a *= 1.0 + w * 1.5 * smoothstep( .06, -.25, y ) * smoothstep( -4.0, -.8, y ) * mix( 1.0, .4, uNight ); } }` });
  m.uniforms.uFia = { value: Array.from({ length: 7 }, () => new T.Vector3(0, 0, 0)) }; return { g, m };
}

// ---------------------------------------------------------------- il cielo, lo stesso che si specchia nel mare
export const CIELO = { uZ: { value: new T.Color() }, uM: { value: new T.Color() }, uH: { value: new T.Color() }, uS: { value: new T.Color() }, uSolV: { value: new T.Vector3(-.42, .30, .86).normalize() } };
const C3 = (o, a, b, n) => o.value.copy(col(a)).lerp(col(b), n);
export function oraDelMare(n) { C3(CIELO.uZ, '#2492f4', '#141a62', n); C3(CIELO.uM, '#86dcff', '#4a3aa6', n); C3(CIELO.uH, '#fff0d2', '#e88fc2', n); C3(CIELO.uS, '#ffd48a', '#cfd6ff', n); }
const VOLTA = `uniform vec3 uZ, uM, uH, uS, uSolV; uniform float uNight;
vec3 volta( vec3 d ) { float h = max( d.y, 0.0 ), g = max( dot( d, uSolV ), 0.0 ); vec3 c = mix( uH, uM, smoothstep( -.02, .26, h ) ); c = mix( c, uZ, smoothstep( .16, .82, h ) ); return c + uS * ( pow( g, 4.0 ) * .16 + pow( g, 40.0 ) * .30 ) * mix( 1.0, .5, uNight ); }`;
/* quanto è lontana dall'isola chi guarda: a zero il mare e il cielo sono quelli delle Maldive, a uno sono quelli della città. Lo decide la distanza, così volando cambiano piano piano e mai di colpo */ export const VIA = { value: 0 };
export function cielo() {
  const m = new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: { ...U, ...CIELO, uVia: VIA }, vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4( mat3( viewMatrix ) ) * vec4( position * 500.0, 1.0 ); gl_Position = p.xyww; }', fragmentShader: `varying vec3 vD; uniform float uTime, uVia; uniform sampler2D uNoise; ${VOLTA}
    float h21( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5 ); }
    void main() { vec3 d = normalize( vD ); vec3 c = volta( d ); float g = dot( d, uSolV );
      // stelle
      if ( uNight > .02 && d.y > 0.0 ) { vec2 q = vec2( atan( d.x, d.z ) * 46.0, d.y * 74.0 ), i = floor( q ), f = fract( q ) - .5; float r = h21( i ); vec2 o = ( vec2( h21( i + 7.3 ), h21( i + 3.1 ) ) - .5 ) * .6; float s = smoothstep( .10 + .10 * r, .0, length( f - o ) ) * step( .74, r ) * ( .55 + .45 * sin( uTime * ( 1.0 + r * 2.0 ) + r * 40.0 ) ); c += vec3( 1.0, .95, .85 ) * s * uNight * smoothstep( .02, .25, d.y ); }
      // il sole (di notte la luna) con i raggi
      vec3 X = normalize( cross( vec3( 0.0, 1.0, 0.0 ), uSolV ) ), Y = cross( uSolV, X ); vec2 su = vec2( dot( d, X ), dot( d, Y ) ); float rs = length( su ), an = atan( su.y, su.x );
      if ( g > 0.0 ) { float ra = .5 + .5 * sin( an * 12.0 + uTime * .06 ); c += uS * ra * smoothstep( .52, .05, rs ) * smoothstep( .04, .09, rs ) * .13 * ( 1.0 - uNight ); float di = smoothstep( .064, .060, rs ); c = mix( c, mix( vec3( 1.0, .93, .66 ), vec3( .93, .94, 1.0 ), uNight ) * 1.25, di ); }
      // nuvole morbide, disegnate a due toni
      if ( d.y > .015 ) { vec2 p = d.xz / ( d.y + .16 ) + uTime * vec2( .0030, .0012 ); float n = texture2D( uNoise, p * .085 ).r * .58 + texture2D( uNoise, p * .21 + .3 ).g * .30 + texture2D( uNoise, p * .52 ).r * .12, n2 = texture2D( uNoise, ( p + uSolV.xz * .22 ) * .085 ).r * .58 + texture2D( uNoise, ( p + uSolV.xz * .22 ) * .21 + .3 ).g * .30 + texture2D( uNoise, p * .52 ).r * .12; float k = smoothstep( .535, .60, n ) * smoothstep( .03, .20, d.y ) * ( 1.0 - .55 * smoothstep( .5, .95, d.y ) ), lu = smoothstep( -.05, .06, n - n2 ); vec3 nu = mix( mix( vec3( .98, .78, .86 ), vec3( 1.0, .985, .96 ), lu ), mix( vec3( .20, .16, .46 ), vec3( .52, .42, .78 ), lu ), uNight ); c = mix( c, nu, k * .86 ); }
      gl_FragColor = vec4( c, 1.0 - uVia );
      #include <tonemapping_fragment>
      gl_FragColor = linearToOutputTexel( gl_FragColor );
      ${RESA}
    }` });
  const o = new T.Mesh(new T.SphereGeometry(1, 40, 24), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}

// ---------------------------------------------------------------- l'acqua
async function fondale(ingombri, re) { const n = 256, D = new Uint8Array(n * n * 4), e = .3; for (let j = 0; j < n; j++) { if (j % 14 === 13) await re(); for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * LATO, z = ((j + .5) / n - .5) * LATO, y = alt(x, z), g = Math.hypot(dentro(x + e, z) - dentro(x - e, z), dentro(x, z + e) - dentro(x, z - e)) / (2 * e) || .06; let d = -dentro(x, z) / g; for (const [a, b, r] of ingombri) d = Math.min(d, Math.hypot(x - a, z - b) - r); const o = (j * n + i) * 4; D[o] = clamp(-y / 5) * 255; D[o + 1] = clamp(d / 16 + .5) * 255; D[o + 3] = 255; } } const t = new T.DataTexture(D, n, n, T.RGBAFormat, T.UnsignedByteType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }
export async function mare(ingombri, re) {
  const u = { ...U, ...LUCE, ...CIELO, uDep: { value: await fondale(ingombri, re) }, uA: { value: col('#5ff0da').clone() }, uB: { value: col('#12c4e2').clone() }, uC: { value: col('#1a86e6').clone() }, uLuc: { value: 1 }, uGh: { value: new T.Vector4(0, 0, 9, 0) }, uVia: VIA };
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 vW; varying float vZ; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vec4 mv = viewMatrix * w; vZ = - mv.z; gl_Position = projectionMatrix * mv; }', fragmentShader: `varying vec3 vW; varying float vZ; uniform float uTime, uLuc, uVia; uniform vec3 uA, uB, uC; uniform vec4 uGh; uniform sampler2D uOnde, uDep, uNoise; ${VOLTA}
    float h21( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5 ); }
    void main() { vec2 p = vW.xz, q = p / ${LATO.toFixed(1)} + .5; vec3 vv = cameraPosition - vW; float ds = length( vv ); vec3 V = vv / ds; float fu = step( abs( q.x - .5 ), .497 ) * step( abs( q.y - .5 ), .497 ); vec4 dd = texture2D( uDep, q ); float dep = mix( 5.0, dd.r * 5.0, fu ), sd = mix( 8.0, ( dd.g - .5 ) * 16.0, fu ), f1 = 1.0 - smoothstep( 14.0, 70.0, ds ), su = smoothstep( 7.0, 26.0, cameraPosition.y ); f1 *= 1.0 - .85 * su; float f2 = ( 1.0 - smoothstep( 60.0, 320.0, ds ) ) * ( 1.0 - .72 * su );
      vec4 a = texture2D( uOnde, p * .040 + uTime * vec2( .008, .011 ) ), b = texture2D( uOnde, p.yx * .083 - uTime * vec2( .012, .008 ) ), e = texture2D( uOnde, p * .21 + uTime * vec2( -.021, .026 ) ), l = texture2D( uOnde, p * .0085 + uTime * vec2( .0016, .0021 ) );
      vec2 s = ( a.rg - .5 ) * .95 * f2 + ( b.rg - .5 ) * .70 * f2 + ( e.rg - .5 ) * .55 * f1 + ( l.rg - .5 ) * .42; s *= mix( 1.0, .42, smoothstep( 8.0, 110.0, ds ) ); float fo = smoothstep( .1, 1.6, dep ); vec3 N = normalize( vec3( - s.x * .40 * ( .35 + .65 * fo ), 1.0, - s.y * .40 * ( .35 + .65 * fo ) ) );
      vec3 c = mix( uA, uB, smoothstep( .15, 1.5, dep ) ); c = mix( c, uC, smoothstep( 1.3, 4.6, dep ) ); c = mix( c, mix( uC, uM, .35 ), smoothstep( 60.0, 420.0, ds ) ); c *= uLuc * mix( .86 + .30 * a.a + .16 * ( b.a - .5 ), 1.0, max( .75 * su, .55 * smoothstep( 10.0, 90.0, ds ) ) );
      // la rete di luce che balla nell'acqua bassa
      float re = texture2D( uOnde, p * .13 + uTime * vec2( .013, .017 ) ).b * texture2D( uOnde, p.yx * .15 - uTime * vec2( .015, .010 ) ).b; c += uLuc * vec3( .55, 1.0, .88 ) * re * .55 * f1 * smoothstep( 4.2, .4, dep );
      float nv = max( dot( N, V ), 0.0 ), F = .03 + .97 * pow( 1.0 - nv, 5.0 ); vec3 R = reflect( - V, N ); R.y = abs( R.y ); c = mix( c, volta( R ), min( F, .80 ) );
      // la strada di luce sotto il sole, e le scintille
      vec3 H = normalize( V + uSolV ); float sp = max( dot( N, H ), 0.0 ); c += uS * ( pow( sp, 90.0 ) * .55 + pow( sp, 700.0 ) * 2.4 ); vec2 gi = p * 1.7, gc = floor( gi ); float hr = h21( gc ), tw = pow( max( 0.0, sin( uTime * ( 1.2 + hr * 2.2 ) + hr * 60.0 ) ), 14.0 ); c += vec3( 1.0, .98, .90 ) * tw * smoothstep( .16, .0, length( fract( gi ) - .5 - ( vec2( hr, fract( hr * 7.7 ) ) - .5 ) * .6 ) ) * step( .72, hr ) * f1 * uLuc * 1.3;
      // schiuma: due onde che arrivano, il merletto a riva, il cerchio intorno a lei
      float n = texture2D( uNoise, p * .11 ).r, me = texture2D( uOnde, p * .42 + uTime * .010 ).b, on = .10 + .28 * ( .5 + .5 * sin( uTime * .75 ) ) + n * .28, w = 0.0; w = max( w, smoothstep( on + .02, on - .10, sd ) * ( .62 + .38 * me ) ); w = max( w, smoothstep( on + .62, on - .10, sd ) * me * .62 ); for ( int i = 0; i < 2; i ++ ) { float ph = fract( uTime * .085 + n * .16 + float( i ) * .5 ), po = mix( 5.4, .25, ph ), k = sd - po; w = max( w, smoothstep( .0, .07, k + .10 ) * smoothstep( .62, .0, k ) * ( .30 + .70 * me ) * smoothstep( 0.0, .16, ph ) * smoothstep( 1.0, .80, ph ) * smoothstep( .25, .55, n + .25 * me ) ); }
      { float r = length( p - uGh.xy ), t = fract( uTime * .9 ); w = max( w, uGh.w * ( smoothstep( .05, .0, abs( r - .18 - t * .62 ) ) * ( 1.0 - t ) + smoothstep( .05, .0, abs( r - .26 ) ) * .5 ) ); }
      c = mix( c, vec3( 1.0, 1.0, .99 ) * mix( .98, .66, uNight ), clamp( w, 0.0, 1.0 ) );
      float al = mix( .26, .97, smoothstep( .1, 4.4, dep ) ); al = max( al, F ); al = max( al * smoothstep( -.02, .10, dep + .04 ), w * .94 );
      gl_FragColor = vec4( c, al * ( 1.0 - uVia ) );
      #include <tonemapping_fragment>
      gl_FragColor = linearToOutputTexel( gl_FragColor ); vec3 oz = volta( normalize( vec3( - V.x, .012, - V.z ) ) );
      gl_FragColor.rgb = mix( gl_FragColor.rgb, linearToOutputTexel( vec4( oz, 1.0 ) ).rgb, smoothstep( 170.0, 640.0, ds ) * .92 );
      ${RESA}
    }` });
  const P = [], I = [], R = [0, 14, 22, 30, 40, 60, 100, 180, 340, 900], n = 48; for (const r of R) for (let i = 0; i <= n; i++) { const a = i / n * TAU; P.push(Math.sin(a) * r, 0, Math.cos(a) * r); } for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const o = new T.Mesh(g, m); o.renderOrder = 2; o.frustumCulled = false; return { o, u };
}
