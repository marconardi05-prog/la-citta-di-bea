// La Panoramica: l'asfalto color lavanda, i cordoli, il muretto sul mare, i lampioni, i passaggi pedonali e le frecce coi nomi.
import * as T from 'three';
import { Geo, U, mixc, clamp, lerp } from './core.js';
import { luce } from './motore.js';
import { BR, H, bordo, dStreet, dRiver, dKart } from './map.js';
import { STRADE, MEZZA, sullaStrada } from './tracciato.js';

const PI = Math.PI, Z0 = 1.25, ponte = (x, z, m = .3) => BR.some(b => Math.abs(x - b.x) < b.w && z > b.z0 - m && z < b.z1 + m);
// dove si attraversa: davanti al cancello di Bea, in fondo alla via, al vicolo della Torre, sul lungofiume, davanti al giardino
const STRISCE = [[95.4, 46], [57, 55.2], [-66, 62.9], [-92, 46], [5, 42.8], [-34, -60.6], [14, -48.8], [-98.4, 64.2]];
const vicino = (x, z) => { const q = sullaStrada(x, z, 3); return q && [STRADE.indexOf(q.r), q.i * q.r.passo]; };
export const PASSAGGI = STRISCE.map(p => vicino(...p)).filter(Boolean);

// l'asfalto sa da solo dove sono le strisce: nel colore dei vertici porta la distanza dal centro, i metri fatti e se è un passaggio pedonale
function asfalto() {
  const m = luce({ bianco: 1, rim: .02, extra: `{ float u = ( vC.r - .5 ) * ${(MEZZA * 2).toFixed(2)}, s = vC.g * 1024.0, zeb = vC.b, w = fwidth( u ) + .0015, l = fwidth( s ) + .002, m = abs( u );
      float n1 = texture2D( uNoise, vW.xz * .9 ).g, n2 = texture2D( uNoise, vW.xz * .043 ).r, n3 = texture2D( uNoise, vW.xz * 4.7 ).r;
      vec3 c = mix( vec3( .262, .232, .345 ), vec3( .335, .298, .420 ), n2 ) * ( .86 + .16 * n1 + .16 * n3 );
      c *= 1.0 - .10 * smoothstep( .34, .0, abs( m - .82 ) ) * ( .6 + .8 * n1 ); /* dove passano sempre le ruote è un filo più scuro */
      float cons = .80 + .20 * smoothstep( .25, .55, n1 ), bo = smoothstep( .058 + w, .058, abs( m - ${(MEZZA - .24).toFixed(2)} ) ), f = fract( s / 3.6 ), li = l / 3.6, tr = smoothstep( .055 + w, .055, m ) * smoothstep( .0, li, f ) * smoothstep( .45 + li, .45, f );
      float ze = smoothstep( .17 + w, .17, abs( fract( u / .62 + .5 ) - .5 ) * .62 ) * step( m, ${(MEZZA - .30).toFixed(2)} );
      c = mix( c, vec3( 1.0, .91, .80 ), cons * ( zeb > .5 ? ze : max( bo, tr ) ) ); a = c; }` }); m.vertexColors = true; return m;
}

export function strade(W, mo, C) {
  const G = new Geo(), D = new Geo(), R = W.strada = { luci: [], posti: [] }, PA = [], PN = [], PC = [], IX = [];
  STRADE.forEach((r, k) => {
    const n = r.N, giro = i => r.chiusa ? (i + n) % n : clamp(i, 0, n), L = [], ps = PASSAGGI.filter(p => p[0] === k).map(p => p[1]);
    // i tagli: fitti in curva, radi sul dritto, e precisi dove cominciano ponti e strisce
    { let u = 0; L.push(0); for (let i = 1; i <= n; i++) { const a = r.TX[giro(u)] * r.TZ[giro(i)] - r.TZ[giro(u)] * r.TX[giro(i)], s = i * r.passo, z = ps.some(p => Math.abs(Math.abs(s - p) - Z0) < r.passo / 2), p = ponte(r.X[giro(i)], r.Z[giro(i)]) !== ponte(r.X[giro(i - 1)], r.Z[giro(i - 1)]); if (Math.abs(a) > .085 || (i - u) * r.passo > 3.4 || z || p || i === n) { L.push(i); u = i; } } }
    const P = (i, l, y = 0) => { const j = giro(i), x = r.X[j] + r.TZ[j] * l, z = r.Z[j] - r.TX[j] * l; return [x, Math.max(0, H(x, z)) + y, z]; /* all'imbocco dei ponti la sponda è storta: l'asfalto resta in piano */ };
    for (let q = 1; q < L.length; q++) {
      const a = L[q - 1], b = L[q], m = giro((a + b) >> 1); if (ponte(r.X[m], r.Z[m])) continue;
      const s0 = a * r.passo, s1 = b * r.passo, ze = ps.some(p => Math.abs((s0 + s1) / 2 - p) < Z0) ? 1 : 0, v = PA.length / 3;
      for (const [i, s] of [[a, s0], [b, s1]]) for (const l of [-1, 0, 1]) { PA.push(...P(i, l * MEZZA, l ? .032 : .058)); PN.push(-r.TZ[giro(i)] * l * .02, 1, r.TX[giro(i)] * l * .02); PC.push(.5 + l * .5, s / 1024, ze); }
      for (const o of [0, 1]) IX.push(v + o, v + o + 3, v + o + 1, v + o + 1, v + o + 3, v + o + 4);
      // il cordolo: rialzato sull'erba, a filo dove c'è già il selciato, interrotto alle strisce
      for (const l of [-1, 1]) {
        const e = P(m, l * (MEZZA + .5)), raso = ze || dStreet(e[0], e[2]) < .2, h = raso ? .040 : .095, w = .20, c = (q & 1) ? '#fff1e2' : '#ffe3d6', A = [P(a, l * MEZZA, .02), P(a, l * MEZZA, h), P(a, l * (MEZZA + w), h), P(a, l * (MEZZA + w), 0)], B = [P(b, l * MEZZA, .02), P(b, l * MEZZA, h), P(b, l * (MEZZA + w), h), P(b, l * (MEZZA + w), 0)], ao = [.72, 1, 1, .66], n2 = l > 0 ? (p, q, r, s, f) => G.quad(q, p, s, r, c, [f[1], f[0], f[3], f[2]]) : (p, q, r, s, f) => G.quad(p, q, r, s, c, f);
        for (let t = 0; t < 3; t++) if (t !== 0 && t !== 2 || !raso) n2(A[t], A[t + 1], B[t + 1], B[t], [ao[t], ao[t + 1], ao[t + 1], ao[t]]);
      }
    }
    lungomare(r, k, P, giro);
  });
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(PA, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(PN, 3)); g.setAttribute('color', new T.Float32BufferAttribute(PC, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(new Float32Array(PA.length / 3 * 2), 2)); g.setIndex(IX); const m = R.asfalto = new T.Mesh(g, asfalto()); m.name = 'panoramica'; m.frustumCulled = false; m.renderOrder = -1; m.matrixAutoUpdate = false; W.root.add(m); }

  // il muretto dove la strada corre accanto al mare: si interrompe per scendere in spiaggia
  function lungomare(r, k, P, giro) {
    let run = null; const chiudi = () => { if (run && run.L.length > 14) muretto(r, P, giro, run); run = null; };
    for (let i = 0; i <= r.N; i += 2) { const j = giro(i), a = P(i, MEZZA + 1.2), b = P(i, -MEZZA - 1.2), da = bordo(a[0], a[2]), db = bordo(b[0], b[2]), l = da < db ? 1 : -1, d = Math.min(da, db), q = l > 0 ? a : b, si = d < 4.6 && d > .15 && dRiver(q[0], q[2]) > 9 && dKart(q[0], q[2]) > 3; if (!si || run && run.l !== l) chiudi(); if (si) (run ||= { l, L: [] }).L.push(i); } chiudi();
  }
  function muretto(r, P, giro, { l, L }) {
    const o = l * (MEZZA + .72), tot = (L.at(-1) - L[0]) * r.passo, camp = Math.max(1, Math.round(tot / 21)), lung = tot / camp;
    for (let t = 0; t < camp; t++) {
      const i0 = L[0] + Math.round((t * lung + (t ? 1.1 : 0)) / r.passo), i1 = L[0] + Math.round(((t + 1) * lung - (t < camp - 1 ? 1.1 : 0)) / r.passo), n = Math.max(2, Math.round((i1 - i0) * r.passo / 2.1)); let pv = null;
      for (let q = 0; q <= n; q++) {
        const i = Math.round(lerp(i0, i1, q / n)), j = giro(i), p = P(i, o), ry = Math.atan2(r.TX[j], r.TZ[j]), capo = !q || q === n, pil = capo || q % 3 === 0;
        if (pil) { G.at(p[0], p[1], p[2], ry); G.kind(2, () => G.box(0, -.1, 0, .40, .72, .40, '#fff4e6', { b: .035, ao: .75 })); G.box(0, .62, 0, .50, .09, .50, '#ff9dbb', { b: .03 }); if (!capo) { G.lathe(0, .71, 0, [[.10, 0], [.07, .05], [.155, .15], [.17, .24], [.12, .35], [.001, .40]], '#fffaf2', 14); } G.up(); if (capo && (t + (q ? 1 : 0)) % 2 === 0) R.luci.push([p[0], p[1] + .60, p[2], .84]); else if (capo) { G.at(p[0], p[1], p[2], ry); G.lathe(0, .71, 0, [[.10, 0], [.07, .05], [.155, .15], [.17, .24], [.12, .35], [.001, .40]], '#fffaf2', 14); G.up(); } C.obox(p[0], p[2], ry, 0, 0, .22, .22, 0, 1.0); }
        if (pv) {
          const x = (p[0] + pv[0]) / 2, z = (p[2] + pv[2]) / 2, d = Math.hypot(p[0] - pv[0], p[2] - pv[2]), a = Math.atan2(p[0] - pv[0], p[2] - pv[2]); G.at(x, p[1], z, a); G.kind(2, () => G.box(0, -.1, 0, .22, .20, d + .04, '#ffe9d8', { ao: .7 }));
          // le colonnine tonde, come sul ponte
          const m = Math.max(3, Math.round(d / .34)); D.at(x, p[1], z, a); for (let e = 0; e < m; e++) D.lathe(0, .10, ((e + .5) / m - .5) * d, [[.055, 0], [.040, .05], [.068, .13], [.042, .24], [.055, .30]], '#fff8ee', 8); D.up();
          G.box(0, .40, 0, .27, .10, d + .06, '#ffc6d6', { b: .03 }); G.up(); C.obox(x, z, a, 0, 0, .13, d / 2, 0, .50);
        }
        pv = p;
      }
      if (t < camp - 1) R.posti.push(P(i1 + Math.round(1.1 / r.passo), o));
    }
  }
  mo.fisso(G); mo.fisso(D); return R;
}

// ---------------------------------------------------------------- le frecce: un palo con due o tre tavolette, ognuna guarda dove deve
// [x, z, [scritta, verso dove (x, z)]…]
const FRECCE = [
  [92.6, 47.6, ['Casa di Bea', 104, 46], ['Il giardino', 57, 55]],
  [36.8, 58.4, ['La giostra', -14, 45], ['Il mare', 98, 38]],
  [-43.6, 57.6, ['I kart', -42, 66], ['La via dei negozi', -66, 63]],
  [-86.4, 63.0, ['La piazza', -97, 63], ['La Torre', -70, 60]],
  [-108.6, -14.4, ['Il laghetto', -110, -24], ['La piazza', -112, 6]],
  [-76.6, -80.6, ['La montagna', -60, -88], ['Il laghetto', -98, -66]],
  [38, -54.6, ['Il museo', 16, -45], ['Il frutteto', 60, -74]],
  [100.2, -8.6, ['Casa di Bea', 104, 8], ['Il frutteto', 104, -30]],
  [-79.2, 114.0, ['L’officina', -66, 112], ['La piazza', -90, 104]],
];
const TINTE = ['#ff7f9f', '#4fb8ff', '#ffb53a', '#5fc98a', '#a583f0'], NOTTE = new T.Color('#8f86cf');
export function frecce(W, mo, C, Q) {
  const G = new Geo(), n = FRECCE.reduce((a, f) => a + f.length - 2, 0), RI = Math.ceil(n / 2), K = document.createElement('canvas'), c = K.getContext('2d'), w = 512, h = 100; K.width = 1024; K.height = 1024; const PA = [], UV = [], IX = []; let k = 0;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let [x, z, ...T1] of FRECCE) {
    { const q = sullaStrada(x, z); if (q && q.d < MEZZA + .75) { const s = q.l < 0 ? -1 : 1, o = s * (MEZZA + .75); x = q.r.X[q.i] + q.r.TZ[q.i] * o; z = q.r.Z[q.i] - q.r.TX[q.i] * o; } } // sempre sul bordo, mai in mezzo
    const y0 = H(x, z); G.at(x, y0, z); G.kind(4, () => G.cyl(0, 0, 0, .055, 2.42, '#fff3e2', 10, .045)); G.lathe(0, 0, 0, [[.17, 0], [.17, .07], [.10, .13], [.06, .20]], '#ffb9cc', 14); G.kind(10, () => G.ball(0, 2.50, 0, .105, '#ffc94d', 14)); G.up(); C.cyl(x, z, .09, y0, y0 + 2.4);
    T1.forEach(([t, u, v], i) => {
      const ry = Math.atan2(u - x, v - z) - PI / 2, y = y0 + 2.12 - i * .40, L = 1.34, S = .30, co = TINTE[k % 5], pt = [[-.10, -S / 2], [L - .20, -S / 2], [L, 0], [L - .20, S / 2], [-.10, S / 2]];
      G.at(x, y, z, ry); for (const s of [1, -1]) { const f = s * .032; for (let e = 1; e < 4; e++) { const [a, b, d] = s > 0 ? [0, e, e + 1] : [0, e + 1, e]; const q = [a, b, d].map(m => G.v(pt[m][0], pt[m][1], f + s * .03, 0, 0, s, mixc(co, '#ffffff', 0), 1)); G.tri(...q); } } for (let e = 0; e < 5; e++) { const a = pt[e], b = pt[(e + 1) % 5]; G.quad([a[0], a[1], .062], [a[0], a[1], -.062], [b[0], b[1], -.062], [b[0], b[1], .062], mixc(co, '#7a3f6a', .22)); } G.up();
      const cx = (k % 2) * w, cy = Math.floor(k / 2) * h; let px = 66; c.font = `600 ${px}px Fredoka, sans-serif`; while (c.measureText(t).width > w - 60) c.font = `600 ${--px}px Fredoka, sans-serif`; c.fillStyle = '#fffaf0'; c.fillText(t, cx + w / 2, cy + h * .54);
      // la scritta da tutti e due i lati, mai allo specchio
      const co2 = Math.cos(ry), si = Math.sin(ry), W2 = (lx, ly, lz) => [x + lx * co2 + lz * si, y + ly, z - lx * si + lz * co2], a0 = -.04, a1 = L - .22, b = S / 2 - .02;
      for (const s of [1, -1]) { const o = PA.length / 3, e = s * .0665, X = s > 0 ? [a0, a1] : [a1, a0]; for (const [q, r, tu, tv] of [[X[0], -b, 0, 1], [X[1], -b, 1, 1], [X[1], b, 1, 0], [X[0], b, 0, 0]]) { PA.push(...W2(q, r, e)); UV.push((cx + tu * w) / 1024, 1 - (cy + tv * h) / 1024); } IX.push(o, o + 1, o + 2, o, o + 2, o + 3); }
      k++;
    });
  }
  // in fondo alla via, da una parte e dall'altra: i panettoni. Si passa a piedi, le auto restano fuori
  for (const z of [66.7, 106.4]) for (const d of [-5.95, -2.85, -.95, .95, 2.85, 5.95]) { const x = -66 + d, y = H(x, z); G.kind(2, () => G.lathe(x, y, z, [[.29, 0], [.31, .05], [.31, .12], [.27, .17]], '#f3d9c4', 20)); G.lathe(x, y, z, [[.27, .17], [.285, .24], [.25, .36], [.16, .45], [.001, .485]], ['#d98a4e', '#e8a45e', '#d58446', '#b9692f', '#a85c28'], 20); G.ball(x + .08, y + .44, z + .05, .034, '#7a3b52', 8); G.ball(x - .10, y + .40, z + .08, .030, '#ffc94d', 8); G.ball(x - .02, y + .43, z - .11, .030, '#7a3b52', 8); C.cyl(x, z, .28, -1, .5); }
  mo.fisso(G); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(PA, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(IX);
  const tx = new T.CanvasTexture(K); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = Q.aniso || 4; const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.renderOrder = 1; m.name = 'frecce'; W.root.add(m);
  (W.upd ||= []).push(() => m.material.color.setRGB(1, 1, 1).lerp(NOTTE, U.uNight.value));
}
