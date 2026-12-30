// Taglia via da una forma tutto quello che cade dentro le stanze: tetti, gronde e anelli delle torri si fermano nello spessore del muro, con un taglio netto.
// V: volumi { P: poligono convesso [[x, z]…], y0, y1 }
const LATI = V => { const L = V.P.map((a, i) => { const b = V.P[(i + 1) % V.P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l, a[0], 0, a[1]]; }); /* dentroP: si è dentro quando (x - a)·n < 0 */ L.push([0, 1, 0, 0, V.y1, 0], [0, -1, 0, 0, V.y0, 0]); const xs = V.P.map(p => p[0]), zs = V.P.map(p => p[1]); return { L, b: [Math.min(...xs), V.y0, Math.min(...zs), Math.max(...xs), V.y1, Math.max(...zs)] }; };
export function ritaglia(G, volumi) {
  const W = volumi.map(LATI), S = G.chiudiS(), P = () => G.P.a, fuori = (b, a, c, d) => { const p = P(); for (let i = 0; i < 3; i++) { const x = p[a * 3 + i], y = p[c * 3 + i], z = p[d * 3 + i]; if (Math.max(x, y, z) <= b[i] + .001 || Math.min(x, y, z) >= b[i + 3] - .001) return true; } return false; };
  const I0 = G.I.a.slice(0, G.I.length); G.I.length = 0; G.S.length = 0; let tolti = 0;
  // un punto nuovo a metà fra due: posizione, verso, colore
  const fra = (i, j, t) => { const p = P(), n = G.N.a, c = G.C.a, k = G.K.a, a = i * 3, b = j * 3, m = (A, d = 0) => A[a + d] + (A[b + d] - A[a + d]) * t, v = G.n; G.P.p3(m(p), m(p, 1), m(p, 2)); G.N.p3(Math.round(m(n)), Math.round(m(n, 1)), Math.round(m(n, 2))); G.C.p3(m(c), m(c, 1), m(c, 2)); G.K.p2(Math.round(k[i * 2] + (k[j * 2] - k[i * 2]) * t), k[i * 2 + 1]); return v; };
  const dist = (v, l) => { const p = P(), i = v * 3; return (p[i] - l[3]) * l[0] + (p[i + 1] - l[4]) * l[1] + (p[i + 2] - l[5]) * l[2]; };
  // quello che resta di un poligono, tolto il volume w
  const meno = (Q, w) => { const R = []; let D = Q; for (const l of w.L) { const d = D.map(v => dist(v, l)); if (d.every(x => x > -.0005)) { R.push(D); return R; } if (d.every(x => x < .0005)) continue; const su = [], giu = []; for (let i = 0; i < D.length; i++) { const j = (i + 1) % D.length, a = d[i], b = d[j]; if (a >= 0) su.push(D[i]); if (a <= 0) giu.push(D[i]); if (a > 0 && b < 0 || a < 0 && b > 0) { const m = fra(D[i], D[j], a / (a - b)); su.push(m); giu.push(m); } } if (su.length > 2) R.push(su); D = giu; if (D.length < 3) return R; } tolti++; return R; };
  const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const w of W) for (let i = 0; i < 3; i++) { bb[i] = Math.min(bb[i], w.b[i]); bb[i + 3] = Math.max(bb[i + 3], w.b[i + 3]); }
  for (let q = 0; q < S.length; q += 7) {
    const i0 = G.I.length, a0 = S[q + 4], a1 = S[q + 5], prima = tolti, T = []; for (let i = a0; i < a1; i += 3) { const [a, b, c] = [I0[i], I0[i + 1], I0[i + 2]]; let L = [[a, b, c]]; if (!fuori(bb, a, b, c)) for (const w of W) if (!fuori(w.b, a, b, c)) { const t0 = tolti, N = L.flatMap(Q => meno(Q, w)); if (tolti > t0) L = N; } T.push(L); }
    if (tolti === prima) { G.I.da(I0, a0, a1, 0); G.S.push(S[q], S[q + 1], S[q + 2], S[q + 3], i0, G.I.length, S[q + 6]); continue; }
    for (const L of T) for (const Q of L) for (let i = 1; i < Q.length - 1; i++) G.I.push(Q[0], Q[i], Q[i + 1]); if (G.I.length > i0) G.S.push(0, S[q + 1], S[q + 2], 0, i0, G.I.length, S[q + 6]);
  }
  return tolti;
}
