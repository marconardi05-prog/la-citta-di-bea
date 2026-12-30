// La gara dei kart, solo regole: come si guida, derapate e turbo, avversari, sorprese, giri e posizioni. Niente disegno: si prova anche da sola.
const { sin, cos, abs, min, max, hypot, floor, sqrt, sign, PI } = Math, TAU = PI * 2, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t, dA = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
export const CAT = [
  { id: 'tranquilla', nome: 'Tranquilla', sotto: 'Per prendere confidenza', v: 13.4, ia: [.925, .90, .875, .85, .82], freddo: 1, premi: [12, 9, 7, 5, 4, 3] },
  { id: 'veloce', nome: 'Veloce', sotto: 'Gli avversari ci credono', v: 15.8, ia: [.96, .94, .915, .89, .86], freddo: .75, premi: [20, 14, 10, 7, 5, 4] },
  { id: 'scatenata', nome: 'Scatenata', sotto: 'Qui si derapa sul serio', v: 18.2, ia: [.975, .955, .93, .905, .875], freddo: .55, premi: [32, 22, 15, 10, 7, 5] }];
const TENUTA = 21; // quanto tengono le gomme: più si va forte, più la curva si allarga (e allora o si frena o si derapa)
// come si guida col dito: a = quanto il muso si scosta dalla strada, kp = quanto è svelto a mettersi lì, segue = quanta curva fa da solo, av = quanto guarda avanti (secondi)
export const GUIDA = { a: .46, kp: 5, segue: .92, av: .10, vede: 14 };
const G = 25, SOGLIE = [.60, 1.35, 2.35], DURATE = [.55, 1.0, 1.6]; export { SOGLIE };
export const SORPRESE = { turbo: 'Cioccolata bollente', macaron: 'Macaron volante', bolla: 'Bolla di sapone', panna: 'Panna scivolosa' };
export class Gara {
  // chi: elenco degli avversari; q: { cat, giri, aiuto, sorprese, prova, caso }
  constructor(P, q = {}) {
    Object.assign(this, { P, t: -99, stato: 'griglia', ev: [], q: { cat: 1, giri: 3, aiuto: 1, sorprese: 1, prova: 0, caso: Math.random, ...q } }); this.cat = CAT[this.q.cat]; this.r = this.q.caso; this.prese = P.pacchi.map(() => 0); this.stp = P.stelle.map(() => 0); this.lanci = []; this.pozze = []; this.K = []; this.oraMac = 9;
    const n = this.q.prova ? 1 : 6; for (let i = 0; i < n; i++) { const io = i === 0, f = this.q.prova ? 0 : io ? 4 : i - 1 + (i > 4 ? 1 : 0), k = { n: i, i: 0, io, ia: !io, abil: io ? 1 : this.cat.ia[i - 1], off: io ? 0 : (i - 3) * .55, fase: i * 1.7, prog: -(3.2 + f * 2.5), lat: f % 2 ? 1.9 : -1.9, v: 0, vf: 0, vx: 0, vz: 0, vy: 0, ster: 0, der: 0, salta: 0, car: 0, liv: 0, turbo: 0, tliv: 0, stelle: 0, sorp: null, ruota: 0, giro: 0, salvo: 0, bolla: 0, aria: 0, terra: true, fuori: 0, urto: 0, sci: 0, giri: 0, tg: 0, best: 0, tempi: [], fine: 0, pos: f + 1, prima: 0, usa: 3 + this.r() * 3 }; this.metti(k); this.K.push(k); }
    this.io = this.K[0];
  }
  on(t, k, a) { this.ev.push({ t, k, a }); }
  s0(k) { const L = this.P.L; let s = (this.P.via + k.prog) % L; if (s < 0) s += L; return s; }
  metti(k) { const P = this.P, s = k.s = this.s0(k), d = k.d = k.lat, [x, y, z] = P.punto(s, d); Object.assign(k, { x, y, z, h: P.verso(s), i: P.vicino(x, z), vx: 0, vz: 0, vy: 0, vf: 0, v: 0, der: 0, car: 0, liv: 0, terra: true, aria: 0 }); k.yv = 0; }
  // l'altezza del suolo sotto un kart, con i dossi
  suolo(s, d) { const P = this.P; let y = P.alt(s, d); for (const o of P.dossi) { let a = s - o.s; if (a < -P.L / 2) a += P.L; if (a > 0 && a < o.l && abs(d - o.d) < o.w) y += o.h * (a / o.l) ** 1.35; } return y; }
  largo(k) { return k.d > 0 ? this.P.dx(k.i) : this.P.sx(k.i); }
  via() { this.stato = 'corsa'; this.t = 0; }
  // ---------------------------------------------------------------- un passo di tutta la gara. inp: { x: sterzo -1..1, freno, der, usa }
  passo(dt, inp) {
    const n = max(1, Math.ceil(dt / .0125)), h = dt / n; for (let i = 0; i < n; i++) this.un(h, i ? { ...inp, usa: 0 } : inp);
  }
  un(dt, inp) {
    const corsa = this.stato === 'corsa'; if (corsa) this.t += dt; for (const k of this.K) { k.p0 = k.s; if (k.ia || k.auto) this.guida(k, dt, corsa); else this.pilota(k, dt, corsa ? inp : { x: inp.x, der: 0, freno: 1 }, corsa); }
    if (!corsa) return; this.tocca(dt); if (this.q.sorprese && !this.q.prova) this.sorprese(dt); for (const k of this.K) this.avanza(k, dt); this.classifica();
  }
  avanza(k, dt) {
    const L = this.P.L; let a = k.s - k.p0; if (a > L / 2) a -= L; if (a < -L / 2) a += L; const g0 = floor(k.prog / L); k.prog += a; const g1 = floor(k.prog / L); if (k.prog > 0 && !k.fine) k.tg += dt; if (g1 > g0 && g1 >= k.giri) { if (k.giri < g1) { if (g1 > 0 && !k.fine) { k.tempi.push(k.tg); const rec = !k.best || k.tg < k.best; if (rec) k.best = k.tg; this.on('giro', k, { t: k.tg, rec, n: g1 }); } k.tg = 0; k.giri = g1; } if (g1 >= this.q.giri && !this.q.prova && !k.fine) { k.fine = this.t; this.on('arrivo', k, k.pos); } }
    // il settore: tre per giro
    const f = k.prog > 0 ? floor((k.prog % L) / L * 3) : 0; if (f !== k.set) { if (k.io && k.prog > 0 && f > 0) this.on('settore', k, { n: f, t: k.tg }); k.set = f; }
    for (const q of ['salvo', 'bolla', 'urto']) if (k[q] > 0) k[q] = max(0, k[q] - dt);
  }
  classifica() { const A = [...this.K].sort((a, b) => a.fine && b.fine ? a.fine - b.fine : a.fine ? -1 : b.fine ? 1 : b.prog - a.prog); A.forEach((k, i) => { const o = k.pos; k.pos = i + 1; if (k.io && o !== k.pos && !k.fine) this.on('posto', k, o); }); this.ordine = A; }
  turbo(k, sec, liv = 1, da = '') { k.turbo = max(k.turbo, sec); k.tliv = liv; k.vf += 1.6; this.on('turbo', k, { liv, da }); }
  // ---------------------------------------------------------------- chi guida davvero
  pilota(k, dt, inp, corsa) {
    const P = this.P, c = this.cat, w = this.largo(k), D = abs(k.d), erba = D > w + .25 && k.terra; let x = clamp(inp.x || 0, -1, 1);
    // il dito non gira il volante: sceglie da che parte stare. Il kart segue la strada, e più si spinge più taglia verso quel lato;
    // nelle curve strette allarga un filo, e verso l'erba smette di spingere. Senza aiuto è tutto in mano a chi guida
    const guida = this.q.aiuto && corsa && !k.der && k.giro <= 0 && k.vf > .5, cu = P.val('k', k.s + k.vf * GUIDA.av); let gi = 0;
    if (k.giro > 0) { k.giro -= dt; x = 0; k.ruota += dt * 13; if (k.giro <= 0) { k.ruota = 0; k.salvo = 1.6; } }
    const xd = k.giro > 0 ? 0 : clamp(inp.xd ?? x, -1, 1); k.pol = (k.pol || 0) + ((k.der || !guida ? xd : x) - (k.pol || 0)) * min(1, dt * (k.der ? 13 : inp.pollice ? 24 : 13)); const sh = sin(k.h), ch = cos(k.h); let vf = k.vx * sh + k.vz * ch, vl = -k.vx * ch + k.vz * sh; const v0 = hypot(vf, vl), tu = k.turbo > 0; if (tu) k.turbo = max(0, k.turbo - dt);
    let V = c.v * (1 + .006 * min(10, k.stelle)) * (tu ? 1.33 : 1) * (erba && !tu ? .56 : 1); if (!corsa) V = 0; else if (this.q.aiuto && !k.der && !erba) { let km = 0; for (let j = 0, n = max(14, k.vf * 1.33 * GUIDA.vede / 14); j < n; j += 3) km = max(km, abs(P.k[P.w(k.i + j)])); V = min(V, sqrt(TENUTA * 1.2 / max(km, .004)) * (tu ? 1.1 : 1)); }
    if (k.giro > 0) vf *= Math.exp(-2.6 * dt); else if (inp.freno && corsa) vf = max(-4.5, vf - (vf > 0 ? 24 : 9) * dt); else if (vf > V) vf += (V - vf) * min(1, (erba ? 4.2 : 1.7) * dt); else if (k.terra) { const q = vf / max(V, .1); vf = min(V, vf + (tu ? 34 : 12.5) * (1 - q * q * (tu ? .2 : 1)) * dt); }
    // la derapata: un saltello, poi il kart si mette di traverso finché si tiene premuto
    if (inp.der && !k.pd && k.terra && corsa && k.giro <= 0) { k.vy = 2.3; k.terra = false; k.salta = 1; this.on('saltello', k); } if (inp.der && !k.pd && !k.terra && k.lancio > 0 && k.aria < .34 && !k.trick) { k.trick = 1; this.on('trick', k); } k.pd = inp.der; if (!inp.der) k.salta = 0;
    const vd = abs(xd) > .22 ? xd : guida && abs(cu) > .045 ? cu : 0; if (k.salta && k.terra && !k.der && vd && vf > 6) { k.der = sign(vd); k.pol = xd; k.car = 0; k.liv = 0; this.on('derapa', k); }
    if (k.der) { const den = k.pol * k.der; if (k.terra) k.car += dt * (.62 + .50 * max(0, den)); let l = 0; while (l < 3 && k.car > SOGLIE[l]) l++; if (l > k.liv) { k.liv = l; this.on('carica', k, l); } if (!inp.der || vf < 5 || erba || k.giro > 0) { const b = !inp.der && k.liv ? k.liv : 0; k.der = 0; k.salta = 0; k.car = 0; k.liv = 0; if (b) this.turbo(k, DURATE[b - 1], b, 'derapata'); else this.on('finederapa', k); } }
    const vv = max(0, vf), gm = min(vv * .56, 2.25, TENUTA / max(vv, 4));
    if (guida && !k.der) { const fu = sign(k.pol) === sign(k.d) ? clamp((w + .1 - D) / 1.4) : 1, rie = D > w - .4 ? sign(k.d) * min(.34, (D - w + .4) * .24) : 0; gi = clamp(cu * vv * GUIDA.segue - dA(k.h, P.verso(k.s + vv * GUIDA.av) - k.pol * GUIDA.a * fu + rie) * GUIDA.kp, -gm, gm); }
    const gira = k.der ? k.der * (1.12 + .92 * k.pol * k.der) : guida ? gi : k.pol * gm * (vf < -.2 ? -1 : 1), pre = lerp(k.gv || 0, gira * (k.terra ? 1 : .55), min(1, dt * (k.der ? 14 : 24))); k.gv = pre; k.h -= pre * dt; k.ster += ((k.der || !guida ? k.pol : clamp(gira / max(1.1, gm), -1, 1)) - k.ster) * min(1, dt * 14);
    const g = k.terra ? k.der ? 4.3 : erba ? 5 : 10 : .4, vl1 = vl * Math.exp(-g * dt), q = hypot(vf, vl), q1 = hypot(vf, vl1); if (q1 > .01) vf *= lerp(1, q / q1, k.der ? .93 : .80); vl = vl1; const s2 = sin(k.h), c2 = cos(k.h); k.vx = s2 * vf - c2 * vl; k.vz = c2 * vf + s2 * vl; k.vf = vf; k.v = hypot(vf, vl); k.sci = vl;
    k.x += k.vx * dt; k.z += k.vz * dt; const o = P.dove(k.x, k.z, k.i, this._o ||= {}); k.i = o.i; k.s = o.s; k.d = o.d;
    // le barriere morbide: si scivola via, senza fermarsi mai
    const M = (k.d > 0 ? P.mr[k.i] : P.ml[k.i]) - .55; if (abs(k.d) > M) { const e = sign(k.d), nx = -P.tz[k.i] * e, nz = P.tx[k.i] * e, su = abs(k.d) - M; k.x -= nx * su; k.z -= nz * su; k.d = e * M; const vn = k.vx * nx + k.vz * nz; if (vn > 0) { const f = clamp(vn / max(4, k.v)); k.vx -= nx * vn * 1.28; k.vz -= nz * vn * 1.28; const fr = 1 - .38 * f; k.vx *= fr; k.vz *= fr; k.h += dA(k.h, P.verso(k.s)) * (.10 + .25 * f); if (k.urto <= 0 && vn > 1.6) { this.on('urto', k, f); if (f > .45) { k.der = 0; k.car = 0; k.liv = 0; } } k.urto = .35; } }
    k.fuori = erba ? k.fuori + dt : 0; this.verticale(k, dt);
    // contromano o ferma troppo a lungo: la tartarughina la rimette in pista
    if (corsa) { const giu = abs(dA(k.h, P.verso(k.s))) > 2.0 && vf > 1; k.contro = giu ? (k.contro || 0) + dt : 0; k.ferma = abs(vf) < 1.2 && !inp.freno && k.giro <= 0 && this.t > 2 ? (k.ferma || 0) + dt : 0; if (k.contro > 2.4 || k.ferma > 2) { k.contro = k.ferma = 0; k.d = clamp(k.d, -w + 1.5, w - 1.5); const [X, Y, Z] = P.punto(k.s, k.d); k.x = X; k.y = Y + .6; k.z = Z; k.h = P.verso(k.s); k.vx = sin(k.h) * 6; k.vz = cos(k.h) * 6; this.on('salvata', k); } }
  }
  verticale(k, dt) {
    const y = this.suolo(k.s, k.d), vs = k.terra ? clamp((y - k.y) / dt, -9, 9) : 0; if (k.terra) { const p = k.y + (k.vs || 0) * dt - G * dt * dt * .5; if (y < p - .05 && k.v > 7) { k.terra = false; k.vy = max(k.vs || 0, 0) * 1.12; k.aria = 0; k.lancio = k.vy > 1.4 ? 1 : 0; if (k.lancio) { this.on('vola', k); if (k.ia && this.r() < .35) k.trick = -.10 - this.r() * .12; } } else { k.vs = lerp(k.vs || 0, vs, .5); k.y = y; } }
    if (!k.terra) { k.aria += dt; if (k.trick < 0 && (k.trick += dt) >= 0) { k.trick = 1; this.on('trick', k); } k.vy -= G * dt; k.y += k.vy * dt; if (k.y <= y) { const c = -k.vy; k.y = y; k.vy = 0; k.vs = 0; k.terra = true; if (k.aria > .22) this.on('atterra', k, c); if (k.trick) { const f = k.trick > 0 && !k.ia; k.trick = 0; if (f) this.turbo(k, .8, 2, 'trick'); } k.lancio = 0; k.aria = 0; } }
  }
  // ---------------------------------------------------------------- gli avversari: seguono la traiettoria ideale, ognuno a modo suo
  guida(k, dt, corsa) {
    const P = this.P, c = this.cat, L = P.L; if (!corsa) { k.v = k.vf = 0; return; } if (k.giro > 0) { k.giro -= dt; k.ruota += dt * 13; if (k.giro <= 0) { k.ruota = 0; k.salvo = 2.2; } }
    const io = this.io, dist = k === io ? 0 : io.prog - k.prog, gom = this.q.prova || io.fine ? 1 : 1 + clamp((dist + (3 - k.n) * 3) / 70, -.085, .075) * (dist < 0 ? 1.15 : 1), pr = 1 - .10 * Math.exp(-this.t * .5) * (k.n % 3) / 2; let km = 0; for (let j = 0; j < 8; j += 2) km = max(km, abs(P.kk[P.w(k.i + 2 + j)]));
    const tu = k.turbo > 0; if (tu) k.turbo = max(0, k.turbo - dt); let V = c.v * k.abil * (k.auto && k.io ? .9 : 1) * gom * pr * (1 + .02 * sin(this.t * .7 + k.fase)) * (tu ? 1.28 : 1); const lim = sqrt(27 * (c.v / 15.8) ** 1.4 / max(km, .004)); V = min(V, lim * (tu ? 1.12 : 1)); if (k.giro > 0) V = c.v * .22; k.vf += clamp(V - k.vf, -20 * dt, (tu ? 26 : 11) * dt); k.v = k.vf;
    const larg = d => clamp(d, -this.P.sx(k.i) + 1.0, this.P.dx(k.i) - 1.0); let td = larg(P.val('li', k.s + 7) * .86 + k.off + sin(this.t * .43 + k.fase) * .5); for (const o of this.K) { if (o === k) continue; let a = o.s - k.s; if (a > L / 2) a -= L; if (a < -L / 2) a += L; if (a > -1.2 && a < 5.5 && abs(o.d - k.d) < 1.35) { const la = o.d - k.d || (k.n % 2 ? .1 : -.1), v = larg(o.d - sign(la) * 1.7); td = abs(v - o.d) > 1 ? v : larg(o.d + sign(la) * 1.7); if (a > 0 && a < 2 && abs(la) < .9) k.vf = min(k.vf, max(4, o.v - .5)); } }
    for (const q of this.pozze) { let a = q.s - k.s; if (a < -L / 2) a += L; if (a > 0 && a < 8 && abs(q.d - k.d) < 1.2 && k.abil > .9) td = larg(q.d + (q.d > 0 ? -1.8 : 1.8)); }
    k.vd = lerp(k.vd || 0, clamp((td - k.d) * 2.2, -3.6, 3.6), min(1, dt * 6)); k.d += k.vd * dt * clamp(k.vf / 8); k.s = (k.s + k.vf * dt / max(.55, 1 - k.d * P.k[k.i]) + L) % L; k.i = P.w(floor(k.s / P.ds + .5)); const [x, , z] = P.punto(k.s, k.d); k.x = x; k.z = z; k.vx = sin(k.h) * k.vf; k.vz = cos(k.h) * k.vf;
    const kk = P.val('kk', k.s + 2), dr = abs(kk) > .058 && k.vf > 8 ? sign(kk) : 0; if (dr && !k.der) { k.der = dr; k.car = 0; } else if (!dr && k.der) { if (k.car > .7 && this.r() < k.abil - .25) this.turbo(k, k.car > 1.3 ? .8 : .5, k.car > 1.3 ? 2 : 1, 'derapata'); k.der = 0; k.car = 0; } if (k.der) { k.car += dt; k.liv = k.car > 1.3 ? 2 : k.car > .6 ? 1 : 0; } else k.liv = 0;
    const hv = P.verso(k.s) - Math.atan2(k.vd, max(5, k.vf)); k.h += dA(k.h, hv - k.der * .38) * min(1, dt * 9); k.ster = lerp(k.ster, clamp(kk * 11 + k.vd * .12, -1, 1), min(1, dt * 8)); this.verticale(k, dt);
  }
  // ---------------------------------------------------------------- contatti, strisce turbo, stelline
  tocca(dt) {
    const K = this.K, P = this.P, L = P.L, R = 1.12; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j]; if (a.fine && b.fine || abs(a.y - b.y) > 1) continue; const dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz); if (d > R || d < .001) continue; const nx = dx / d, nz = dz / d, e = (R - d), pa = a.bolla > 0 ? 0 : b.bolla > 0 ? 1 : .5; for (const [k, s, q] of [[a, -1, pa], [b, 1, 1 - pa]]) { if (k.ia || k.auto) { const t = P.i, r = -P.tz[k.i] * nx + P.tx[k.i] * nz; k.d = clamp(k.d + s * r * e * q, -P.sx(k.i) + .6, P.dx(k.i) - .6); k.vd = (k.vd || 0) + s * r * 1.6 * q; k.vf *= 1 - .02 * q; } else { k.x += nx * s * e * q; k.z += nz * s * e * q; k.vx += nx * s * 1.5 * q; k.vz += nz * s * 1.5 * q; } } if ((a.io || b.io) && !(this.bot > 0)) { this.on('tocco', a.io ? a : b); this.bot = .5; } for (const [k, o] of [[a, b], [b, a]]) if (k.bolla > 0 && o.salvo <= 0 && !(o.bolla > 0)) this.colpo(o, k); }
    if (this.bot > 0) this.bot -= dt;
    for (const k of K) { if (!k.terra) continue; for (const o of P.turbo) { let a = k.s - o.s; if (a < -L / 2) a += L; if (a > -.4 && a < o.l && abs(k.d - o.d) < o.w + .35 && !(k.turbo > .5)) this.turbo(k, .85, 2, 'striscia'); } }
    const k = this.io; if (!k.fine) P.stelle.forEach((o, i) => { if (this.stp[i] > 0) { this.stp[i] -= dt; return; } let a = k.s - o.s; if (a > L / 2) a -= L; if (a < -L / 2) a += L; if (abs(a) < 1.0 && abs(k.d - o.d) < 1.15 && k.y - P.alt(k.s, k.d) < 1.2) { this.stp[i] = 60; k.stelle++; this.on('stella', k, i); } });
  }
  colpo(k, da) { if (k.salvo > 0 || k.giro > 0 || k.fine) return false; if (k.bolla > 0) { k.bolla = 0; k.salvo = .8; this.on('scoppia', k); return false; } k.giro = k.io ? .95 : 1.05; k.der = 0; k.car = 0; k.liv = 0; k.turbo = 0; k.ruota = 0; if (k.io) { k.vx *= .55; k.vz *= .55; k.stelle = max(0, k.stelle - 2); } this.on('colpito', k, da); return true; }
  // ---------------------------------------------------------------- i pacchi sorpresa
  estrai(k) { const p = k.pos, n = this.K.length, u = (p - 1) / (n - 1), pesi = { turbo: .5 + u * 2.2, macaron: p === 1 ? .25 : 1.5, bolla: 1.1 - u * .4, panna: 1.2 - u }; let t = 0; for (const q in pesi) t += pesi[q]; let r = this.r() * t; for (const q in pesi) if ((r -= pesi[q]) <= 0) return q; return 'turbo'; }
  sorprese(dt) {
    const P = this.P, L = P.L, K = this.K, io = this.io; if (this.oraMac > 0) this.oraMac -= dt; for (let i = 0; i < this.prese.length; i++) if (this.prese[i] > 0) this.prese[i] -= dt;
    for (const k of K) { if (k.fine) continue; if (k.apre > 0) { k.apre -= dt; if (k.apre <= 0) { k.sorp = this.estrai(k); this.on('sorpresa', k, k.sorp); } } P.pacchi.forEach((o, i) => { if (this.prese[i] > 0) return; let a = k.s - o.s; if (a > L / 2) a -= L; if (a < -L / 2) a += L; if (abs(a) < .95 && abs(k.d - o.d) < .98) { this.prese[i] = 3.2; this.on('pacco', k, i); if (!k.sorp && !(k.apre > 0)) k.apre = k.io ? .8 : 1.2; } }); if (k.ia && k.sorp) { k.usa -= dt; if (k.usa <= 0) this.usa(k); } }
    this.lanci = this.lanci.filter(m => { m.t += dt; m.s = (m.s + m.v * dt) % L; const b = m.b, a0 = b ? ((b.s - m.s) % L + L) % L : 99; if (b && a0 < 16) m.d += clamp(b.d - m.d, -6 * dt, 6 * dt); else m.d += clamp(P.val('li', m.s + 5) - m.d, -2.5 * dt, 2.5 * dt); const i = P.w(floor(m.s / P.ds + .5)); m.d = clamp(m.d, -P.sx(i) + .5, P.dx(i) - .5); for (const k of K) { if (k === m.da && m.t < .6 || k.fine) continue; let a = k.s - m.s; if (a > L / 2) a -= L; if (a < -L / 2) a += L; if (abs(a) < 1.15 && abs(k.d - m.d) < 1.05 && k.y - P.alt(k.s, k.d) < .9) { this.colpo(k, m.da); this.on('splat', k, m); return false; } } return m.t < 3.4; });
    this.pozze = this.pozze.filter(q => { q.t += dt; for (const k of K) { if (k === q.da && q.t < 1.2 || !k.terra || k.fine) continue; let a = k.s - q.s; if (a > L / 2) a -= L; if (a < -L / 2) a += L; if (abs(a) < .9 && abs(k.d - q.d) < 1.0) { this.colpo(k, q.da); this.on('splat', k, q); return false; } } return q.t < 26; });
  }
  usa(k) {
    const q = k.sorp; if (!q || k.giro > 0) return; const P = this.P, L = P.L, dav = [...this.K].filter(o => o !== k && !o.fine).map(o => [((o.s - k.s) % L + L) % L, o]).sort((a, b) => a[0] - b[0])[0]; if (k.ia) { const resto = this.q.giri * L - this.io.prog; if (q === 'macaron') { if (!dav || dav[0] > 24 || dav[1].io && (this.oraMac > 0 || resto < 60)) { k.usa = .6 + this.r(); k.aspetta = (k.aspetta || 0) + 1; if (k.aspetta < 7) return; k.aspetta = 0; k.sorp = null; k.usa = 3; return; } if (dav[1].io) { if (!k.avvisa) { k.avvisa = 1; k.usa = 1.1; this.on('attenta', this.io, k); return; } k.avvisa = 0; this.oraMac = 22 * this.cat.freddo + 6; } } if (q === 'turbo' && abs(P.kk[P.w(k.i + 8)]) > .05) { k.usa = .3; return; } }
    k.sorp = null; k.usa = 2.5 + this.r() * 4; if (q === 'turbo') this.turbo(k, 1.7, 3, 'cioccolata'); if (q === 'bolla') { k.bolla = 7.5; this.on('bolla', k); } if (q === 'macaron') { const b = dav && dav[0] < 60 ? dav[1] : null; this.lanci.push({ s: (k.s + 1.2) % L, d: k.d, v: this.cat.v * 1.25 + 9, t: 0, da: k, b }); this.on('lancia', k, b); } if (q === 'panna') { this.pozze.push({ s: (k.s - 1.7 + L) % L, d: k.d, t: 0, da: k }); this.on('spruzza', k); }
  }
}
