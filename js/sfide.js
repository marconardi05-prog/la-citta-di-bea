// Le sfide: chi abita e chi lavora in città chiede una mano a Bea. Due parole, si gioca, si guadagna. Finita una, più tardi ne arriva un'altra.
import { con, Con } from './nomi.js';
import { S, save } from './save.js';
import { CASE as TC, CONSEGNE, ANCORA, BANCHI, NOMI } from './sfidetesti.js';
import { CASE, casa, amicizia } from './vicini.js';
import { aperto } from './crescendo.js';
import { diChi } from './house.js';
import { io } from './voltobea.js';
import { IC } from './ui.js';
import { sfx } from './audio.js';
import { consegna } from './dono.js';
import { OGGETTI, forma, nomeDi } from './sfideoggetti.js';
import { Geo } from './core.js';
import { puo, prossimo, sfidaLavoro, finita } from './lavori.js';
const { min, max, random, floor } = Math;
const RIPOSO = 600, SCADE = 900, INCASA = 1, INNEGOZIO = 1; // secondi di gioco, e quante sfide aspettano insieme
// s: secondi giocati · f: quelle scritte già fatte · n: quante altre · r: fino a quando riposa chi l'ha appena data · o: quelle che aspettano · a: quelle accettate
const num = c => +c.slice(1), inCasa = c => c[0] === 'v', esiste = o => (inCasa(o.c) ? TC : { ...BANCHI, ...CONSEGNE })[num(o.c)];
let vista0 = null; // un salvataggio può avere in mano la sfida di un gioco che non c'è più: si lascia andare
export const sf = () => { const F = S.sf ||= { s: 0, f: {}, n: {}, r: {}, o: [], a: [] }; if (F !== vista0) { vista0 = F; F.o = F.o.filter(esiste); F.a = F.a.filter(esiste); } return F; };
export const nome = c => inCasa(c) ? casa(num(c)).nome : NOMI[num(c)] || '';
export const dovSta = c => inCasa(c) ? c : 'b' + diChi(num(c));
// ---------------------------------------------------------------- com'è fatta la sfida numero i di qualcuno
export function def(c, i) {
  const k = num(c), L = inCasa(c) ? TC[k] : CONSEGNE[k];
  if (i >= 200) return sfidaLavoro(k, i - 200); // una stanza da arredare
  if (L) { if (i < 100) return L[i]; const A = ANCORA[k]; if (!A) return L[(i - 100) % L.length]; const [t, ev, se, n, p] = A[(i - 100) % A.length]; return { t, ev, se: se || null, n, p, via: L.find(q => q.ev === ev)?.via }; }
  const B = BANCHI[k], m = B.L.length, l = i < m ? i : max(0, m - 3) + i * 5 % min(3, m), n = B.L[l]; return { banco: B, t: B.t(n), meta: n, l, p: [10, 20, 20, 24, 28, 32][min(l, 5)] + (m === 1 ? 10 : 0), d: B.d[i], f: B.f[i] };
}
function prossima(c) { const F = sf(), k = num(c); if (inCasa(c) && F.alt && puo(k)) return 200 + prossimo(k); /* una volta una sfida, una volta una stanza da arredare */ const L = inCasa(c) ? TC[k] : CONSEGNE[k]; if (!L) return S.ord?.[BANCHI[k].g] || 0; const fa = F.f[c] || [], i = L.findIndex((q, i) => !fa.includes(i) && (!q.se0 || aperto(q.se0))); return i >= 0 ? i : 100 + (F.n[c] || 0); }
// ---------------------------------------------------------------- chi ne ha una adesso: poche alla volta, e dopo un po' cambiano da sole
const TUTTI = [...Object.keys(BANCHI), ...Object.keys(CONSEGNE)].map(k => 'k' + k);
const quante = c => inCasa(c) || CONSEGNE[num(c)] ? (sf().f[c] || []).length + (sf().n[c] || 0) : S.ord?.[BANCHI[num(c)].g] || 0;
export function rinnova() {
  const F = sf(), n0 = F.o.length; F.o = F.o.filter(o => { if (o.t > F.s && (!inCasa(o.c) || aperto(o.c))) return true; F.r[o.c] = F.s + RIPOSO / 2; return false; }); let ca = 0, ne = 0; F.o = F.o.filter(o => inCasa(o.c) ? ca++ < INCASA : ne++ < INNEGOZIO); let nuove = n0 !== F.o.length;
  const riempi = (L, q) => { let h = F.o.filter(o => L.includes(o.c)).length; if (h >= q) return; const V = L.filter(c => !F.o.some(o => o.c === c) && !F.a.some(a => a.c === c) && !(F.r[c] > F.s)).map(c => [quante(c) * 1.5 + random() * 2 - (c === 'k0' && !quante(c) ? 9 : 0), c]).sort((a, b) => a[0] - b[0]); for (const [, c] of V) { if (h >= q) break; if (F.o.some(o => dovSta(o.c) === dovSta(c))) continue; /* due nello stesso negozio no */ h++; F.o.push({ c, i: prossima(c), t: F.s + SCADE * (.7 + random() * .6) }); if (inCasa(c)) F.alt = F.alt ? 0 : 1; nuove = true; } };
  riempi(Object.keys(TC).filter(j => CASE[j] && aperto('v' + j)).map(j => 'v' + j), INCASA); riempi(TUTTI, INNEGOZIO); return nuove;
}
// ---------------------------------------------------------------- quella che Bea sta facendo, come la vede il quaderno
let voci = () => []; // le cose nello zainetto: arrivano quando il gioco è partito, così questo file non gira in tondo con i minigiochi
const cerca = id => voci().find(v => v.id === id || v.gen === 'pesce' && (id === 'pesce' || id === 'pesce' + v.m.i));
const vista = x => { const d = def(x.c, x.i); return { sf: x, id: x.c + ':' + x.i, t: d.t, d: Con('per', nome(x.c)) + '.', per: nome(x.c), di: dovSta(x.c), ic: d.a || d.ch ? 'dono' : 'stella', p: d.p, n: d.n || 1, q: x.q || 0, va: x.ok ? dovSta(x.c) : d.a ? dovSta(d.a) : d.ch && !cerca(d.ch[0]) ? d.va : dovSta(x.c) }; };
export const ce = id => !!cerca(id), consegnaA = d => 'Consegna ' + nomeDi(d.o); // c'è già nello zainetto? · le parole sul tasto della consegna
export const missione = () => { const x = sf().a[0]; return x ? vista(x) : null; };
export const accettate = () => sf().a.map(vista);
export const inAttesa = () => sf().o.map(o => { const d = def(o.c, o.i); return { c: o.c, t: d.t, p: d.p, chi: nome(o.c), va: dovSta(o.c) }; });
export const segui = x => { const A = sf().a; A.splice(A.indexOf(x), 1); A.unshift(x); save(); };
// ---------------------------------------------------------------- il minigioco di un negozio: che cosa serve per vincere la sfida
export function sfidaDi(id) {
  const x = sf().a.find(x => !inCasa(x.c) && BANCHI[num(x.c)]?.g === id && !x.ok); if (!x) return null; const d = def(x.c, x.i), B = d.banco;
  return { t: d.t, chi: nome(x.c), premio: d.p, meta: d.meta, u: B.u, vel: 1 + min(.35, d.l * .05), fatta: (k, r, p) => r.vinto !== false && (B.u === 'vinto' ? true : B.u === 'fatti' ? (k.fatti || 0) >= d.meta : B.m ? p <= d.meta : p >= d.meta), vinta() { x.ok = 1; save(true); } };
}
// quello che uno dice prima o dopo un gioco si sente una volta sola; mentre c'è una sua sfida in corso parla la sfida
export function unaVolta(a, c = a.chiave) {
  const dici = a.dici.bind(a); a.dici = (L, opts, done) => {
    if (opts) return dici(L, opts, done); const T0 = (Array.isArray(L) ? L : [L]).map(q => Array.isArray(q) ? q[1] : q).join(' '); let h = 5381; for (let i = 0; i < T0.length; i++) h = Math.imul(h, 33) ^ T0.charCodeAt(i); const k = 'd' + (h >>> 0).toString(36), D = S.dette ||= {}, muto = sf().a.some(x => x.c === (c || a.g.inside?.chi));
    if (done && (muto || D[k])) return done(); if (muto) return; if (!done && D[k]) return; D[k] = 1; save(); dici(L, opts, done);
  };
}
export function setup(g) {
  const ui = g.ui, W = g.W, mo = W.motore; let t = 0, fermo = 0, chiude = 0; import('./roba.js').then(m => { voci = m.voci; });
  // ---------------------------------------------------------------- il tasto davanti a chi abita o lavora qui: c'è solo quando serve
  g.tastoSfida = c => {
    const F = sf(); if (chiude) return null; const x = F.a.find(x => def(x.c, x.i).a === c); if (x) return { t: consegnaA(def(x.c, x.i)), fa: (r, a) => passa(r, a, x, def(x.c, x.i)) };
    const y = F.a.find(x => x.c === c && def(c, x.i).ch), v = y && cerca(def(c, y.i).ch[0]); if (v) return { t: 'Consegna ' + def(c, y.i).ch[1], fa: (r, a) => dallo(r, a, y, def(c, y.i), v) };
    const z = F.a.find(x => x.c === c && !x.ok), zb = z && def(c, z.i); if (zb?.banco) return { t: zb.t, fa: () => g.giochi?.[zb.banco.g]?.() }; // già accettata e non ancora vinta: si riprova da qui
    const o = F.o.find(o => o.c === c); return o ? { t: BANCHI[num(c)] && !inCasa(c) ? def(c, o.i).t : 'Parla ' + con('con', nome(c)), parla: 1, fa: (r, a) => accetta(r, a, o) } : null;
  };
  // se chi abita qui sta per chiedere proprio quella cosa, il suo tasto basta: non se ne mostrano due uguali
  g.sfidaAperta = ev => sf().a.some(x => !x.ok && def(x.c, x.i).ev === ev);
  g.sfidaCasa = c => { const o = sf().o.find(o => o.c === c); return !!o && def(c, o.i).via === 'fai'; };
  // due parole, poi si comincia
  function accetta(r, a, o) {
    const F = sf(), d = def(o.c, o.i), L = (d.d || []).map(q => q[0] === '*' ? [io(), q.slice(1)] : [a.chi, q]);
    const via = () => { F.o = F.o.filter(q => q !== o); F.a.unshift({ c: o.c, i: o.i, q: 0 }); save(true); g.aggMissione?.(1); g.emit('segnali'); if (d.banco) setTimeout(() => g.giochi?.[d.banco.g]?.(), 80); else if (d.via === 'fai') r.fai?.fn(); else if (d.lav) g.lavori.comincia(num(o.c), o.i - 200); };
    a.voce?.(); a.salto = 1; L.length ? ui.talk(L, null, via, { salta: 1 }) : via();
  }
  const passa = (r, a, x, d) => consegna(g, r, a, G => forma(G, d.o), OGGETTI[d.o]?.lungo || .32, via => ui.talk([[a.chi, d.r]], null, () => { via(); premia(x, a); }));
  function dallo(r, a, x, d, v) { const m = v.m; v.togli(m); save(); consegna(g, r, a, v.f, v.gen === 'pesce' ? .36 : .30, via => ui.talk([[a.chi, d.f]], null, () => { via(); premia(x, a); })); }
  // se la casa è ancora chiusa, chi aspetta qualcosa apre e lo prende sulla porta
  g.sullaPorta = c => { const x = sf().a.find(x => def(x.c, x.i).a === c); return x && !aperto(c) ? { t: consegnaA(def(x.c, x.i)), fa: chi => ui.talk([[chi, def(x.c, x.i).r]], null, () => premia(x, null)) } : null; };
  // ---------------------------------------------------------------- quando è fatta
  function premia(x, a) {
    const F = sf(), d = def(x.c, x.i), c = x.c; F.a = F.a.filter(q => q !== x); if (d.banco) (S.ord ||= {})[d.banco.g] = (S.ord[d.banco.g] || 0) + 1; else if (d.lav) finita(num(c)); else if (x.i < 100) (F.f[c] ||= []).push(x.i); else F.n[c] = (F.n[c] || 0) + 1;
    F.r[c] = F.s + RIPOSO * (.8 + random() * .5); S.n.sfide = (S.n.sfide || 0) + 1; for (const q of [c, d.a]) if (q && inCasa(q)) { if (a && g.inside?.chi === q) g.inside.sale?.(); else amicizia(num(q)); } if (a) { a.salto = 1; g.inside?.cuori?.(); } sfx.heart(); g.hero.joy = 2; g.pet.joy = 1.6;
    const p = a || g.p; g.gain(d.p, p.x, (p.y || 0) + 1.4, p.z + (a ? .4 : 0)); rinnova(); save(true); g.missioneFatta?.(d.t, d.p); g.emit('sfida', x.c); g.emit('segnali');
  }
  g.on2((k, v) => { let su = 0; for (const x of sf().a) { const d = def(x.c, x.i); if (x.ok || !d.ev || d.ev !== k || d.se && !d.se(v)) continue; x.q = (x.q || 0) + 1; if (x.q >= (d.n || 1)) x.ok = 1; su = 1; } if (su) { save(); g.aggMissione?.(); } });
  g.ups.push(dt => {
    sf().s += dt; if ((t -= dt) > 0) return; t = .3; if (rinnova()) g.emit('segnali'); posa();
    const x = sf().a.find(x => x.ok); if (!x || chiude || !g.libera?.() || document.body.classList.contains('inizio')) { fermo = 0; return; } if (++fermo < 3) return; fermo = 0;
    const d = def(x.c, x.i), a = g.inside?.chi === x.c ? g.inside.capo : null; if (a && d.f) { chiude = 1; a.salto = 1; g.head = Math.atan2(a.x - g.p.x, a.z - g.p.z); ui.talk([[a.chi, d.f]], null, () => { chiude = 0; premia(x, a); }); } else premia(x, a);
  });
  // ---------------------------------------------------------------- un fumetto sopra la porta di chi aspetta Bea
  const geo = (() => { const G = new Geo(), c = '#fffaf2'; G.lit(1, () => { G.at(0, 0, 0, 0, [1, .78, .34]); G.ball(0, 0, 0, .34, c, 18); G.up(); G.at(-.13, -.24, 0, 0, [1, 1, .42], 0, -.45); G.lathe(0, -.17, 0, [[.004, 0], [.10, .19]], c, 10); G.up(); }); G.lit(1, () => { for (let i = -1; i < 2; i++) for (const s of [-1, 1]) G.ball(i * .145, .005, s * .104, .050, '#ff6f91', 9); }); return G.build(); })();
  const SEGNI = new Map(); const porta = v => inCasa(v) ? CASE[num(v)] : W.doors.find(d => d.spec?.shop != null && d.spec.neg === +v.slice(1));
  function posa() { const su = new Set(sf().o.map(o => dovSta(o.c))); for (const v of su) if (!SEGNI.has(v)) { const d = porta(v); if (!d) continue; const m = mo.mobile(geo, 'both', g.world), bot = v[0] === 'b', h = (d.h || 1.9) + (bot ? .34 : 1.05), a = bot ? .8 : .55; /* nelle botteghe sta fra la porta e l'insegna, più piccolo: il nome del negozio si legge sempre */ m.position.set(d.x + Math.sin(d.ry) * a, d.y + h, d.z + Math.cos(d.ry) * a); SEGNI.set(v, { m, y: d.y + h, ry: d.ry, k: 0, on: 0, g: bot ? .62 : 1 }); mo.pr = 0; mo.P.x = 1e9; } for (const [v, q] of SEGNI) q.on = su.has(v) ? 1 : 0; }
  W.upd.push((dt, t) => { for (const q of SEGNI.values()) { q.k += (q.on - q.k) * min(1, dt * 5); q.m.visible = q.k > .02; if (!q.m.visible) continue; q.m.scale.setScalar(q.k * q.g); q.m.position.y = q.y + Math.sin(t * 1.8 + q.ry * 3) * .07; q.m.rotation.y = q.ry + Math.sin(t * .9 + q.ry) * .35; } });
  (g.segnali ||= []).push(() => { const V = new Map(); for (const o of sf().o) { const v = dovSta(o.c), d = porta(v); if (d && !V.has(v)) { const q = def(o.c, o.i); V.set(v, { x: d.x, z: d.z, c: '#ff8a2a', r: 6, v, chi: nome(o.c), n: q.t, premio: q.p }); } } return [...V.values()]; });
  rinnova();
}
