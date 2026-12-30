// Quello che si vede in fondo al mare: dalla città l'isola delle Maldive, dalle Maldive la città con la sua Torre. Sono le fotografie dei posti veri, un foglio ciascuna: leggerissime.
import * as T from 'three';
import { U, RESA } from './core.js';
const { hypot, min } = Math;

// ---------------------------------------------------------------- la città vera, fotografata dal mare di giorno e di notte: davanti l'isola di cioccolata, dietro tutto il resto. Un foglio ciascuna, sempre girato verso chi guarda
const FOTO = [ // file, larghezza in metri, riga dell'acqua su 512, metri per punto, quanto più avanti (a) e a destra (d) rispetto al centro della città
  { f: 'tex/citta-mare.webp', w: 384, r: 462, a: 0, d: 0, ord: 2.2 }, { f: 'tex/cioccolata-mare.webp', w: 104, r: 444, k: 2, a: 170.4, d: -94.4, ord: 2.4 }];
const VS = 'uniform float uL; varying vec2 vP; varying vec3 vW; void main() { vec3 c = modelMatrix[ 3 ].xyz; float s = length( modelMatrix[ 1 ].xyz ); vec2 d = normalize( cameraPosition.xz - c.xz ); vP = position.xy; vW = vec3( c.x + d.y * position.x * uL * s, c.y + position.y * s, c.z - d.x * position.x * uL * s ); gl_Position = projectionMatrix * viewMatrix * vec4( vW, 1.0 ); }';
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
// un foglio ritto sul mare, con sotto il suo riflesso: w metri di larghezza, m metri per punto, l'acqua alla riga r di h
function foglio(w, m, r, h, uC, cielo) {
  const su = r * m, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, -su, 0, .5, -su, 0, .5, 0, 0, -.5, 0, 0, -.5, 0, 0, .5, 0, 0, .5, su, 0, -.5, su, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 0), w * .6);
  return new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, vertexShader: VS, fragmentShader: FS, uniforms: { ...U, ...cielo, tF: { value: null }, uL: { value: w }, uC, uM: { value: new T.Vector4(1 - r / h, w, 1 / (h * m), 0) } } }));
}
const carica = async f => { const t = await new T.TextureLoader().loadAsync(f); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; };
// l'isola delle Maldive, vista dalla città: anche lei è la fotografia di quella vera, di giorno e di notte
export function isolaDalMare(cielo) { const o = foglio(72, 72 / 768, 161, 192, { value: 1 }, cielo); o.renderOrder = 2.2; o.visible = false; carica('tex/isola-mare.webp').then(t => { o.material.uniforms.tF.value = t; o.pronta = 1; }).catch(() => { }); return o; }
let foto = null;
// si caricano mentre si vola, così quando le nuvole si aprono la città c'è già
export const cittaPronta = () => foto ||= Promise.all(FOTO.map(q => carica(q.f))).catch(() => { foto = null; return null; });
export function cittaDalMare(root, C, cielo) {
  const l = hypot(C.x, C.z), ax = -C.x / l, az = -C.z / l, U1 = { value: 0 }, L = []; let T2 = null;
  for (const q of FOTO) { const o = foglio(q.w, q.w / (512 * 4 / (q.k || 1)), q.r, 512, U1, cielo); o.name = 'cittadalmare'; o.renderOrder = q.ord; o.visible = false; o.position.set(C.x + ax * q.a + az * q.d, 0, C.z + az * q.a - ax * q.d); root.add(o); L.push(o); }
  cittaPronta().then(t => { if (!t || !L[0].parent) return; T2 = t; L.forEach((o, i) => { o.material.uniforms.tF.value = t[i]; o.visible = true; }); });
  const P0 = L.map(o => o.position.clone()); let su = 0;
  /* quanto(k, c, s): da quanto si vede (sfuma quando dietro arriva la città vera) e quanto lo si avvicina all'occhio c. Rimpicciolito nella stessa misura si vede uguale, e la città vera non lo buca */
  return { o: L, k: 1, get pronta() { return !!T2; }, quanto(k, c, s) { this.k = k; U1.value = su * k; L.forEach((o, i) => { o.visible = !!T2 && k > 0; o.position.copy(P0[i]); if (s < 1) o.position.lerpVectors(c, P0[i], s); o.scale.setScalar(s); }); }, vivi(dt) { if (T2 && su < 1) { su = min(1, su + dt * 1.6); U1.value = su * this.k; } }, butta() { for (const o of L) { o.geometry.dispose(); o.material.dispose(); o.removeFromParent(); } T2?.forEach(t => t.dispose()); } };
}
