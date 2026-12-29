// La cucina di casa: il ricettario, poi un gesto dopo l'altro sul piano di lavoro, e il piatto finito così come lo ha fatto lei.
// Le ricette stanno in ricette.js, i gesti in gesti.js, il piano di lavoro in banco.js.
import { clamp, lerp, ss } from './core.js';
import { S, save } from './save.js';
import { sfx, seq } from './audio.js';
import { IC, el } from './ui.js';
import { cesto, metti, cista } from './merce.js';
import { RICETTE, GRADO, NOMEG, TANTE, sa, mancano, quanti, usa, reparto, nomeIng, bottegaDi, vale, nome, prezzo, siDecora } from './ricette.js';
import { DIF, voto, peggio } from './difetti.js';
import { banco, intera, fotina } from './banco.js';
import { piatto } from './piattibea.js';
import { sbuffi } from './slurpcibi.js';
import { inCasa, inMondo, CASA } from './villa.js';
import { CAT } from './catalogo.js';
import { PIANO } from './interno.js';
import { stanzaIn } from './pianta.js';
const { sin, max, min, random, round, floor, hypot } = Math, exp = (k, dt) => 1 - Math.exp(-k * dt);
const stelle = q => '<em class="cusl">' + [1, 2, 3].map(i => `<i class="${i <= q ? 'si' : ''}">${IC.stella}</i>`).join('') + '</em>';
export const ritrattoR = (g, k, px = 220) => fotina(g, 'ric:' + k + px, G => piatto(G, { r: k, i: 0, ...(k === 'biscotti' ? { c: '#ff9fc4' } : {}) }), px);
const ICO = { pesce: G => intera(G, 'p:0') }, icona = (g, k, px = 96) => fotina(g, 'ing:' + k + px, ICO[k] || (G => intera(G, k)), px);
// ---------------------------------------------------------------- il ricettario: prima quello che si può fare adesso
function ricettario(g, gr, parti, con) {
  const box = el('div', 'ricb'), P = g.ui.panel(con ? 'Ricette con: ' + nomeIng(con) : 'Che cosa cuciniamo?', box, { cls: 'ricp', wide: 1 }), L = Object.values(RICETTE).filter(R => !con || R.ing.includes(con)), peso = R => !sa(R.id) ? 300 + R.g * 20 + (R.g > gr ? 100 : 0) : R.g > gr ? 200 : mancano(R.id).length ? 100 + mancano(R.id).length : 0;
  const lista = () => { box.replaceChildren(); const w = el('div', 'apgr ricg'), Q = L.map((R, i) => [peso(R), i, R]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]); let i = 0; box.append(w); const dai = () => { if (!w.isConnected && i) return; const t = performance.now(); while (i < Q.length && (i < 4 || performance.now() - t < 8)) w.append(carta(Q[i++])); if (i < Q.length) requestAnimationFrame(dai); }; dai(); };
  function carta(R) {
    const so = sa(R.id), man = mancano(R.id), alta = R.g > gr, b = el('button', 'apvo ricc' + (so && !man.length && !alta ? ' pron' : '') + (so ? '' : ' chiu')), f = el('div', 'apfo mag'), n = el('b'), s = el('span', 'rici'); f.append(ritrattoR(g, R.id)); n.textContent = R.n; b.append(f, n, s);
    if (!so) s.innerHTML = IC.stella + R.p; else if (alta) { s.className = 'rica'; s.textContent = 'Serve un’altra cucina'; } else for (const k of R.ing) if (k !== 'acqua') { const q = el('i', quanti(k) ? '' : 'no'); q.title = nomeIng(k); q.append(icona(g, k)); s.append(q); }
    if (S.ric?.[R.id]) f.append(el('em', 'rics', stelle(S.ric[R.id]))); b.onclick = () => { if (so && !man.length && !alta) { P.off(); return parti(R.id); } sfx.pop(); scheda(R, so, man, alta); }; return b;
  }
  // che cosa manca e dove si compra: un tasto solo porta lì
  function scheda(R, so, man, alta) {
    const c = el('div', 'rics2'), f = el('div', 'apfo mag'), t = el('div', 'aptx'); f.append(ritrattoR(g, R.id, 300)); t.append(el('h2', '', R.n)); let va = null, dove = ''; if (!so) { const b = bottegaDi(R.b); va = b.v; dove = b.n; t.append(el('p', '', R.d), el('p', 'ricv', `<span>La vende ${b.n}</span><b>${IC.stella}${R.p}</b>`)); } else if (alta) { const b = bottegaDi(17); va = b.v; dove = b.n; t.append(el('p', '', `Si prepara con ${NOMEG[R.g][0].toLowerCase() + NOMEG[R.g].slice(1)}, in vendita da ${b.n}.`)); } else { const w = el('div', 'ricm'); for (const k of man) { const q = el('div', 'ricq'), b = k === 'pesce' ? null : bottegaDi(reparto(k)); q.append(icona(g, k), el('b', '', nomeIng(k)), el('span', '', b ? `${b.n} · ${IC.stella}${prezzo(k)}` : 'Si pesca alle Maldive')); w.append(q); if (!va) { va = b ? b.v : 'maldive'; dove = b ? b.n : 'Maldive'; } } t.append(el('p', '', man.length > 1 ? 'Mancano:' : 'Manca:'), w); }
    const r = el('div', 'ricr'), a = el('button', 'bt lieve', 'Indietro', () => { sfx.tick(); lista(); }), b = el('button', 'bt', 'Portami lì', () => { P.off(); setTimeout(() => va === 'maldive' ? g.portaA?.('maldive') : g.vaiA(va), 90); }); b.setAttribute('aria-label', 'Portami: ' + dove); r.append(a); if (va !== 'maldive' || g.portaA) r.append(b); t.append(r); c.append(f, t); box.replaceChildren(c); P.body.scrollTop = 0;
  }
  lista(); return P;
}
// ---------------------------------------------------------------- si cucina
export function cucina(g, r, q) { if (g.ride || g.cine || g.act) return; const gr = GRADO[q.n] || 1; return ricettario(g, gr, k => parti(g, r, q, gr, k)); }
// dallo zainetto: con la cosa scelta si va ai fornelli di casa, da dovunque sia
export function cucinaCon(g, k) {
  const M = g.mobilia; if (!M) return; const L = M.L.filter(o => !o.vivo && CAT[o.id]?.az === 'cucina'); if (!L.length) return g.ui.toast('Prima metti in casa la cucina', 'gnam', 2600);
  const qui = () => M.casa && g.inside === M.casa, via = () => { const [px, pz] = inCasa(g.p.x, g.p.z), o = L.map(o => [hypot(o.x - px, o.z - pz) + (((o.p || 0) === (g.p.y > 1.4 ? 1 : 0)) ? 0 : 20), o]).sort((a, b) => a[0] - b[0])[0][1], [x, z] = inMondo(o.x, o.z), q = { n: o.id, x, z, ry: CASA.ry + o.ry, v: o.v, y: PIANO[o.p || 0], h: o.y || 0, px: g.p.x, pz: g.p.z, o }, gr = GRADO[o.id] || 1; ricettario(g, gr, id => parti(g, M.casa, q, gr, id), k); };
  if (qui()) return via(); if (g.inside?.id === 'maldive') return g.tornaDalMare('casa'); const c = g.casaBea(); let n = 0; const aspetta = () => { if (qui() && !g.busy && !g.modal && !g.cine) return via(); if (n++ < 60) setTimeout(aspetta, 150); };
  return g.viaggia({ x: c.x, z: c.z, ry: c.ry, poi: () => { c.poi(); setTimeout(aspetta, 500); } });
}
export function parti(g, r, q, gr, id) {
  const R = RICETTE[id], D = { r: id }, mob = g.mobilia; let k = 0, finito = 0, K = null; const pn = (q.y || 0) > 1.4 ? 1 : 0, via = () => { if (!K) return; const x = K; K = null; x.chiudi(); if (!finito) save(); };
  K = banco(g, r, q, gr, { via, stanza: (x, z) => !!stanzaIn(mob.f, pn, ...inCasa(x, z), 0) }); K.D = D; const X = K;
  const poi = () => { if (K !== X) return; if (k < R.passi.length) X.gesto(R.passi[k++]); else fine(); }; X.fine = poi; setTimeout(() => poi(null), 420);
  // ---- il piatto finito: intero, davanti a lei, con il fumo e le stelle
  function fine() {
    finito = 1; const vo = voto(D, siDecora(id)), qu = vo.q, male = peggio(D); for (const i of R.ing) usa(i); for (const u of new Set((D.dec || []).map(e => ({ zuccherini: 'zuccherini', fragola: 'fragola', panna: 'panna', miele: 'miele', limone: 'limoni', erbette: 'erbette', pomodoro: 'pomodori', formaggio: 'formaggio', cioccolato: 'cioccolato' })[e[0]]).filter(Boolean))) usa(u);
    if (X.pesce) { const C = cesto(), j = C.indexOf(X.pesce); D.vp = X.pesce.v; if (j >= 0) C.splice(j, 1); } const n = nome(D), v = vale(D, qu), C0 = S.ric ||= {}, nuova = qu > 1 && !(C0[id] > 1), O = { t: 'piatto', ...D, n, q: qu, a: vo.a, g: vo.g, v }; delete O.vp; delete O.sa; if (qu) S.ric[id] = max(S.ric[id] || 0, qu); S.n.cucinati = (S.n.cucinati || 0) + 1; save(); g.emit('cucina', id);
    X.gesto(() => {
      const o = X.mk(G => piatto(G, D)), fumo = sbuffi(g, X.st, [[-.04, .16, 0, .5], [.05, .15, .02, .6], [0, .17, -.04, .5]], 4), caldo = !/^(macedonia|panino|frullato|luna|torta|tortona|castello|galassia|crostata)$/.test(id); fumo.visible = caldo; X.mira(.10, .80); X.ma.x = X.por ? 0 : .24; X.dici(''); if (qu > 1) { X.gioia(2.4); seq(nuova ? [67, 71, 74, 79, 83, 86] : [67, 72, 76, 79], .09, .18); X.scint(0, .22, 0, qu > 2 ? 26 : 12, ['#ffd76a', '#ffffff', '#ffb3cf', '#a8e6ff']); } else { X.triste(qu ? 1.6 : 4); seq(qu ? [67, 65, 64] : [60, 57, 53], .14, .14); } let mangia = 0, morsi = 0; if (nuova) g.gain(3, g.p.x, g.p.y + 1.2, g.p.z);
      const C = el('div', 'pesk on cuk'), W = el('div', 'pesr'); C.append(el('b', '', n), el('div', 'cuvo', `<span>Aspetto</span>${stelle(vo.a)}<span>Gusto</span>${stelle(vo.g)}`)); if (nuova) C.append(el('span', 'cunu', `<em>Ricetta ${Object.values(S.ric).filter(q => q > 1).length} di ${TANTE}</em>`)); W.append(el('button', 'bt', 'Mangia', () => { C.remove(); mangia = .001; X.posa = 1; })); W.append(el('button', 'bt lieve', 'Nello zainetto', () => { if (!metti(O)) return g.zainoPieno(); C.remove(); sfx.pop(); via(); g.nelloZaino(); })); C.append(W); X.el.append(C);
      return { upd(dt, t) {
        o.rotation.y = .22 * sin(t * .8); if ((D.dif?.bru || 0) > .5 && !mangia && random() < dt * 8) X.nube((random() - .5) * .16, .10, (random() - .5) * .12, .10, .20, 0, '#5a4e56', .10, 1.2, .34); if (!mangia) return; mangia += dt; const e = clamp(mangia / 2.3), s = 1 - .96 * ss(.08, 1, floor(e * 4 + .999) / 4 * .5 + e * .5); o.scale.setScalar(lerp(o.scale.x, max(.001, s), exp(14, dt))); o.position.z = lerp(o.position.z, -.10, exp(4, dt)); if (fumo.material.uniforms?.uA) fumo.material.uniforms.uA.value = .5 * (1 - e); const b = floor(mangia / .55); if (b > morsi && morsi < 4) { morsi = b; sfx.eat(); if (vo.g > 1) { X.gioia(1.2); X.scint(0, .10, 0, 9, ['#ffe0a0', '#ffffff', '#ffb3cf'], 1); } }
        if (mangia > 2.5) { mangia = 0; S.n.mangiati = (S.n.mangiati || 0) + 1; if (qu) g.sprint = max(g.sprint || 0, 30 * qu); save(); g.emit('gnam', 'piatto'); vo.g > 1 ? sfx.heart() : sfx.tick(); via(); const T = qu > 2 && !male ? ['Il migliore della città. Lo dico piano, che gli altri sentono.', 'Ne voglio un altro. Anzi, due.', 'Ho leccato anche il piatto. Scusa. Non scusa.'] : male ? DIF[male].t : vo.a < 2 ? ['Buono! Con due cose sopra era anche bello.', 'Di sapore ci siamo. Era un po’ nudo.'] : ['Buono! Hai un futuro ai fornelli.', 'La prossima volta mescolo io. Con la pinna.']; g.say('pet', T[random() * T.length | 0], 3200); }
      } };
    });
  }
  g._cucina = { K: X, get k() { return k; }, D, via, R }; return X;
}
