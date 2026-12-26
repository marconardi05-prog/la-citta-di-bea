// Il motore: tutta la città resta sempre visibile, fino all'orizzonte, ma ogni cosa è disegnata con i pezzi giusti per la sua distanza.
import * as T from 'three';
import { U, LIFE, RESA, Geo, OCCHIO, NL, liv, mat, col, tuftTex, tappTex, vita, svuotaMagazzino, chiedi, rendi, presta, ridai } from './core.js';
const TAU = Math.PI * 2;

// ================================================================ la luce, uguale per tutti
export const LUCE = { uSole: { value: new T.Color(1, 1, 1) }, uCielo: { value: new T.Color(1, 1, 1) }, uTerra: { value: new T.Color(1, 1, 1) }, uDir: { value: new T.Vector3(-66, 82, 50).normalize() }, uNebC: { value: new T.Color() }, uNeb: { value: new T.Vector2(130, 560) }, uOm: { value: null }, uOmM: { value: new T.Matrix4() }, uOmP: { value: new T.Vector4(1, 1, .1, .0002) }, uEroi: { value: Array.from({ length: 6 }, () => new T.Vector4(0, -99, 0, .1)) }, uOnde: { value: null }, uBea: { value: new T.Vector4(0, 0, 0, 0) } };
// quello che si mette fra la telecamera e lei svanisce: un corridoio aperto fino a lei (terra e case escluse)
const VELO = `uniform vec4 uBea; float velo( vec3 w ) { vec3 cb = uBea.xyz - cameraPosition, cv = w - cameraPosition; float B = length( cb ), t = dot( cv, cb ) / B, r = length( cv - cb * ( t / B ) ), R = .16 + .42 * clamp( t / B, 0.0, 1.0 ), h = max( 1.0 - smoothstep( R, R + .30, r ), 1.0 - smoothstep( 1.3, 2.4, length( cv ) ) ); h *= ( 1.0 - smoothstep( B - .50, B - .22, t ) ) * smoothstep( .30, .75, w.y - uBea.y + .75 ) * uBea.w; float q = 1.0 - h, g = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ); return floor( q * 4.0 + g * .999 ) * .25; }`;
// ombre: quelle della città sono disegnate una volta sola; quelle di lei e della tartarughina sono palline morbide calcolate al volo
export const OMBRA = `uniform sampler2DShadow uOm; uniform vec4 uOmP; uniform vec3 uDir;
float ombraFissa( vec3 s ) { if ( s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0 || s.z > 1.0 ) return 1.0; vec2 e = uOmP.xy; float z = s.z - uOmP.w; return .25 * ( textureLod( uOm, vec3( s.xy + e * vec2( -.95, -.35 ), z ), 0.0 ) + textureLod( uOm, vec3( s.xy + e * vec2( .35, -.95 ), z ), 0.0 ) + textureLod( uOm, vec3( s.xy + e * vec2( .95, .35 ), z ), 0.0 ) + textureLod( uOm, vec3( s.xy + e * vec2( -.35, .95 ), z ), 0.0 ) ); }`;
const EROI = `uniform vec4 uEroi[ 6 ]; uniform vec3 uHero;
float ombraEroi( vec3 w ) { vec3 h = w - uHero; if ( dot( h, h ) > 16.0 ) return 1.0; float o = 1.0; for ( int i = 0; i < 6; i ++ ) { vec3 c = uEroi[ i ].xyz - w; float t = dot( c, uDir ), r = uEroi[ i ].w, d = length( c - uDir * t ), k = .30 * r + .045 * max( t, 0.0 ); o *= 1.0 - ( 1.0 - smoothstep( r - k, r + k, d ) ) * smoothstep( - .2 * r, .8 * r, t ); } return o; }`;
// due: si vede da entrambi i lati; foglie: ciuffi ritagliati che ondeggiano; mossa: come si muovono i vertici; nuvola: chiarore proprio; sveglio: sempre a colori
// cose buone: 8 tavoletta, 9 biscotto, 10 glassa lucida, 11 cialda, 12 zuccherini, 13 zucchero granulato, 14 bastoncino a righe, 15 castello di sabbia
const GOLOSI = `if ( k < 8.5 ) { vec2 t = q * 1.55, g = fract( t ) - .5, f = abs( g ); float fw = 1.0 - smoothstep( .10, .42, fwidth( t.x ) + fwidth( t.y ) ), m = max( f.x, f.y ), so = smoothstep( .44, .485, m ), bi = smoothstep( .33, .42, m ) * ( 1.0 - so ), li = f.x > f.y ? - sign( g.x ) * .55 : sign( g.y ); a *= mix( 1.0, ( 1.0 - .46 * so ) * ( 1.0 + bi * .26 * li ), fw ); lu = .75; }
        else if ( k < 9.5 ) { float n = texture2D( uNoise, q * .9 ).g, n2 = texture2D( uNoise, q * .23 ).r; vec2 t = q * 2.1; float r = floor( t.y ); t.x += .5 * mod( r, 2.0 ); float d = length( fract( t ) - .5 ), fw = 1.0 - smoothstep( .10, .45, fwidth( t.x ) + fwidth( t.y ) ); a *= ( .80 + .24 * n + .22 * n2 ) * mix( 1.0, 1.0 - .42 * smoothstep( .12, .07, d ), fw ); }
        else if ( k < 10.5 ) lu = 1.0;
        else if ( k < 11.5 ) { vec2 t = q * 3.4, f = abs( fract( t ) - .5 ); float fw = 1.0 - smoothstep( .12, .5, fwidth( t.x ) + fwidth( t.y ) ), l = max( smoothstep( .30, .42, f.x ), smoothstep( .30, .42, f.y ) ); a *= mix( .94, .74 + .34 * l, fw ) * ( .92 + .16 * texture2D( uNoise, q * .5 ).g ); }
        else if ( k < 12.5 ) { a = zucche( q * 5.2, a ); lu = .85; }
        else if ( k > 14.5 ) a *= .77 + .17 * texture2D( uNoise, q * 3.3 ).g + .23 * texture2D( uNoise, q * 11.0 ).r + .09 * texture2D( uNoise, q * .6 ).r;
        else if ( k > 13.5 ) { float t = vW.y * 1.7 + ( vW.x + vW.z ) * .9, e = abs( fract( t + atan( N.z, N.x ) * .159155 ) - .5 ), w = clamp( fwidth( t ) * 1.2, .02, .24 ); a = mix( a, vec3( 1.0, .95, .90 ), smoothstep( .25 - w, .25 + w, e ) ); lu = 1.0; }
        else { float n = texture2D( uNoise, q * 3.1 ).g; vec2 t = q * 25.0, c = floor( t ); float s = rnd2( c ), fw = 1.0 - smoothstep( .3, .9, fwidth( t.x ) + fwidth( t.y ) ), g = smoothstep( .27, .15, length( fract( t ) - .5 - ( vec2( fract( s * 17.3 ), fract( s * 31.7 ) ) - .5 ) * .46 ) ) * step( .30, s ); a = mix( a * ( .93 + .14 * n ), vec3( 1.0 ), g * ( .22 + .38 * fract( s * 7.7 ) ) * fw ); lu = step( .84, s ) * g * fw * 1.5; }`;
export const ZUCCHE = `vec3 zucche( vec2 t, vec3 a ) { vec2 c = floor( t ); float r = rnd2( c ), an = r * 40.0, fw = 1.0 - smoothstep( .25, .8, fwidth( t.x ) + fwidth( t.y ) ); vec2 p = fract( t ) - .5 - ( vec2( fract( r * 17.3 ), fract( r * 31.7 ) ) - .5 ) * .34; p = vec2( p.x * cos( an ) - p.y * sin( an ), p.x * sin( an ) + p.y * cos( an ) ); float d = length( vec2( max( 0.0, abs( p.x ) - .17 ), p.y ) ); float h = fract( r * 7.13 ); vec3 z = h < .17 ? vec3( 1.0, .16, .36 ) : h < .34 ? vec3( 1.0, .74, .06 ) : h < .50 ? vec3( .10, .72, .58 ) : h < .66 ? vec3( .20, .50, 1.0 ) : h < .82 ? vec3( 1.0, 1.0, .96 ) : vec3( .62, .32, .95 ); return mix( a, z, smoothstep( .085, .060, d ) * step( .16, r ) * fw ); }`;
// il lustro del cioccolato: un riflesso di sole e un po' di cielo sul bordo
export const LUCIDO = `if ( lu > .01 ) { vec3 Vd = normalize( cameraPosition - vW ), Rr = reflect( - Vd, N ); float sp = max( 0.0, dot( N, normalize( Vd + uDir ) ) ), sb = nl > 0.0 ? 1.0 : 0.0; o += lu * ( uSole * sb * ( pow( sp, 140.0 ) * .55 + pow( sp, 22.0 ) * .075 ) + mix( uTerra, uCielo * vec3( .80, .92, 1.10 ), smoothstep( -.25, .55, Rr.y ) ) * ( .030 + .30 * rf * rf * rf ) ); }`;
export function luce({ due, foglie, rim = .22, extra = '', pars = '', mossa = '', nuvola = 0, sveglio, nebbia = true, bianco, vicino, dopo = '' } = {}) {
  return new T.ShaderMaterial({ uniforms: { ...U, ...LUCE, ...(foglie ? { uFo: { value: tuftTex() }, uTa: { value: tappTex() } } : {}) }, vertexColors: !bianco, side: due ? T.DoubleSide : T.FrontSide, alphaToCoverage: !!(foglie || vicino), ...(foglie || vicino ? { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor } : {}),
    vertexShader: `attribute vec4 aK; varying vec4 vC, vO; varying vec3 vN, vW; varying float vT; ${bianco || foglie || nuvola ? '' : 'flat varying vec2 vF;'} uniform mat4 uOmM; uniform vec4 uOmP; uniform float uTime; ${foglie ? 'varying vec3 vU;' : ''}
    void main() {
      mat4 wm = modelMatrix;
      #ifdef USE_INSTANCING
        wm = modelMatrix * instanceMatrix;
      #endif
      vec3 p = position; ${mossa}
      vec4 w = wm * vec4( p, 1.0 ); vN = normalize( mat3( wm ) * normal ); ${bianco || foglie || nuvola ? '' : 'vF = vN.xz;'}
      ${foglie ? 'vU = vec3( uv, aK.w ); { float hh = aK.z * 7.0; w.x += ( sin( uTime * 1.25 + w.x * .23 + w.z * .31 ) + .5 * sin( uTime * 2.7 + w.x + w.y * 3.0 ) ) * .016 * hh; w.z += cos( uTime * 1.05 + w.z * .27 ) * .0112 * hh; }' : ''}
      vW = w.xyz; vT = aK.y * 255.0;
      #ifdef USE_COLOR_ALPHA
        vC = vec4( color.rgb, aK.x );
      #elif defined( USE_COLOR )
        vC = vec4( color, aK.x );
      #else
        vC = vec4( 1.0, 1.0, 1.0, 0.0 );
      #endif
      #ifdef USE_INSTANCING_COLOR
        vC.rgb *= instanceColor;
      #endif
      vec4 mv = viewMatrix * w; vO = vec4( ( uOmM * vec4( w.xyz + vN * uOmP.z, 1.0 ) ).xyz, - mv.z ); gl_Position = projectionMatrix * mv;
    }`,
    fragmentShader: `varying vec4 vC, vO; varying vec3 vN, vW; varying float vT; ${bianco || foglie || nuvola ? '' : 'flat varying vec2 vF;'} uniform vec3 uSole, uCielo, uTerra, uNebC; uniform vec2 uNeb; ${bianco || foglie || nuvola ? '' : 'uniform sampler2D uOnde;'} ${foglie ? 'varying vec3 vU; uniform sampler2D uFo, uTa;' : ''}
    ${LIFE} ${OMBRA} ${EROI} ${pars} ${vicino ? VELO : ''}
    float rnd2( vec2 p ) { return fract( sin( dot( p, vec2( 12.98, 78.2 ) ) ) * 437.5 ); } ${bianco || foglie || nuvola ? '' : ZUCCHE}
    void main() {
      vec3 a = vC.rgb, N = normalize( vN ); float K = vC.a, k = vT, al = 1.0; ${vicino ? 'float ve = velo( vW ); if ( ve < .1 ) discard;' : ''} ${bianco || foglie || nuvola ? '' : 'bool acq = k > 6.5 && k < 7.5; if ( acq ) k = 2.0; float lu = 0.0;'}
      ${foglie ? 'vec2 tx = texture2D( uFo, vU.xy ).rg; float ca = clamp( ( tx.g - .5 ) / max( fwidth( tx.g ), .001 ) + .5, 0.0, 1.0 ); vec3 an = abs( N ); float tp = texture2D( uTa, ( an.y > max( an.x, an.z ) ? vW.xz : an.x > an.z ? vW.zy : vW.xy ) * 1.25 )[ vU.z > .5 ? 1 : 0 ]; al = vU.z > .25 ? 1.0 : ca; if ( al < .02 ) discard; a *= vU.z > .75 ? 1.0 : vU.z > .25 ? .26 + .92 * tp : .22 + .96 * tx.r; if ( k > 3.5 ) { vec2 b = texture2D( uNoise, vec2( ( vW.x + vW.z ) * 1.1, vW.y * .16 ) ).rg; a *= .62 + .55 * b.r + .25 * b.g; }' : `
      #ifdef DOUBLE_SIDED
        N *= gl_FrontFacing ? 1.0 : - 1.0;
      #endif
      { vec3 an = abs( N ); float mx = max( an.x, max( an.y, an.z ) ), mi = min( an.x, min( an.y, an.z ) ), md = an.x + an.y + an.z - mx - mi; a *= 1.0 + .16 * ( texture2D( uNoise, ( an.y == mx ? vW.xz : an.x == mx ? vW.zy : vW.xy ) * .17 ).g - .5 ) * smoothstep( 0.0, .22, mx - md ); }`}
      ${bianco || foglie || nuvola ? '' : `if ( k > .5 && k < 4.5 ) { float hz = length( vF ); vec2 q = hz < .55 ? vW.xz : vec2( dot( vW.xz, vec2( - vF.y, vF.x ) / hz ), vW.y );
        if ( k < 1.5 ) { vec2 t = vec2( q.x * 1.9, vW.y * 2.5 ); float fw = 1.0 - smoothstep( .22, .7, fwidth( t.y ) + fwidth( t.x ) * .5 ), r = floor( t.y ); t.x += .5 * mod( r, 2.0 ); vec2 f = fract( t ); float id = rnd2( vec2( floor( t.x ), r ) ), e = length( vec2( ( f.x - .5 ) * 1.25, f.y - .62 ) ), sh = mix( 1.0, .72, smoothstep( .50, .64, e ) * step( f.y, .62 ) ); sh *= ( .90 + .10 * f.y ) * ( .88 + .24 * id ); a *= mix( 1.0, sh, fw ); }
        else if ( k < 2.5 ) { vec2 t = vec2( q.x * .80, q.y * 1.7 ); float fw = 1.0 - smoothstep( .15, .5, fwidth( t.y ) + fwidth( t.x ) ), r = floor( t.y ); t.x += .5 * mod( r, 2.0 ); vec2 f = abs( fract( t ) - .5 ); float ln = max( smoothstep( .445, .49, f.y ), smoothstep( .465, .492, f.x ) ), id = rnd2( vec2( floor( t.x ), r ) ); a *= mix( 1.0, ( 1.0 - .13 * ln ) * ( .975 + .05 * id ), fw ); }
        else if ( k < 3.5 ) { vec2 t = vec2( q.x * 2.4, q.y * 4.6 ); float fw = 1.0 - smoothstep( .2, .7, fwidth( t.y ) + fwidth( t.x ) ), r = floor( t.y ); t.x += .5 * mod( r, 2.0 ); vec2 f = abs( fract( t ) - .5 ); float ln = max( smoothstep( .38, .46, f.y ), smoothstep( .42, .47, f.x ) ), id = rnd2( vec2( floor( t.x ), r ) ); a *= mix( 1.0, mix( .86 + .24 * id, 1.12, ln ), fw ); }
        else { float t = q.x * 3.2, fw = 1.0 - smoothstep( .2, .7, fwidth( t ) ), f = abs( fract( t ) - .5 ), id = fract( sin( floor( t ) * 91.7 ) * 437.5 ); a *= mix( 1.0, ( .90 + .18 * id ) * ( 1.0 - .25 * smoothstep( .42, .49, f ) ), fw ); } }
      if ( k > 7.5 ) { float hz = length( vF ); vec2 q = hz < .55 ? vW.xz : vec2( dot( vW.xz, vec2( - vF.y, vF.x ) / hz ), vW.y ); ${GOLOSI} }`}
      ${extra}
      ${bianco || foglie || nuvola ? '' : `// vicino all'acqua: la pietra bagnata è più scura e ci ballano sopra i riflessi
      vec3 ba = vec3( 0.0 ); if ( acq && vW.y < 1.6 ) { a = mix( a * vec3( .50, .66, .62 ), a, smoothstep( -1.20, -.92, vW.y + .10 * sin( vW.x * 1.7 + vW.z * 1.3 + uTime * 1.1 ) ) ); vec2 q = N.y < - .5 ? vW.xz : vec2( vW.x + vW.z, vW.y * 1.25 ); float w = texture2D( uOnde, q * .21 + uTime * vec2( .016, .021 ) ).b * texture2D( uOnde, q.yx * .24 - uTime * vec2( .013, .017 ) ).b; ba = vec3( .75, 1.0, .92 ) * w * smoothstep( 1.4, -1.2, vW.y ) * ( N.y < - .5 ? .95 : .60 ) * mix( 1.0, .35, uNight ); }`}
      vec3 gl = a * K; ${bianco || foglie || nuvola ? '' : 'if ( k > 4.5 && k < 5.5 ) { float tw = fract( sin( dot( floor( vW * 2.3 ), vec3( 12.98, 78.2, 37.7 ) ) ) * 437.5 ); gl = a * K * .35 + vec3( 1.0, .82, .5 ) * uFest * step( .80, fract( tw + uTime * .9 ) ) * 1.6; }'}
      float ed = 0.0, L = ${sveglio || nuvola ? '1.0' : 'lifeAt( vW.xz, ed )'}; vec3 day = a; a = mix( sleepy( day ), day, L );
      if ( K > .02 && ( k < 4.5 || k > 5.5 ) ) a = K > .985 ? day * .92 : mix( vec3( .16, .50, .92 ) * ( .8 + .5 * fract( vW.y * .43 + vW.x * .11 ) ), day * .60, L );
      float nl = dot( N, uDir ); if ( nl > 0.0 ) nl *= ombraFissa( vO.xyz ) * ombraEroi( vW ); else nl = 0.0;
      vec3 o = a * .31831 * ( uSole * nl + mix( uTerra, uCielo, .5 * N.y + .5 ) ); float rf = 1.0 - clamp( dot( N, normalize( cameraPosition - vW ) ), 0.0, 1.0 );
      o += a * rf * rf * rf * ${rim.toFixed(2)} * mix( vec3( .95, .95, 1.1 ), vec3( 1.15, .92, .92 ), L ) + ${nuvola ? '' : 'a * lampi( vW ) + '}gl * max( L, K > .985 ? .30 : 0.0 ) * ( .95 + .75 * uNight ) + vec3( 1.0, .72, .38 ) * ed * .55${bianco || foglie || nuvola ? '' : ' + a * ba'}${nuvola ? ' + ' + nuvola.toFixed(2) : ''};
      ${bianco || foglie || nuvola ? '' : LUCIDO} ${dopo}
      gl_FragColor = vec4( o, al${vicino ? ' * ve' : ''} );
      #include <tonemapping_fragment>
      gl_FragColor = linearToOutputTexel( gl_FragColor );
      ${nebbia && !nuvola ? 'gl_FragColor.rgb = mix( gl_FragColor.rgb, uNebC, smoothstep( uNeb.x, uNeb.y, vO.w ) );' : ''}
      ${RESA}
    }` });
}
// le ombre fisse anche sui materiali di lei (quelli standard)
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight );
		#ifdef OMBRA_FISSA
		directLight.color *= omF;
		#endif`);

// aggancia le ombre fisse a un materiale standard: calcolate nei vertici, costano pochissimo
export function conOmbra(m) { if (m.userData.omb) return m; m.userData.omb = 1; const o = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { o?.call(m, s, r); Object.assign(s.uniforms, { uOm: LUCE.uOm, uOmM: LUCE.uOmM, uOmP: LUCE.uOmP, uDir: LUCE.uDir }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n varying float vOm; uniform mat4 uOmM; ${OMBRA}`).replace('#include <project_vertex>', `#include <project_vertex>\n { vec4 wq = vec4( transformed, 1.0 );\n #ifdef USE_INSTANCING\n wq = instanceMatrix * wq;\n #endif\n wq = modelMatrix * wq; vOm = ombraFissa( ( uOmM * vec4( wq.xyz + normalize( mat3( modelMatrix ) * objectNormal ) * ( uOmP.z + .05 ), 1.0 ) ).xyz ); }`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying float vOm;').replace('#include <lights_fragment_begin>', 'float omF = vOm;\n#define OMBRA_FISSA\n#include <lights_fragment_begin>'); }; m.customProgramCacheKey = () => k + '|omb'; m.needsUpdate = true; return m; }

// ================================================================ una mappa d'ombra disegnata una volta sola
const buio = (fol) => new T.ShaderMaterial({ side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 3, uniforms: fol ? { uFo: { value: tuftTex() } } : {}, vertexShader: 'attribute vec4 aK; varying vec3 vU; void main() { vU = vec3( uv, aK.w ); vec4 w = vec4( position, 1.0 );\n#ifdef USE_INSTANCING\n w = instanceMatrix * w;\n#endif\n gl_Position = projectionMatrix * viewMatrix * modelMatrix * w; }', fragmentShader: fol ? 'varying vec3 vU; uniform sampler2D uFo; void main() { if ( texture2D( uFo, vU.xy ).g < .5 && vU.z < .25 ) discard; gl_FragColor = vec4( 1.0 ); }' : 'void main() { gl_FragColor = vec4( 1.0 ); }' });
let BU; const BIAS = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
export class Ombra {
  constructor(n) { this.n = n; const d = new T.DepthTexture(n, n, T.UnsignedShortType, undefined, undefined, undefined, T.LinearFilter, T.LinearFilter); d.compareFunction = T.LessEqualCompare; this.rt = new T.WebGLRenderTarget(n, n, { format: T.RedFormat, type: T.UnsignedByteType, depthTexture: d, generateMipmaps: false }); this.M = new T.Matrix4(); this.P = new T.Vector4(); this.dir = new T.Vector3(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 10); }
  // pezzi: [{g, m (matrice) oppure q (tante matrici), f (foglie), a, n (tratto da disegnare)}]; sole: direzione; b: scatola da coprire
  cuoci(r, pezzi, sole, b) {
    BU ||= [buio(0), buio(1)]; const c = this.cam, S = new T.Scene(), v = new T.Vector3(), ctr = b.getCenter(new T.Vector3()), o = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; this.dir.copy(sole).normalize(); c.position.copy(ctr).addScaledVector(this.dir, 200); c.up.set(0, 1, 0); c.lookAt(ctr); c.updateMatrixWorld(true);
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { v.set(x, y, z).applyMatrix4(c.matrixWorldInverse); o[0] = Math.min(o[0], v.x); o[1] = Math.max(o[1], v.x); o[2] = Math.min(o[2], v.y); o[3] = Math.max(o[3], v.y); o[4] = Math.min(o[4], v.z); o[5] = Math.max(o[5], v.z); }
    if (b.tondo) { const R = b.tondo; o[0] = -R; o[1] = R; } if (b.cerchi) { o[0] = o[2] = o[4] = 1e9; o[1] = o[3] = o[5] = -1e9; for (const [x, z, R] of b.cerchi) for (const y of [b.min.y, b.max.y]) for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; v.set(x + Math.sin(a) * R, y, z + Math.cos(a) * R).applyMatrix4(c.matrixWorldInverse); o[0] = Math.min(o[0], v.x); o[1] = Math.max(o[1], v.x); o[2] = Math.min(o[2], v.y); o[3] = Math.max(o[3], v.y); o[4] = Math.min(o[4], v.z); o[5] = Math.max(o[5], v.z); } } c.left = o[0]; c.right = o[1]; c.bottom = o[2]; c.top = o[3]; c.near = -o[5] - 2; c.far = -o[4] + 2; c.updateProjectionMatrix();
    const via = []; for (const p of pezzi) { const q = p.q ? new T.InstancedMesh(p.g, BU[p.f ? 1 : 0], p.q.length) : new T.Mesh(p.g, BU[p.f ? 1 : 0]); if (p.q) { p.q.forEach((M, i) => q.setMatrixAt(i, M)); via.push(q); } q.matrixAutoUpdate = false; if (p.m) q.matrix.copy(p.m); q.frustumCulled = false; if (p.n != null) q.onBeforeRender = () => p.g.setDrawRange(p.a, p.n); S.add(q); }
    const old = r.getRenderTarget(); r.setRenderTarget(this.rt); r.clear(); r.render(S, c); r.setRenderTarget(old); for (const q of via) q.dispose(); this.M.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); const px = (o[1] - o[0]) / this.n; this.P.set(1 / this.n, 1 / this.n, px * 1.3 + .01, .02 / (c.far - c.near)); return this;
  }
  // dopo l'ultima volta: resta solo la profondità
  chiudi(r) { const gl = r.getContext(), p = r.properties; gl.deleteFramebuffer(p.get(this.rt).__webglFramebuffer); gl.deleteTexture(p.get(this.rt.texture).__webglTexture); r.resetState(); return this; }
  usa() { LUCE.uOm.value = this.rt.depthTexture; LUCE.uOmM.value.copy(this.M); LUCE.uOmP.value.copy(this.P); LUCE.uDir.value.copy(this.dir); }
}

// ================================================================ versioni lontane, fuse insieme
// prende da una geometria solo i vertici che servono alle distanze 5 e 6
function lontano(g, copia) {
  const D = g.userData; if (D.F) return D.F; const L = D.L, I = g.index.array, A = g.attributes, map = chiedi(Int32Array, A.position.count).fill(-1), ord = chiedi(Int32Array, A.position.count), J = []; let n = 0; for (let k = 5; k < 7; k++) { const s = L[k * 2], ni = L[k * 2 + 1]; if (k > 5 && s === L[k * 2 - 2] && ni === L[k * 2 - 1]) { J.push(J.at(-1)); continue; } const o = presta(Uint32Array, ni); for (let i = 0; i < ni; i++) { const v = I[s + i]; if (map[v] < 0) { map[v] = n; ord[n++] = v; } o[i] = map[v]; } J.push(o); }
  rendi(map); const vuoti = copia && J.some(j => !j.length), P = presta(Float32Array, (n + 8) * 3), N = presta(Int8Array, (n + 8) * 4).fill(0), C = presta(Uint16Array, (n + 8) * 4), K = presta(Uint8Array, (n + 8) * 4).fill(0), V = A.uv && presta(Uint16Array, (n + 8) * 2), a = A.position.array, b = A.normal.array, c = A.color.array, k = A.aK.array, u = A.uv?.array, m = [0, 0, 0];
  for (let i = 0; i < n; i++) { const v = ord[i]; for (let q = 0; q < 3; q++) { P[i * 3 + q] = a[v * 3 + q]; N[i * 4 + q] = b[v * 4 + q]; C[i * 4 + q] = c[v * 4 + q]; m[q] += c[v * 4 + q]; } C[i * 4 + 3] = 65535; K[i * 4] = k[v * 4]; K[i * 4 + 1] = k[v * 4 + 1]; K[i * 4 + 2] = k[v * 4 + 2]; K[i * 4 + 3] = k[v * 4 + 3]; if (V) { V[i * 2] = u[v * 2]; V[i * 2 + 1] = u[v * 2 + 1]; } }
  // le cose piccolissime da lontano restano una macchiolina del loro colore
  if (vuoti) { let q = n; if (!n) { q = A.position.count; for (let i = 0; i < q; i++) for (let e = 0; e < 3; e++) m[e] += c[i * 4 + e]; } const B = g.boundingBox, X = (B.max.x + B.min.x) / 2, Z = (B.max.z + B.min.z) / 2, w = (B.max.x - B.min.x) * .36, d = (B.max.z - B.min.z) * .36, h = [B.min.y, lerpa(B.min.y, B.max.y, .82)]; for (let i = 0; i < 8; i++) { const sx = i & 1 ? 1 : -1, sz = i & 2 ? 1 : -1, y = i >> 2, e = n + i; P.set([X + sx * w * (y ? .7 : 1), h[y], Z + sz * d * (y ? .7 : 1)], e * 3); N.set([sx * 80, y ? 70 : 0, sz * 80, 0], e * 4); C.set([m[0] / q, m[1] / q, m[2] / q, 65535], e * 4); K[e * 4 + 3] = 255; if (V) { V[e * 2] = 1300; V[e * 2 + 1] = 64200; } } const S = [0, 1, 5, 0, 5, 4, 1, 3, 7, 1, 7, 5, 3, 2, 6, 3, 6, 7, 2, 0, 4, 2, 4, 6, 4, 5, 7, 4, 7, 6].map(i => { return n + [2, 3, 0, 1, 6, 7, 4, 5][i]; }); const T1 = Uint32Array.from(S); for (let i = 0; i < 2; i++) if (!J[i].length) J[i] = i && J[i - 1] !== T1 && J[i - 1].length && J[i - 1].length <= 126 ? J[i - 1] : T1; n += 8; }
  rendi(ord); return D.F = { n, P, N, C, K, V, J };
}
const butta = g => { const F = g.userData.F; if (!F) return; for (const a of new Set([F.P, F.N, F.C, F.K, F.V, ...F.J])) if (a) ridai(a); delete g.userData.F; };
const lerpa = (a, b, t) => a + (b - a) * t;
function fondi(l, fol) {
  let nv = 0; const ni = [0, 0], F = l.map(p => lontano(p.g, p.copia)); for (const f of F) { nv += f.n; for (let k = 0; k < 2; k++) ni[k] += f.J[k].length; } const st = [0, ni[0] + (ni[0] & 1)]; const P = presta(Float32Array, nv * 3), N = presta(Int8Array, nv * 4).fill(0), C = presta(Uint16Array, nv * 4), K = presta(Uint8Array, nv * 4), V = fol ? presta(Uint16Array, nv * 2) : null, I = presta(nv > 65535 ? Uint32Array : Uint16Array, st[1] + ni[1]), w = [...st]; I[st[1] - 1] = 0; let b = 0;
  l.forEach((p, j) => { const f = F[j], n = f.n, e = p.m?.elements; if (!e) { P.set(f.P.subarray(0, n * 3), b * 3); N.set(f.N.subarray(0, n * 4), b * 4); } else { const s = 1 / Math.hypot(e[0], e[1], e[2]); for (let i = 0; i < n; i++) { const o = (b + i) * 3, q = i * 3, x = f.P[q], y = f.P[q + 1], z = f.P[q + 2], h = (b + i) * 4, t = i * 4, X = f.N[t] * s, Y = f.N[t + 1] * s, Z = f.N[t + 2] * s; P[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; N[h] = e[0] * X + e[4] * Y + e[8] * Z; N[h + 1] = e[1] * X + e[5] * Y + e[9] * Z; N[h + 2] = e[2] * X + e[6] * Y + e[10] * Z; } }
    C.set(f.C.subarray(0, n * 4), b * 4); if (p.c) for (let i = b * 4; i < (b + n) * 4; i += 4) { C[i] *= p.c.r; C[i + 1] *= p.c.g; C[i + 2] *= p.c.b; } K.set(f.K.subarray(0, n * 4), b * 4); if (V) if (f.V) V.set(f.V.subarray(0, n * 2), b * 2); else for (let i = b; i < b + n; i++) K[i * 4 + 3] = 255; for (let k = 0; k < 2; k++) { const J = f.J[k]; let o = w[k]; for (let i = 0; i < J.length; i++) I[o++] = J[i] + b; w[k] = o; } b += n; });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setAttribute('aK', new T.BufferAttribute(K, 4, true)); if (V) g.setAttribute('uv', new T.BufferAttribute(V, 2, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere()); g.userData.pre = 1; g.userData.L = Int32Array.from([0, 0, 0, 0, 0, 0, 1].flatMap(k => [st[k], ni[k]])); return g;
}

// ================================================================ dal telefono alla scheda grafica, un po' per volta
const pausa = () => new Promise(r => setTimeout(r, 0)), mole = g => { let n = g.index?.array.byteLength || 0; for (const k in g.attributes) n += g.attributes[k].array?.byteLength || 0; return n; };
// una volta spedita la forma, la copia nella memoria del gioco non serve più
const svuota = g => { const pre = g.userData.pre; delete g.userData.pre; for (const a of [...Object.values(g.attributes), g.index]) if (a?.array) { const q = a.array; a.array = new q.constructor(0); if (pre) ridai(q); } delete g.userData.S; delete g.userData.z; delete g.userData.th; };
// lo stesso per i disegni che non cambiano mai: insegne, cartelli, manifesti (chi ridisegna la sua tela mette .viva)
const sgombra = t => { const q = t.image; if (t.viva || t.isVideoTexture || !(q instanceof HTMLCanvasElement) || q.isConnected) return; const w = q.width, h = q.height; t.source.data = { width: w, height: h }; q.width = q.height = 0; t.addEventListener('dispose', () => console.error('disegno buttato ma serviva ancora', w, h)); Object.defineProperty(t, 'needsUpdate', { set() { console.error('disegno già consegnato, non si può ritoccare', w, h, new Error().stack); } }); };
export class Carico {
  constructor(r) { Object.assign(this, { r, S: new T.Scene(), c: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), rt: new T.WebGLRenderTarget(4, 4), L: [], n: 0, fatte: new WeakSet() }); this.m = new T.ShaderMaterial({ colorWrite: false, depthWrite: false, vertexShader: 'attribute vec4 aK; attribute vec4 color; varying float v; void main() { v = aK.x + color.x + normal.x + uv.x; gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }', fragmentShader: 'varying float v; void main() { gl_FragColor = vec4( v ); }' }); }
  // via: la copia si può buttare
  async metti(g, via) { if (this.fatte.has(g)) return; this.fatte.add(g); if (!g.boundingSphere) g.computeBoundingSphere(); const o = new T.Mesh(g, this.m); let dr; o.frustumCulled = o.matrixAutoUpdate = false; o.onBeforeRender = () => { dr = [g.drawRange.start, g.drawRange.count]; g.setDrawRange(0, 3); }; o.onAfterRender = () => g.setDrawRange(...dr); this.S.add(o); this.L.push([g, via]); if ((this.n += mole(g)) > 4e6) await this.manda(); }
  async manda() { if (!this.L.length) return; const r = this.r, old = r.getRenderTarget(); r.setRenderTarget(this.rt); r.render(this.S, this.c); r.setRenderTarget(old); this.S.clear(); for (const [g, via] of this.L) if (via) svuota(g); this.L.length = 0; this.n = 0; await pausa(); }
  chiudi() { this.rt.dispose(); this.m.dispose(); }
}

// ================================================================ la città a quartieri
const TN = 22, TF = 44, NC = 512, RR = [3, 5, 7, 10, 14, 19, 25, 33, 43, 56, 72, 92, 118, 150, 200], SN = Float32Array.from({ length: NC + 1 }, (_, i) => Math.sin(i / NC * TAU)), CS = Float32Array.from({ length: NC + 1 }, (_, i) => Math.cos(i / NC * TAU));
export class Motore {
  constructor(scene, Q) { Object.assign(this, { scene, Q, celle: new Map(), tess: new Map(), k0: Q.hi ? 0 : 1, visti: new WeakSet(), suolo: [], mob: [], tipi: [], occ: [], D0: 56, np: 0, car: Q.r ? new Carico(Q.r) : null, HZ: new Float32Array(NC * RR.length), P: new T.Vector3(1e9, 0, 0), D: new T.Vector3(), pr: 0, peso: 1, fr: new T.Frustum(), pm: new T.Matrix4(), sp: new T.Sphere(), wc: new T.PerspectiveCamera(), conta: { tri: 0, vic: 0, cop: 0, lon: 0 } }); this.M = { solid: luce(), both: luce({ due: 1 }), foglie: luce({ foglie: 1, due: 1, rim: .30 }) }; this.V = { both: luce({ due: 1, vicino: 1 }), foglie: luce({ foglie: 1, due: 1, rim: .30, vicino: 1 }) }; }
  cella(x, z) { const i = Math.floor(x / TF), j = Math.floor(z / TF), k = i * 1000 + j; let c = this.celle.get(k); if (!c) this.celle.set(k, c = { k, pz: { both: [], foglie: [] }, vic: [], cop: [], far: [], b: new T.Box3(), lon: false }); return c; }
  // cose uniche e ferme, già in coordinate della città: si raccolgono a tasselli
  fisso(G) { const { S, by } = G.dividi((x, y, z) => (Math.floor(x / TN) * 1000 + Math.floor(z / TN)) * 100 + Math.max(0, Math.floor((y + 4) / 26))); for (const [k, l] of by) { let t = this.tess.get(k); if (!t) this.tess.set(k, t = new Geo()); t.prendi(G, S, l); } G.libera(); return this; }
  // pezzi di terreno già pronti
  pianta(o, b) { o.frustumCulled = false; this.scene.add(o); this.suolo.push({ o, b }); }
  // tante copie della stessa cosa: {x,y,z,ry,s,rx,rz,c}
  copie(list, g, m = 'both', svanisce = false) {
    if (this.vuoti) list = list.filter(q => !this.vuoti.some(v => Math.abs(q.x - v.x) < v.hx && Math.abs(q.z - v.z) < v.hz)); if (!list.length) return this; const B = g.boundingBox, ce = B.getCenter(new T.Vector3()), dx = B.max.x - B.min.x, dy = B.max.y - B.min.y, dz = B.max.z - B.min.z, R = Math.hypot(dx, dy, dz) / 2, Rh = Math.hypot(dx, dz) / 2, t = { g, m, L: list, M: [], liv: [], mk: [], sv: svanisce && this.V[m] }, L = g.userData.L, fol = m === 'foglie'; for (let k = 0; k < NL; k++) t.mk[k] = k && L[k * 2] === L[k * 2 - 2] && L[k * 2 + 1] === L[k * 2 - 1] ? t.mk[k - 1] : k;
    for (const o of list) { const s = o.s ?? 1, M = o.m || mat(o.x, o.y, o.z, o.ry || 0, s, o.rx || 0, o.rz || 0), c = ce.clone().applyMatrix4(M), k = o.c ? col(o.c) : null, q = this.cella(c.x, c.z), a = { M, c: k, x: c.x, y: c.y, z: c.z, r: R * s, h: Rh * s, t: c.y + dy / 2 * s, s, T: t }; q.cop.push(a); t.M.push(M); q.pz[fol ? 'foglie' : 'both'].push({ g, m: M, c: k, copia: 1 }); q.b.expandByPoint(c.clone().set(c.x - a.h, c.y - dy / 2 * s, c.z - a.h)).expandByPoint(c.clone().set(c.x + a.h, a.t, c.z + a.h)); }
    t.col = !!list[0].c; this.tipi.push(t); return this;
  }
  // una cosa che si muove (o sta da sola): il dettaglio cambia con la distanza
  mobile(g, m = 'both', p = this.scene) { const o = new T.Mesh(g, m.isMaterial ? m : this.M[m]), L = g.userData.L, s = g.boundingSphere, v = new T.Vector3(); if (L) o.onBeforeRender = (r, sc, cam) => { const e = o.matrixWorld.elements, q = Math.hypot(e[0], e[1], e[2]), k = liv(Math.max(.1, v.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(cam.position) - s.radius * q) * OCCHIO.k / q); g.setDrawRange(L[k * 2], L[k * 2 + 1]); }; p.add(o); this.mob.push(o); return o; }
  occlude(x, z, c, s, hx, hz, t) { this.occ.push({ x, z, c, s, hx: hx + .1, hz: hz + .1, t, r: Math.hypot(hx, hz) + .15 }); }
  // fonde le versioni lontane, quartiere per quartiere
  async finisci(tick = () => {}) {
    await this.porta(); let n = 0; const car = this.car, per = new Map(), una = (g, m) => { const o = new T.Mesh(g, m); o.matrixAutoUpdate = false; o.frustumCulled = false; o.visible = false; this.scene.add(o); return o; };
    for (const k of this.tess.keys()) { const q = Math.floor(k / 100), i = Math.round(q / 1000), j = q - i * 1000, c = this.cella((i + .5) * TN, (j + .5) * TN), l = per.get(c); l ? l.push(k) : per.set(c, [k]); }
    // un quartiere alla volta: si costruisce, passa sulla scheda grafica e libera subito il suo posto
    for (const c of [...this.celle.values()]) {
      for (const k of per.get(c) || []) { const g = this.tess.get(k).build({ k0: this.k0, tieni: false, prestito: true }), o = una(g, this.M.both); this.tess.set(k, null); c.vic.push({ o, g, b: g.boundingBox, s: g.boundingSphere, L: g.userData.L }); c.b.union(g.boundingBox); c.pz.both.push({ g }); lontano(g); await car?.metti(g, 1); }
      for (const t of ['both', 'foglie']) if (c.pz[t].length) { const g = fondi(c.pz[t], t === 'foglie'), o = una(g, this.M[t]); c.far.push({ o, g, L: g.userData.L, f: t === 'foglie' }); c.b.union(g.boundingBox); await car?.metti(g, 1); }
      for (const v of c.vic) butta(v.g); c.pz = null; c.s = c.b.getBoundingSphere(new T.Sphere()); if (++n % 6 === 0) await tick(n / this.celle.size); }
    this.tess = null; for (const t of this.tipi) butta(t.g); await car?.manda(); svuotaMagazzino(); this.L = [...this.celle.values()]; this.P.x = 1e9; }
  // le ombre di tutta la città, una volta sola
  ombre(r, sole, altri = []) { this.om ||= new Ombra(this.Q.ombra || 4096); const p = []; for (const t of this.tipi) { const L = t.g.userData.L; if (L[9]) p.push({ g: t.g, f: t.m === 'foglie', a: L[8], n: L[9], q: t.M }); } for (const c of this.L) for (const v of c.vic) if (v.L[9]) p.push({ g: v.g, a: v.L[8], n: v.L[9] }); for (const o of altri) { o.updateWorldMatrix(true, true); o.traverse(q => { if (!q.isMesh || !q.geometry.userData.L) return; const L = q.geometry.userData.L, e = { g: q.geometry, a: L[6], n: L[7] }; if (q.isInstancedMesh) for (let i = 0; i < q.count; i++) { const M = new T.Matrix4(); q.getMatrixAt(i, M); p.push({ ...e, m: M.premultiply(q.matrixWorld) }); } else p.push({ ...e, m: q.matrixWorld.clone() }); }); } const b = new T.Box3(new T.Vector3(-150, -3, -150), new T.Vector3(150, 30, 150)); b.cerchi = [[0, 0, 150], [-66, 186, 39]]; this.om.cuoci(r, p, sole, b).chiudi(r); this.om.usa(); }
  // manda sulla scheda grafica gli stampi già pronti e ne butta la copia: resta solo quel che serve per vederli da lontano
  async porta() { if (!this.car) return; await this.tele(); if (this.tess === null) return; for (; this.np < this.tipi.length; this.np++) { const g = this.tipi[this.np].g; if (this.car.fatte.has(g)) continue; lontano(g, 1); await this.car.metti(g, 1); } await this.car.manda(); }
  // un disegno che finora si poteva ritoccare: adesso è a posto
  consegna(t) { t.viva = false; this.car?.r.initTexture(t); if (this.car) sgombra(t); }
  // i disegni già finiti (insegne, lavagne, manifesti) passano subito e la loro tela si svuota
  async tele() { const X = new Set(); this.scene.traverse(o => { for (const m of [o.material].flat()) if (m && !this.visti.has(m)) { this.visti.add(m); for (const k in m) if (m[k]?.isCanvasTexture) X.add(m[k]); for (const k in m.uniforms || {}) if (m.uniforms[k]?.value?.isCanvasTexture) X.add(m.uniforms[k].value); } }); let k = 0; for (const t of X) { if (t.viva || !(t.image instanceof HTMLCanvasElement) || !t.image.width) continue; k += t.image.width * t.image.height * 4; this.car.r.initTexture(t); sgombra(t); if (k > 4e6) { k = 0; await pausa(); } } }
  // porta tutto il resto durante l'attesa iniziale: poi, camminando, niente scatti
  async carica(r, scena, su = () => { }) {
    const G = new Map(), X = new Set(), car = this.car ||= new Carico(r), lv = new Set(this.tipi.flatMap(t => t.liv.filter(Boolean).map(v => v.q.geometry)));
    for (const f of this.suolo) G.set(f.o.geometry, 1); for (const t of this.tipi) G.set(t.g, 1);
    scena.traverse(o => { const g = o.geometry; if (g?.attributes.position && !lv.has(g) && !G.has(g)) G.set(g, g.userData.L ? 1 : 0); for (const m of [o.material].flat()) if (m) { for (const k in m) if (m[k]?.isTexture) X.add(m[k]); for (const k in m.uniforms || {}) if (m.uniforms[k]?.value?.isTexture) X.add(m.uniforms[k].value); } });
    const PX = [...X].filter(t => t.image && !t.isRenderTargetTexture && !t.isDepthTexture), pt = t => (t.image.width || 0) * (t.image.height || 0) * 4; let tot = 1, n = 0; for (const g of G.keys()) tot += mole(g); for (const t of PX) tot += pt(t);
    for (const [g, via] of G) { n += mole(g); await car.metti(g, via); su(n / tot); } await car.manda();
    let k = 0; for (const t of PX) { const q = pt(t); r.initTexture(t); sgombra(t); n += q; if ((k += q) > 4e6) { k = 0; su(n / tot); await pausa(); } } car.chiudi(); this.car = null;
  }
  // ---------------------------------------------------------------- che cosa coprono i palazzi, in ogni direzione
  orizzonte(px, py, pz) {
    const H = this.HZ, n = RR.length, dA = TAU / NC; H.fill(-9);
    for (const o of this.occ) { const dx = o.x - px, dz = o.z - pz, d = Math.hypot(dx, dz); if (d > 170) continue; const a = -dx * o.c + dz * o.s, b = -dx * o.s - dz * o.c; if (Math.abs(a) < o.hx && Math.abs(b) < o.hz) continue; const th = Math.atan2(dx, dz), hf = d > o.r ? Math.asin(o.r / d) : Math.PI, i0 = Math.floor((th - hf) / dA), i1 = Math.ceil((th + hf) / dA), su = o.t > py; let ps = -99, pe = 0;
      for (let i = i0; i <= i1; i++) { const q = i & (NC - 1), u = SN[q] * o.c - CS[q] * o.s, v = SN[q] * o.s + CS[q] * o.c, iu = 1 / (u || 1e-9), iv = 1 / (v || 1e-9); let a0 = (-o.hx - a) * iu, a1 = (o.hx - a) * iu, b0 = (-o.hz - b) * iv, b1 = (o.hz - b) * iv; if (a0 > a1) { const w = a0; a0 = a1; a1 = w; } if (b0 > b1) { const w = b0; b0 = b1; b1 = w; } const t0 = a0 > b0 ? a0 : b0, t1 = a1 < b1 ? a1 : b1; if (t1 < t0 || t0 <= 0) { ps = -99; continue; } const s = (o.t - py) / (su ? t0 : t1); if (ps > -99) { const e = t1 > pe ? t1 : pe, m = s < ps ? s : ps; let r = 0; while (r < n && RR[r] < e) r++; if (r < n) { const h = r * NC + (q + NC - 1 & NC - 1); if (H[h] < m) H[h] = m; } } ps = s; pe = t1; } }
    for (let i = NC; i < H.length; i++) if (H[i] < H[i - NC]) H[i] = H[i - NC];
  }
  nascosto(x, z, r, t) { const dx = x - this.P.x, dz = z - this.P.z, d = Math.hypot(dx, dz), dn = d - r; if (dn < RR[0]) return false; let k = RR.length - 1; while (RR[k] > dn) k--; const h = t - this.P.y, s = h > 0 ? h / dn : h / (d + r), dA = TAU / NC, th = Math.atan2(dx, dz), hf = Math.asin(r / d), i1 = Math.floor((th + hf) / dA), H = this.HZ, b = k * NC; for (let i = Math.floor((th - hf) / dA); i <= i1; i++) if (H[b + (i & NC - 1)] < s) return false; return true; }
  livello(t, k) { return t.liv[k] ||= (() => { const s = t.g, g = new T.BufferGeometry(), L = s.userData.L; for (const n in s.attributes) g.setAttribute(n, s.attributes[n]); g.setIndex(s.index); g.boundingSphere = s.boundingSphere; g.setDrawRange(L[k * 2], L[k * 2 + 1]); const n = t.L.length, q = new T.InstancedMesh(g, t.m.isMaterial ? t.m : this.M[t.m], n); q.boundingSphere = s.boundingSphere; q.instanceMatrix.setUsage(T.DynamicDrawUsage); if (t.col) q.setColorAt(0, col('#ffffff')); q.count = 0; q.visible = q.frustumCulled = q.matrixAutoUpdate = false; this.scene.add(q); return { q, b: [], u: [], tri: L[k * 2 + 1] / 3 }; })(); }
  // scelta delle cose da disegnare: si rifà solo quando la telecamera si è spostata o girata un po'
  run(cam, h) {
    vita(); OCCHIO.k = 2 * Math.tan(cam.fov * Math.PI / 360) / h * this.peso; cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, p = cam.position, mos = Math.abs(p.x - this.P.x) + Math.abs(p.y - this.P.y) + Math.abs(p.z - this.P.z), key = cam.fov * 7 + cam.aspect * 1000 + h + this.peso * 77; if (mos < .15 && e[8] * this.D.x + e[9] * this.D.y + e[10] * this.D.z > .99925 && key === this.pr) return; this.D.set(e[8], e[9], e[10]); this.pr = key; if (mos >= .15) { this.P.copy(p); this.orizzonte(p.x, p.y, p.z); }
    const w = this.wc, { fr, sp, P } = this, kk = OCCHIO.k, D0 = this.D0 = Math.min(150, Math.max(40, .062 / kk)); w.fov = cam.fov + 5; w.aspect = cam.aspect * 1.04; w.near = cam.near; w.far = cam.far; w.updateProjectionMatrix(); fr.setFromProjectionMatrix(this.pm.multiplyMatrices(w.projectionMatrix, cam.matrixWorldInverse)); for (const t of this.tipi) for (const v of t.liv) if (v) { v.b.length = 0; v.sv = false; } const be = LUCE.uBea.value, bx = be.x - P.x, by = be.y - P.y, bz = be.z - P.z, b2 = bx * bx + by * by + bz * bz || 1, n = this.conta; n.tri = n.vic = n.cop = n.lon = n.dis = 0;
    for (const f of this.suolo) if (f.o.visible = fr.intersectsBox(f.b)) { n.dis++; n.vic += f.o.geometry.index.count / 3; }
    for (const c of this.L) { const b = c.b, d = b.distanceToPoint(P); let vis = fr.intersectsBox(b); if (vis && d > 6) vis = !this.nascosto(c.s.center.x, c.s.center.z, Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2, b.max.y); c.lon = d > D0 + (c.lon ? -2 : 2); const lo = vis && c.lon, vi = vis && !c.lon; for (const f of c.far) { f.o.visible = lo; if (lo) { const k = Math.max(5, liv(d * kk)); f.g.setDrawRange(f.L[k * 2], f.L[k * 2 + 1]); f.o.visible = f.L[k * 2 + 1] > 0; n.lon += f.L[k * 2 + 1] / 3; n.dis++; } }
      for (const v of c.vic) { let q = vi && fr.intersectsBox(v.b); const e = q ? v.b.distanceToPoint(P) : 0; if (q && e > 4) q = !this.nascosto(v.s.center.x, v.s.center.z, Math.hypot(v.b.max.x - v.b.min.x, v.b.max.z - v.b.min.z) / 2, v.b.max.y); v.o.visible = q; if (q) { const k = liv(e * kk); v.g.setDrawRange(v.L[k * 2], v.L[k * 2 + 1]); v.o.visible = v.L[k * 2 + 1] > 0; n.vic += v.L[k * 2 + 1] / 3; n.dis++; } }
      if (vi) for (const a of c.cop) { sp.center.set(a.x, a.y, a.z); sp.radius = a.r + .2; if (!fr.intersectsSphere(sp)) continue; const d = Math.hypot(a.x - P.x, a.y - P.y, a.z - P.z) - a.r; if (d > 3 && this.nascosto(a.x, a.z, a.h, a.t)) continue; const t = a.T, k = t.mk[liv(Math.max(.1, d) * kk / a.s)], v = this.livello(t, k); if (v.tri) { v.b.push(a); if (t.sv && !v.sv && d < 9) { const X = a.x - P.x, Y = a.y - P.y, Z = a.z - P.z, q = Math.max(0, Math.min(1, (X * bx + Y * by + Z * bz) / b2)); if ((X - bx * q) ** 2 + (Y - by * q) ** 2 + (Z - bz * q) ** 2 < (a.r + .95) ** 2 || d < 2.5) v.sv = true; } } } }
    for (const t of this.tipi) for (const v of t.liv) if (v) { const b = v.b, m = b.length, q = v.q; q.visible = m > 0; if (!m) continue; if (t.sv) q.material = v.sv ? t.sv : this.M[t.m]; n.cop += m * v.tri; n.dis++; let same = m === q.count; for (let i = 0; same && i < m; i++) same = v.u[i] === b[i]; if (same) continue; const A = q.instanceMatrix.array; for (let i = 0; i < m; i++) { v.u[i] = b[i]; A.set(b[i].M.elements, i * 16); if (t.col) q.setColorAt(i, b[i].c); } q.count = m; q.instanceMatrix.clearUpdateRanges(); q.instanceMatrix.addUpdateRange(0, m * 16); q.instanceMatrix.needsUpdate = true; if (t.col) q.instanceColor.needsUpdate = true; } n.tri = n.vic + n.cop + n.lon;
  }
}
