// Una macchina montata, pronta da guidare: la carrozzeria che si piega sulle molle, le ruote che girano e sterzano, lo sportello, il bagagliaio, il volante, i fari.
import * as T from 'three';
import { U, clamp, lerp } from './core.js';
import { MACCHINE } from './autovetture.js';
import { Geo, vernice, cristallo, ruota as gomma } from './carrozzeria.js';
const PI = Math.PI, liscia = k => k * k * (3 - 2 * k);
// l'ombra morbida sotto la macchina: la tiene per terra
const OMBRA = 'varying vec2 u; uniform float k; void main() { vec2 q = abs( u - .5 ) * 2.0; float d = length( max( q - vec2( .58, .78 ), 0.0 ) / vec2( .42, .22 ) ); gl_FragColor = vec4( .10, .05, .20, k * ( 1.0 - smoothstep( 0.0, 1.0, d ) ) ); }';
// la luce dei fari sull'asfalto: due fasci che si allargano e si perdono
const FASCIO = 'varying vec2 u; uniform float k; void main() { float z = u.y, x = ( u.x - .5 ) * 2.0; float w = .22 + .62 * z, a = exp( - pow( ( x - .20 - .10 * z ) / w, 2.0 ) * 3.2 ) + exp( - pow( ( x + .20 + .10 * z ) / w, 2.0 ) * 3.2 ); a *= smoothstep( 0.0, .10, z ) * pow( 1.0 - z, 1.5 ); gl_FragColor = vec4( vec3( 1.0, .86, .56 ) * a * k, 1.0 ); }';
const PIANO = 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }';
export class Vettura {
  constructor(g, id, v = 0, num = 1, padre = g.world, mo = g.W.motore) {
    this.mo = mo; const A = this.A = MACCHINE[id](v, num), o = this.o = new T.Group(), b = this.b = new T.Group(); this.g = g; this.id = id; this.v = v; this.pezzi = []; o.add(b); padre.add(o);
    const ver = this.ver = vernice(), pz = (G, p, m = ver) => { const x = mo.mobile(G.isBufferGeometry ? G : G.build(), m, p); this.pezzi.push(x); return x; }, cardine = (G, d) => { const p = new T.Group(); p.position.set(...d.p); b.add(p); pz(G, p).position.set(-d.p[0], -d.p[1], -d.p[2]); return p; };
    pz(A.G, b); if (A.Gg?.n) { this.vetro = pz(A.Gg, b, cristallo()); this.vetro.renderOrder = 4; this.vetro.castShadow = false; }
    if (A.Gp) this.sp = cardine(A.Gp, A.porta); if (A.Gb) this.ba = cardine(A.Gb, A.baga);
    // il volante, o la forcella della Vespa con il manubrio e la ruota davanti
    if (A.Gv) { const s = new T.Group(), q = this.vo = new T.Group(); s.position.set(...(A.forca || A.sterzo).p); s.rotation.x = (A.forca || A.sterzo).rx; s.add(q); b.add(s); pz(A.Gv, q); }
    const ge = opt => { const G = new Geo(); gomma(G, opt); return G.build(); }, g1 = ge(A.ruota), g2 = A.ruota2 && ge(A.ruota2); this.ruote = A.ruote.map(([x, y, z, due], i) => { const f = A.forca && !i, p = new T.Group(); if (f) { p.position.set(...A.forca.ruota); this.vo.add(p); } else { p.position.set(x, y, z); o.add(p); } const m = pz(due ? g2 : g1, p); return { p, m, s: x < 0 ? -1 : 1, base: x < 0 ? PI : 0, R: (due ? A.ruota2 : A.ruota).R, sterza: z > .1 && !A.forca, x, z }; });
    const velo = (fr, w, l, z, add) => { const m = new T.Mesh(new T.PlaneGeometry(w, l), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6, blending: add ? T.AdditiveBlending : T.NormalBlending, uniforms: { k: { value: 0 } }, vertexShader: PIANO, fragmentShader: fr })); m.rotation.x = -PI / 2; m.position.set(0, add ? .03 : .014, z); m.castShadow = false; m.renderOrder = add ? 3 : 1; o.add(m); return m; };
    this.omb = velo(OMBRA, A.largo * 2 + .55, A.lungo[1] - A.lungo[0] + .5, (A.lungo[0] + A.lungo[1]) / 2); this.omb.material.uniforms.k.value = g.st.Q.name === 'alta' ? .36 : .50;
    // nel fascio la riga più vicina al muso è u.y = 0: il piano è girato, quindi si specchia
    this.fas = velo(FASCIO, 5.2, 9, A.lungo[1] + 4.3, 1); this.fas.scale.y = -1; this.fas.material.side = T.DoubleSide; this.fas.visible = false;
    this.fari = 0; this.kf = 0; this.st = 0; this.ap = { sp: 0, ba: 0 }; this.ver0 = 0; this.anima = []; this.passoRuote = Math.max(...A.ruote.map(r => r[2])) - Math.min(...A.ruote.map(r => r[2])); this.zr = Math.min(...A.ruote.map(r => r[2]));
  }
  // un punto della macchina, in città
  punto(v, [x, y, z]) { return v.set(x, y, z).applyMatrix4(this.b.matrixWorld); }
  metti(x, y, z, h) { this.o.position.set(x, y, z); this.o.rotation.set(0, h, 0); this.o.updateMatrixWorld(true); }
  // apre o chiude: quale = 'sp' lo sportello, 'ba' il bagagliaio
  muovi(quale, a, sec = .45, fine) { this.anima = this.anima.filter(q => q.quale !== quale); this.anima.push({ quale, da: this.ap[quale], a, t: 0, sec, fine }); }
  posaPezzi() { const { A, ap } = this; if (this.sp) this.sp.rotation[A.porta.asse] = A.porta.a * ap.sp; if (this.ba) this.ba.rotation[A.baga.asse] = A.baga.a * ap.ba; }
  // q: { v velocità, st sterzo, freno, freccia -1|0|1, acceso }
  passo(dt, t, q = {}) {
    const { A } = this, st = q.st || 0; if (q.v) for (const r of this.ruote) r.m.rotation.x = (r.m.rotation.x + r.s * q.v * dt / r.R) % (PI * 2);
    for (const r of this.ruote) r.p.rotation.y = r.base + (r.sterza ? st : 0); if (this.vo) { if (A.forca) this.vo.rotation.y = st; else this.vo.rotation.z = -st * 3.0; }
    for (const a of this.anima) { a.t = Math.min(1, a.t + dt / a.sec); this.ap[a.quale] = lerp(a.da, a.a, liscia(a.t)); } if (this.anima.length) { const F = this.anima.filter(a => a.t >= 1); this.anima = this.anima.filter(a => a.t < 1); this.posaPezzi(); for (const f of F) f.fine?.(); }
    const n = U.uNight.value, vuole = q.acceso && n > .25 ? 1 : 0; this.kf += (vuole - this.kf) * Math.min(1, dt * 7); const F = this.ver.uniforms.uFari.value, lam = q.freccia && (t * 1.5) % 1 < .55 ? 1 : 0; F.x = Math.max(this.kf, q.lampo || 0); F.y = lerp(F.y, q.freno ? 1 : 0, Math.min(1, dt * 14)); F.z = q.freccia > 0 ? lam : 0; F.w = q.freccia < 0 ? lam : 0;
    this.fas.visible = this.kf > .02; if (this.fas.visible) this.fas.material.uniforms.k.value = this.kf * .55 * n;
  }
  togli() { for (const m of this.pezzi) { this.mo.togli(m); if (m.material !== this.ver && m.material.isMaterial) m.material.dispose(); } this.ver.dispose(); for (const m of [this.omb, this.fas]) { m.geometry.dispose(); m.material.dispose(); } this.o.removeFromParent(); this.pezzi.length = 0; }
}
