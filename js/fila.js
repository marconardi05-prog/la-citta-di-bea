// Slurp, le regole del bancone: chi arriva e cosa chiede, come cuoce una crêpe, quanto si scalda il vin brulé. Solo numeri, nessun disegno.
const { min, max, abs, floor, round, PI } = Math, TAU = PI * 2, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// tutto quello che esce dal bancone: c = crêpe, t = tazza di cioccolata, b = vin brulé
export const COSE = {
  'c.nocciola': { t: 'c', g: 'nocciola', n: 'Crêpe alla nocciola' }, 'c.fragola': { t: 'c', g: 'fragola', n: 'Crêpe con le fragole' }, 'c.limone': { t: 'c', g: 'limone', n: 'Crêpe zucchero e limone' }, 'c.banana': { t: 'c', g: 'banana', n: 'Crêpe banana e cioccolato' }, 'c.bosco': { t: 'c', g: 'bosco', n: 'Crêpe ai frutti di bosco' },
  't.liscia': { t: 't', g: 'liscia', n: 'Cioccolata calda' }, 't.panna': { t: 't', g: 'panna', n: 'Cioccolata con panna' }, 't.marsh': { t: 't', g: 'marsh', n: 'Cioccolata e marshmallow' },
  'b.arancia': { t: 'b', g: 'arancia', n: 'Vin brulé all’arancia' }, 'b.cannella': { t: 'b', g: 'cannella', n: 'Vin brulé alla cannella' },
};
export const SETT = 16; // spicchi in cui si divide la pastella
// i tempi del mestiere (secondi)
export const TEMPI = { tonda: .90, posa: 6, molle: 2.0, cotta: 2.8, scura: 6.2, brucia: 10, cotta2: 1.2, scura2: 6.0, brucia2: 10, vola: .62, piega: .42, versa: .60, giusto: [.80, .945], minimo: .70, cima: .40, caldo: [.50, .88], su: .030, giu: .022, mestolo: .55, felice: 1.9, arrivo: .75 };
const T = TEMPI;
// i turni: n clienti, posti al bancone, ogni quanto arrivano, pazienza, quante cose al massimo, cosa si ordina
export const TURNI = [
  { t: 'Profumo di crêpe', d: 'Stendi, gira, farcisci.', n: 6, posti: 2, ogni: 8.5, paz: 46, max: 1, menu: { 'c.nocciola': 3, 'c.fragola': 2 }, nuovo: 'crepe' },
  { t: 'Arriva il freddo', d: 'Oggi anche la cioccolata calda.', n: 8, posti: 2, ogni: 7, paz: 42, max: 1, menu: { 'c.nocciola': 2, 'c.fragola': 1, 't.liscia': 3, 't.panna': 3 }, nuovo: 'tazza' },
  { t: 'Uno dolce, uno caldo', d: 'Qualcuno ordina due cose insieme.', n: 8, posti: 2, ogni: 8.5, paz: 48, max: 2, menu: { 'c.nocciola': 2, 'c.fragola': 2, 't.panna': 2, 't.marsh': 3 }, nuovo: 'coppia' },
  { t: 'Il pentolone', d: 'Il vin brulé va tenuto caldo, ma non troppo.', n: 9, posti: 3, ogni: 7, paz: 48, max: 1, menu: { 'c.nocciola': 2, 'c.limone': 2, 't.panna': 1, 'b.arancia': 5 }, nuovo: 'brule' },
  { t: 'La fila gira l’angolo', d: 'Tutto il menu, tre alla volta.', n: 11, posti: 3, ogni: 6.6, paz: 50, max: 2, menu: { 'c.nocciola': 2, 'c.fragola': 2, 'c.limone': 1, 't.panna': 2, 't.marsh': 2, 'b.arancia': 3 } },
  { t: 'La seconda piastra', d: 'Due crêpe insieme: occhio a tutte e due.', n: 12, posti: 3, ogni: 6.4, paz: 48, max: 2, p2: 1, menu: { 'c.nocciola': 3, 'c.fragola': 3, 'c.limone': 2, 'c.banana': 3, 't.panna': 1, 'b.arancia': 1 }, nuovo: 'piastra' },
  { t: 'Nevica forte', d: 'Arrivano a gruppetti, tutti infreddoliti.', n: 14, posti: 3, ogni: 6, paz: 46, max: 1, p2: 1, neve: 1, gruppi: 3, menu: { 'c.nocciola': 1, 'c.banana': 1, 't.panna': 3, 't.marsh': 3, 't.liscia': 2, 'b.arancia': 3, 'b.cannella': 2 } },
  { t: 'Bacche e cannella', d: 'I frutti di bosco sono arrivati stamattina.', n: 13, posti: 3, ogni: 6.4, paz: 48, max: 2, p2: 1, menu: { 'c.bosco': 4, 'c.banana': 1, 'c.limone': 1, 't.marsh': 2, 't.liscia': 1, 'b.cannella': 3 } },
  { t: 'La comitiva', d: 'Ordini lunghi. Lunghissimi.', n: 11, posti: 3, ogni: 8.4, paz: 60, max: 3, min: 2, p2: 1, menu: { 'c.nocciola': 2, 'c.fragola': 2, 'c.bosco': 2, 'c.limone': 1, 't.panna': 2, 't.marsh': 2, 'b.arancia': 2, 'b.cannella': 1 } },
  { t: 'La festa dello Slurp', d: 'C’è tutta la città. Proprio tutta.', n: 18, posti: 3, ogni: 5.6, paz: 48, max: 2, p2: 1, neve: 1, menu: { 'c.nocciola': 2, 'c.fragola': 2, 'c.limone': 1, 'c.banana': 2, 'c.bosco': 2, 't.liscia': 1, 't.panna': 2, 't.marsh': 2, 'b.arancia': 2, 'b.cannella': 2 } },
];
export const INFINITA = { t: 'La fila infinita', d: 'Tre cuori. Quanti ne fai felici?', n: Infinity, posti: 3, ogni: 7.4, paz: 52, max: 2, p2: 1, cuori: 3, menu: TURNI[9].menu };
export const SOGLIE = [.36, .62, .85]; // quanta parte del punteggio pieno serve per una, due, tre stelle

export class Turno {
  constructor(c, seme = 1) {
    this.c = c; this.r = rng(seme); this.t = 0; this.fine = 0; this.ev = []; this.punti = 0; this.pieno = 0; this.combo = 0; this.comboMax = 0; this.felici = 0; this.persi = 0; this.arrivati = 0; this.cuori = c.cuori || 0; this.id = 0; this.tc = 9;
    this.clienti = Array.from({ length: c.posti }, () => null); this.piastre = Array.from({ length: c.p2 ? 2 : 1 }, () => ({ st: 'vuota', R: new Float32Array(SETT).fill(0), t: 0, cot: 0, q: 0, g: null })); this.tazza = { st: 'vuota', liv: 0, t: 0, q: 0, g: null }; this.pentola = { T: .60, fuoco: 1, avviso: 0 }; this.bicc = { st: 'vuoto', t: 0, q: 0, g: null }; this.banco = [null, null, null, null];
    this.usa = { c: 0, t: 0, b: 0 }; for (const k in c.menu) this.usa[COSE[k].t] = 1; this.coda = []; this.prossimo = 1.0; this.sacco = [];
  }
  e(q, o) { this.ev.push({ ...o, m: o?.q, q }); } // m = qualità: il nome dell'evento non si tocca
  // ---- gli ordini: un sacchetto mescolato, così non capita sei volte la stessa cosa
  pesca(evita) { if (this.sacco.length < 3) { const L = []; for (const k in this.c.menu) for (let i = 0; i < this.c.menu[k]; i++) L.push(k); for (let i = L.length; i-- > 1;) { const j = floor(this.r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } this.sacco.push(...L); } let i = 0; if (evita) { const n = this.sacco.findIndex(k => !evita.includes(k)); if (n >= 0) i = n; } return this.sacco.splice(i, 1)[0]; }
  ordine() { const c = this.c, m = c.min || 1, u = this.r(), n = c.max <= m ? m : c.max === 2 ? (u < (c.n === Infinity ? min(.75, .25 + this.felici * .02) : .5) ? 2 : 1) : m + floor(u * (c.max - m + 1)), L = []; for (let i = 0; i < n; i++) L.push(this.pesca(L)); return L.sort(); }
  chiama() { const c = this.c, paz = c.n === Infinity ? max(30, c.paz - this.arrivati * .5) : c.paz, L = this.ordine(); this.arrivati++; this.coda.push({ id: ++this.id, L: L.map(k => ({ k, ok: 0, q: 0 })), paz0: paz * (1 + .22 * (L.length - 1)), paz: 1, st: 'coda', t: 0 }); this.e('chiama', { c: this.coda.at(-1) }); }
  // ---- le piastre
  pastella(i) { const p = this.piastre[i]; if (!p || p.st !== 'vuota') return false; p.st = 'pastella'; p.t = 0; p.cot = 0; p.su = 0; p.g = null; p.q = 0; p.R.fill(.40); this.e('pastella', { i }); return true; }
  // il dito (o la spatola) a (x, y), in raggi di piastra, dopo un tratto lungo l
  stendi(i, x, y, l) { const p = this.piastre[i]; if (!p || p.st !== 'pastella') return false; const d = min(1.1, Math.hypot(x, y)), a = Math.atan2(y, x), v = min(1, d * 1.12 + .10), q = min(1, l * 2.6); let m = 0; for (let s = 0; s < SETT; s++) { let e = abs(((s + .5) / SETT * TAU - a) % TAU); if (e > PI) e = TAU - e; const w = Math.exp(-(e * e) / .22); if (v > p.R[s]) p.R[s] = lerp(p.R[s], v, min(1, w * q * 1.5)); m += p.R[s]; } p.m = m / SETT; p.su = 0; if (p.m >= T.tonda) { p.R.fill(1); p.tonda = 1; this.inizia(p, i, 1); } return true; }
  inizia(p, i, q) { p.st = 'cuoce'; p.cot = 0; p.qt = q; this.e(q >= .99 ? 'tonda' : 'cosi', { i }); }
  gira(i, forza = 0) { const p = this.piastre[i]; if (!p || p.st !== 'cuoce') return false; if (p.cot < T.molle) { this.e('molle', { i }); return false; } p.q1 = p.cot < T.cotta ? .75 : p.cot <= T.scura ? 1 : lerp(.8, .3, (p.cot - T.scura) / (T.brucia - T.scura)); p.c1 = p.cot; p.st = 'vola'; p.t = 0; p.forza = forza; this.e('gira', { i, forza, bene: p.q1 === 1 }); return true; }
  gusto(i, k) { const p = this.piastre[i]; if (!p || p.st !== 'cuoce2' || p.g) return false; p.g = k; p.tg = 0; this.e('gusto', { i, k }); return true; }
  butta(i) { const p = this.piastre[i]; if (!p || p.st === 'vuota' || p.st === 'vola') return false; const b = p.st === 'bruciata'; p.st = 'vuota'; p.R.fill(0); this.e('butta', { i, b }); return true; }
  // ---- la cioccolata
  versa(on) { const z = this.tazza; if (on) { if (z.st !== 'vuota' && z.st !== 'mezza' && z.st !== 'piena' || z.liv >= 1) return false; z.st = 'versa'; this.e('versa', {}); return true; } if (z.st !== 'versa') return false; this.ferma(); return true; }
  ferma() { const z = this.tazza, [a, b] = T.giusto; z.q = z.liv < a ? lerp(.35, .9, (z.liv - T.minimo) / (a - T.minimo)) : z.liv <= b ? 1 : lerp(.8, .3, (z.liv - b) / (1 - b)); z.st = z.liv >= T.minimo ? 'piena' : 'mezza'; this.e('ferma', { bene: z.liv >= a && z.liv <= b, liv: z.liv, piena: z.st === 'piena' }); }
  cima(k) { const z = this.tazza; if (z.st !== 'piena') return false; z.st = 'cima'; z.g = k; z.t = 0; this.e('cima', { k }); return true; }
  // ---- il vin brulé
  fuoco() { this.pentola.fuoco = 1 - this.pentola.fuoco; this.e('fuoco', { on: this.pentola.fuoco }); }
  mestolo() { const p = this.pentola, b = this.bicc; if (b.st !== 'vuoto') return false; if (p.T < T.caldo[0]) { this.e('freddo', {}); return false; } if (p.T > T.caldo[1]) { this.e('scotta', {}); return false; } b.st = 'versa'; b.t = 0; const c = (T.caldo[0] + T.caldo[1]) / 2; b.q = clamp(1.25 - abs(p.T - c) / (T.caldo[1] - c) * .55, .6, 1); p.T -= .045; this.e('mestolo', {}); return true; }
  decora(k) { const b = this.bicc; if (b.st !== 'pieno') return false; b.st = 'decora'; b.g = k; b.t = 0; this.e('decora', { k }); return true; }
  // ---- il ripiano delle cose pronte, e chi le aspetta
  posa(k, q, da) { const s = this.banco.indexOf(null); if (s < 0) return false; this.banco[s] = { k, q: clamp(q), id: ++this.id }; this.e('pronta', { s, k, q, da }); return true; }
  vuole(k, j) { const c = this.clienti[j]; return !!c && c.st === 'aspetta' && c.L.some(o => !o.ok && o.k === k); }
  aChi(k) { let b = -1; this.clienti.forEach((c, j) => { if (this.vuole(k, j) && (b < 0 || c.paz < this.clienti[b].paz)) b = j; }); return b; }
  dai(s, j) { const b = this.banco[s], c = this.clienti[j]; if (!b || !c || c.st !== 'aspetta') return false; const o = c.L.find(o => !o.ok && o.k === b.k); if (!o) { c.paz = max(.04, c.paz - .05); this.combo = 0; this.e('no', { s, j, k: b.k }); return false; } o.ok = 1; o.q = b.q; this.banco[s] = null; c.paz = min(1, c.paz + .10); this.e('dai', { s, j, k: b.k, q: b.q, resta: c.L.filter(o => !o.ok).length }); if (c.L.every(o => o.ok)) this.contento(c, j); return true; }
  // tocco una cosa pronta: va da chi l'aspetta con meno pazienza
  scegli(s) { const b = this.banco[s]; if (!b) return false; const j = this.aChi(b.k); if (j < 0) { this.e('nessuno', { s }); return false; } return this.dai(s, j); }
  // tocco un cliente: riceve tutto quello che c'è di suo
  servi(j) { let n = 0; for (let s = 0; s < this.banco.length; s++) if (this.banco[s] && this.vuole(this.banco[s].k, j)) { this.dai(s, j); n++; } if (!n && this.clienti[j]?.st === 'aspetta') this.e('ancora', { j }); return n; }
  getta(s) { const b = this.banco[s]; if (!b) return false; this.banco[s] = null; this.e('getta', { s, k: b.k }); return true; }
  contento(c, j) { const q = c.L.reduce((a, o) => a + o.q, 0) / c.L.length, v = c.paz; if (this.tc < 14) this.combo++; else this.combo = 1; this.tc = 0; this.comboMax = max(this.comboMax, this.combo); const p = round(c.L.length * (8 + 12 * q) + 10 * min(1, v * 1.35) + min(5, this.combo - 1) * 2); this.pieno += c.L.length * 20 + 10 + 6; this.punti += p; this.felici++; c.st = 'felice'; c.t = 0; this.e('slurp', { j, c, p, q, combo: this.combo, perfetto: q > .93 && v > .5 }); }
  stelle() { const k = this.punti / max(1, this.pieno); return SOGLIE.filter(s => k >= s).length; }
  passo(dt) {
    if (this.fine) return; this.t += dt; this.tc += dt; const c = this.c;
    // chi arriva
    this.prossimo -= dt; const liberi = this.clienti.filter(q => !q).length; if (this.arrivati < c.n && this.coda.length < 3 && (this.prossimo <= 0 || liberi === c.posti && this.arrivati > 0 && this.prossimo < c.ogni - 1.4 && !this.coda.length)) { const g = c.gruppi ? min(c.gruppi, c.n - this.arrivati) : 1; for (let i = 0; i < g; i++) this.chiama(); const o = c.n === Infinity ? max(4.6, c.ogni - this.arrivati * .06) : c.ogni; this.prossimo = o * g * (.85 + this.r() * .3); }
    for (let j = 0; j < this.clienti.length; j++) { const q = this.clienti[j]; if (!q) { if (this.coda.length) { const n = this.coda.shift(); n.st = 'arriva'; n.t = 0; this.clienti[j] = n; this.e('arriva', { j, c: n }); } continue; } q.t += dt; if (q.st === 'arriva') { if (q.t >= T.arrivo) { q.st = 'aspetta'; q.t = 0; this.e('ordina', { j, c: q }); } } else if (q.st === 'aspetta') { const a = q.paz; q.paz -= dt / q.paz0; if (a > .3 && q.paz <= .3) this.e('fretta', { j }); if (q.paz <= 0) { q.st = 'via'; q.t = 0; this.persi++; this.combo = 0; this.pieno += q.L.length * 20 + 16; this.e('perso', { j, c: q }); if (c.cuori && --this.cuori <= 0) return this.chiudi(); } } else if (q.t >= T.felice) { this.clienti[j] = null; this.e('esce', { j, c: q }); } }
    // le piastre
    this.piastre.forEach((p, i) => { p.t += dt; if (p.st === 'pastella') { p.su += dt; const m = p.m || .4; if (p.t > T.posa || p.su > 1.6 && m > .62) { this.inizia(p, i, clamp((m - .40) / .50)); } } else if (p.st === 'cuoce') { const a = p.cot; p.cot += dt; if (a < T.cotta && p.cot >= T.cotta) this.e('cotta', { i }); if (a < T.scura && p.cot >= T.scura) this.e('scura', { i }); if (p.cot >= T.brucia) { p.st = 'bruciata'; this.e('brucia', { i }); } } else if (p.st === 'vola') { if (p.t >= T.vola) { p.st = 'cuoce2'; p.cot = 0; p.t = 0; this.e('atterra', { i }); } } else if (p.st === 'cuoce2') { const a = p.cot; p.cot += dt; if (p.g) { p.tg += dt; if (p.tg > .55 && p.cot >= T.cotta2) { p.st = 'piega'; p.t = 0; this.e('piega', { i }); } } else { if (a < T.scura2 && p.cot >= T.scura2) this.e('scura', { i }); if (p.cot >= T.brucia2) { p.st = 'bruciata'; this.e('brucia', { i }); } } } else if (p.st === 'piega' && p.t >= T.piega) { const q2 = p.cot <= T.scura2 ? 1 : .5; if (this.posa('c.' + p.g, p.qt * .30 + p.q1 * .40 + q2 * .30, ['c', i])) { p.st = 'vuota'; p.R.fill(0); p.g = null; } } });
    // la tazza
    const z = this.tazza; if (z.st === 'versa') { z.liv += dt * T.versa; if (z.liv >= 1) { z.liv = 1; this.e('trabocca', {}); this.ferma(); } } else if (z.st === 'cima') { z.t += dt; if (z.t >= T.cima && this.posa('t.' + z.g, z.q, ['t', 0])) Object.assign(z, { st: 'vuota', liv: 0, g: null }); }
    // il pentolone
    if (this.usa.b) { const p = this.pentola, a = p.T; p.T = clamp(p.T + (p.fuoco ? T.su : -T.giu) * dt, .15, 1); if (a <= T.caldo[1] && p.T > T.caldo[1]) this.e('bolle', {}); if (a >= T.caldo[0] && p.T < T.caldo[0]) this.e('raffredda', {}); const b = this.bicc; if (b.st === 'versa') { b.t += dt; if (b.t >= T.mestolo) { b.st = 'pieno'; this.e('colmo', {}); } } else if (b.st === 'decora') { b.t += dt; if (b.t >= T.cima && this.posa('b.' + b.g, b.q, ['b', 0])) Object.assign(b, { st: 'vuoto', g: null }); } }
    if (this.arrivati >= c.n && !this.coda.length && this.clienti.every(q => !q)) this.chiudi();
  }
  chiudi() { if (this.fine) return; this.fine = 1; this.e('fine', { stelle: this.stelle() }); }
}
