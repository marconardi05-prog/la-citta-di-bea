// La serata al ristorante, solo regole: chi entra, che cosa ordina, che cosa cuoce, che cosa hai in mano. Niente grafica, così si prova da sola.
export const SALA = { w: 10.8, d: 8.6, h: 3.2, tav: [[-3.3, -.05], [0, .55], [3.3, -.05], [-3.6, 2.35], [3.6, 2.35]], passo: { x: 2.55, z: -2.0, fronte: -1.68 }, botte: [4.35, -2.55], dolci: [-4.35, -2.55], porta: [0, 4.75], vicino: 1.36, anna: [-1.80, 3.02], vladi: [1.80, 3.02], enzo: [.55, -2.82], leggio: [-2.42, 3.66] };
export const MENU = {
  spaghetti: { n: 'Spaghetti al pomodoro', t: 3.2 }, pizza: { n: 'Pizza col cuore', t: 4.0 }, risi: { n: 'Risi e bisi', t: 2.8 }, lasagna: { n: 'Lasagna della domenica', t: 4.2 }, gnocchi: { n: 'Gnocchi innamorati', t: 3.4 },
  polpette: { n: 'Polpette al sugo', t: 3.6 }, fritto: { n: 'Fritto di mare', t: 3.0 }, funghi: { n: 'Tagliatelle ai funghi', t: 3.8 }, zuppa: { n: 'Zuppa di pesce', t: 4.4 }, bruschetta: { n: 'Bruschette', t: 2.4 },
  vino: { n: 'Un bicchiere di Chianti', t: .45, da: 'botte' }, tiramisu: { n: 'Tiramisù', t: .32, da: 'dolci' }, sgroppino: { n: 'Sgroppino al limone', t: .32, da: 'dolci' },
};
const C5 = ['spaghetti', 'pizza', 'risi'], M = (...k) => [...C5, ...k];
// n gruppi, uno ogni `ogni` secondi, tavoli aperti, quante cose per tavolo, pazienza in secondi, mani, fuochi, `v` quanto spesso vino, `d` quanto spesso dolce
export const SERE = [
  { n: 5, ogni: 8.0, tav: 3, menu: C5, q: [1, 1], paz: 34, mani: 2, fuochi: 2, t: 'La prima serata', nuovo: 'Vai dai clienti: alzano la zampa e ti dicono cosa vogliono' },
  { n: 7, ogni: 7.6, tav: 3, menu: M('lasagna'), q: [1, 2], paz: 30, mani: 2, fuochi: 2, t: 'Tavoli per due', nuovo: 'Puoi portare due piatti insieme' },
  { n: 8, ogni: 7.2, tav: 4, menu: M('lasagna', 'gnocchi'), q: [1, 2], paz: 28, mani: 2, fuochi: 3, v: .45, t: 'Un bicchiere di Chianti', nuovo: 'Il vino si prende alla botte, a destra' },
  { n: 9, ogni: 6.6, tav: 4, menu: M('lasagna', 'gnocchi', 'polpette'), q: [1, 2], paz: 26, mani: 3, fuochi: 3, v: .35, t: 'La tartarughina aiuta', nuovo: 'Un piatto in più viaggia sul suo guscio' },
  { n: 10, ogni: 6.2, tav: 5, menu: M('gnocchi', 'polpette', 'bruschetta'), q: [1, 2], paz: 24, mani: 3, fuochi: 3, v: .25, d: .45, t: 'E per dolce?', nuovo: 'I dolci sono nella vetrina, a sinistra' },
  { n: 11, ogni: 5.8, tav: 5, menu: M('gnocchi', 'fritto', 'bruschetta'), q: [1, 3], paz: 23, mani: 3, fuochi: 3, v: .3, d: .25, vladi: 1, t: 'Vladi sparecchia', nuovo: 'Ai tavoli da pulire adesso pensa Vladi' },
  { n: 12, ogni: 5.4, tav: 5, menu: M('fritto', 'polpette', 'funghi'), q: [1, 3], paz: 21, mani: 3, fuochi: 4, v: .3, d: .3, vladi: 1, sorr: 1, t: 'Il sorriso di Anna Rita', nuovo: 'Clienti felici riempiono il cuore: poi sorride lei' },
  { n: 13, ogni: 5.2, tav: 5, menu: M('lasagna', 'fritto', 'funghi', 'zuppa'), q: [1, 3], paz: 20, mani: 4, fuochi: 4, v: .3, d: .3, vladi: 1, sorr: 1, t: 'Quattro piatti alla volta', nuovo: 'Ormai sei bravissima: ne porti quattro' },
  { n: 14, ogni: 5.0, tav: 5, menu: M('lasagna', 'gnocchi', 'fritto', 'zuppa', 'funghi'), q: [2, 3], paz: 19, mani: 4, fuochi: 4, v: .35, d: .35, vladi: 1, sorr: 1, t: 'Tutto esaurito', nuovo: 'Fuori c’è la fila fino al ponte' },
  { n: 16, ogni: 4.7, tav: 5, menu: M('lasagna', 'gnocchi', 'fritto', 'zuppa', 'funghi', 'polpette', 'bruschetta'), q: [2, 3], paz: 18, mani: 4, fuochi: 5, v: .4, d: .4, vladi: 1, sorr: 1, t: 'La serata di gala', nuovo: 'Tutta la città a cena da te' },
];
export const INFINITA = { n: 999, ogni: 6.4, tav: 5, menu: SERE[9].menu, q: [1, 3], paz: 22, mani: 4, fuochi: 5, v: .35, d: .35, vladi: 1, sorr: 1, inf: 1, t: 'Senza fine', nuovo: 'Tre tavoli scontenti e si chiude' };
const caso = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const cuori = p => p > .62 ? 3 : p > .28 ? 2 : 1;
const PESO = 10, CUORE = 5, soglie = i => [.42, .70 + i * .015, .92 + i * .027];
export class Servizio {
  constructor(c, seme = 1) {
    this.c = c; const r = this.r = caso(seme * 7919 + c.n); this.t = 0; this.arr = 0; this.prox = 1.2; this.fuori = []; this.ev = []; this.mani = []; this.cap = c.mani; this.passi = Array(7).fill(null); this.fuochi = []; this.coda = []; this.att = 0; this.versa = 0; this.dove = null; this.punti = 0; this.combo = 0; this.ult = -99; this.maxc = 0; this.felici = 0; this.persi = 0; this.sorr = 0; this.fine = 0; this.serviti = 0; this.vl = null; this.teor = 0;
    this.tav = SALA.tav.slice(0, c.tav).map(([x, z], i) => ({ i, x, z, st: 'libero', paz: 1, g: null, ord: [], tt: 0 })); this.gr = c.inf ? [] : Array.from({ length: c.n }, (_, i) => this.gruppo(i)); for (const g of this.gr) this.teor += g.ord.length * PESO + 3 * CUORE;
  }
  gruppo(i) {
    const c = this.c, r = this.r, n = c.q[0] + Math.floor(r() * (c.q[1] - c.q[0] + .999)), ord = []; const cibi = [...c.menu]; 
    // le prime portate sono sempre di cucina, poi eventualmente vino e dolce
    const extra = (c.v && r() < c.v ? 1 : 0) + (c.d && r() < c.d ? 1 : 0), cuc = Math.max(1, n - (n > 1 ? extra : 0)); for (let j = 0; j < cuc; j++) { let k = cibi[Math.floor(r() * cibi.length)]; if (i < c.menu.length && j === 0 && !c.inf) k = c.menu[(c.menu.length - 1 - i + c.menu.length * 9) % c.menu.length]; ord.push(k); }
    if (c.v && (r() < c.v || i === 1 && c.v > .4)) ord.push('vino'); if (c.d && (r() < c.d || i === 1 && c.d > .4)) ord.push(r() < .6 ? 'tiramisu' : 'sgroppino'); return { id: i, n: ord.length > 1 || r() < .35 ? 2 : 1, ord: ord.slice(0, 4), s: Math.floor(r() * 1e6) };
  }
  get lento() { return this.c.inf ? 1 - .5 * Math.min(1, this.arr / 60) : 1; }
  // quante cose di tipo k servono ancora ai tavoli, tolte quelle che hai già in mano
  serve(k) { let n = 0; for (const t of this.tav) if (t.st === 'aspetta') for (const o of t.ord) if (!o.s && o.k === k) n++; for (const m of this.mani) if (m.k === k) n--; return n; }
  vuole(t, k) { return t.st === 'aspetta' && t.ord.some(o => !o.s && o.k === k); }
  e(q, o) { this.ev.push({ q, ...o }); }
  sorridi() { if (this.sorr < 1) return false; this.sorr = 0; for (const t of this.tav) if (t.st === 'mano' || t.st === 'aspetta') t.paz = Math.min(1, t.paz + .7); for (const f of this.fuori) f.paz = 1; this.ult = this.t; this.e('sorriso'); return true; }
  passo(dt, px, pz) {
    if (this.fine) return; const c = this.c, r = this.r, V = SALA.vicino; this.t += dt; this.att = Math.max(0, this.att - dt);
    // chi arriva
    if (this.arr < c.n && (this.t >= this.prox || !this.fuori.length && this.tav.every(t => t.st === 'libero') && this.prox - this.t > 1.4 && (this.prox = this.t + 1.4, 0))) { const g = this.gr[this.arr] || (this.gr[this.arr] = this.gruppo(this.arr)); this.arr++; g.paz = 1; this.fuori.push(g); this.prox = this.t + (c.inf ? Math.max(3.4, c.ogni - this.arr * .07) : c.ogni) * (.85 + r() * .3); this.e('arriva', { g }); }
    for (const g of [...this.fuori]) { if (this.fuori.indexOf(g) > 0) continue; g.paz -= dt / 60; const L = this.tav.filter(t => t.st === 'libero'); if (L.length) { const t = L[0]; this.fuori.splice(this.fuori.indexOf(g), 1); t.g = g; t.st = 'arriva'; t.tt = strada(t.i).l / PASSO; t.paz = 1; this.e('entra', { i: t.i, g }); } else if (g.paz <= 0) { this.fuori.splice(this.fuori.indexOf(g), 1); this.persi++; this.combo = 0; this.e('rinuncia', { g }); } }
    for (const t of this.tav) { const qui = Math.hypot(px - t.x, pz - t.z) < V;
      if (t.st === 'arriva') { if ((t.tt -= dt) <= 0) { t.st = 'legge'; t.tt = 1.1 + r() * .7; this.e('siede', { i: t.i }); } }
      else if (t.st === 'legge') { if ((t.tt -= dt) <= 0) { t.st = 'mano'; this.e('mano', { i: t.i }); } }
      else if (t.st === 'mano') { t.paz -= dt / (c.paz * this.lento); if (qui) { t.st = 'aspetta'; t.paz = Math.min(1, t.paz + .25); t.ord = t.g.ord.map(k => ({ k, s: 0 })); for (const o of t.ord) if (!MENU[o.k].da) this.coda.push({ k: o.k, i: t.i }); this.e('ordine', { i: t.i }); } }
      else if (t.st === 'aspetta') { t.paz -= dt / (c.paz * 1.25 * this.lento); if (qui && this.att <= 0) { const m = this.mani.findIndex(q => this.vuole(t, q.k)); if (m >= 0) { const q = this.mani.splice(m, 1)[0], o = t.ord.find(o => !o.s && o.k === q.k); o.s = 1; this.att = .16; t.paz = Math.min(1, t.paz + .10); this.serviti++; this.e('servi', { i: t.i, k: q.k, j: t.ord.indexOf(o), m: q }); if (t.ord.every(o => o.s)) { const h = cuori(t.paz); this.combo = this.t - this.ult < 9 ? this.combo + 1 : 1; this.maxc = Math.max(this.maxc, this.combo); this.ult = this.t; const p = t.ord.length * PESO + h * CUORE + Math.min(5, this.combo - 1) * 3; this.punti += p; this.felici++; if (c.sorr) this.sorr = Math.min(1, this.sorr + (h === 3 ? .25 : .15)); t.st = 'mangia'; t.tt = 4.6 + t.ord.length * .8; this.e('felice', { i: t.i, h, p, combo: this.combo }); } } } }
      else if (t.st === 'mangia') { if ((t.tt -= dt) <= 0) { t.st = 'sporco'; t.tt = 0; this.e('esce', { i: t.i, g: t.g, ok: 1 }); } }
      else if (t.st === 'sporco') { t.tt += dt; if (t.tt > .5 && qui) this.pulisci(t); }
      if ((t.st === 'mano' || t.st === 'aspetta') && t.paz <= 0) { this.persi++; this.combo = 0; this.coda = this.coda.filter(q => q.i !== t.i); this.e('esce', { i: t.i, g: t.g, ok: 0 }); t.ord = []; t.g = null; t.st = 'libero'; t.st = 'pausa'; t.tt = 1.6; }
      if (t.st === 'pausa' && (t.tt -= dt) <= 0) t.st = 'libero'; }
    // Vladi sparecchia: va al tavolo sporco che aspetta da più tempo
    if (c.vladi) { if (!this.vl) { const L = this.tav.filter(t => t.st === 'sporco' && t.tt > 1.2).sort((a, b) => b.tt - a.tt); if (L[0]) { this.vl = { i: L[0].i, t: 2.2 }; this.e('vladi', { i: L[0].i }); } } else if ((this.vl.t -= dt) <= 0) { const t = this.tav[this.vl.i]; this.vl = null; if (t.st === 'sporco') this.pulisci(t, 1); } }
    // la cucina
    while (this.fuochi.length < c.fuochi && this.coda.length) { const q = this.coda.shift(); this.fuochi.push({ ...q, t: 0, T: MENU[q.k].t * (.9 + r() * .2) }); this.e('cuoce', { k: q.k }); }
    for (const f of [...this.fuochi]) { f.t += dt; if (f.t < f.T) continue; const s = [3, 2, 4, 1, 5, 0, 6].find(s => !this.passi[s]); if (s == null) continue; this.fuochi.splice(this.fuochi.indexOf(f), 1); this.passi[s] = { k: f.k, t: 0 }; this.e('pronto', { s, k: f.k }); }
    this.passi.forEach((q, s) => { if (!q) return; q.t += dt; const tanti = this.passi.filter(x => x && x.k === q.k).length; if (tanti > Math.max(0, this.serve(q.k))) { q.x = (q.x || 0) + dt; if (q.x > 5) { this.passi[s] = null; this.e('avanzo', { s, k: q.k }); } } else q.x = 0; });
    // prendere: al passo i piatti pronti, alla botte il vino, alla vetrina i dolci
    if (this.att <= 0 && this.mani.length < this.cap && pz < SALA.passo.fronte + 1.02 && Math.abs(px) < SALA.passo.x + .45) { let b = -1, bv = -1; this.passi.forEach((q, s) => { if (!q || this.serve(q.k) <= 0) return; const v = q.t + (this.tav.some(t => this.vuole(t, q.k) && this.mani.some(m => this.vuole(t, m.k))) ? 50 : 0); if (v > bv) { bv = v; b = s; } }); if (b >= 0) { const q = this.passi[b]; this.passi[b] = null; const m = { k: q.k, t: 0 }; this.mani.push(m); this.att = .17; this.e('prende', { k: q.k, s: b, da: 'passo', m }); } }
    let dove = null; for (const da of ['botte', 'dolci']) { const [x, z] = SALA[da]; if (Math.hypot(px - x, pz - z) < 1.42 && this.mani.length < this.cap) { const k = Object.keys(MENU).find(k => MENU[k].da === da && this.serve(k) > 0); if (k) { dove = da; if (this.dove !== da) { this.versa = 0; this.e('versa', { da, k }); } this.versa += dt; if (this.versa >= MENU[k].t) { this.versa = 0; const m = { k, t: 0 }; this.mani.push(m); this.att = Math.max(this.att, .1); this.e('prende', { k, da, m }); dove = null; } } } } this.dove = dove;
    // un piatto che non vuole più nessuno: se lo mangia la tartarughina
    { const n = {}; this.mani.forEach(m => { n[m.k] = (n[m.k] || 0) + 1; }); for (const m of [...this.mani]) { const v = this.tav.reduce((a, t) => a + (t.st === 'aspetta' ? t.ord.filter(o => !o.s && o.k === m.k).length : 0), 0); if (n[m.k] > v) { m.x = (m.x || 0) + dt; if (m.x > 1.6) { const j = this.mani.indexOf(m); this.mani.splice(j, 1); n[m.k]--; this.e('pancia', { k: m.k, m }); } } else m.x = 0; } }
    if (c.inf ? this.persi >= 3 : this.arr >= c.n && !this.fuori.length && this.tav.every(t => t.st === 'libero')) { this.fine = 1; this.e('fine'); }
  }
  pulisci(t, v = 0) { t.st = 'libero'; t.g = null; t.ord = []; this.e('mancia', { i: t.i, v }); }
  get quota() { return this.teor ? this.punti / this.teor : 0; }
  get soglie() { return soglie(Math.max(0, SERE.indexOf(this.c))); }
  get stelle() { return this.c.inf ? 0 : this.soglie.filter(s => this.quota >= s).length; }
}
// dalla porta alla sedia, girando attorno agli altri tavoli
export const PASSO = 2.7;
const VIE = [[[0, 3.9], [-.55, 2.2], [-1.62, 1.35]], [[0, 3.9], [0, 2.0]], [[0, 3.9], [.55, 2.2], [1.62, 1.35]], [[0, 3.9], [-.75, 1.95], [-2.2, 1.62]], [[0, 3.9], [.75, 1.95], [2.2, 1.62]]], strade = {};
// dove si ferma chi sta per saltare sulla sedia: davanti ai tavoli in fondo, dietro a quelli vicini alla porta
export const accanto = (i, lato) => { const [x, z] = SALA.tav[i]; return [x + lato * .80, z + (i > 2 ? -.42 : .54)]; };
export function strada(i, lato = SALA.tav[i][0] > 0 ? -1 : 1) { return strade[i + '/' + lato] ||= (() => { const P = [SALA.porta, ...VIE[i], accanto(i, lato)]; let l = 0; for (let j = 1; j < P.length; j++) l += Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]); return { P, l }; })(); }
