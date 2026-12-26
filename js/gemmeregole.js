// La collana di Madame Perla, solo regole: tre in fila, gemme speciali, ghiaccio, ostriche e cascate. Niente disegno, così si prova da sola.
// Le speciali: 'h' e 'v' razzi, 'b' bomba, 'f' farfalla, 'p' perla arcobaleno. Tutto quello che succede viene raccontato con ev(nome, dati).
import { rng } from './core.js';
export const OSTRICA = 9; const { abs, min, max, hypot, round } = Math, VIC = [[0, 1], [1, 0], [0, -1], [-1, 0]], SPARISCE = .20;
export class Banco {
  constructor({ C, R, K, su, giu, gel, ost = 0, rnd = Math.random, ev = () => { }, serve = () => 0 }) {
    Object.assign(this, { C, R, K, su, giu, rnd, ev, serve, t: 0, Q: [], fase: 'cade', combo: 0, sc: null, tt: 0, n: 0, mira: new Set() }); this.gel = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => gel?.[r]?.[c] || 0));
    do { this.G = Array.from({ length: R }, () => Array(C).fill(null)); for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) if (this.c_e(r, c)) { let q; do q = this.nuova(r, c); while (this.stona(r, c, q.t)); q.y = r - R - 1.5 - rnd() * 1.6 - c * .12; this.G[r][c] = q; } } while (!this.consiglio());
    const L = this.celle().filter(([r, c]) => r > su[c] && r < giu[c]).sort(() => rnd() - .5); for (let i = 0; i < ost && i < L.length; i++) { const q = this.G[L[i][0]][L[i][1]]; q.t = OSTRICA; q.hp = 2; }
  }
  c_e(r, c) { return c >= 0 && c < this.C && r >= this.su[c] && r <= this.giu[c]; }
  at(r, c) { return this.G[r]?.[c] || null; }
  celle() { const L = []; for (let c = 0; c < this.C; c++) for (let r = this.su[c]; r <= this.giu[c]; r++) L.push([r, c]); return L; }
  nuova(r, c) { return { id: ++this.n, t: this.rnd() * this.K | 0, sp: '', r, c, y: r, v: 0, X: 0, Y: 0, s: 1, kq: 0, kv: 0, via: 0 }; }
  stona(r, c, t) { const T = (a, b) => this.at(a, b)?.t === t; return (T(r, c - 1) && T(r, c - 2)) || (T(r - 1, c) && T(r - 2, c)) || (T(r - 1, c) && T(r, c - 1) && T(r - 1, c - 1)); }
  // i gruppi uguali: file da tre in su, quadrati da quattro, e i pezzi che si toccano messi insieme
  trova() {
    const { C, R } = this, F = [], ok = (r, c) => { const q = this.at(r, c); return q && !q.via && q.t >= 0 && q.t < 6 ? q.t : -1; }, k = (r, c) => r * 32 + c;
    for (let r = 0; r < R; r++) for (let c = 0; c < C;) { const t = ok(r, c); let e = c + 1; while (t >= 0 && e < C && ok(r, e) === t) e++; if (t >= 0 && e - c > 2) F.push({ o: 'h', n: e - c, t, L: Array.from({ length: e - c }, (_, i) => k(r, c + i)) }); c = e; }
    for (let c = 0; c < C; c++) for (let r = 0; r < R;) { const t = ok(r, c); let e = r + 1; while (t >= 0 && e < R && ok(e, c) === t) e++; if (t >= 0 && e - r > 2) F.push({ o: 'v', n: e - r, t, L: Array.from({ length: e - r }, (_, i) => k(r + i, c)) }); r = e; }
    for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) { const t = ok(r, c); if (t >= 0 && ok(r + 1, c) === t && ok(r, c + 1) === t && ok(r + 1, c + 1) === t) F.push({ o: 'q', n: 4, t, L: [k(r, c), k(r, c + 1), k(r + 1, c), k(r + 1, c + 1)] }); }
    const D = new Map(), G = []; for (const f of F) { let g = null; for (const i of f.L) { const a = D.get(i); if (!a || a === g) continue; if (!g) { g = a; continue; } for (const j of a.L) { g.L.add(j); D.set(j, g); } g.F.push(...a.F); a.no = 1; } if (!g) G.push(g = { t: f.t, L: new Set(), F: [] }); g.F.push(f); for (const i of f.L) { g.L.add(i); D.set(i, g); } }
    return G.filter(g => !g.no).map(g => ({ t: g.t, F: g.F, L: [...g.L].map(i => [i >> 5, i & 31]) }));
  }
  // che cosa nasce da un gruppo
  speciale(g) { const L = g.F.filter(f => f.o !== 'q'), m = L.reduce((a, f) => max(a, f.n), 0), h = L.some(f => f.o === 'h'), v = L.some(f => f.o === 'v'); return m >= 5 ? 'p' : h && v ? 'b' : m === 4 ? (L.find(f => f.n === 4).o === 'h' ? 'v' : 'h') : g.F.some(f => f.o === 'q') ? 'f' : ''; }
  fra(s, r, c, o = {}) { this.Q.push({ t: this.t + s, r, c, ...o }); }
  accoppia(G) {
    this.combo++; for (const g of G) { let sp = this.speciale(g), P = null; const lib = g.L.filter(([r, c]) => !this.at(r, c).sp); if (sp && lib.length) { P = this.sc && lib.find(p => this.sc.some(s => s[0] === p[0] && s[1] === p[1])); if (!P && sp === 'b') P = lib.find(([r, c]) => g.F.filter(f => f.L.includes(r * 32 + c)).length > 1); P ||= lib[lib.length >> 1]; } else sp = '';
      this.ev('gruppo', { t: g.t, L: g.L, sp, r: P?.[0], c: P?.[1], combo: this.combo }); const os = new Set(); for (const [r, c] of g.L) { for (const [a, b] of VIC) if (this.at(r + a, c + b)?.t === OSTRICA) os.add((r + a) * 32 + c + b); if (P && r === P[0] && c === P[1]) { const q = this.at(r, c); this.ev('presa', { t: q.t, r, c, q }); this.sgela(r, c); q.nasce = this.t; q.sp = sp; if (sp === 'p') q.t = -1; } else this.fra(P ? 0 : this.sc ? .018 * hypot(r - this.sc[1][0], c - this.sc[1][1]) : 0, r, c, { da: 'm', a: P }); } for (const i of os) this.fra(.06, i >> 5, i & 31, { da: 'o' }); }
    this.sc = null; this.fase = 'colpi';
  }
  sgela(r, c) { if (this.gel[r]?.[c] > 0) { this.gel[r][c]--; this.ev('gelo', { r, c, n: this.gel[r][c] }); } }
  colpo({ r, c, da, a, porta }) {
    if (!this.c_e(r, c)) return; const q = this.at(r, c); if (da !== 'o') this.sgela(r, c); if (da === 'f') this.mira.delete(r * 32 + c); if (!q || q.via) return; if (porta && q.t !== OSTRICA) q.sp = porta;
    if (q.t === OSTRICA) { if (--q.hp <= 0) { q.via = this.t; this.ev('perla', { r, c, q }); } else this.ev('ostrica', { r, c, q }); return; }
    q.via = this.t; q.verso = a; const sp = q.sp; if (q.t >= 0) this.ev('presa', { t: q.t, r, c, q }); this.ev('via', { r, c, q, a }); if (sp) { q.sp = ''; q.era = sp; this.spara(sp, r, c, q); }
  }
  spara(sp, r, c, q) {
    if (sp === 'h' || sp === 'v') { this.ev('razzo', { o: sp, r, c, t: q.t }); if (sp === 'h') for (let j = 0; j < this.C; j++) { if (j !== c) this.fra(abs(j - c) * .026, r, j); } else for (let j = 0; j < this.R; j++) if (j !== r) this.fra(abs(j - r) * .026, j, c); }
    else if (sp === 'b') this.scoppio(r, c, 4.1, q.t); else if (sp === 'f') { for (const [a, b] of VIC) this.fra(.04, r + a, c + b); this.farfalla(r, c, q.t); } else if (sp === 'p') this.arco(r, c, q.con ?? this.comune());
  }
  scoppio(r, c, R2, t) { this.ev('bomba', { r, c, R: R2, t }); for (const [a, b] of this.celle()) { const d = (a - r) ** 2 + (b - c) ** 2; if (d && d <= R2) this.fra(.03 + Math.sqrt(d) * .045, a, b); } }
  comune() { const n = Array(7).fill(0); for (const [r, c] of this.celle()) { const q = this.at(r, c); if (q && !q.via && q.t >= 0 && q.t < 6) n[q.t] += 1 + this.serve(q, r, c); } return n.indexOf(max(...n)); }
  arco(r, c, t) { const L = this.celle().filter(([a, b]) => { const q = this.at(a, b); return q && !q.via && q.t === t; }).sort(() => this.rnd() - .5); this.ev('arco', { r, c, t, L: L.map(([a, b], i) => [a, b, .05 + i * .035]) }); L.forEach(([a, b], i) => this.fra(.30 + i * .035, a, b)); }
  farfalla(r, c, t, porta) { let B = null, m = -1; for (const [a, b] of this.celle()) { const q = this.at(a, b); if (!q || q.via || this.mira.has(a * 32 + b) || (a === r && b === c) || abs(a - r) + abs(b - c) === 1) continue; const v = this.serve(q, a, b) * 3 + (this.gel[a][b] ? 1 : 0) + this.rnd() * 1.5; if (v > m) { m = v; B = [a, b]; } } if (!B) return; this.mira.add(B[0] * 32 + B[1]); const T = .62; this.ev('farfalla', { r, c, t, a: B, T, porta }); this.fra(T, B[0], B[1], { da: 'f', porta }); }
  // due speciali scambiate fra loro
  unione(a, b) { const p = this.at(...a), q = this.at(...b), [r, c] = b, via = (...L) => { for (const [x, y] of L) { const z = this.at(x, y); z.sp = ''; if (z.t < 0) { z.via = this.t; this.ev('via', { r: x, c: y, q: z }); } else this.fra(0, x, y); } }, P = p.sp === 'p' ? p : q.sp === 'p' ? q : null; this.combo = 1;
    if (p.sp === 'p' && q.sp === 'p') { this.ev('tutto', { r, c }); via(a, b); for (const [x, y] of this.celle()) this.fra(.18 + hypot(x - r, y - c) * .06, x, y); }
    else if (P) { const o = P === p ? q : p, k = P === p ? a : b; if (!o.sp) { P.sp = ''; P.via = this.t; this.ev('via', { r: k[0], c: k[1], q: P }); this.arco(k[0], k[1], o.t); } else { const L = this.celle().filter(([x, y]) => { const z = this.at(x, y); return z && z.t === o.t && !z.via; }).sort(() => this.rnd() - .5), S = o.sp, da = o.t; this.ev('muta', { r: k[0], c: k[1], t: da, L: L.map(([x, y], i) => [x, y, i * .045]) }); L.forEach(([x, y], i) => { const z = this.at(x, y); if (!z.sp) z.sp = S === 'h' || S === 'v' ? (this.rnd() < .5 ? 'h' : 'v') : S; z.nasce = this.t + i * .045; this.fra(.60 + i * .10, x, y); }); via(k); } }
    else if (p.sp === 'f' || q.sp === 'f') { const o = p.sp === 'f' ? q : p, due = p.sp === 'f' && q.sp === 'f', S = o.sp, t = o.t; via(a, b); if (due) for (let i = 0; i < 3; i++) this.farfalla(r, c, i % 2 ? p.t : q.t); else this.farfalla(r, c, t, S); }
    else if (p.sp === 'b' && q.sp === 'b') { via(a, b); this.scoppio(r, c, 10.1, q.t); }
    else if (p.sp === 'b' || q.sp === 'b') { via(a, b); for (let i = -1; i < 2; i++) { if (r + i >= 0 && r + i < this.R) this.ev('razzo', { o: 'h', r: r + i, c, t: p.t }); if (c + i >= 0 && c + i < this.C) this.ev('razzo', { o: 'v', r, c: c + i, t: q.t }); for (let j = 0; j < this.C; j++) this.fra(.05 + abs(j - c) * .026, r + i, j); for (let j = 0; j < this.R; j++) this.fra(.05 + abs(j - r) * .026, j, c + i); } }
    else { p.sp = 'h'; q.sp = 'v'; this.fra(0, ...a); this.fra(0, ...b); } this.sc = null; this.fase = 'colpi'; }
  scambia(a, b) { if (this.fase !== 'fermo') return false; const p = this.at(...a), q = this.at(...b); if (!p || !q || p.t === OSTRICA || q.t === OSTRICA || abs(a[0] - b[0]) + abs(a[1] - b[1]) !== 1) return false; this.gira(a, b); this.sc = [a, b]; this.fase = 'scambio'; this.tt = .16; this.combo = 0; this.ev('scambio', { a, b }); return true; }
  gira(a, b) { const p = this.at(...a), q = this.at(...b); this.G[a[0]][a[1]] = q; this.G[b[0]][b[1]] = p; p.r = b[0]; p.c = b[1]; q.r = a[0]; q.c = a[1]; p.y = p.r; q.y = q.r; p.X = a[1] - b[1]; p.Y = a[0] - b[0]; q.X = -p.X; q.Y = -p.Y; p.su = 1; q.su = 0; }
  crolla() { for (let c = 0; c < this.C; c++) { let w = this.giu[c]; for (let r = this.giu[c]; r >= this.su[c]; r--) { const q = this.G[r][c]; if (!q) continue; if (w !== r) { this.G[w][c] = q; this.G[r][c] = null; q.r = w; } w--; } for (let r = w, i = 1; r >= this.su[c]; r--, i++) { const q = this.G[r][c] = this.nuova(r, c); q.y = this.su[c] - i - .35; } } this.fase = 'cade'; }
  mescola() { const L = this.celle().map(([r, c]) => this.at(r, c)).filter(q => !q.sp && q.t < 6); let n = 0; do { for (const q of L) q.t = this.rnd() * this.K | 0; } while ((this.trova().length || !this.consiglio()) && ++n < 400); for (const q of L) { q.y = q.r - 1.2 - this.rnd() * 2; q.v = 0; } this.fase = 'cade'; this.ev('mescola', {}); }
  passo(dt) {
    this.t += dt; const m = min(1, dt * 17); for (const L of this.G) for (const q of L) if (q) { q.X -= q.X * m; q.Y -= q.Y * m; }
    if (this.fase === 'scambio') { if ((this.tt -= dt) > 0) return; const [a, b] = this.sc, p = this.at(...a), q = this.at(...b); if (p.sp === 'p' || q.sp === 'p' || (p.sp && q.sp)) { this.ev('mossa', {}); this.unione(a, b); return; } const G = this.trova(); if (G.length) { this.ev('mossa', {}); this.sc = [a, b]; this.accoppia(G); return; } this.gira(a, b); this.fase = 'torna'; this.tt = .16; this.sc = null; this.ev('no', { a, b }); return; }
    if (this.fase === 'torna') { if ((this.tt -= dt) <= 0) this.fase = 'fermo'; return; }
    if (this.fase === 'colpi') { for (let i = 0; i < this.Q.length; i++) if (this.Q[i].t <= this.t) { const o = this.Q.splice(i--, 1)[0]; this.colpo(o); } let n = 0; for (const [r, c] of this.celle()) { const q = this.at(r, c); if (q?.via) { if (this.t - q.via >= SPARISCE) this.G[r][c] = null; else n++; } } if (!n && !this.Q.length) { this.mira.clear(); this.crolla(); } return; }
    if (this.fase === 'cade') { let n = 0; for (let c = 0; c < this.C; c++) { let lim = 1e9, lv = 0; for (let r = this.giu[c]; r >= this.su[c]; r--) { const q = this.G[r][c]; if (!q) continue; if (q.y < r) { q.v += 84 * dt; q.y += q.v * dt; if (q.y > lim - 1) { q.y = lim - 1; q.v = min(q.v, lv); } if (q.y >= r) { q.y = r; if (q.v > 5) this.ev('posa', { q, v: q.v }); q.v = 0; } else n++; } lim = q.y; lv = q.v; } } if (n) return; const G = this.trova(); if (G.length) this.accoppia(G); else { this.fase = 'fermo'; this.ev('fermo', { combo: this.combo }); if (this.fase === 'fermo' && !this.consiglio()) this.mescola(); } }
  }
  // la mossa migliore: quanto toglie, che cosa crea, quanto serve
  valore(a, b) { const p = this.at(...a), q = this.at(...b); if (!p || !q || p.t === OSTRICA || q.t === OSTRICA) return 0; if (p.sp === 'p' || q.sp === 'p') return p.sp && q.sp ? 60 : 26; if (p.sp && q.sp) return 34; if (p.t === q.t) return 0; this.G[a[0]][a[1]] = q; this.G[b[0]][b[1]] = p; let v = 0; for (const [r, c, z] of [[a[0], a[1], q], [b[0], b[1], p]]) { const T = (x, y) => this.at(x, y)?.t === z.t, n = (x, y) => { let i = 1; while (T(r + x * i, c + y * i)) i++; return i - 1; }, h = n(0, 1) + n(0, -1) + 1, w = n(1, 0) + n(-1, 0) + 1; let s = 0, k = 0; if (h > 2) { s += h; k = h; } if (w > 2) { s += w; k = max(k, w); } if (h > 2 && w > 2) s += 8; else if (k > 4) s += 14; else if (k > 3) s += 6; else { for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (T(r + x, c) && T(r, c + y) && T(r + x, c + y)) { s = max(s, 4) + 3; break; } } if (s) v += s + s * .6 * this.serve(z, r, c) + (this.gel[r]?.[c] ? 2 : 0); } this.G[a[0]][a[1]] = p; this.G[b[0]][b[1]] = q; return v; }
  tutte() { const L = []; for (const [r, c] of this.celle()) for (const [x, y] of [[0, 1], [1, 0]]) { const v = this.valore([r, c], [r + x, c + y]); if (v > 0) L.push({ a: [r, c], b: [r + x, c + y], v }); } return L; }
  consiglio() { return this.tutte().reduce((m, q) => !m || q.v > m.v ? q : m, null); }
}
// ---------------------------------------------------------------- le collane, una più ricca dell'altra
const FORME = { piena: (C, R) => [Array(C).fill(0), Array(C).fill(R - 1)], ovale: (C, R) => [Array.from({ length: C }, (_, c) => +(c === 0 || c === C - 1)), Array.from({ length: C }, (_, c) => R - 1 - (c === 0 || c === C - 1))], cuore: (C, R) => { const m = (C - 1) / 2; return [Array.from({ length: C }, (_, c) => { const x = abs(c - m) / m; return +(x < .12 || x > .95); }), Array.from({ length: C }, (_, c) => R - 1 - round((abs(c - m) / m) ** 1.15 * (R - 1) * .56))]; }, onda: (C, R) => [Array.from({ length: C }, (_, c) => +(c % 2 === 1)), Array.from({ length: C }, (_, c) => R - 1 - (c % 2 === 0))] };
// quante mosse per ogni collana: misurate con un giocatore finto e un po' distratto (nelle prime vince quasi sempre, poi sette volte su dieci)
export const MOSSE = [11,15,24,12,17,26,18,18,27,23,17,28,19,29,25,20,22,21,20,25,23,26,20,29,27,32,18,22,27,34,20,20,30,26,26,22,21,30,26,28,25,34,22,27,28,29,25,20,28,31,22,22,27,22,25,29,27,24,27,32];
// dopo la sessantesima si ricomincia dalla ventunesima, con gemme sempre diverse
export function collana(n, C, R) {
  if (n > 60) n = 21 + (n - 21) % 40;
  const r = rng(n * 77 + 5), K = n > 4 && n % 4 === 2 && n % 3 ? 6 : 5, forma = n % 5 === 0 ? 'cuore' : n > 5 && n % 5 === 3 ? 'ovale' : n > 8 && n % 7 === 0 ? 'onda' : 'piena', [su, giu] = FORME[forma](C, R), gel = Array.from({ length: R }, () => Array(C).fill(0)), O = []; let ost = 0, ng = 0;
  if (n > 2 && n % 3 === 0) { const p = r() * 4 | 0, dop = n > 14 && r() < .5; for (let a = 0; a < R; a++) for (let b = 0; b < C; b++) { if (a < su[b] || a > giu[b]) continue; const x = abs(b - (C - 1) / 2), y = abs(a - (R - 1) / 2), si = p === 0 ? a > giu[b] - 2 && (n > 8 || (a + b) % 2) : p === 1 ? x < 2.1 && y < 1.6 : p === 2 ? (a + b) % 2 === 0 && x < 3.2 && y < 2.2 : b < 2 && a > 0 || b > C - 3 && a > 0; if (si) { gel[a][b] = dop && (a + b) % 2 ? 2 : 1; ng += gel[a][b]; } } O.push({ t: 'g', n: ng, h: 0 }); }
  if (n > 4 && n % 3 === 2) { ost = min(6, 2 + (n / 6 | 0)); O.push({ t: 'o', n: ost, h: 0 }); }
  const q = min(3, (n < 3 ? 1 : 2) + (n > 9 && r() < .5)) - (O.length && n < 12 ? 1 : 0) || 1, T = [0, 1, 2, 3, 4, 5].slice(0, K).sort(() => r() - .5).slice(0, q), per = (11 + min(17, n * .9 | 0)) * (K === 6 ? .74 : 1) | 0; for (const t of T) O.push({ t, n: per - (r() * 4 | 0), h: 0 });
  const m = MOSSE[(n - 1) % (MOSSE.length || 1)], base = O.reduce((a, o) => a + (o.t === 'g' ? o.n * .42 : o.t === 'o' ? o.n * 1.7 : o.n * .44), 6);
  return { n, K, C, R, su, giu, gel, ost, forma, O, mosse: m ? max(8, m) : max(10, round(base)) };
}
