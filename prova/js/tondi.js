// Fisica dei tondi, solo numeri: cadono con il loro peso, rotolano, si appoggiano e si spingono piano, senza mai schizzare via.
// Passo fisso (240 volte al secondo), così è identica su un telefono veloce e su uno lento. Contatti morbidi: chi si sovrappone, per
// esempio un dolce che cresce, si fa largo con garbo. Le misure sono in "unità": la pentola è larga B e profonda A, y va verso il basso.
const TAU = Math.PI * 2, H = 1 / 120, SUB = 2, h = H / SUB, { abs, min, max, hypot, sqrt } = Math;
const molla = (hz, z) => { const w = TAU * hz, a = 2 * z + h * w, b = h * w * a, c = 1 / (1 + b); return { b: w / a, m: b * c, i: c }; };
const MM = molla(26, 8), MP = molla(60, 10), SPINTA = 4.2, SPARETE = 9; // fra due dolci, contro la pentola, e quanto in fretta ci si separa
export class Tondi {
  constructor(B, A, { g = 66, angolo = 1.1, rimbalzo = .15, attrito = .34, dopo, urto, tocca } = {}) { Object.assign(this, { B, A, g, angolo, rimbalzo, attrito, dopo, urto, tocca, b: [], K: new Map(), L: [], acc: 0, al: 0, n: 0, ax: 0, ay: 0, t: 0 }); this.id = 0; }
  peso(q) { const m = q.r ** 1.6; q.im = 1 / m; q.ii = 2 / (m * q.r * q.r); }
  // r è il raggio di arrivo; r0 quello di partenza, se il tondo nasce più piccolo e cresce
  metti(q) { q.id = ++this.id; q.R = q.r; q.r0 = q.r0 || q.r; q.r = q.r0; q.vx = q.vx || 0; q.vy = q.vy || 0; q.a = q.a || 0; q.w = q.w || 0; q.t = 0; q.px = q.X = q.x; q.py = q.Y = q.y; q.pa = q.An = q.a; this.peso(q); this.b.push(q); return q; }
  leva(q) { const i = this.b.indexOf(q); if (i >= 0) this.b.splice(i, 1); q.via = 1; for (const [k, c] of this.K) if (c.p === q || c.q === q) this.K.delete(k); }
  passo(dt) { this.acc = min(.06, this.acc + dt); while (this.acc >= H) { this.acc -= H; this.uno(); } const a = this.al = this.acc / H; for (const q of this.b) { q.X = q.px + (q.x - q.px) * a; q.Y = q.py + (q.y - q.py) * a; q.An = q.pa + (q.a - q.pa) * a; } }
  tocco(k, p, q, w) { let c = this.K.get(k); if (!c) { c = { k, p, q, w, jn: 0, jt: 0, jr: 0, n: 0, nuovo: 1 }; this.K.set(k, c); } else c.nuovo = c.jn <= 0 ? 1 : 0; c.v = this.n; c.jm = 0; this.L.push(c); this.mira(c); const vn = q ? (q.vx - p.vx) * c.nx + (q.vy - p.vy) * c.ny : -p.vx * c.nx - p.vy * c.ny; c.v0 = vn; return c; }
  // direzione e distanza del contatto, con le posizioni di adesso
  mira(c) { const p = c.p, q = c.q, B = this.B, A = this.A; if (q) { const x = q.x - p.x, y = q.y - p.y, d = hypot(x, y) || 1e-6; c.nx = x / d; c.ny = y / d; c.s = d - p.r - q.r; } else if (c.w === 0) { c.nx = -1; c.ny = 0; c.s = p.x - p.r; } else if (c.w === 1) { c.nx = 1; c.ny = 0; c.s = B - p.x - p.r; } else if (c.w === 2) { c.nx = 0; c.ny = 1; c.s = A - p.y - p.r; } else { const R = this.angolo, x = p.x - (c.w === 3 ? R : B - R), y = p.y - (A - R), d = hypot(x, y) || 1e-6; c.nx = x / d; c.ny = y / d; c.s = R - d - p.r; } }
  uno() {
    const { b, B, A, L, g } = this, R = this.angolo; this.n++; this.t += H; L.length = 0;
    for (const q of b) { q.px = q.x; q.py = q.y; q.pa = q.a; q.t += H; if (q.r < q.R) { const u = min(1, q.t / .20); q.r = u >= 1 ? q.R : q.r0 + (q.R - q.r0) * (1 - (1 - u) ** 3); this.peso(q); } q.m = .05 + hypot(q.vx, q.vy) * H * 1.3; }
    for (let i = 0; i < b.length; i++) { const p = b[i]; for (let j = i + 1; j < b.length; j++) { const q = b[j], m = p.r + q.r + p.m + q.m, x = q.x - p.x; if (x > m || x < -m) continue; const y = q.y - p.y; if (y > m || y < -m || x * x + y * y > m * m) continue; this.tocco(p.id * 8192 + q.id, p, q, -1); }
      const k = p.id * -8, an = p.r < R && p.y > A - R, sx = an && p.x < R, dx = an && p.x > B - R; if (sx) this.tocco(k - 3, p, null, 3); else if (dx) this.tocco(k - 4, p, null, 4); else if (p.y + p.r + p.m > A) this.tocco(k - 2, p, null, 2); if (!sx && p.x - p.r - p.m < 0) this.tocco(k, p, null, 0); if (!dx && p.x + p.r + p.m > B) this.tocco(k - 1, p, null, 1); }
    for (const [k, c] of this.K) if (c.v !== this.n) this.K.delete(k);
    for (const c of L) { const p = c.p, q = c.q; c.kn = 1 / (p.im + (q ? q.im : 0)); c.kt = 1 / (p.im + (q ? q.im : 0) + p.ii * p.r * p.r + (q ? q.ii * q.r * q.r : 0)); c.kr = 1 / (p.ii + (q ? q.ii : 0)); c.ro = .03 * (q ? min(p.r, q.r) : p.r); }
    for (let s = 0; s < SUB; s++) {
      for (const q of b) { q.vx = (q.vx + this.ax * h) * (1 - .25 * h); q.vy = (q.vy + (g + this.ay) * h) * (1 - .05 * h); q.w *= 1 - 1.1 * h; }
      for (const c of L) { this.mira(c); this.dai(c, c.jn, c.jt); c.p.w -= c.p.ii * c.jr; if (c.q) c.q.w += c.q.ii * c.jr; }
      for (const c of L) this.risolvi(c, true); for (const q of b) { q.x += q.vx * h; q.y += q.vy * h; q.a += q.w * h; } for (const c of L) { this.mira(c); this.risolvi(c, false); }
    }
    for (const c of L) if (c.jm > 0 && c.v0 < -6) { const p = c.p, q = c.q, vn = q ? (q.vx - p.vx) * c.nx + (q.vy - p.vy) * c.ny : -p.vx * c.nx - p.vy * c.ny, e = this.rimbalzo, j = max(c.jn - c.kn * (vn + e * c.v0), 0), d = j - c.jn; c.jn = j; this.dai(c, d, 0); }
    for (const q of b) { const v = hypot(q.vx, q.vy); if (v > 46) { q.vx *= 46 / v; q.vy *= 46 / v; } }
    for (const c of L) { if (c.jm > 0 && c.v0 < -3.5) this.urto?.(c.p, c.q, -c.v0, c.nx, c.ny); if (c.q && c.s < .035 && !c.p.via && !c.q.via) this.tocca?.(c.p, c.q); }
    this.dopo?.(H);
  }
  dai(c, n, t) { const p = c.p, q = c.q, x = c.nx * n - c.ny * t, y = c.ny * n + c.nx * t; p.vx -= p.im * x; p.vy -= p.im * y; p.w -= p.ii * p.r * t; if (q) { q.vx += q.im * x; q.vy += q.im * y; q.w -= q.ii * q.r * t; } }
  risolvi(c, morbido) {
    const p = c.p, q = c.q, X = c.nx, Y = c.ny; let dx = -p.vx, dy = -p.vy; if (q) { dx += q.vx; dy += q.vy; }
    // la spinta che li tiene separati
    let bi = 0, ms = 1, im = 0; if (c.s > 0) bi = c.s / h; else if (morbido) { const k = q ? MM : MP; bi = max(k.b * c.s, q ? -SPINTA : -SPARETE); ms = k.m; im = k.i; } const vn = dx * X + dy * Y, j = max(c.jn - c.kn * ms * (vn + bi) - im * c.jn, 0), d = j - c.jn; c.jn = j; c.jm = max(c.jm, j); if (d) this.dai(c, d, 0);
    // l'attrito, che li fa rotolare, e un filo di resistenza, che li fa fermare
    dx = -p.vx; dy = -p.vy; let w = p.w * p.r; if (q) { dx += q.vx; dy += q.vy; w += q.w * q.r; } const vt = -dx * Y + dy * X - w, F = this.attrito * (q ? 1 : 1.4) * c.jn, t = max(-F, min(F, c.jt - c.kt * vt)), e = t - c.jt; c.jt = t; if (e) this.dai(c, 0, e);
    const wr = (q ? q.w : 0) - p.w, Z = c.ro * c.jn, r = max(-Z, min(Z, c.jr - c.kr * wr)), u = r - c.jr; c.jr = r; if (u) { p.w -= p.ii * u; if (q) q.w += q.ii * u; }
  }
  // dove si fermerebbe un tondo di raggio r lasciato cadere dritto in x: serve a far vedere l'ombra di dove arriva
  arrivo(x, r) { let y = this.A - r, su = null; if (r < this.angolo) for (const e of [this.angolo, this.B - this.angolo]) if ((e === this.angolo) === (x < this.B / 2) && (x - e) * (e === this.angolo ? -1 : 1) > 0) y = min(y, this.A - this.angolo + sqrt(max(0, (this.angolo - r) ** 2 - (x - e) ** 2))); for (const q of this.b) { const d = abs(x - q.x), m = r + q.r; if (d >= m) continue; const v = q.y - sqrt(m * m - d * d); if (v < y) { y = v; su = q; } } return { y, su }; }
}
