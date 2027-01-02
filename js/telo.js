// Il telo di raso che copre la macchina nuova: si posa sulla sua forma vera, con le pieghe e il nastro da regalo, e scivola via tutto insieme quando Bea lo tira.
import * as T from 'three';
import { clamp, col } from './core.js';
import { luce } from './motore.js';
import { MACCHINE } from './autovetture.js';
const { max, min, abs, sin, cos, hypot, PI, ceil, floor, round } = Math, PASSO = .078, LARGO = .34, PENDE = 6.5;
// il raso: morbido, con un riflesso largo che corre lungo le pieghe
const RASO = 'vec3 Vt = normalize( cameraPosition - vW ), Rt = reflect( - Vt, N ); o += uSole * min( 1.0, nl * 3.0 ) * vec3( 1.0, .84, .90 ) * ( .16 * pow( max( 0.0, dot( Rt, uDir ) ), 9.0 ) + .14 * pow( max( 0.0, dot( Rt, uDir ) ), 46.0 ) ) * ( 1.0 - .7 * uNight ) + a * rf * rf * .22;';
// quant'è alta la macchina in ogni punto: si guarda la carrozzeria triangolo per triangolo
function altezze(A, x0, z0, nx, nz) {
  const H = new Float32Array(nx * nz), segna = (i, j, y) => { if (i >= 0 && j >= 0 && i < nx && j < nz && y > H[j * nx + i]) H[j * nx + i] = y; };
  const forca = A.forca, gira = forca ? (x, y, z) => { const c = cos(forca.rx), s = sin(forca.rx); return [x + forca.p[0], y * c - z * s + forca.p[1], y * s + z * c + forca.p[2]]; } : null;
  for (const G of [A.G, A.Gp, A.Gb, A.Gg, forca && A.Gv]) {
    if (!G?.n) continue; const P = G.P.a, I = G.I.a, n = G.I.length, f = G === A.Gv ? gira : null, p = k => { const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], q = f ? f(x, y, z) : [x, y, z]; return [(q[0] - x0) / PASSO, q[1], (q[2] - z0) / PASSO]; };
    for (let k = 0; k < n; k += 3) { const a = p(I[k]), b = p(I[k + 1]), c = p(I[k + 2]); for (const q of [a, b, c]) segna(round(q[0]), round(q[2]), q[1]); const d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (abs(d) < 1e-6) continue; for (let i = ceil(min(a[0], b[0], c[0])); i <= floor(max(a[0], b[0], c[0])); i++) for (let j = ceil(min(a[2], b[2], c[2])); j <= floor(max(a[2], b[2], c[2])); j++) { const u = ((i - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (j - a[2])) / d, v = ((b[0] - a[0]) * (j - a[2]) - (i - a[0]) * (b[2] - a[2])) / d; if (u >= 0 && v >= 0 && u + v <= 1) segna(i, j, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v); } }
  }
  // e le ruote, che sono pezzi a parte
  for (const [x, y, z] of A.ruote || []) for (let d = -y; d <= y; d += PASSO / 2) for (const l of [-.07, 0, .07]) segna(round((x + l - x0) / PASSO), round((z + d - z0) / PASSO), y + Math.sqrt(max(0, y * y - d * d)));
  return H;
}
// tira: il punto, nelle misure della macchina, verso cui Bea tira il telo
export function telo(g, padre, id, v, tira, tinta = '#ff86b4', nastro = '#fff1c9') {
  const A = MACCHINE[id](v, 1), [l0, l1] = A.lungo, X0 = -(A.largo + LARGO), Z0 = l0 - LARGO, nx = ceil(-X0 * 2 / PASSO) + 1, nz = ceil((l1 + LARGO - Z0) / PASSO) + 1, N = nx * nz, H0 = altezze(A, X0, Z0, nx, nz), H = H0.slice(), D = PASSO * PENDE;
  // sopra i vuoti (il tettuccio aperto, i sedili di una cabrio) la stoffa resta tesa da un bordo all'altro, e cede appena
  for (const [pa, qu, fu, w] of [[1, nx, j => j * nx, round(1.1 / PASSO)], [nx, nz, i => i, round(.85 / PASSO)]]) { const h = H.slice(); for (let r = 0; r < (pa === 1 ? nz : nx); r++) for (let k = 0; k < qu; k++) { let a = 0, b = 0; for (let d = 0; d <= w; d++) { if (k - d >= 0) a = max(a, h[fu(r) + (k - d) * pa] - d * .004); if (k + d < qu) b = max(b, h[fu(r) + (k + d) * pa] - d * .004); } const q = fu(r) + k * pa; H[q] = max(h[q], min(a, b)); } }
  // la stoffa non cade a piombo: scende con una pendenza, e copre i vuoti fra un pezzo e l'altro
  for (let giro = 0; giro < 2; giro++) for (const s of [1, -1]) for (let a = 0; a < N; a++) { const k = s > 0 ? a : N - 1 - a, i = k % nx, j = (k - i) / nx; for (const [di, dj, l] of [[-s, 0, 1], [0, -s, 1], [-s, -s, 1.414], [s, -s, 1.414]]) { const p = i + di, q = j + dj; if (p >= 0 && q >= 0 && p < nx && q < nz) H[k] = max(H[k], H[q * nx + p] - D * l); } }
  for (let giro = 0; giro < 2; giro++) { const h = H.slice(); for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; H[k] = max(H0[k] > .1 ? H0[k] + .045 : 0, (h[k] * 2 + h[k - 1] + h[k + 1] + h[k - nx] + h[k + nx]) / 6); } }
  const base = new Float32Array(N * 3), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), C = new Uint16Array(N * 4), K = new Uint8Array(N * 4), rit = new Float32Array(N), fase = new Float32Array(N), I = []; let alto = 0; for (const h of H) alto = max(alto, h);
  // il fiocco sta in mezzo; sulla vespa, che ha il carrozzino di lato, sta sul punto più alto
  let xm = 0, zm = (l0 + l1) / 2 - .05; if (id === 'vespa') { let q = 0; for (let k = 0; k < N; k++) if (H[k] > H[q]) q = k; xm = X0 + (q % nx) * PASSO; zm = Z0 + floor(q / nx) * PASSO; }
  // dove la stoffa tocca terra ne avanza solo un orlo: gli angoli si arrotondano, niente lembi stesi sulla strada
  const orlo = [], su = k => H[k] > .06; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (su(k) && (i < 1 || j < 1 || i > nx - 2 || j > nz - 2 || !su(k - 1) || !su(k + 1) || !su(k - nx) || !su(k + nx))) orlo.push(i, j); }
  const c1 = col(tinta), c2 = col(nastro), lon = hypot(X0 * 2, l1 - l0) + .6;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, gx = (H[j * nx + min(nx - 1, i + 1)] - H[j * nx + max(0, i - 1)]) / PASSO / 2, gz = (H[min(nz - 1, j + 1) * nx + i] - H[max(0, j - 1) * nx + i]) / PASSO / 2, l = hypot(gx, gz) || 1, ox = -gx / l, oz = -gz / l; let x = X0 + i * PASSO, z = Z0 + j * PASSO;
    // le pieghe: più il telo scende, più ondeggia
    const giu = clamp(1 - H[k] / alto) * clamp(l / 1.4), pie = (sin((x * oz - z * ox) * 15) * .042 + sin((x * oz - z * ox) * 26 + 1.3) * .018) * giu; x += ox * (pie + .055 * clamp(l)); z += oz * (pie + .055 * clamp(l)); const y = max(.045, H[k] + .025);
    if (!su(k) && orlo.length) { let m = 1e9, a = 0, b = 0; for (let q = 0; q < orlo.length; q += 2) { const d = (orlo[q] - i) ** 2 + (orlo[q + 1] - j) ** 2; if (d < m) { m = d; a = orlo[q]; b = orlo[q + 1]; } } const d = Math.sqrt(m) * PASSO, r = min(1, (.05 + .035 * (1 + sin(a * 1.1 + b * 1.3))) / d), ex = X0 + a * PASSO, ez = Z0 + b * PASSO; x = ex + (X0 + i * PASSO - ex) * r; z = ez + (Z0 + j * PASSO - ez) * r; }
    base.set([x, y, z], k * 3); const na = abs(X0 + i * PASSO - xm) < .13 || abs(Z0 + j * PASSO - zm) < .13, c = na ? c2 : c1; C.set([...[c.r ?? c[0], c.g ?? c[1], c.b ?? c[2]].map(q => clamp(q) * 65535), 65535], k * 4);
    rit[k] = hypot(x - tira[0], z - tira[2]) / lon * .62; fase[k] = x * 2.3 + z * 1.7; if (i < nx - 1 && j < nz - 1) I.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
  }
  pos.set(base); const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); G.setAttribute('normal', new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage)); G.setAttribute('color', new T.BufferAttribute(C, 4, true)); G.setAttribute('aK', new T.BufferAttribute(K, 4, true)); G.setIndex(I); G.computeVertexNormals(); G.boundingSphere = new T.Sphere(new T.Vector3(0, .8, 0), 9);
  const m = new T.Mesh(G, luce({ due: 1, dopo: RASO })); m.castShadow = true; padre.add(m); const centro = round((zm - Z0) / PASSO) * nx + round((xm - X0) / PASSO); let t = 0, via = -1;
  return {
    m, alto, get via() { return clamp(via / 1.42); }, centro: () => [pos[centro * 3], pos[centro * 3 + 1], pos[centro * 3 + 2]], tira() { if (via < 0) via = 0; }, get finito() { return via > 1.5; },
    passo(dt) {
      t += dt; if (via >= 0) via += dt; const [tx, ty, tz] = tira;
      for (let k = 0; k < N; k++) {
        const a = k * 3, x = base[a], y = base[a + 1], z = base[a + 2], onda = sin(t * 2.1 + fase[k]) * .007 * (y > .05 ? 1 : 0); if (via < 0) { pos[a] = x + onda; pos[a + 1] = y; pos[a + 2] = z + onda; continue; }
        // prima parte il lembo che Bea ha in mano, poi tutto il resto lo segue passando sopra il tetto
        const u = clamp((via - rit[k]) / .78), e = u * u * (3 - 2 * u), su = sin(u * PI), sv = sin(via * 11 + fase[k] * 2.2) * .10 * su, s = .16 * (1 - u * .6); pos[a] = x + (tx + sin(fase[k] * 5) * s - x) * e + sv; pos[a + 1] = y + (ty + cos(fase[k] * 7) * s - y) * e + su * (alto + .30 - min(y, ty)) * .92 + sv * .5 + .22 * clamp(u * 9) * (1 - u); pos[a + 2] = z + (tz + cos(fase[k] * 4) * s - z) * e + sv;
      }
      G.attributes.position.needsUpdate = true; G.computeVertexNormals(); m.visible = via < 1.42;
    },
    togli() { m.removeFromParent(); G.dispose(); m.material.dispose(); },
  };
}
