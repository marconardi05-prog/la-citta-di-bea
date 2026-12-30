// La discesa di Monte Faloria, solo regole: come si scia, porte, cuori, salti, giravolte, pupazzi, la palla di neve. Niente disegno, così si prova anche da sola.
const { sin, cos, abs, min, max, exp, sign, floor, round, sqrt } = Math, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const PISTE = [
  { k: 'azzurra', nome: 'Azzurra', sotto: 'La passeggiata', v: 9.3, w: 3.1, aiuto: 1, abeti: 0, ghiaccio: 0, palla: 0 },
  { k: 'rossa', nome: 'Rossa', sotto: 'Lo slalom', v: 11.5, w: 2.7, aiuto: .7, abeti: 6, ghiaccio: 2, palla: 0 },
  { k: 'nera', nome: 'Nera', sotto: 'La palla di neve', v: 13.2, w: 2.7, aiuto: .55, abeti: 8, ghiaccio: 3, palla: 1 }];
export const NPORTE = 24, GIRO = .50;
// lo sterzo: a = quanto al massimo si gira di lato (radianti), r = quanto in fretta gli sci obbediscono
const A0 = .42; export const STERZO = { a: A0, r: 6.5 }, FORZA = () => .92 / STERZO.a;
// la palla di neve: quanto corre rispetto a chi scia, da lontana a vicinissima
export const PALLA = [1.16, 1.035, .957, .878, .81];
// «Jingle Bells» (1857), una battuta per porta: la strofa e il ritornello. Note e quarti
const G = 67, A = 69, B = 71, C = 72, D = 74, E = 76, F = 77, G2 = 79;
export const CANTO = [[[G, 0], [E, 1], [D, 2], [C, 3]], [[G, 0], [G, 3], [G, 3.5]], [[G, 0], [E, 1], [D, 2], [C, 3]], [[A, 0]], [[A, 0], [F, 1], [E, 2], [D, 3]], [[B, 0]], [[G2, 0], [G2, 1], [F, 2], [D, 3]], [[E, 0], [G2, 3]],
  [[E, 0], [E, 1], [E, 2]], [[E, 0], [E, 1], [E, 2]], [[E, 0], [G2, 1], [C, 2], [D, 3]], [[E, 0]], [[F, 0], [F, 1], [F, 2], [F, 3]], [[F, 0], [E, 1], [E, 2], [E, 3], [E, 3.5]], [[E, 0], [D, 1], [D, 2], [E, 3]], [[D, 0], [G2, 2]],
  [[E, 0], [E, 1], [E, 2]], [[E, 0], [E, 1], [E, 2]], [[E, 0], [G2, 1], [C, 2], [D, 3]], [[E, 0]], [[F, 0], [F, 1], [F, 2], [F, 3]], [[F, 0], [E, 1], [E, 2], [E, 3], [E, 3.5]], [[G2, 0], [G2, 1], [F, 2], [D, 3]], [[C, 0], [C + 12, 1]]];
export const BASSO = [C, C, C, F - 12, F - 12, G - 0, G, C, C, C, C, C, F - 12, C, G, G, C, C, C, C, F - 12, C, G, C];
// dove stanno le cose sulla pista: porte, cuori, pupazzi, abeti, ghiaccio
export function disponi(M, via, fine, liv) {
  const Q = PISTE[liv], salto = s => M.salti.find(q => s > q.s - 4 && s < q.s + q.l + 10.5), lib = []; for (let s = via + 13; s < fine - 5; s += .5) if (!salto(s)) lib.push(s); const caso = n => { const v = sin(n * 127.1 + liv * 31.7) * 43758.5; return v - floor(v); };
  const porte = Array.from({ length: NPORTE }, (_, i) => { const s = lib[round((i + .15) / (NPORTE - .7) * (lib.length - 1))], k = M.val('k', s), am = lerp(1.35, 2.05, i / NPORTE) * (liv ? 1 : .86); return { s, d: abs(k) > .055 ? -sign(k) * 1.35 + (i % 2 ? .35 : -.35) : (i % 2 ? 1 : -1) * am, w: Q.w, c: i % 2, i }; });
  const linea = s => { let i = 0; while (i < porte.length && porte[i].s < s) i++; const a = porte[i - 1] || { s: via, d: 0 }, b = porte[i] || { s: fine, d: 0 }; return lerp(a.d, b.d, ss(0, 1, (s - a.s) / max(1, b.s - a.s))); };
  // la traccia di chi scia bene: i cuori stanno lì, gli ostacoli appena fuori
  const tr = []; { let d = 0, a = 0; const v = Q.v, L = 5 + v * .35; for (let s = via; s <= fine + 1; s += .5) { tr.push(d); const e = linea(min(fine, s + L)) - d, u = clamp((e / L * 2.1 - M.val('k', s + 4) * v * .08) * .92 / A0, -1, 1), dt = .5 / max(4, v * cos(a)); a += (u * A0 - a) * (1 - exp(-dt * 6.5)); d = clamp(d + (v * sin(a) + M.val('k', s) * v * v * .072) * dt, -M.LARGO, M.LARGO); } } const pista = s => tr[clamp(round((s - via) / .5), 0, tr.length - 1)];
  const cuori = []; for (let i = 0; i < porte.length - 1; i++) { const a = porte[i], b = porte[i + 1]; if (b.s - a.s > 16) continue; for (const t of [.36, .64]) { const s = lerp(a.s, b.s, t); if (!salto(s)) cuori.push({ s, d: pista(s), y: 0 }); } } for (const q of M.salti) for (let i = 0; i < 4; i++) cuori.push({ s: q.s + q.l + 1.6 + i * 2.1, d: pista(q.s + q.l + 1.6 + i * 2.1), y: q.h + [.55, .95, .95, .45][i] }); cuori.sort((a, b) => a.s - b.s);
  const pieno = (s, d, L, m) => L.some(o => abs(o.s - s) < m && abs(o.d - d) < 2), pupazzi = [], abeti = [], ghiaccio = [];
  for (let i = 0, n = 0; i < 60 && pupazzi.length < 8; i++) { const s = lib[floor((pupazzi.length + .3 + .6 * caso(i)) / 8 * lib.length)], d = -sign(pista(s) || 1) * lerp(1.7, 2.9, caso(i + 70)); if (abs(d - pista(s)) < 1.6 || porte.some(p => abs(p.s - s) < 3.2) || pieno(s, d, pupazzi, 9)) continue; pupazzi.push({ s, d }); }
  for (let i = 0; i < 90 && abeti.length < Q.abeti; i++) { const s = lib[floor((abeti.length + .2 + .7 * caso(i + 200)) / Q.abeti * lib.length)], l = pista(s), d = clamp(l - sign(l || 1) * lerp(1.7, 2.6, caso(i + 300)), -3.1, 3.1); if (s < 34 || abs(d - l) < 1.55 || porte.some(p => abs(p.s - s) < 3.4) || pieno(s, d, [...abeti, ...pupazzi], 7)) continue; abeti.push({ s, d }); }
  for (let i = 0; i < 40 && ghiaccio.length < Q.ghiaccio; i++) { const s = lib[floor((ghiaccio.length + .4 + .5 * caso(i + 500)) / Q.ghiaccio * lib.length)]; if (s < 40 || salto(s + 7) || ghiaccio.some(g => abs(g.s - s) < 40)) continue; ghiaccio.push({ s, l: 8, d: linea(s) * .4, w: 2.1 }); }
  return { porte, cuori, pupazzi, abeti, ghiaccio, linea, pista };
}
export class Discesa {
  constructor(M, via, fine, liv = 0) { const Q = PISTE[liv]; Object.assign(this, { M, via, fine, liv, Q, cose: disponi(M, via, fine, liv), s: via, d: 0, v: 0, a: 0, h: 0, vh: 0, aria: 0, giro: 0, giri: 0, tipo: 0, acro: 0, turbo: 0, storta: 0, tonda: 0, salva: 0, fase: 'via', t: 0, presi: 0, fila: 0, meglio: 0, cuori: 0, pupazzi: 0, cadute: 0, ev: [], ip: 0, ic: 0, iu: 0, ia: 0, vmax: 0, sul: 0, ed: 0, coda: 0, hmax: 0, tuffo: 0 }); this.cose.porte.forEach(p => { p.ok = 0; }); this.palla = Q.palla ? { s: via - 30, v: 0, r: 2.3, presa: 0 } : null; }
  dopo(t, o = {}) { this.ev.push({ t, ...o }); }
  // i: { x: -1..1, salto: appena premuto }
  avanza(dt, i) { let n = Math.ceil(dt / .0168); const q = dt / n; for (let k = 0; k < n; k++) this.passo(q, k ? { x: i.x, salto: 0 } : i); }
  passo(dt, i) {
    if (this.fase === 'via') return; const { M, Q, cose } = this, fin = this.fase === 'fine', s0 = this.s, k = M.val('k', s0), pe = (M.val('y', s0 - 1.5) - M.val('y', s0 + 1.5)) / 3; if (!fin) this.t += dt; else this.coda += dt; for (const w of ['turbo', 'storta', 'tonda', 'salva']) if (this[w] > 0) { this[w] = max(0, this[w] - dt); if (w === 'tonda' && !this.tonda) { this.salva = 1.1; this.dopo('sboccia'); } }
    const gh = !this.aria && cose.ghiaccio.some(g => s0 > g.s && s0 < g.s + g.l && abs(this.d - g.d) < g.w), x = fin ? clamp(-this.d * .5, -1, 1) : clamp(i.x || 0, -1, 1) * (this.tonda ? .35 : 1);
    // la porta più vicina chiama un poco a sé, se il dito non dice il contrario
    let at = x * STERZO.a; const p = cose.porte[this.ip]; if (p && !fin && !this.aria) { const ds = p.s - s0, e = p.d - this.d; if (ds > .5 && ds < 9.5 && abs(e) < 2.6 && x * e >= -.12) at += clamp(e / max(2.4, ds) * .95, -.26, .26) * Q.aiuto * (1 - .35 * abs(x)); }
    this.a += (clamp(at, -STERZO.a - .08, STERZO.a + .08) - this.a) * (1 - exp(-dt * (this.aria ? 2.4 : gh ? 1.9 : STERZO.r)));
    // la velocità: la pendenza spinge, le curve strette rallentano, dritta come un fuso si vola
    const v1 = Q.v * (.84 + .95 * clamp(pe, 0, .42)) * (1 - .16 * min(1, abs(this.a) / STERZO.a) ** 1.6) * (1 + .055 * min(1, this.fila / 8)) * (this.turbo ? 1.30 : 1) * (this.tonda ? .70 : 1) * (this.storta ? .74 : 1) * (this.sul ? .78 : 1) * (gh ? 1.08 : 1);
    if (fin) { const r = max(.05, M.L - 2.2 - s0); this.v += (min(this.v, sqrt(2 * 9 * r) * .92) - this.v) * (1 - exp(-dt * 9)); if (r < .4) this.v = 0; } else this.v += (v1 - this.v) * (1 - exp(-dt * (this.aria ? .3 : v1 > this.v ? 1.15 : 1.9))); this.vmax = max(this.vmax, this.v);
    const fuori = k * this.v * this.v * (this.aria ? 0 : .072), vd = this.v * sin(this.a) + fuori; this.s = min(M.L - .5, s0 + this.v * cos(this.a) * dt / max(.35, 1 + k * this.d)); this.d += vd * dt;
    // i bordi: neve alta, poi la sponda che rimette in pista. Non si cade mai
    const lim = M.LARGO + .85, ad = abs(this.d); this.sul = !this.aria && ad > M.LARGO - .1 ? 1 : 0; if (ad > lim) { this.d = sign(this.d) * lim; if (this.a * sign(this.d) > 0) this.a *= .35; if (this.ed <= 0) { this.ed = .55; this.dopo('sponda', { d: this.d }); } } else if (this.sul) this.d -= sign(this.d) * min(1.4 * dt, ad - M.LARGO + .1); if (this.ed > 0) this.ed -= dt;
    // salti e giravolte
    if (!this.aria) { const q = M.salti.find(q => s0 < q.s + q.l && this.s >= q.s + q.l); if (q && !this.tonda) { this.aria = 1; this.h = q.h; this.vh = this.v * 1.4 * q.h / q.l + 1.9; this.giri = 0; this.giro = 0; this.hmax = 0; this.grande = 1; this.dopo('rampa'); } else if (i.salto && !fin && !this.tonda && M.rampa(this.s) === 0) { this.aria = 1; this.h = .01; this.vh = 4.7; this.giri = 0; this.giro = 0; this.hmax = 0; this.grande = 0; this.dopo('salto'); } }
    else { if (i.salto && !this.giro && !fin) { this.giro = 1e-4; this.tipo = this.giri % 2; this.dopo('giro', { tipo: this.tipo }); } if (this.giro) { this.giro += dt / GIRO; if (this.giro >= 1) { this.giro = 0; this.giri++; this.dopo('girata'); } } this.vh -= 12.2 * dt; this.h += this.vh * dt; this.hmax = max(this.hmax, this.h); if (this.h <= 0 && this.vh < 0) { this.h = 0; this.aria = 0; if (this.giro > .74) { this.giri++; this.giro = 0; } if (this.giro) { this.giro = 0; this.giri = 0; this.storta = .75; this.dopo('storta'); } else if (this.giri) { this.acro += this.giri; this.turbo = .9 + .5 * this.giri; this.dopo('acro', { n: this.giri }); } else this.dopo('atterra', { grande: this.grande }); this.vh = 0; } }
    if (fin) return; const s1 = this.s, passa = o => o.s > s0 && o.s <= s1;
    while (this.ip < cose.porte.length && cose.porte[this.ip].s <= s1) { const q = cose.porte[this.ip++]; if (abs(this.d - q.d) < q.w / 2 + .28) { q.ok = 1; this.presi++; this.fila++; this.meglio = max(this.meglio, this.fila); this.dopo('porta', { p: q, fila: this.fila, bene: abs(this.d - q.d) < .55 }); } else { q.ok = -1; if (this.fila > 3) this.dopo('persafila', { fila: this.fila }); this.fila = 0; this.dopo('mancata', { p: q }); } }
    for (const c of cose.cuori) if (!c.via && passa(c)) { if (abs(this.d - c.d) < 1.2 && abs(this.h - c.y) < 1.35) { c.via = 1; this.cuori++; this.dopo('cuore', { c }); } }
    for (const c of cose.pupazzi) if (!c.via && passa(c) && abs(this.d - c.d) < .92 && this.h < 1.0) { c.via = 1; this.pupazzi++; this.dopo('pupazzo', { c }); }
    for (const c of cose.abeti) if (!c.via && passa(c) && abs(this.d - c.d) < .62 && this.h < .75 && !this.tonda && !this.salva) { c.via = 1; this.tonda = 1.35; this.cadute++; this.fila = 0; this.dopo('tonda', { c }); }
    // la palla di neve gigante: parte in ritardo, si avvicina a chi rallenta e respira un poco quando è vicinissima
    const b = this.palla; if (b) { const gap = this.s - b.s - b.r, m = this.t < 1.2 ? 0 : Q.v * (gap > 26 ? PALLA[0] : gap > 16 ? PALLA[1] : gap > 9 ? PALLA[2] : gap > 5 ? PALLA[3] : PALLA[4]) * (this.tonda ? .84 : 1); b.v += (m - b.v) * (1 - exp(-dt * 1.3)); b.s += b.v * dt; b.r = lerp(2.0, 3.3, clamp(b.s / M.L)); b.gap = gap; this.vicina = min(this.vicina ?? 99, gap); if (gap < .25 && !b.presa) { b.presa = 1; this.dopo('presa'); this.fase = 'presa'; return; } }
    if (s1 >= this.fine) { this.fase = 'fine'; this.dopo('traguardo'); }
  }
  // tre stelle, tre obiettivi chiari
  obiettivi() { const n = this.cose.cuori.length, T = this.liv === 1 ? 37 : 0; return OBIETTIVI[this.liv].map(o => ({ ...o, ok: { fine: this.fase === 'fine', porte: this.presi >= o.n, cuori: this.cuori >= o.n, acro: this.acro >= o.n, tempo: this.fase === 'fine' && this.t <= o.n }[o.k] })); }
}
export const OBIETTIVI = [
  [{ k: 'fine', t: 'Arriva in fondo' }, { k: 'porte', n: 18, t: '18 porte su 24' }, { k: 'cuori', n: 42, t: 'Raccogli 42 cuori' }],
  [{ k: 'porte', n: 20, t: '20 porte su 24' }, { k: 'acro', n: 6, t: '6 giravolte riuscite' }, { k: 'tempo', n: 39, t: 'Sotto i 39 secondi' }],
  [{ k: 'fine', t: 'Scappa dalla palla di neve' }, { k: 'porte', n: 20, t: '20 porte su 24' }, { k: 'acro', n: 7, t: '7 giravolte riuscite' }]];
