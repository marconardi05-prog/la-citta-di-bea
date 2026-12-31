// L'acqua: la Senna, le vasche e le cascate. Palazzi, alberi e lampioni ci si specchiano davvero.
import * as T from 'three';
import { U, VOLTA_R, LIFE, RESA, clamp, ss, rng } from './core.js';
import { LUCE } from './motore.js';
import { FOCI, zr, wr, BR, dRiver } from './map.js';
import { MARE_VAR, MARE_FN, COSTA, ISO } from './acquamare.js';
const PI = Math.PI, TAU = PI * 2;
export const LIV = -1.25; // il livello del fiume

// ---------------------------------------------------------------- disegni che si ripetono senza giunte: rosso e verde la pendenza delle onde, blu la rete di luce, alfa l'altezza
function onde(an) {
  const n = 256, r = rng(77), D = new Uint8Array(n * n * 4), H = new Float32Array(n * n), X = new Float32Array(n * n), Z = new Float32Array(n * n);
  for (let w = 0; w < 30; w++) { const a = r() * TAU, k = 2 + r() * 5.6, kx = Math.round(Math.cos(a) * k), kz = Math.round(Math.sin(a) * k), m = Math.hypot(kx, kz), f = r() * TAU; if (!m) continue; const A = 1 / m, sa = new Float32Array(n), ca = new Float32Array(n); for (let i = 0; i < n; i++) { sa[i] = Math.sin(TAU * kx * i / n + f); ca[i] = Math.cos(TAU * kx * i / n + f); } for (let j = 0; j < n; j++) { const sb = Math.sin(TAU * kz * j / n), cb = Math.cos(TAU * kz * j / n); for (let i = 0; i < n; i++) { const q = j * n + i, s = sa[i] * cb + ca[i] * sb, c = ca[i] * cb - sa[i] * sb; H[q] += A * s; X[q] += A * kx * c; Z[q] += A * kz * c; } } }
  let h0 = 1e9, h1 = -1e9, v = 0; for (let q = 0; q < n * n; q++) { h0 = Math.min(h0, H[q]); h1 = Math.max(h1, H[q]); v += X[q] * X[q] + Z[q] * Z[q]; } v = Math.sqrt(v / n / n / 2) * 3;
  const C = 7, pt = Array.from({ length: C * C }, () => [.12 + r() * .76, .12 + r() * .76]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n * C, y = j / n * C, a = Math.floor(x), b = Math.floor(y); let d1 = 9, d2 = 9; for (let u = -1; u < 2; u++) for (let w = -1; w < 2; w++) { const p = pt[((b + w + C) % C) * C + (a + u + C) % C], d = Math.hypot(a + u + p[0] - x, b + w + p[1] - y); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } const e = d2 - d1, q = j * n + i, o = q * 4; D[o] = clamp(.5 + X[q] / v * .5) * 255; D[o + 1] = clamp(.5 + Z[q] / v * .5) * 255; D[o + 2] = clamp((1 - ss(0, .15, e)) * .72 + (1 - ss(0, .5, e)) * .28) * 255; D[o + 3] = (H[q] - h0) / (h1 - h0) * 255; }
  const t = new T.DataTexture(D, n, n, T.RGBAFormat, T.UnsignedByteType); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; return t;
}
// quanto manca alla riva (o al pilone di un ponte), in ogni punto del fiume
const RX = 304, RZ = 70, RZ0 = -20;
function riva() {
  const w = 768, h = 192, D = new Uint8Array(w * h), pil = BR.filter(b => b.z1 - b.z0 > 14).map(b => [b.x, (b.z0 + b.z1) / 2, b.w]), e = .35;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = ((i + .5) / w - .5) * RX, z = (j + .5) / h * RZ + RZ0; let d = -dRiver(x, z); if (d > 0 && d < 6) { const g = Math.hypot(dRiver(x + e, z) - dRiver(x - e, z), dRiver(x, z + e) - dRiver(x, z - e)) / (2 * e); d /= Math.max(.3, Math.min(3, g)); } for (const [px, pz, pw] of pil) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(x - px) - pw), z - pz) - .12); D[j * w + i] = clamp(d / 5) * 255; }
  const t = new T.DataTexture(D, w, h, T.RedFormat, T.UnsignedByteType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

const A = { uOnde: { value: null }, uRiva: { value: null }, uSpec: { value: null }, uRis: { value: new T.Vector3(1, 1, 0) }, uGal: { value: Array.from({ length: 8 }, () => new T.Vector4(0, -999, 1, 0)) } };
LUCE.uOnde = A.uOnde;

const TESTA = `varying vec3 vW; varying vec4 vS; varying float vZ; uniform vec3 uSole, uDir, uNebC; uniform vec2 uNeb; uniform sampler2D uOnde; ${LIFE}
float h2( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5 ); }
vec3 cieloA( float y ) { vec3 a = mix( vec3( 1.0, .80, .70 ), vec3( .50, .80, 1.0 ), smoothstep( .02, .26, y ) ); a = mix( a, vec3( .12, .46, .95 ), smoothstep( .25, .9, y ) ); vec3 b = mix( vec3( .62, .38, .66 ), vec3( .16, .16, .50 ), smoothstep( .0, .4, y ) ); return mix( a, b, uNight ); }`;
const CODA = `
      gl_FragColor = vec4( c, al );
      #include <tonemapping_fragment>
      gl_FragColor = linearToOutputTexel( gl_FragColor );
      gl_FragColor.rgb = mix( gl_FragColor.rgb, uNebC, smoothstep( uNeb.x, uNeb.y, length( cameraPosition - vW ) ) );
      ${RESA}`;
const VERT = `attribute vec4 aS; attribute float aZ; varying vec3 vW; varying vec4 vS; varying float vZ; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vS = aS; vZ = aZ; gl_Position = projectionMatrix * viewMatrix * w; }`;

// tipo: 'fiume' si specchia, ha la corrente, i petali e le scie delle barchette; 'vasca' è l'acqua ferma delle fontane
export function acqua(tipo) {
  const F = tipo === 'fiume', P = tipo === 'piscina'; // la piscina è trasparente: si vede il mosaico sul fondo
  return new T.ShaderMaterial({ side: T.DoubleSide, ...(P ? { transparent: true, depthWrite: false } : {}), uniforms: { ...U, ...LUCE, ...A, ...(F ? { uCosta: COSTA, uIso: ISO } : {}) }, vertexShader: VERT, fragmentShader: `${TESTA} ${VOLTA_R} ${F ? MARE_VAR + MARE_FN : ''} ${F ? 'uniform sampler2D uRiva, uSpec; uniform vec3 uRis; uniform vec4 uGal[ 8 ];' : ''}
    void main() {
      float ed, L = lifeAt( vW.xz, ed ), t = uTime, al = 1.0; vec3 V = cameraPosition - vW; float D = length( V ); V /= D; vec2 p = vW.xz;
      float sh = ${F ? `texture2D( uRiva, vec2( p.x / ${RX.toFixed(1)} + .5, ( p.y - ${RZ0.toFixed(1)} ) / ${RZ.toFixed(1)} ) ).r * 5.0` : 'min( min( vS.x, vS.y ), min( vS.z, vS.w ) )'};
      // tre strati di onde morbide
      ${F ? 'vec2 f = vec2( p.x - t * .30, vZ );' : 'vec2 f = p;'}
      vec4 a = texture2D( uOnde, f * .072 + t * vec2( .007, .005 ) ), b = texture2D( uOnde, f.yx * vec2( .105, -.098 ) + t * vec2( -.009, .013 ) ), d = texture2D( uOnde, f * .29 + t * vec2( -.021, .028 ) );
      vec2 n = ( a.xy + b.yx - 1.0 ) * .8 + ( d.xy - .5 ) * .62; float h = a.a * .5 + b.a * .5;
      ${F ? `float sc = 0.0, on = 0.0; for ( int i = 0; i < 8; i ++ ) { vec4 g = uGal[ i ]; vec2 q = p - g.xy; if ( dot( q, q ) > 20.0 ) continue; float m = length( g.zw ); q = vec2( dot( q, g.zw ), dot( q, vec2( - g.w, g.z ) ) ) / ( m * m ); float r = length( q * vec2( .56, 1.35 ) ); float rq = r + ( d.a - .5 ) * .26; sc = max( sc, smoothstep( 1.12, 1.04, rq ) * smoothstep( .84, .92, rq ) ); on += sin( r * 6.0 - t * 3.0 ) * exp( - max( r - 1.0, 0.0 ) * 1.1 ) * smoothstep( .9, 1.1, r ); } n += on * .20;` : ''}
      vec3 N = normalize( vec3( n.x * .30, 1.0, n.y * .30 ) );
      // il colore: turchese a riva, azzurro e poi blu al centro
      float pr = sh + ( h - .5 ) * 1.5; vec3 c = mix( vec3( .17, .88, .74 ), vec3( .015, .52, .88 ), smoothstep( .0, ${F ? '1.9' : '2.6'}, pr ) ); c = mix( c, vec3( .010, .27, .80 ), smoothstep( 1.6, 5.0, pr ) * ${F ? '.85' : '.45'} ); c *= .84 + .34 * h;
      // la rete di luce che balla sul fondo
      float w = texture2D( uOnde, p * .135 + n * .030 + t * vec2( .010, .013 ) ).b, w2 = texture2D( uOnde, p.yx * .165 - n * .026 - t * vec2( .012, .008 ) ).b, web = w * w2 * 1.25 + .16 * max( w, w2 ), vic = clamp( 1.25 - D * .020, .0, 1.0 ); c += vec3( .42, .95, .86 ) * web * ( .20 + .42 * smoothstep( 3.6, .3, sh ) ) * vic;
      c = mix( c, c * vec3( .26, .30, .62 ), uNight ); c *= 1.0 - .60 * uVoltaK.y;
      // lo specchio
      float nv = max( dot( N, V ), 0.0 ), fr = pow( 1.0 - nv, 3.6 ); vec3 rd = reflect( - V, N ); vec3 sk = cieloA( abs( rd.y ) ); float cl = texture2D( uNoise, rd.xz / ( .35 + abs( rd.y ) ) * .16 + t * .0016 ).r; sk = mix( sk, mix( vec3( 1.0, .97, .97 ), vec3( .52, .42, .78 ), uNight ), smoothstep( .50, .68, cl ) * .55 ); sk = voltaR( sk, rd );
      ${F ? `vec2 su = gl_FragCoord.xy * uRis.xy; float kd = clamp( 10.0 / D, .14, 1.0 ); vec2 du = ( n - ( d.xy - .5 ) * .40 ) * vec2( .026, .060 ) * kd; vec4 m = ( texture2D( uSpec, su + du + vec2( .0030, .0 ) * kd ) + texture2D( uSpec, su + du * 1.4 + vec2( -.0025, .012 ) * kd ) + texture2D( uSpec, su + du * .65 + vec2( .0010, -.010 ) * kd ) + texture2D( uSpec, su + du * 1.1 + vec2( -.0045, -.004 ) * kd ) ) * .25; float ma = m.a * uRis.z; vec3 mc = m.rgb / max( m.a, .004 ); mc *= mc; mc = max( vec3( 0.0 ), mix( vec3( dot( mc, vec3( .30, .55, .15 ) ) ), mc, 1.25 ) );
      c = mix( c, mix( sk, mc * vec3( 1.02, 1.10, 1.16 ) + vec3( .02, .05, .07 ), ma ), clamp( mix( .06 + fr * .62, .45 + fr * .52, ma ), 0.0, .88 ) );` : 'c = mix( c, sk, clamp( .05 + fr * .60, 0.0, .7 ) );'}
      // il sole che brilla
      float so = max( dot( rd, uDir ), 0.0 ); c += uSole * ( pow( so, 220.0 ) * .9 + pow( so, 26.0 ) * .045 );
      // sottili linee d'acqua, come disegnate a mano
      float li = h * 5.0 + ( d.a - .5 ) * .9, fw = fwidth( li ), lm = smoothstep( .50, .64, texture2D( uNoise, f * .021 + .37 ).r ); c += vec3( .85, 1.0, 1.0 ) * smoothstep( .055 + fw, .055 - fw * .2, abs( fract( li ) - .5 ) ) * lm * smoothstep( .55, .12, fw ) * .30 * ( 1.0 - .55 * uNight );
      // schiuma a riva: un bordo bianco e un'ondina che arriva
      vec3 sp = mix( vec3( 1.0, 1.0, 1.0 ), vec3( .62, .62, .92 ), uNight ); float nz = texture2D( uOnde, p * .19 + t * vec2( .014, -.011 ) ).a - .5, q1 = sh - .11 - .05 * sin( t * 1.2 + p.x * .8 + p.y * .5 ) - nz * .40, f1 = max( fwidth( q1 ), .003 ); float sf = 1.0 - smoothstep( - f1, f1, q1 );
      float q2 = sh * 1.35 + t * .15 + nz * 1.5, f2 = fwidth( q2 ); sf = max( sf, smoothstep( .10 + f2, .10 - f2 * .3, abs( fract( q2 ) - .5 ) ) * smoothstep( 1.6, .5, sh ) * smoothstep( .6, .15, f2 ) * .62 * smoothstep( -.22, .10, nz ) );
      ${F ? 'sf = max( sf, sc * .85 ); sf = max( sf, smoothstep( .55, .9, on ) * .5 );' : ''} c = mix( c, sp, sf * .92 );
      ${F ? `// petali di ciliegio portati dalla corrente
      if ( D < 46.0 ) { vec2 g = ( f + n * .16 ) / 1.05, ce = floor( g ), u = fract( g ) - .5; float hh = h2( ce ); if ( hh > .60 ) { vec2 o = ( vec2( fract( hh * 57.3 ), fract( hh * 91.7 ) ) - .5 ) * .6; float an = hh * 40.0 + t * ( hh - .8 ), cs = cos( an ), sn = sin( an ); vec2 k = mat2( cs, - sn, sn, cs ) * ( u - o ) * 1.05 / ( .070 + .035 * fract( hh * 13.7 ) ); float dp = length( vec2( k.x + .35 * k.y * k.y, k.y * 1.5 ) ), aa = .02 * D + .06; vec3 pc = mix( vec3( 1.0, .42, .62 ), vec3( 1.0, .78, .86 ), fract( hh * 7.1 ) ) * mix( 1.0, .5, uNight ); c = mix( c, c * .72, ( 1.0 - smoothstep( 1.0, 1.7, dp ) ) * .5 * step( D, 20.0 ) ); c = mix( c, pc, ( 1.0 - smoothstep( 1.0 - aa, 1.0 + aa, dp ) ) * smoothstep( 46.0, 34.0, D ) ); } }` : ''}
      // stelline di luce
      { vec2 g = p / ${F ? '1.9' : '1.1'}, ce = floor( g ); float hh = h2( ce + 7.0 ), tw = smoothstep( .86, 1.0, sin( t * ( .7 + hh * 1.3 ) + hh * 60.0 ) ); if ( tw > 0.0 ) { vec2 o = ( vec2( fract( hh * 31.3 ), fract( hh * 77.7 ) ) - .5 ) * .6, k = ( fract( g ) - .5 - o ) * ${F ? '1.9' : '1.1'}, ri = normalize( vec2( V.z, - V.x ) + 1e-4 ); float x = abs( dot( k, ri ) ), y = abs( dot( k, vec2( - ri.y, ri.x ) ) ) * max( V.y, .10 ), sz = ${F ? '.15 + .005 * D' : '.12'}; c += vec3( 1.0, .97, .86 ) * max( 0.0, 1.0 - sqrt( x / sz ) - sqrt( y / sz ) ) * tw * 2.2 * smoothstep( 70.0, 30.0, D ); } }
      ${P ? 'al = clamp( .34 + .22 * smoothstep( .0, 3.0, sh ) + fr * .60 + sf * .55 + web * .20, .0, .96 );' : ''}
      c = mix( sleepy( c ) * .95, c, L ) + vec3( 1.0, .7, .35 ) * ed * .5;
      ${F ? `{ /* le foci: l'acqua del fiume diventa quella del mare */ float km = max( smoothstep( ${(FOCI[0] + 17).toFixed(1)}, ${(FOCI[0] + 1.5).toFixed(1)}, p.x ), smoothstep( ${(FOCI[1] - 17).toFixed(1)}, ${(FOCI[1] - 1.5).toFixed(1)}, p.x ) ); if ( km > .001 ) { float am; vec3 cm = mareC( p, V, D, costaA( p ), vec2( 0.0 ), 0.0, am ); c = mix( c, cm, km ); } }` : ''}${CODA}
    }` });
}
// le cascate ai bordi della città
export function cascata() {
  return new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...U, ...LUCE, ...A }, vertexShader: VERT, fragmentShader: `${TESTA}
    void main() { float ed, L = lifeAt( vW.xz, ed ), t = uTime; vec2 u = vS.xy; float n = texture2D( uOnde, vec2( u.x * 1.9, u.y * .50 - t * .16 ) ).a, n2 = texture2D( uOnde, vec2( u.x * 4.3 + .3, u.y * 1.05 - t * .30 ) ).a, w = texture2D( uOnde, vec2( u.x * 2.6, u.y * .8 - t * .23 ) ).b;
      vec3 c = mix( vec3( .05, .58, .92 ), vec3( .30, .88, .96 ), smoothstep( .3, .7, n ) ); float s = smoothstep( .56, .66, n * .55 + n2 * .45 + w * .12 ); s = max( s, smoothstep( .10, .0, u.y + ( n2 - .5 ) * .07 ) ); s = max( s, smoothstep( .35, .95, u.y ) * .7 ); c = mix( c, vec3( 1.0 ), s * .88 ); c = mix( c, c * vec3( .42, .42, .82 ), uNight ); float al = smoothstep( 1.0, .5, u.y ) * smoothstep( .0, .05, u.x ) * smoothstep( 1.0, .95, u.x ) * .96; c = mix( sleepy( c ) * .95, c, L );${CODA}
    }` });
}

// ---------------------------------------------------------------- lo specchio: la città capovolta, disegnata in piccolo con le forme leggere
const V1 = new T.Vector3(), K = new T.Color();
const NS = 128;
export class Specchio {
  constructor(mo, W, Q) {
    this.mo = mo; this.W = W; this.h = Q.specchio || 0; this.conta = { tri: 0, dis: 0 }; if (!this.h) return; this.s = new T.Scene(); this.s.matrixWorldAutoUpdate = false; this.rt = new T.WebGLRenderTarget(16, 16, { generateMipmaps: false, samples: 4 }); A.uSpec.value = this.rt.texture;
    const m = this.m = new T.ShaderMaterial({ side: T.DoubleSide, vertexColors: true, uniforms: { ...U, ...LUCE }, vertexShader: `attribute vec4 aK; varying vec4 vC; uniform vec3 uSole, uCielo, uTerra, uDir; uniform float uNight; void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vec3 N = normalize( mat3( modelMatrix ) * normal ), a = color.rgb, g = a * aK.x; float k = aK.y * 255.0; if ( aK.x > .02 && ( k < 4.5 || k > 5.5 ) ) a *= aK.x > .985 ? .92 : .60; vec3 o = a * .31831 * ( uSole * max( dot( N, uDir ), 0.0 ) * .86 + mix( uTerra, uCielo, .5 * N.y + .5 ) ) + g * ( .95 + .75 * uNight ); o = o * 1.12 + ( a * .22 + vec3( .030, .022, .026 ) ) * mix( 1.0, .45, uNight ); vC = vec4( sqrt( clamp( o, 0.0, 1.0 ) ), w.y - ( ${LIV.toFixed(2)} ) ); w.y = ${(2 * LIV).toFixed(2)} - w.y; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: 'varying vec4 vC; void main() { if ( vC.a < 0.0 ) discard; gl_FragColor = vec4( vC.rgb, 1.0 ); }' });
    this.L = []; for (const c of mo.L) for (const f of c.far) { const b = f.g.boundingBox; if (b.max.y < LIV || Math.abs((b.min.z + b.max.z) / 2 - zr((b.min.x + b.max.x) / 2)) > 100) continue; this.L.push({ o: this.vista(f.g), L: f.L, b, s: new T.Box3(new T.Vector3(b.min.x, 2 * LIV - b.max.y, b.min.z), new T.Vector3(b.max.x, 2 * LIV - Math.max(b.min.y, LIV), b.max.z)) }); }
    this.M = mo.mob.filter(o => !o.isInstancedMesh && o.geometry.userData.L).map(o => ({ o, v: this.vista(o.geometry) })); this.sf = new T.Sphere(); this.fv = new Float64Array(NS).fill(-1); this.fn = new Float32Array(NS); this.ff = new Float32Array(NS); this.giro = 0; this.C = new T.Vector3(0, -99, 0);
  }
  vista(g) { const q = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color', 'aK']) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.boundingSphere = g.boundingSphere; const o = new T.Mesh(q, this.m); o.frustumCulled = false; o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; o.visible = false; this.s.add(o); return o; }
  // quando qualcosa in città cambia (la casa di Bea passa a un altro livello) lo specchio lascia andare le forme vecchie e prende le nuove
  aggiorna() { if (!this.h) return; const vivi = new Set(this.mo.mob); this.M = this.M.filter(({ o, v }) => { if (vivi.has(o)) return true; v.removeFromParent(); return false; }); const ho = new Set(this.M.map(q => q.o)); for (const o of vivi) if (!ho.has(o) && !o.isInstancedMesh && o.geometry.userData.L) this.M.push({ o, v: this.vista(o.geometry) }); }
  // per ogni direzione attorno alla telecamera: da che distanza a che distanza c'è acqua
  acque(i) { if (this.fv[i] === this.giro) return; this.fv[i] = this.giro; const { x, z } = this.C, a = (i + .5) / NS * TAU, s = Math.sin(a), c = Math.cos(a); let n = 1e9, f = -1; for (let d = .5; d < 94; d += 1.5) if (dRiver(x + s * d, z + c * d) < .7 + d * PI / NS) { if (n > d) n = d; f = d; } n -= 1.5; f += 1.5; const H = this.C.y - LIV; if (n > 1.5) n = H > 1.3 ? n * H / (H - 1.2) : 1e9; if (n > f) { n = 1e9; f = -1; } this.fn[i] = n; this.ff[i] = f; } // la riva nasconde l'acqua vicina al bordo
  siVede(cam) { const e = cam.matrixWorld.elements, a = Math.atan2(-e[8], -e[10]), hf = Math.min(PI, Math.atan(Math.tan(cam.fov * PI / 360) * cam.aspect) / Math.max(.3, Math.cos(Math.asin(clamp(-e[9], -1, 1)))) + .06); for (let i = Math.floor((a - hf) / TAU * NS), j = Math.floor((a + hf) / TAU * NS); i <= j; i++) { const k = i & NS - 1; this.acque(k); if (this.ff[k] > 0) return true; } return false; }
  // un punto alto h sopra l'acqua si riflette a distanza d·H/(H+h): se lì non c'è acqua, nello specchio non serve
  riflette(x0, z0, x1, z1, y) { const C = this.C, H = Math.max(.4, C.y - LIV), dx = Math.max(x0 - C.x, 0, C.x - x1), dz = Math.max(z0 - C.z, 0, C.z - z1), dn = Math.hypot(dx, dz); if (dn < 1.5) return true; const t = Math.atan2((x0 + x1) / 2 - C.x, (z0 + z1) / 2 - C.z); let a = 0, b = 0, df = 0; for (let k = 0; k < 4; k++) { const X = (k & 1 ? x1 : x0) - C.x, Z = (k & 2 ? z1 : z0) - C.z; let q = Math.atan2(X, Z) - t; if (q > PI) q -= TAU; if (q < -PI) q += TAU; if (q < a) a = q; if (q > b) b = q; df = Math.max(df, Math.hypot(X, Z)); } const q = dn * H / (H + Math.max(0, y - LIV)); for (let i = Math.floor((t + a) / TAU * NS), j = Math.floor((t + b) / TAU * NS); i <= j; i++) { const k = i & NS - 1; this.acque(k); if (q < this.ff[k] && df > this.fn[k]) return true; } return false; }
  // disegna il riflesso solo se il fiume si vede davvero
  specchia(r, cam) {
    const mo = this.mo, P = cam.position, fr = mo.fr, n = this.conta, G = A.uGal.value; n.tri = n.dis = 0; let dm = 1e9; for (const f of this.W.fiume) if (fr.intersectsBox(f.b)) { const d = f.b.distanceToPoint(P); if (d < dm && (d < 6 || !mo.nascosto(f.c.x, f.c.z, f.r, .6))) dm = d; }
    const B = (this.W.galle || []).map(b => { const q = b.o.position; return [q, (q.x - P.x) ** 2 + (q.z - P.z) ** 2, b]; }).sort((a, b) => a[1] - b[1]); for (let i = 0; i < 8; i++) { const b = B[i]; if (b) { const y = b[2].o.rotation.y + ( b[2].a || 0 ), k = b[2].g || 1; G[i].set(b[0].x, b[0].z, Math.cos(y) * k, -Math.sin(y) * k); } else G[i].set(0, -999, 1, 0); }
    if (this.h && this.C.distanceTo(P) > .25) { this.C.copy(P); this.giro++; }
    if (!this.h || dm > 90 || !this.siVede(cam)) { A.uRis.value.z = 0; return; } A.uRis.value.z = 1 - ss(66, 90, dm); const el = r.domElement, h = Math.min(this.h, el.height >> 1), w = Math.round(h * el.width / el.height); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h); A.uRis.value.x = 1 / el.width; A.uRis.value.y = 1 / el.height;
    for (const c of this.L) { const b = c.b, v = c.o.visible = fr.intersectsBox(c.s) && this.riflette(b.min.x, b.min.z, b.max.x, b.max.z, b.max.y); if (!v) continue; const k = b.distanceToPoint(P) < 16 ? 5 : 6; c.o.geometry.setDrawRange(c.L[k * 2], c.L[k * 2 + 1]); c.o.visible = c.L[k * 2 + 1] > 0; n.tri += c.L[k * 2 + 1] / 3; n.dis++; }
    for (const { o, v } of this.M) { v.visible = false; let q = o; while (q && q.visible) q = q.parent; if (q) continue; const e = o.matrixWorld.elements; if (Math.abs(e[14] - zr(e[12])) > 60) continue; const s = this.sf.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); s.center.y = 2 * LIV - s.center.y; if (!fr.intersectsSphere(s) || !this.riflette(s.center.x - s.radius, s.center.z - s.radius, s.center.x + s.radius, s.center.z + s.radius, 2 * LIV - s.center.y + s.radius)) continue; const L = o.geometry.userData.L, k = V1.copy(s.center).distanceTo(P) < 30 ? 4 : 5; v.geometry.setDrawRange(L[k * 2], L[k * 2 + 1]); v.matrixWorld.copy(o.matrixWorld); v.visible = L[k * 2 + 1] > 0; n.tri += L[k * 2 + 1] / 3; n.dis++; }
    const old = r.getRenderTarget(), ca = r.getClearAlpha(); r.getClearColor(K); r.setClearColor(0x000000, 0); r.setRenderTarget(this.rt); r.render(this.s, cam); r.setRenderTarget(old); r.setClearColor(K, ca);
  }
}

// ---------------------------------------------------------------- le superfici
export function lastra(P, S, Z, I) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(S, 4)); g.setAttribute('aZ', new T.Float32BufferAttribute(Z, 1)); g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
export function senna(scene, W, Q) {
  A.uOnde.value = onde(Q.aniso); A.uRiva.value = riva(); const m = acqua('fiume'), [xo, xe] = FOCI, N = 14, n = 14; W.fiume = [];
  for (let u = 0; u < N; u++) { const P = [], S = [], Z = [], I = []; for (let i = 0; i <= n; i++) { const x = xo + (xe - xo) * (u + i / n) / N; for (let j = 0; j < 2; j++) { const d = (j * 2 - 1) * (wr(x) + .2); P.push(x, LIV, zr(x) + d); S.push(0, 0, 0, 0); Z.push(d); } } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } const g = lastra(P, S, Z, I), o = new T.Mesh(g, m), b = g.boundingBox; o.matrixAutoUpdate = false; scene.add(o); W.fiume.push({ o, b, c: b.getCenter(new T.Vector3()), r: Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2 }); }
}
// vasche e fontane: tonde [x, y, z, raggio] o rettangolari [x, y, z, larghezza, profondità]
export function vasche(scene, L, m = acqua('vasca')) {
  for (const p of L) { const [x, y, z, a, b] = p; let g; /* un laghetto: a dice quanto è lontana la riva in ogni direzione, b quanto è largo l'isolotto nel mezzo */ if (typeof a === 'function') { const P = [], S = [], I = [], k = 96, m = 5; for (let i = 0; i < k; i++) { const q = i / k * TAU, R = a(q), r0 = b || .01; for (let j = 0; j <= m; j++) { const r = r0 + (R - r0) * j / m; P.push(x + Math.sin(q) * r, y, z + Math.cos(q) * r); S.push(R - r, b ? r - r0 : 99, 99, 99); if (j < m) { const A = i * (m + 1) + j, B = (i + 1) % k * (m + 1) + j; I.push(A, A + 1, B + 1, A, B + 1, B); } } } g = lastra(P, S, new Array(P.length / 3).fill(0), I); } else if (b) g = lastra([x - a / 2, y, z - b / 2, x + a / 2, y, z - b / 2, x + a / 2, y, z + b / 2, x - a / 2, y, z + b / 2], [0, a, 0, b, a, 0, 0, b, a, 0, b, 0, 0, a, b, 0], [0, 0, 0, 0], [0, 2, 1, 0, 3, 2]); else { const P = [x, y, z], S = [a, 99, 99, 99], I = [], k = 48; for (let i = 0; i < k; i++) { const q = i / k * TAU; P.push(x + Math.sin(q) * a, y, z + Math.cos(q) * a); S.push(0, 99, 99, 99); I.push(0, i + 1, (i + 1) % k + 1); } g = lastra(P, S, new Array(k + 1).fill(0), I); } const o = new T.Mesh(g, m); o.matrixAutoUpdate = false; scene.add(o); } return m;
}
