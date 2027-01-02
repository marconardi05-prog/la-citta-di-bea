// Il flipper, la fisica: una pallina, due palette, tre macaron che rimbalzano e la tartarughina che la salva. Quello che si vede sta in flipper3.js.
import { AZIONI } from './interni.js';
import { PI, TAU, cl, mix } from './disegno.js';
const { sin, cos, abs, hypot, min, max } = Math, G0 = 92, SU = -.50, GIU = .46; export const R0 = 2.7, GAMBA = 13.6;
// il tavolo in unità sue: in piedi è alto e stretto, sdraiato è largo e basso. A destra c'è il corridoio di lancio
export function tavolo(or) {
  const W = or ? 184 : 100, H = or ? 104 : 168, C = W - 9.5, cx = C / 2, r = or ? 34 : 30, S = [], arco = (x, y, a, b) => { for (let i = 0; i < 10; i++) { const p = a + (b - a) * i / 10, q = a + (b - a) * (i + 1) / 10; S.push([x + cos(p) * r, y + sin(p) * r, x + cos(q) * r, y + sin(q) * r]); } }, fy = H - 19, sy = H - 46;
  arco(r, r, PI, PI * 1.5); arco(W - r, r, PI * 1.5, TAU); S.push([r, 0, W - r, 0], [0, r, 0, sy], [W, r, W, H], [C, r + 6, C, sy], [C, sy, C, H], [C, H - 6, W, H - 6]);
  const px = 16.8, ly = fy - .6; S.push([0, sy, cx - px - 1, ly - 2.4], [C, sy, cx + px + 1, ly - 2.4]);
  const ty = or ? 16 : 20; S.push([cx - 21.5, ty - 1.5, cx, ty - 7.5], [cx, ty - 7.5, cx + 21.5, ty - 1.5]); // il tettuccio di BEA: da sopra si scivola via
  const b = or ? 42 : 33, t = or ? 28 : 21.5, tri = q => ({ p: [[cx + q * b, sy - 15], [cx + q * b, sy + (or ? 2 : -2)], [cx + q * t, sy + (or ? 10 : 8.5)]], q, l: 0 });
  return { W, H, C, cx, fy, S, sotto: H + 5, cancello: [C, r + 6, C + 9.5, r - 8], F: [{ x: cx - px, y: fy, q: 1, a: GIU, w: 0 }, { x: cx + px, y: fy, q: -1, a: GIU, w: 0 }], K: [tri(-1), tri(1)], B: or ? [[cx - 28, 40, 7.6], [cx + 28, 40, 7.6], [cx, 53, 8.4]] : [[cx - 17, 55, 7.6], [cx + 17, 55, 7.6], [cx, 76, 8.4]], T: [-14.5, 0, 14.5].map(d => [cx + d, ty]), Z: or ? [[23, 34], [C - 23, 34], [cx, 26]] : [[13, 60], [C - 13, 60], [cx, 36]], L: or ? [20, 54, 4.6] : [cx, 100, 4.6] };
}
export function mondo(or, caso = Math.random) {
  const T = tavolo(or), M = { T, p: null, premi: [0, 0], palle: 3, mult: 1, lett: [0, 0, 0], ste: [0, 0, 0], salva: 0, luna: 0, urti: 0, col: 0, B: T.B.map(b => ({ x: b[0], y: b[1], r: b[2], l: 0 })), ev: [], scia: [] };
  M.nuova = () => { M.p = { x: T.C + 4.8, y: T.H - 9, vx: 0, vy: 0, in: 0 }; M.salva = 0; M.col = 0; M.scia.length = 0; };
  M.lancia = () => { if (M.p && !M.p.in && !M.p.va) { M.p.va = 1; M.p.vy = -(or ? 168 : 206) - caso() * 16; M.salva = 11; M.ev.push(['via']); } };
  const seg = (p, x1, y1, x2, y2, e, r = R0) => { const dx = x2 - x1, dy = y2 - y1, u = cl(((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)), nx = p.x - x1 - dx * u, ny = p.y - y1 - dy * u, d = hypot(nx, ny); if (d >= r || d < 1e-6) return 0; const a = nx / d, b = ny / d, v = p.vx * a + p.vy * b; p.x += a * (r - d); p.y += b * (r - d); if (v < 0) { p.vx -= (1 + e) * v * a; p.vy -= (1 + e) * v * b; } return [a, b, -v, u]; };
  const passo = h => {
    for (let i = 0; i < 2; i++) { const f = T.F[i], m = M.premi[i] ? SU : GIU, v = M.premi[i] ? 21 : 12, a0 = f.a; f.a = f.a > m ? max(m, f.a - v * h) : min(m, f.a + v * h); f.w = (f.a - a0) / h; }
    const p = M.p; if (!p) return; if (M.luna > 0) { M.luna -= h; p.x = T.L[0]; p.y = T.L[1]; p.vx = p.vy = 0; if (M.luna <= 0) { const a = or ? -.35 + caso() * .5 : -PI / 2 + (caso() - .5) * 1.4; p.vx = cos(a) * 92; p.vy = sin(a) * 92; M.lcalma = 1.2; M.ev.push(['lunavia']); } return; } if (!p.in && !p.va) return;
    p.vy += G0 * h; const k = 1 - .10 * h; p.vx *= k; p.vy *= k; const v = hypot(p.vx, p.vy); if (v > 245) { p.vx *= 245 / v; p.vy *= 245 / v; } p.x += p.vx * h; p.y += p.vy * h; M.lcalma = max(0, (M.lcalma || 0) - h);
    if (!p.in && p.x < T.C - R0) p.in = 1; if (!p.in && p.va && p.y > T.H - 9) { p.va = 0; p.y = T.H - 9; p.x = T.C + 4.8; p.vx = p.vy = 0; } // se il lancio è corto torna giù e si rilancia
    for (const s of T.S) seg(p, ...s, .36); if (p.in) seg(p, ...T.cancello, .4);
    for (const [i, b] of M.B.entries()) { const dx = p.x - b.x, dy = p.y - b.y, d = hypot(dx, dy); if (d < b.r + R0) { const a = dx / (d || 1), c = dy / (d || 1), q = p.vx * a + p.vy * c; p.x = b.x + a * (b.r + R0); p.y = b.y + c * (b.r + R0); p.vx -= q * a; p.vy -= q * c; const f = max(74, -q * .85); p.vx += a * f; p.vy += c * f; b.l = 1; M.urti++; M.ev.push(['mac', b.x, b.y, 50, i]); } }
    for (const q of T.K) { const [A, B, C] = q.p; if (seg(p, ...A, ...B, .3) || seg(p, ...B, ...C, .3)) continue; const r = seg(p, ...A, ...C, .2, R0); if (r && r[2] > 9 && r[3] > .06 && r[3] < .94) { p.vx += r[0] * 78; p.vy += r[1] * 78 - 10; q.l = 1; M.ev.push(['cusc', p.x, p.y, 20]); } }
    for (const [i, t] of T.T.entries()) { const r = seg(p, t[0] - 5.6, t[1], t[0] + 5.6, t[1], .55, R0 + 1.5); if (r && r[1] > 0 && r[2] > 12 && !M.lett[i]) { M.lett[i] = 1; M.ev.push(['lett', t[0], t[1] + 6, 100, i]); if (M.lett.every(Boolean)) { M.mult = min(5, M.mult + 1); M.ev.push(['bea', T.cx, T.H * .42, 500]); M.spegni = 1.4; } } }
    for (const [i, z] of T.Z.entries()) if (hypot(p.x - z[0], p.y - z[1]) < 5.4) { if (!M.ste[i] && p.in) { M.ste[i] = 1; M.ev.push(['stella', z[0], z[1], 100, i]); if (M.ste.every(Boolean)) { M.salva = max(M.salva, 16); M.ev.push(['tarta', T.cx, T.H * .5, 300]); M.spegniS = 1.4; } } }
    if (p.in && !M.lcalma && hypot(p.x - T.L[0], p.y - T.L[1]) < T.L[2] && hypot(p.vx, p.vy) < 170) { M.luna = 1; M.ev.push(['luna', T.L[0], T.L[1], 300]); }
    for (let i = 0; i < 2; i++) { const f = T.F[i], a = f.q > 0 ? f.a : PI - f.a, x2 = f.x + cos(a) * GAMBA, y2 = f.y + sin(a) * GAMBA, dx = x2 - f.x, dy = y2 - f.y, u = cl(((p.x - f.x) * dx + (p.y - f.y) * dy) / (GAMBA * GAMBA)), qx = f.x + dx * u, qy = f.y + dy * u, rf = mix(2.5, 1.7, u), nx = p.x - qx, ny = p.y - qy, d = hypot(nx, ny); if (d >= R0 + rf || d < 1e-6) continue; const n1 = nx / d, n2 = ny / d, w = f.w * f.q, sx = -(qy - f.y) * w, sy = (qx - f.x) * w, r = (p.vx - sx) * n1 + (p.vy - sy) * n2; p.x += n1 * (R0 + rf - d); p.y += n2 * (R0 + rf - d); if (r < 0) { const e = abs(w) > 2 ? .55 : .24; p.vx -= (1 + e) * r * n1; p.vy -= (1 + e) * r * n2; if (abs(w) > 2) M.ev.push(['colpo']); } }
    // ferma in bilico da qualche parte? una spintarella
    if (p.in) { M.col = hypot(p.vx, p.vy) < 2.5 && !M.premi[0] && !M.premi[1] ? M.col + h : 0; if (M.col > 1.6) { p.vx += (caso() - .5) * 60; p.vy -= 34; M.col = 0; } }
    if (p.y > T.sotto) { if (M.salva > 0) { M.salva = 0; p.x = T.cx; p.y = T.H - 9; p.vx = (caso() - .5) * 34; p.vy = -(or ? 128 : 160); M.ev.push(['salvata', T.cx, T.H - 12]); } else { M.p = null; M.palle--; M.ev.push(['persa']); } }
  };
  M.passo = dt => { const n = Math.ceil(dt * 420); for (let i = 0; i < n; i++) passo(dt / n); if (M.p?.in) M.salva = max(0, M.salva - dt); for (const b of M.B) b.l = max(0, b.l - dt * 5); for (const q of T.K) q.l = max(0, q.l - dt * 6); if (M.spegni && (M.spegni -= dt) <= 0) { M.spegni = 0; M.lett.fill(0); } if (M.spegniS && (M.spegniS -= dt) <= 0) { M.spegniS = 0; M.ste.fill(0); } if (M.p) { M.scia.unshift([M.p.x, M.p.y]); if (M.scia.length > 9) M.scia.pop(); } };
  M.nuova(); return M;
}
export function setup(g) { Object.assign(g.giochi ||= {}, { flipper: async qui => (await import('./flipper3.js')).flipper(g, qui) }); AZIONI.flipper = { icon: 'stella', label: 'Gioca al flipper', pr: .1, r: 1.0, fn: (g, r, q) => g.giochi.flipper(q) }; }
