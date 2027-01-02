// La volta: il cielo delle grandi magie. Si stende sopra quello di sempre, lo fa diventare notte profonda e ci accende dentro stelle, aurore e la Via Lattea.
// L'aurora ha volume vero: prima si disegna dall'alto la traccia delle tende (orma), poi per ogni direzione del cielo si attraversa la tenda dal basso in alto (tenda).
// Tutto questo sta in un'immagine piccola, rifatta un fotogramma sì e uno no: così il telefono non fatica, e la stessa immagine si specchia nel mare.
import * as T from 'three';
import { U, clamp } from './core.js';
const { sin, cos, PI, random } = Math, TAU = PI * 2, NC = 5;
const QUADRO = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const CIELO_V = 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4( mat3( viewMatrix ) ) * vec4( position, 1.0 ); gl_Position = p.xyww; }';
const VERSO = 'const float PI = 3.14159265; vec3 verso( vec2 u ) { float a = ( u.x - .5 ) * 2.0 * PI, e = u.y * .5 * PI; return vec3( sin( a ) * cos( e ), sin( e ), cos( a ) * cos( e ) ); } vec2 carta( vec3 d ) { return vec2( atan( d.x, d.z ) / ( 2.0 * PI ) + .5, asin( clamp( d.y, 0.0, 1.0 ) ) / ( .5 * PI ) ); }';
const CASO = 'float h1( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); } float h3( vec3 p ) { p = fract( p * .3183099 + .1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); } float n3( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( h3( i ), h3( i + vec3( 1, 0, 0 ) ), f.x ), mix( h3( i + vec3( 0, 1, 0 ) ), h3( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( h3( i + vec3( 0, 0, 1 ) ), h3( i + vec3( 1, 0, 1 ) ), f.x ), mix( h3( i + vec3( 0, 1, 1 ) ), h3( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); } float fbm( vec3 p ) { float a = .5, s = 0.0; for ( int i = 0; i < 6; i++ ) { s += a * n3( p ); p = p * 2.03 + 1.7; a *= .5; } return s; }';
// i colori delle tende: l'orlo in basso, il corpo, la cima
export const TINTE = { smeraldo: ['#ff5fae', '#2dff9a', '#6a5cff'], rosa: ['#ffd36a', '#ff4fa8', '#7a3cff'], ghiaccio: ['#c8fff4', '#28d8ff', '#a05cff'], arcobaleno: ['#ff4f7a', '#ffe04a', '#38f0c0'] };
const lin = h => { const c = new T.Color(h); return new T.Vector3(c.r, c.g, c.b); };
export class Volta {
  constructor(g) {
    const st = g.st, Q = st.Q, alta = Q.name === 'alta', leg = Q.name === 'leggera', rt = (w, h, o) => new T.WebGLRenderTarget(w, h, { depthBuffer: false, stencilBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });
    this.g = g; this.r = st.r; this.n = 0; this.on = 0; this.k = { au: 0, vi: 0, st: 0, buio: 0 }; this.w = alta ? 1024 : leg ? 512 : 768; this.h = this.w >> 2;
    this.orma = rt(leg ? 384 : 512, leg ? 384 : 512, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.tenda = rt(this.w, this.h, { type: T.HalfFloatType, wrapS: T.RepeatWrapping }); this.via = null; this.Q = Q;
    this.sc = new T.Scene(); this.ca = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.pi = new T.Mesh(new T.PlaneGeometry(2, 2)); this.pi.frustumCulled = false; this.sc.add(this.pi);
    this.t = { value: 0 }; const col = this.col = { uC0: { value: lin(TINTE.smeraldo[0]) }, uC1: { value: lin(TINTE.smeraldo[1]) }, uC2: { value: lin(TINTE.smeraldo[2]) }, uArco: { value: 0 } };
    this.mO = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: this.t, uNoise: U.uNoise, uForza: { value: 1 } }, vertexShader: QUADRO, fragmentShader: `varying vec2 vUv; uniform float uT, uForza; uniform sampler2D uNoise;
      float no( vec2 p ) { return texture2D( uNoise, p ).r; }
      void main() { vec2 p = ( vUv - .5 ) * 20.0; p += ( vec2( no( p * .020 + uT * .0016 ), no( p * .020 + .43 - uT * .0013 ) ) - .5 ) * 7.0; float I = 0.0, A = 0.0, H = 0.0;
        for ( int i = 0; i < 5; i++ ) { float c = float( i ), o = ( c - 2.0 ) * 3.1 + ( mod( c, 2.0 ) - .5 ) * .7; vec2 q = i == 1 || i == 3 ? vec2( p.y, p.x ) : p; float x = q.x, v = q.y - o - 1.25 * sin( x * .42 + c * 2.1 + uT * .050 ) - .42 * sin( x * 1.15 - uT * .085 + c * 1.3 ) - .16 * sin( x * 3.3 + uT * .16 + c );
          float r = no( vec2( x * .085 + c * .37 + uT * .0030, c * .21 + .1 ) ), f = .55 * no( vec2( x * .30 - uT * .0075, c * .17 + .55 ) ) + .45 * no( vec2( x * .95 + uT * .012, c * .29 + .15 ) ), l = smoothstep( .20, .46, no( vec2( x * .012 + c * .31 - uT * .0011, .7 + c * .13 ) ) ), a = ( v > 0.0 ? exp( - v * 9.0 ) : exp( v * 3.2 ) ) * l * ( .16 + 3.4 * smoothstep( .30, .66, r ) * smoothstep( .30, .68, f ) );
          I += a; A += a * clamp( r * .7 + f * .6 - .2, 0.0, 1.0 ); H += a * ( .5 + .5 * sin( x * .34 + c * 1.9 + uT * .02 ) ); }
        float k = 1.0 / max( I, .0001 ); gl_FragColor = vec4( clamp( I * .55 * uForza, 0.0, 1.0 ), A * k, H * k, 1.0 ); }` });
    const PASSI = alta ? 44 : leg ? 22 : 32;
    this.mT = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uO: { value: this.orma.texture }, uK: { value: 0 }, uS: { value: 0 }, ...col }, vertexShader: QUADRO, fragmentShader: `varying vec2 vUv; uniform sampler2D uO; uniform float uK, uS, uArco; uniform vec3 uC0, uC1, uC2; ${VERSO} ${CASO}
      vec3 arco( float h ) { return .55 + .45 * cos( 6.2832 * ( h + vec3( 0.0, .33, .67 ) ) ); }
      void main() { vec3 d = verso( vUv ); vec3 c = vec3( 0.0 ); if ( d.y > .035 && uK > 0.0 ) { vec2 q = d.xz / d.y * .92; float dl = length( q ) * 3.4 / float( ${PASSI} ) * ${(leg ? 384 : 512).toFixed(1)} / 20.0, lod = clamp( log2( max( dl, 1.0 ) ), 0.0, 4.5 ), j = h1( gl_FragCoord.xy + uS );
          for ( int i = 0; i < ${PASSI}; i++ ) { float f = ( float( i ) + j ) / float( ${PASSI} ), h = 1.0 + 3.4 * f; vec2 p = q * h; float via = smoothstep( 9.8, 6.0, max( abs( p.x ), abs( p.y ) ) ); if ( via <= 0.0 ) break; vec4 s = textureLod( uO, p / 20.0 + .5, lod ); float a = s.r * via * smoothstep( 0.0, .045, f ) * exp( - f * mix( 6.5, 1.5, s.g ) );
            vec3 k = mix( uC0, uC1, smoothstep( .0, .075, f ) ); k = mix( k, uC2, smoothstep( .16, .62, f ) ); if ( uArco > 0.0 ) k = mix( k, arco( s.b * 1.4 + f * .5 ), uArco ); c += k * a; }
          c *= ${(34 / PASSI).toFixed(4)} * uK * smoothstep( .035, .16, d.y ); } gl_FragColor = vec4( c, 1.0 ); }` });
    const u = this.u = { uTime: U.uTime, uTe: { value: this.tenda.texture }, uVi: { value: this.tenda.texture }, uAk: { value: 0 }, uVk: { value: 0 }, uSk: { value: 0 }, uBu: { value: 0 }, uGi: { value: 0 }, uCa: { value: Array.from({ length: NC }, () => new T.Vector4(0, 1, 0, -99)) }, uCb: { value: Array.from({ length: NC }, () => new T.Vector4(0, 0, 0, 1)) } };
    this.o = new T.Mesh(new T.SphereGeometry(1, 40, 24), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: u, vertexShader: CIELO_V, fragmentShader: `varying vec3 vD; uniform float uTime, uAk, uVk, uSk, uBu, uGi; uniform sampler2D uTe, uVi; uniform vec4 uCa[ ${NC} ], uCb[ ${NC} ]; ${VERSO} ${CASO}
      vec3 punti( vec3 d, float K, float quante, float gr, float seme ) { vec3 q = abs( d ); vec2 p = q.y > q.x && q.y > q.z ? d.xz / q.y : q.x > q.z ? d.yz / q.x + 7.0 : d.xy / q.z + 13.0; p *= K; vec2 c = floor( p ); float r = h1( c + seme ); if ( r < 1.0 - quante ) return vec3( 0.0 ); float a = h1( c + seme + 3.1 ), b = h1( c + seme + 7.7 ), m = pow( h1( c + seme + 5.3 ), 5.0 ); vec2 o = fract( p ) - vec2( a, b ) * .6 - .2; float l = length( o ), g = gr * ( .55 + 1.3 * m ), s = smoothstep( g, 0.0, l ); s = s * s * ( .35 + 1.6 * m ); float rg = max( smoothstep( g * .18, 0.0, abs( o.x ) ), smoothstep( g * .18, 0.0, abs( o.y ) ) ) * smoothstep( g * 3.2, 0.0, l ) * smoothstep( .45, .9, m ); vec3 t = mix( vec3( .62, .76, 1.0 ), vec3( 1.0, .84, .62 ), a ); return t * ( s + rg * .8 ) * ( .72 + .28 * sin( uTime * ( 1.2 + b * 3.4 ) + a * 40.0 ) ); }
      void main() { vec3 d = normalize( vD ); float su = smoothstep( -.015, .16, d.y ); if ( d.y < -.03 ) discard; vec2 uv = carta( d ); vec3 c = vec3( 0.0 );
        vec3 fo = mix( vec3( .060, .034, .150 ), vec3( .003, .007, .036 ), smoothstep( .0, .50, d.y ) ); float bu = uBu * smoothstep( -.03, .10, d.y ); c += fo * bu;
        if ( uSk > 0.0 ) { float z = uGi * 6.28318; vec3 e = vec3( d.x * cos( z ) - d.z * sin( z ), d.y, d.x * sin( z ) + d.z * cos( z ) ); c += ( punti( e, 46.0, .34, .13, 0.0 ) * .75 + punti( e, 22.0, .30, .085, 11.0 ) * 1.25 + punti( e, 8.0, .22, .050, 23.0 ) * 2.2 ) * uSk * su; }
        if ( uVk > 0.0 ) { vec3 v = textureLod( uVi, vec2( uv.x + uGi, uv.y ), 0.0 ).rgb; c += v * v * 1.7 * uVk * su; }
        vec3 a = uAk > 0.0 ? textureLod( uTe, uv, 0.0 ).rgb * uAk : vec3( 0.0 ); a = a / ( 1.0 + max( a.r, max( a.g, a.b ) ) * .34 ); c += a;
        for ( int i = 0; i < ${NC}; i++ ) { float t = uTime - uCa[ i ].w; if ( t < 0.0 || t > uCb[ i ].w ) continue; float q = t / uCb[ i ].w; vec3 A = uCa[ i ].xyz + uCb[ i ].xyz * max( 0.0, q - .34 ), B = uCa[ i ].xyz + uCb[ i ].xyz * q, s = B - A; float L = dot( s, s ), w = clamp( dot( d - A, s ) / max( L, 1e-5 ), 0.0, 1.0 ), l = length( d - normalize( A + s * w ) ), v = sin( q * PI ); c += ( vec3( .80, .90, 1.0 ) * smoothstep( .0046 * w + .0006, 0.0, l ) * w * w * 1.7 + vec3( 1.0, .95, .85 ) * exp( - length( d - B ) * 170.0 ) * 1.6 ) * v * su; }
        gl_FragColor = vec4( c, clamp( bu * .97, 0.0, 1.0 ) );\n#include <colorspace_fragment>\n }` })); this.o.frustumCulled = false; this.o.renderOrder = -9; this.o.visible = false; g.world.add(this.o);
  }
  // la Via Lattea si dipinge una volta sola, la prima volta che serve
  dipingi() {
    if (this.via) return; const w = this.Q.name === 'leggera' ? 1024 : 2048; this.via = new T.WebGLRenderTarget(w, w >> 2, { depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping }); this.u.uVi.value = this.via.texture;
    const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: QUADRO, fragmentShader: `varying vec2 vUv; ${VERSO} ${CASO} void main() { vec3 d = verso( vUv ), ax = normalize( vec3( .46, .50, .73 ) ), ce = normalize( cross( ax, vec3( .35, .30, -.5 ) ) ); float b = dot( d, ax ), l = dot( normalize( d - ax * b ), ce ), nu = smoothstep( .15, 1.0, abs( l ) );
        vec3 q = d * 3.1; float w = fbm( q ) - .5, w2 = fbm( q * 1.9 + 9.0 ) - .5; b += w * .19 + w2 * .07; float la = mix( .115, .235, nu ), de = exp( - b * b / ( la * la ) ), co = exp( - b * b / ( la * la * .16 ) );
        float gr = fbm( d * 8.5 + 3.0 ), po = fbm( d * 6.3 + vec3( w * 3.0 ) + 21.0 ), fi = fbm( d * 19.0 + 5.0 ), ve = smoothstep( .47, .68, po + .13 * ( fi - .5 ) ) * exp( - b * b / ( la * la * .42 ) );
        vec3 c = mix( vec3( .30, .36, .78 ), vec3( 1.0, .74, .56 ), co * nu ) * de * ( .22 + 1.05 * gr * gr * 1.9 ) * ( .62 + .75 * nu ); c += vec3( 1.0, .86, .70 ) * co * nu * .42 * gr;
        float r = smoothstep( .56, .78, fbm( d * 4.4 + 40.0 ) ) * de, g = smoothstep( .57, .80, fbm( d * 4.9 + 70.0 ) ) * de; c += vec3( 1.0, .20, .52 ) * r * 1.35 * ( .5 + fi ) + vec3( .10, .72, .95 ) * g * 1.0 * ( .5 + fi ); c *= 1.0 - .86 * ve;
        float s = h3( vec3( gl_FragCoord.xy * .713, 3.7 ) ), ss = step( 1.0 - .030 * de - .002, s ); c += vec3( .85, .9, 1.0 ) * ss * ( .18 + .7 * h3( vec3( gl_FragCoord.yx * .531, 9.1 ) ) ) * ( 1.0 - .7 * ve ); gl_FragColor = vec4( sqrt( clamp( c * .78, 0.0, 1.0 ) ), 1.0 ); }` });
    this.passa(m, this.via); m.dispose();
  }
  passa(m, rt) { const r = this.r, v = r.getRenderTarget(), ac = r.autoClear, tm = r.toneMapping; this.pi.material = m; r.toneMapping = T.NoToneMapping; r.autoClear = false; r.setRenderTarget(rt); r.render(this.sc, this.ca); r.setRenderTarget(v); r.autoClear = ac; r.toneMapping = tm; }
  tinta(n) { const L = TINTE[n] || TINTE.smeraldo; this.col.uC0.value.copy(lin(L[0])); this.col.uC1.value.copy(lin(L[1])); this.col.uC2.value.copy(lin(L[2])); this.col.uArco.value = n === 'arcobaleno' ? .85 : 0; }
  // una stella cadente: da h (direzione) ad altezza e, che scivola di dh, de
  cade(h, e, dh = .5, de = -.25, dura = .9) { const i = this.nc = ((this.nc ?? -1) + 1) % NC, v = (a, b) => new T.Vector3(sin(a) * cos(b), sin(b), cos(a) * cos(b)), a = v(h, e), b = v(h + dh, e + de).sub(a); this.u.uCa.value[i].set(a.x, a.y, a.z, U.uTime.value); this.u.uCb.value[i].set(b.x, b.y, b.z, dura); }
  // ogni fotogramma: k = quanto è acceso ogni pezzo
  passo(dt) {
    const k = this.k, u = this.u, su = k.au > .001 || k.vi > .001 || k.st > .001 || k.buio > .001; this.o.visible = su; U.uVolta.value = su && k.au > .001 ? this.tenda.texture : this.nero; U.uVoltaK.value.set(k.au, k.buio); if (!su) return;
    this.t.value += dt * (this.fretta || 1); u.uAk.value = k.au; u.uVk.value = k.vi; u.uSk.value = k.st; u.uBu.value = k.buio; u.uGi.value += dt * .0006; if (k.vi > .001) this.dipingi();
    if (k.au > .001) { this.n++; this.mT.uniforms.uK.value = 1; this.mT.uniforms.uS.value = 0; if (this.n % 2 || this.n < 3) this.passa(this.mO, this.orma); if (!(this.n % 2) || this.n < 3) this.passa(this.mT, this.tenda); }
  }
  // prima di accendersi: i materiali si preparano qui, mentre il cielo si scurisce, così il primo fotogramma non scatta
  pronta() { if (this.pr) return this.pr; const r = this.r; this.o.visible = true; this.nero = U.uVolta.value; this.pr = (async () => { try { for (const m of [this.mO, this.mT]) { this.pi.material = m; await r.compileAsync(this.sc, this.ca); } } catch { /* si prepareranno da soli */ } })(); return this.pr; }
}
