// L'acqua intorno all'idrovolante: l'ombra che si avvicina, il vento dell'elica che increspa, i cerchi dove tocca, i due ventagli di spruzzi, le goccioline,
// e la scia che resta dov'è passato: si allarga a V, si sfilaccia e si spegne. Quasi tutto lo fa la scheda grafica: qui si scrivono solo i punti della scia.
import * as T from 'three';
import { U, LIFE, RESA, clamp, ss } from './core.js';
import { LUCE } from './motore.js';
const { sin, cos, min, max, abs, hypot } = Math, NS = 76, NG = 34, DURA = 6.4, DG = 2.6, NC = 6, NT = 2 + NC, GR = 6, GV = GR + 1, SOLE = [-.80, .61]; // punti dello scafo e dei galleggianti, quanto durano, quanti cerchi insieme; SOLE: di quanto si sposta l'ombra per ogni metro d'altezza

const TESTA = `varying vec3 vW; uniform sampler2D uOnde; uniform vec3 uSole; ${LIFE}
  float pizzo( vec2 p ) { float a = texture2D( uOnde, p * .21 + uTime * vec2( .006, .004 ) ).b, b = texture2D( uOnde, p.yx * .33 + .37 - uTime * vec2( .005, .007 ) ).b; return a * b * .95 + .42 * max( a, b ); }
  /* schiuma: k 1 è piena, scendendo si buca come un pizzo e poi sparisce */
  float schiuma( vec2 p, float k ) { float n = texture2D( uNoise, p * .085 ).r * .55 + texture2D( uNoise, p * .31 + .2 ).g * .45, q = pizzo( p ) * .62 + n * .52; return smoothstep( 1.02 - k * 1.05, 1.30 - k * 1.05, q ) * smoothstep( .0, .10, k ); }
  vec4 coda( vec3 c, float a ) { gl_FragColor = vec4( c, a ); return gl_FragColor; }`;
const FINE = `
  #include <tonemapping_fragment>
  gl_FragColor = linearToOutputTexel( gl_FragColor );
  ${RESA}
`;
const BIANCO = `vec3 bianco( float q ) { return mix( mix( vec3( .80, .95, 1.0 ), vec3( 1.0 ), q ), mix( vec3( .44, .48, .82 ), vec3( .70, .70, .97 ), q ), uNight ); }`;
const unif = () => ({ ...U, ...LUCE }), mat = o => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, ...o });

/* il mare è disegnato a maglie di tre metri e sulle creste sta qualche centimetro più su o più giù dell'onda vera: chi ci sta appoggiato si avvicina
   all'occhio lungo lo sguardo, così sullo schermo non si sposta di un punto ma l'acqua non lo copre più. k 0 accanto allo scafo, che deve coprirlo lui */
const SOPRA = `vec4 sopra( vec4 w, float k ) { vec3 v = cameraPosition - w.xyz; float D = length( v ); w.xyz += v / D * min( D * .5, ( .10 + .9 * k ) * ( .45 + D * .035 ) ); return w; }`;
function materiaScia() {
  return mat({ uniforms: unif(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: T.DoubleSide, vertexShader: `attribute vec4 aV; attribute vec3 aS; varying vec4 vV; varying vec2 vS; varying vec3 vW; ${SOPRA} void main() { vV = aV; vS = aS.xy; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * sopra( w, smoothstep( 1.6, 4.2, aS.z ) ); }`,
    fragmentShader: `varying vec4 vV; varying vec2 vS; ${TESTA} ${BIANCO}
    void main() { float x = abs( vV.x ), a = vV.y, k = vV.z, W = vV.w, s = vS.x, D = length( cameraPosition - vW ), n = texture2D( uNoise, vW.xz * .16 ).r - .5, n2 = texture2D( uNoise, vW.xz * .62 + .3 ).g - .5, f = 0.0, ar = 0.0, ch = .6; vec2 p = vW.xz;
      if ( vS.y > .5 ) { f = schiuma( p * 1.7, k * smoothstep( ${DG.toFixed(1)}, .1, a ) * smoothstep( 1.05, .30, x / W + n2 * .9 ) * .92 ); }
      else {
        /* il solco: acqua battuta dallo scafo, bianca e poi di latte turchese */
        float c = .50 + .52 * pow( a, .62 ), m = smoothstep( c * 1.30, c * .25, x + n * .7 + n2 * .75 ), v = k * exp( - a * .40 );
        f = schiuma( p * 1.25, m * v * 1.02 ); ch = smoothstep( -.24, .26, n2 + ( pizzo( p * 1.9 ) - .35 ) * .55 ); ar = m * k * k * exp( - a * .34 ) * .66;
        /* i due baffi: creste che si allontanano, fatte di tante ondine di sbieco */
        float cr = W * .84 + .10 * sin( s * 1.25 ) + n * .34, sp = .17 + .075 * a, o = .5 + .5 * sin( s * 1.9 + x * 2.6 ), g = smoothstep( sp * 1.6, 0.0, abs( x - cr ) ), e = k * exp( - a * .24 ) * smoothstep( .06, .42, a );
        f = max( f, g * e * ( .42 + .58 * o ) * smoothstep( .10, .50, pizzo( p * 1.3 ) + .42 - a * .05 ) );
        /* dentro la V la luce gioca sulle ondine */
        float r = sin( s * 1.9 + x * 2.6 + n * 2.0 ), den = smoothstep( cr, cr * .55, x ) * smoothstep( c * .7, c * 1.7, x ); ar = max( ar, smoothstep( .30, .95, r ) * den * e * .48 );
      }
      float lon = 1.0 - smoothstep( 110.0, 330.0, D ), t = 1.0 - ( 1.0 - f * .96 ) * ( 1.0 - ar ); if ( t * lon < .006 ) discard;
      vec3 lat = mix( vec3( .40, .93, .95 ), vec3( .30, .38, .80 ), uNight ); coda( mix( lat, bianco( clamp( ch * .9 + .1, 0.0, 1.0 ) ), clamp( f / max( t, .001 ), 0.0, 1.0 ) ), t * lon ); ${FINE} }` });
}

function materiaTappeti(uA) {
  return mat({ uniforms: { ...unif(), uA }, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, vertexShader: `attribute vec2 aQ; attribute vec4 aT; varying vec2 vQ; varying vec4 vT; varying vec3 vW; ${SOPRA} void main() { vQ = aQ; vT = aT; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * sopra( w, aT.x < .5 ? .5 * smoothstep( 1.0, 4.0, aT.y ) : aT.x < 1.5 ? 0.0 : smoothstep( .15, .7, aT.y ) ); }`,
    fragmentShader: `varying vec2 vQ; varying vec4 vT; uniform vec4 uA; ${TESTA} ${BIANCO}
    float scatola( vec2 p, vec2 b ) { vec2 d = abs( p ) - b; return length( max( d, 0.0 ) ) + min( max( d.x, d.y ), 0.0 ); }
    void main() { vec2 q = vQ, p = vW.xz; float a = 0.0, n = texture2D( uNoise, p * .19 ).r - .5; vec3 c = bianco( 1.0 );
      if ( vT.x < .5 ) { /* l'ombra: vicina è netta, dall'alto è un velo */
        float h = vT.y, sf = .22 + .15 * h, d = scatola( q - vec2( 0.0, -.62 ), vec2( 2.75, .30 ) ) - .12; d = min( d, ( length( ( q - vec2( 0.0, -.25 ) ) / vec2( .55, 2.55 ) ) - 1.0 ) * .55 ); d = min( d, scatola( q - vec2( 0.0, -2.55 ), vec2( .95, .16 ) ) - .08 );
        a = smoothstep( sf, - sf * .6, d + n * .25 ) * vT.z; c = mix( vec3( .0, .13, .42 ), vec3( .02, .02, .16 ), uNight );
      } else if ( vT.x < 1.5 ) { /* sotto l'aereo: il vento dell'elica, il bordo di schiuma dello scafo, le ondine quando sta fermo */
        float h = uA.x, v = uA.y, gi = uA.z, su = uA.w, r = length( q + vec2( 0.0, 1.0 ) ), an = atan( q.x, q.y );
        float ve = gi * smoothstep( 6.5, .6, h ) * vT.z, se = .55 + .45 * sin( an * 7.0 + sin( r * 1.3 - uTime * 3.0 ) * 1.6 ); float li = sin( r * 4.4 - uTime * 15.0 + n * 5.0 );
        a = ve * smoothstep( .35, .95, li ) * se * smoothstep( 7.6, 3.2, r ) * smoothstep( .5, 1.6, r ) * ( .30 + .30 * su );
        if ( su > .01 ) {
          float pl = smoothstep( 4.0, 9.0, v ), ds = ( length( ( q - vec2( 0.0, -.27 - .75 * pl ) ) / vec2( .62 - .06 * pl, 2.62 - 1.15 * pl ) ) - 1.0 ) * .60, dg = length( vec2( abs( q.x ) - 2.30, max( abs( q.y + .57 + .20 * pl ) - .42 + .16 * pl, 0.0 ) ) ) - .15, d = min( ds, dg ), len = .07 + .035 * sin( uTime * 1.7 + q.y * 1.4 ) + .16 * smoothstep( 1.0, 7.0, v ) + n * .10;
          a = max( a, su * smoothstep( len + .10, len - .02, d ) * smoothstep( - .26, - .04, d ) * ( dg < ds ? 1.0 - .72 * pl : 1.0 ) * ( .62 + .38 * pizzo( p * 2.2 ) ) * .92 );
          float cal = smoothstep( 2.6, .4, v ); a = max( a, su * cal * smoothstep( .72, .98, sin( d * 6.2 - uTime * 2.1 + n * 3.0 ) ) * smoothstep( 2.4, .12, d ) * smoothstep( .10, .30, d ) * ( .36 + .30 * n ) );
        }
      } else { /* un cerchio che si allarga, con la schiuma in mezzo che si scioglie */
        float t = vT.y, F = vT.z, r = length( q ) + n * .22, R = ( .5 + 3.1 * pow( t, .68 ) ) * F, sp = .10 + .13 * t, vi = pow( clamp( 1.0 - t / 2.8, 0.0, 1.0 ), 1.35 );
        a = smoothstep( sp, 0.0, abs( r - R ) ) * vi * ( .55 + .45 * smoothstep( .0, .5, pizzo( p * 1.4 ) ) ); a = max( a, smoothstep( sp, 0.0, abs( r - R * .62 ) ) * vi * .55 ); a = max( a, schiuma( p * 1.15, smoothstep( R * .95 + .3, R * .25, r ) * ( 1.12 - t * .62 ) ) * .95 );
      }
      a *= 1.0 - smoothstep( 110.0, 330.0, length( cameraPosition - vW ) ); if ( a < .005 ) discard; coda( c, a ); ${FINE} }` });
}

/* i ventagli: ogni punto è acqua partita dallo scafo un attimo prima, che sale, si apre e ricade */
const LANCIO = `uniform vec4 uS; /* velocità, forza, strada fatta, colpo del contatto */
  vec3 lancio( float lato, float b, float ta, float str ) { float v = uS.x, f = 1.0 + .55 * uS.w, vy = ( .35 + b ) * ( 1.5 + .20 * v ) * f * ( 1.0 - .28 * str ), vx = ( 1.9 + .16 * v ) * ( 1.22 - .50 * b ) * ( 1.0 + .25 * uS.w ); return vec3( lato * ( .46 + vx * ta ), max( vy * ta - 4.9 * ta * ta, - .10 ), 1.25 - str * 1.05 - v * ta * .66 ); }`;
function ventagli(uS) {
  const P = [], A = [], I = [], na = 18, nb = 5; for (const str of [0, 1]) for (const l of [-1, 1]) { const b0 = P.length / 3; for (let i = 0; i <= na; i++) for (let j = 0; j <= nb; j++) { P.push(l, j / nb, i / na); A.push(str); } for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const a = b0 + i * (nb + 1) + j; I.push(a, a + 1, a + nb + 2, a, a + nb + 2, a + nb + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(A, 1)); g.setIndex(I);
  return new T.Mesh(g, mat({ uniforms: { ...unif(), uS }, side: T.DoubleSide, vertexShader: `attribute float aL; varying vec4 vQ; varying vec3 vW; ${LANCIO} void main() { float ta = position.z * ( aL > .5 ? .40 : .56 ); vQ = vec4( position, aL ); vec4 w = modelMatrix * vec4( lancio( position.x, position.y, ta, aL ), 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec4 vQ; uniform vec4 uS; ${TESTA} ${BIANCO}
    void main() { float b = vQ.y, a = vQ.z, z = a * uS.x * .37 - uS.z; /* fili d'acqua, fermi rispetto al mare: scorrono via all'indietro */ float n = texture2D( uNoise, vec2( z * .21 + vQ.w * .4, b * .34 + vQ.x * .23 ) ).r * .6 + texture2D( uNoise, vec2( z * .62, b * 1.25 + vQ.x * .4 ) ).g * .4, fi = texture2D( uOnde, vec2( z * .11 + b * .20, b * .85 + vQ.w * .3 ) ).b;
      float vivo = uS.y * ( 1.0 - vQ.w * .15 ), bordo = smoothstep( 1.02, .60, b + ( n - .5 ) * .8 ), q = n * .80 + fi * .62, al = smoothstep( .10 + a * .62, .40 + a * .74, q + .25 * uS.w ) * bordo * smoothstep( .0, .07, a ) * smoothstep( 1.0, .72, a ) * clamp( vivo, 0.0, 1.0 ); if ( al < .008 ) discard;
      coda( bianco( clamp( .15 + b * .8 + ( n - .5 ) * .8, 0.0, 1.0 ) ), al * .88 ); ${FINE} }` }));
}
function gocce(uS, uC, uPx) {
  const n = 190, m = 130, P = [], K = []; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n + m; i++) { P.push(r(), r(), r()); K.push(i < n ? 0 : 1, r()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 2));
  /* le prime seguono i ventagli, le altre sono la corona del primo tocco e restano dov'è successo */
  return new T.Points(g, mat({ uniforms: { ...unif(), uS, uC, uPx }, vertexShader: `attribute vec2 aK; varying float vA; varying vec3 vW; uniform vec4 uC; uniform float uPx, uTime; uniform mat4 uMondo; ${LANCIO} void main() { vec4 w; float gr;
      if ( aK.x < .5 ) { float T0 = .42 + .34 * aK.y, f = uTime / T0 + position.x * 7.0, ta = fract( f ) * T0, e = fract( sin( floor( f ) * 12.9 + position.y * 78.2 ) * 437.5 ); vec3 q = lancio( position.y < .5 ? -1.0 : 1.0, .55 + .75 * e, ta, step( .6, position.z ) ); q.x *= 1.0 + .25 * position.z; w = modelMatrix * vec4( q, 1.0 ); vA = clamp( uS.y * 1.2 - .1, 0.0, 1.0 ) * smoothstep( 0.0, .06, ta ) * smoothstep( T0, T0 * .7, ta ); gr = .028 + .040 * position.z * position.z; }
      else { float t = uC.w, an = position.x * 6.2832, vo = ( 1.6 + 3.0 * position.y ), vs = 2.2 + 3.6 * position.z; vec3 q = vec3( sin( an ) * vo * t, vs * t - 4.9 * t * t, cos( an ) * vo * t ); w = modelMatrix[ 3 ] * 0.0 + vec4( uC.xyz + q, 1.0 ); vA = step( 0.0, q.y + .05 ) * smoothstep( 1.25, .75, t ) * step( 0.0, t ); gr = .035 + .055 * aK.y; }
      vW = w.xyz; vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv; gl_PointSize = clamp( uPx * gr * 1.7 / - mv.z, 1.0, 15.0 ); }`,
    fragmentShader: `varying float vA; ${TESTA} ${BIANCO} void main() { vec2 q = gl_PointCoord - .5; float d = length( q ), a = smoothstep( .50, .34, d ) * vA; if ( a < .01 ) discard; coda( bianco( .55 + smoothstep( .28, .0, length( q + vec2( .12, .14 ) ) ) * .45 ), a * .92 ); ${FINE} }` }));
}

export class Solco {
  constructor(g, padre) {
    this.g = g; this.L = []; this.str = 0; this.cer = []; this.colpo = 0; this.salti = 0; this.uS = { value: new T.Vector4(0, 0, 0, 0) }; this.uA = { value: new T.Vector4(0, 0, 0, 0) }; this.uC = { value: new T.Vector4(0, 0, 0, -1) };
    const nv = NS * 5 + NG * 4, B = (n, q) => { const b = new T.BufferAttribute(new Float32Array(n * q), q); b.setUsage(T.DynamicDrawUsage); return b; }, G = this.G = new T.BufferGeometry(), I = []; G.setAttribute('position', this.P = B(nv, 3)); G.setAttribute('aV', this.V = B(nv, 4)); G.setAttribute('aS', this.S = B(nv, 3));
    for (let i = 0; i < NS - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; I.push(a, a + 1, a + 6, a, a + 6, a + 5); } this.i0 = I.length; for (let f = 0; f < 2; f++) for (let i = 0; i < NG - 1; i++) { const a = NS * 5 + f * NG * 2 + i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } G.setIndex(I);
    const H = this.H = new T.BufferGeometry(), J = [], Q = []; for (let t = 0; t < NT; t++) for (let i = 0; i <= GR; i++) for (let j = 0; j <= GR; j++) Q.push(i / GR * 2 - 1, j / GR * 2 - 1); this.q0 = Q; H.setAttribute('position', this.TP = B(NT * GV * GV, 3)); H.setAttribute('aQ', this.TQ = B(NT * GV * GV, 2)); H.setAttribute('aT', this.TT = B(NT * GV * GV, 4)); for (let t = 0; t < NT; t++) for (let i = 0; i < GR; i++) for (let j = 0; j < GR; j++) { const a = t * GV * GV + i * GV + j; J.push(a, a + 1, a + GV + 1, a, a + GV + 1, a + GV); } H.setIndex(J);
    this.nastro = new T.Mesh(G, materiaScia()); this.tappeti = new T.Mesh(H, materiaTappeti(this.uA)); this.vent = ventagli(this.uS); this.goc = gocce(this.uS, this.uC, g.fx.m.uniforms.uPx); [[this.tappeti, 3], [this.nastro, 4], [this.vent, 5], [this.goc, 6]].forEach(([o, r]) => { o.renderOrder = r; o.frustumCulled = false; o.visible = false; padre.add(o); });
  }
  spegni() { this.L.length = this.cer.length = 0; this.uC.value.w = -1; this.uS.value.y = 0; for (const o of [this.nastro, this.tappeti, this.vent, this.goc]) o.visible = false; }
  // il primo tocco: forza 1 è un atterraggio
  tocca(x, y, z, f = 1) { this.cerchio(x, z, f); this.colpo = f; this.salti = 3; this.uC.value.set(x, y, z, 0); }
  cerchio(x, z, f) { this.cer.push({ x, z, f, t: 0 }); if (this.cer.length > NC) this.cer.shift(); }
  /* q: { x, z, ry, h: quanto è sopra il mare, v, giri, aria, onde } */
  va(dt, q) {
    const { x, z, ry, h, v, giri, aria, onde } = q, s = sin(ry), c = cos(ry), L = this.L, bagna = aria ? 0 : 1; this.colpo = max(0, this.colpo - dt * 1.6); this.str += v * dt;
    // ---- la scia: un punto ogni poco, e ognuno invecchia per conto suo
    for (const p of L) p.a += dt; while (L.length && L[L.length - 1].a > DURA) L.pop();
    const k = bagna * ss(.35, 3.6, v), P0 = { x: x - s * .9, z: z - c * .9, s, c, a: 0, k, r: min(2.3, v * .40), d: this.str }; const u = L[0]; if (k > .02 ? !u || hypot(u.x - P0.x, u.z - P0.z) > .85 : u && u.k > .02) { L.unshift({ ...P0 }); if (L.length > NS - 1) L.pop(); if (this.salti && bagna && v > 5 && (this.dd = (this.dd || 0) + 1) % 5 === 0) { this.salti--; this.cerchio(x, z, .35 + .12 * this.salti); } }
    const N = L.length + (k > .02 ? 1 : 0); this.nastro.visible = N > 1; if (N > 1) {
      const Q = k > .02 ? [P0, ...L] : L, P = this.P.array, V = this.V.array, S = this.S.array; let w = 0; /* sfuma dove comincia, e anche dove l'aereo ha lasciato l'acqua */ const dA = Q[N - 1].d, dB = bagna ? 1e9 : Q[0].d, cima = d => ss(0, 4, d - dA) * ss(0, 4, dB - d); const punto = (px, py, pz, l, a, kk, W, d, tr) => { P[w * 3] = px; P[w * 3 + 1] = py + .035; P[w * 3 + 2] = pz; V[w * 4] = l; V[w * 4 + 1] = a; V[w * 4 + 2] = kk; V[w * 4 + 3] = W; S[w * 3] = d; S[w * 3 + 1] = tr; S[w * 3 + 2] = this.str - d; w++; };
      for (let i = 0; i < NS; i++) { const p = Q[min(i, N - 1)], fin = i >= N - 1 ? 0 : 1, W = .62 + p.r * p.a / (1 + .13 * p.a) + .10 * p.a, e = p.k * fin * cima(p.d) * clamp((DURA - p.a) / 1.6), ya = onde(p.x - p.c * W, p.z + p.s * W), yb = onde(p.x, p.z), yc = onde(p.x + p.c * W, p.z - p.s * W); for (let j = 0; j < 5; j++) { const l = (j / 2 - 1) * W; punto(p.x + p.c * l, j < 2 ? j ? (ya + yb) / 2 : ya : j > 2 ? j > 3 ? yc : (yb + yc) / 2 : yb, p.z - p.s * l, l, p.a, e, W, p.d, 0); } }
      for (const f of [-1, 1]) for (let i = 0; i < NG; i++) { const p = Q[min(i, N - 1)], fin = i >= N - 1 || i === NG - 1 ? 0 : 1, W = .13 + .16 * p.a, bx = p.x + p.s * .1 + p.c * f * 2.30, bz = p.z + p.c * .1 - p.s * f * 2.30, y = onde(bx, bz), e = p.k * fin * cima(p.d) * .9; for (const l of [-W, W]) punto(bx + p.c * l, y, bz - p.s * l, l, p.a, e, W, p.d, 1); }
      this.P.needsUpdate = this.V.needsUpdate = this.S.needsUpdate = true;
    }
    // ---- ombra, vento e cerchi: tappeti sottili appoggiati sulle onde
    for (const o of this.cer) o.t += dt; while (this.cer.length && this.cer[0].t > 2.8) this.cer.shift();
    this.uA.value.set(h, v, giri, this.su = clamp((this.su || 0) + (bagna ? dt * 4 : -dt * 5))); const giu = h < 26, sotto = h < 7 && giri > .05 || this.su > 0; this.tappeti.visible = giu || sotto || this.cer.length > 0;
    if (this.tappeti.visible) {
      const P = this.TP.array, Q = this.TQ.array, K = this.TT.array, q0 = this.q0; for (let t = 0; t < NT; t++) {
        const o = t > 1 ? this.cer[t - 2] : null, on = t === 0 ? giu : t === 1 ? sotto : !!o, hh = h + 1.0, X = t === 0 ? x + SOLE[0] * -hh : o ? o.x : x, Z = t === 0 ? z + SOLE[1] * -hh : o ? o.z : z, R = t === 0 ? 4.2 + h * .16 : o ? (1.2 + 3.5 * o.t ** .68) * o.f + .8 : 7.8, ds = o ? 0 : s, dc = o ? 1 : c;
        const a1 = t === 0 ? h : o ? o.t : 0, a2 = t === 0 ? .52 * (1 - ss(7, 26, h)) * (1 - .45 * U.uNight.value) : o ? o.f : 1;
        for (let i = t * GV * GV; i < (t + 1) * GV * GV; i++) { const lx = on ? q0[i * 2] * R : 0, lz = on ? q0[i * 2 + 1] * R : 0, px = X + dc * lx + ds * lz, pz = Z - ds * lx + dc * lz; P[i * 3] = px; P[i * 3 + 1] = on ? onde(px, pz) + .02 : -50; P[i * 3 + 2] = pz; Q[i * 2] = lx; Q[i * 2 + 1] = lz; K[i * 4] = min(t, 2); K[i * 4 + 1] = a1; K[i * 4 + 2] = a2; }
      }
      this.TP.needsUpdate = this.TQ.needsUpdate = this.TT.needsUpdate = true;
    }
    // ---- gli spruzzi
    const f = bagna * ss(3.2, 9.5, v) * (1 - .25 * ss(12, 18, v)) + this.colpo * bagna * .5; this.f = (this.f || 0) + (f - (this.f || 0)) * min(1, dt * (f > (this.f || 0) ? 7 : 4)); this.uS.value.set(max(v, 3), this.f, this.str, this.colpo); if (this.uC.value.w >= 0) { this.uC.value.w += dt; if (this.uC.value.w > 1.3) this.uC.value.w = -1; }
    this.vent.visible = this.f > .015; this.goc.visible = this.vent.visible || this.uC.value.w >= 0; const l = onde(x, z); for (const o of [this.vent, this.goc]) { o.position.set(x, l + .03, z); o.rotation.y = ry; }
  }
}
