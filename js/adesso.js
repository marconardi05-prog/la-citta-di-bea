// Che cosa deve fare Bea adesso: la riga sotto il nome della missione, e il punto dove la freccia la porta. In città, dentro le case e nei negozi, sempre un passo alla volta.
import { con } from './nomi.js';
import { S } from './save.js';
import { VOCI, aperto } from './crescendo.js';
import { diChi, REPARTI } from './house.js';
import { casa } from './vicini.js';
import { MERCE } from './compra.js';
import * as SF from './sfide.js';
import { FARE, CORSO } from './sfidetesti.js';
import { siVende } from './banchetto.js';
import { RICETTE, quanti, mioGrado } from './ricette.js';
const hy = Math.hypot;
// ---------------------------------------------------------------- come si chiama un posto, e come si dice che ci si va
const NOMI = { b0: 'al Panificio', b1: 'all’Alimentari', b2: 'in Pasticceria', b3: 'da Caffè e Gelati', b4: 'dal Fioraio', b5: 'da Arredamenti', b6: 'al negozio di Musica', b7: 'in Boutique', b8: 'in Libreria', b9: 'in Officina',
  casa: 'a casa tua', dentro: 'a casa tua', bea: 'alla tua bancarella', martello: 'da Mastro Martello', cannocchiale: 'a un cannocchiale', giostra: 'alla giostra', cinema: 'al Cinema', museo: 'al Museo', ruota: 'alla ruota panoramica', barca: 'al pontile della barchetta',
  maldive: 'all’idrovolante', pesca: 'all’idrovolante', amo: 'all’idrovolante', baita: 'alla baita', bilbo: 'da Bilbò', slurp: 'da Slurp', chianti: 'al ristorante Al Chianti', kart: 'al Kartodromo', monte: 'al Monte Faloria', isola: 'all’isola di cioccolata', volante: 'alla pista di volo',
  louvre: 'al Palazzo degli Specchi', caro: 'al Porto delle Lanterne', lux: 'al Giardino delle Lucciole', arc: 'all’Arco delle Stelle', notre: 'all’Isola delle Campane', cafe: 'in Piazza del Dolce', mont: 'alla Collina delle Nuvole', tower: 'alla Torre dei Desideri',
  auto: 'alla tua macchina', arco: 'all’arco dei palloncini' };
const vic = v => /^v\d+$/.test(v || '') ? casa(+v.slice(1)).nome : null, risolvi = v => typeof v === 'function' ? v() : v;
export const vai = v => { v = risolvi(v); const n = vic(v); return n ? 'Vai a casa ' + con('di', n) : NOMI[v] ? 'Vai ' + NOMI[v] : ''; };
export const luogoDi = v => vic(v) ? 'a casa sua' : vai(v).slice(4); // «al Panificio», «a casa sua»: dopo il nome di qualcuno
// in quali stanze si è già arrivati
const DENTRO = { dentro: ['casa'], casa: ['casa'], maldive: ['maldive'], pesca: ['maldive'], amo: ['maldive'], cinema: ['cinema'], museo: ['museo'], baita: ['baita'], bilbo: ['bilbo'], slurp: ['slurp'], chianti: ['chianti'] };
const dentro = (g, v) => { const r = g.inside; return !!r && (r.chi === v || (DENTRO[v] || []).includes(r.id) || /^b\d$/.test(v) && /^k/.test(r.chi || '') && 'b' + diChi(+r.chi.slice(1)) === v); };
// ---------------------------------------------------------------- i tasti che ci sono intorno
const di = o => { try { return typeof o.label === 'function' ? o.label() : o.label; } catch { return ''; } }, su = o => { try { return !o.when || o.when(); } catch { return false; } };
const trova = (L, f) => L.find(o => { const l = di(o); return l && f(l) && su(o); });
// il punto della freccia; `via`: Bea è ancora troppo lontana perché il tasto si veda
const via = (g, p, o) => { if (p && o) p.via = hy(o.x - g.p.x, o.z - g.p.z) > (o.r || 1.2) + .2; return p; };
const punto = (g, o, h = 1.55) => o ? via(g, [o.vx ?? o.x, (o.y || 0) + h, o.vz ?? o.z], o) : null, lui = (g, r) => r.capo ? via(g, [r.capo.x, (r.capo.y || 0) + 2.15, r.capo.z], r.capo.t) : null;
// la porta per uscire da dove si è
const uscita = g => { const L = g.inside?.things || [], o = L.find(o => o.icon === 'porta' && /^(Esci|Torna)/.test(di(o) || '')) || L.find(o => /^(Esci|Torna)/.test(di(o) || '')); return punto(g, o, g.inside?.id === 'casa' ? 1.7 : .42); }; // nelle stanze l'uscita è lo zerbino davanti: la freccia ci sta bassa, se no sembra in mezzo al pavimento
// dall'isola si torna volando, da tutto il resto si esce dalla porta
const esciE = (g, v) => g.inside?.id === 'maldive' ? { t: 'Torna in città con l’idrovolante', p: punto(g, trova(g.inside.things, l => l.startsWith('Guida l')), 2.0), va: v, esci: 1 } : { t: 'Esci e ' + vai(v).replace(/^V/, 'v'), p: uscita(g), va: v, esci: 1 };
// un tasto detto fra virgolette nella riga: la freccia va lì, se c'è
const daVirgolette = (g, t, c) => { const m = /«(.+?)»/.exec(t || ''); if (!m) return null; const w = m[1], L = g.inside ? g.inside.things : g.things.filter(o => hy(o.x - (c || g.p).x, o.z - (c || g.p).z) < 16); let b = null, d = 1e9; for (const o of L) { const l = di(o); if (!l || l !== w && !(l.startsWith(w + ' ') && /^ (·|\d)/.test(l.slice(w.length))) || !su(o)) continue; const q = hy(o.x - g.p.x, o.z - g.p.z); if (q < d) { d = q; b = o; } } return punto(g, b); };
// i piatti si comprano nei negozi: se non ha niente da cucinare, prima si va a prenderne uno (il più facile)
const haPiatti = () => Object.values(RICETTE).some(R => R.g <= mioGrado() && quanti(R.id) > 0);
const spesa = g => { const R = Object.values(RICETTE).filter(R => R.p && R.g <= mioGrado()).sort((a, b) => a.p - b.p)[0]; return S.pts < R.p ? { t: `Ti mancano ${R.p - S.pts} stelline per un piatto`, manca: R.p - S.pts } : verso(g, 'k' + R.b, () => ({ t: 'Compra un piatto da cucinare: tocca «Cosa vendi?»', p: daVirgolette(g, '«Cosa vendi?»') })); };
// davanti alla porta giusta si dice il tasto per entrare
const allaPorta = (g, c) => { const o = g.things.filter(o => su(o) && di(o) && o.icon !== 'panca' && hy(o.x - c.x, o.z - c.z) < 12 && (/^(Entra|Bussa|Da[l ]|Vola|Guida l’idro)/.test(di(o)) || o.icon === 'porta')).sort((a, b) => hy(a.x - c.x, a.z - c.z) - hy(b.x - c.x, b.z - c.z))[0]; return o ? { t: `Tocca «${di(o)}»`, p: punto(g, o, 2.0) } : null; };
const vicina = (g, v) => { const c = g.missioni.dove(v); return c && hy(c.x - g.p.x, c.z - g.p.z) < 11 ? c : null; };
// si va da chi ha chiesto (o da chi aspetta): fuori la porta, dentro il reparto giusto, poi la persona
function verso(g, c, fine) {
  const r = g.inside, v = SF.dovSta(c); if (r?.chi === c) return fine(r);
  if (!r) { const q = vicina(g, v); return q && allaPorta(g, q) || { t: vai(v), va: v }; } if (c[0] === 'k' && dentro(g, v)) { const o = trova(r.things, l => l === REPARTI[+c.slice(1)]); return o ? { t: `Entra in «${REPARTI[+c.slice(1)]}»`, p: punto(g, o, 1.7) } : { t: 'Torna nell’altra sala', p: uscita(g) }; }
  return esciE(g, v);
}
const daLui = (g, c) => r => ({ t: c[0] === 'v' ? di(r.capo?.t) || 'Parla ' + con('con', SF.nome(c)) : `Vai ${con('da', SF.nome(c))}, al banco`, p: lui(g, r) });
// dove si compra una cosa da portare: il banco che la vende
const banco = id => { return MERCE.findIndex((L, i) => i < 16 && L.some(a => a.id === id || a.k === id)); };
// ---------------------------------------------------------------- una sfida accettata
function sfida(g, x) {
  const d = SF.def(x.c, x.i), r = g.inside, n = d.n || 1; if (x.ok) return { t: 'Fatto!' };
  if (d.a) { const t = SF.consegnaA(d), v = SF.dovSta(d.a); if (!r && d.a[0] === 'v' && !aperto(d.a)) { const o = trova(g.things, l => l === t); if (o && hy(o.x - g.p.x, o.z - g.p.z) < 9) return { t: `Tocca «${t}»`, p: punto(g, o, 2.0) }; return { t: vai(v), va: v }; } return verso(g, d.a, r => ({ t: `Tocca «${t}»`, p: lui(g, r) })); }
  if (d.ch) { const [id, che] = d.ch; if (SF.ce(id)) return verso(g, x.c, r => ({ t: `Tocca «Consegna ${che}»`, p: lui(g, r) }));
    if (d.va === 'pesca') return qui(g, 'pesca', id === 'pesce3' ? 'Pesca un Limoncino: tocca «Pesca»' : S.own.some(k => k.startsWith('canna:')) ? 'Canna in mano, dallo zainetto, e avvicinati all’acqua' : 'Tocca «Pesca», in fondo al pontile'); const k = banco(id), q = k >= 0 ? 'k' + k : null; return q ? verso(g, q, r => ({ t: `Compra ${che}: tocca «Cosa vendi?»`, p: daVirgolette(g, '«Cosa vendi?»') })) : qui(g, d.va, `Compra ${che}: tocca «Cosa vendi?»`); }
  if (d.banco) return verso(g, x.c, r => { const o = r.things.find(o => o.gioco === d.banco.g); return { t: o ? `Tocca «${di(o)}»` : daLui(g, x.c)(r).t, p: punto(g, o) || daLui(g, x.c)(r).p }; });
  return verso(g, x.c, r => { for (const q of [].concat(FARE[d.ev] || (r.fai?.t ? di(r.fai.t) : []))) { if (/ /.test(q) && q.startsWith('=')) return { t: q.slice(1), p: typeof r.punti?.[d.ev] === 'function' ? r.punti[d.ev]() : r.punti?.[d.ev] || null }; const o = trova(r.things, l => l === q || l.startsWith(q + ' ')); if (o) return { t: `Tocca «${di(o)}»`, p: punto(g, o) }; } return { t: d.t, p: null }; });
}
// arrivati nel posto, che cosa si fa
function qui(g, v, t) {
  v = risolvi(v); if (typeof t === 'function') t = t(); const r = g.inside; if (Array.isArray(t)) t = t.find(q => daVirgolette(g, q)) || t[t.length - 1]; if (!v || v === 'tarta' || v === 'quaderno') return { t }; const D = DENTRO[v];
  if (r) { if (dentro(g, v)) return { t, p: daVirgolette(g, t) }; return esciE(g, v); }
  const c = g.missioni.dove(v); if (!c) return { t }; const vicino = hy(c.x - g.p.x, c.z - g.p.z) < 11; if (!vicino) return { t: vai(v), va: v }; const p = daVirgolette(g, t, c); if (p) return { t, p };
  return (D || /^[bv]\d/.test(v)) && allaPorta(g, c) || { t, va: v };
}
// ---------------------------------------------------------------- { t: la riga, p: dove punta la freccia (o niente), va: il posto se è lontano, manca: quante stelline mancano }
const visto = (g, t) => { const n = daVirgo(t); if (n) for (const b of (g.ui.pul || new Map()).values()) if (b.classList.contains('on') && b.textContent.trim().startsWith(n)) return 1; return 0; }, daVirgo = t => /«(.+?)»/.exec(t)?.[1];
export function adesso(g, m, costo) { /* un gioco in corso nella stanza: la riga dice a che punto è, o tace se c'è già il suo contatore */ if (g.inside && m.sf) { if (g.ui.co) return { t: '' }; if (g.inside.chi === m.sf.c) { const ev = SF.def(m.sf.c, m.sf.i).ev, q = g.inside.passi?.[ev]?.(); if (q) return q; const e = CORSO[ev]; if (e && !m.sf.ok && (g.ride || g.act)) return { t: e }; } } const q = passo(g, m, costo); if (q.p?.via && /^Tocca «/.test(q.t) && !visto(g, q.t)) q.t = 'Segui la freccia e t' + q.t.slice(1); return q; }
function passo(g, m, costo) {
  if (m.sf) return sfida(g, m.sf); if (m.chi) return verso(g, m.chi, daLui(g, m.chi));
  if (costo) { if (S.pts < costo) return { t: `Ti mancano ${costo - S.pts} stelline`, manca: costo - S.pts }; if (m.fase) return qui(g, 'martello', 'Tocca «Parla con Mastro Martello»'); const t = `${VOCI[m.apri].k === 'vicini' ? 'Fai amicizia' : VOCI[m.apri].n} · ${VOCI[m.apri].p}`, r = qui(g, m.apri, `Tocca «${t}»`); /* davanti a una cosa chiusa il tasto è il suo lucchetto col prezzo, mai «Entra» o «Bussa» */ if (!r.va) r.t = `Tocca «${t}»`; return r; }
  // alla bancarella si va con qualcosa da vendere: se nello zainetto non c'è niente, prima si cucina
  if (m.va === 'bea' && !(S.merce || []).some(siVende)) { if (m.ev === 'vende' && S.banco?.L?.length) return { t: 'Matteo sta vendendo le tue cose', va: 'bea' }; return !haPiatti() ? spesa(g) : qui(g, 'dentro', 'Prepara qualcosa da vendere: tocca «Cucina»'); }
  // in macchina: prima si sale, poi si va
  if (m.guida && !g.act) { if (g.inside) return { ...esciE(g, 'auto'), ...g.inside.id === 'maldive' ? {} : { t: 'Esci e vai alla tua macchina' } }; if (!g.ride?.auto) { if (g.ride) return { t: m.d }; const c = g.missioni.dove('auto'), o = c && hy(c.x - g.p.x, c.z - g.p.z) < 9 && trova(g.things, l => l.startsWith('Sali: ')); return o ? { t: `Tocca «${di(o)}»`, p: punto(g, o, 1.9) } : { t: vai('auto'), va: 'auto' }; }
    const c = m.va && g.missioni.dove(m.va), k = /«(.+?)»/.exec(m.ora || '')?.[1], T = g.auto?.altro?.(); if (!c) return { t: m.d }; if (T && k && di(T).startsWith(k)) return { t: `Tocca «${di(T)}»`, p: [c.x, c.y, c.z] }; return { t: vai(m.va), va: m.va }; }
  if ((g.ride || g.act) && !g.inside?.chi) return { t: m.d }; if (m.ev === 'cucina' && !haPiatti()) return spesa(g); return qui(g, m.va, m.ora || m.d);
}
