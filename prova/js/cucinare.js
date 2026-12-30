// La cucina di casa: si sceglie una scatola, poi due o tre gesti sul piano di lavoro, e il piatto finito così come lo ha fatto lei.
// Le ricette stanno in ricette.js, i gesti in gesti.js, il piano di lavoro in banco.js.
import { clamp, lerp, ss } from './core.js';
import { S, save } from './save.js';
import { sfx, seq } from './audio.js';
import { IC, el } from './ui.js';
import { cesto, metti } from './merce.js';
import { RICETTE, GRADO, NOMEG, TANTE, cucinaF, nellaScatola, quanti, usa, riponi, bottegaDi, vale, ricco, nome, siDecora } from './ricette.js';
import { scatola } from './scatole.js';
import { richiesta, chiede, cercaTesto, PerChi } from './banchetto.js';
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
export const fotoScatola = (g, k, px = 220) => fotina(g, 'scat:' + k + px, G => scatola(G, k), px);
// ---------------------------------------------------------------- «Che cosa cuciniamo?»: si tocca un piatto. Se ha già la scatola si comincia subito; se no la compra qui, con un tasto, e si comincia lo stesso
const cucinaN = g => NOMEG[g].replace(/^(La|L’) ?/, '').replace(/^./, c => c.toUpperCase());
function ricettario(g, gr, parti) {
  const box = el('div', 'ricb'), borsa = el('span', 'chip borsa', IC.stella + '<b></b>'), P = g.ui.panel('Cosa cuciniamo?', box, { cls: 'ricp', wide: 1 }), L = Object.values(RICETTE), ho = R => quanti(R.id) > 0, ri = richiesta(), suo = R => ri?.t === 'piatto' && ri.r === R.id, peso = R => suo(R) ? -1 : (ho(R) ? 0 : R.pesce ? 1000 : 100) + R.p, si = L.filter(R => R.g <= gr).sort((a, b) => peso(a) - peso(b)), no = L.filter(R => R.g > gr).sort((a, b) => a.g - b.g);
  borsa.querySelector('b').textContent = S.pts; P.el.querySelector('header').insertBefore(borsa, P.el.querySelector('header .tondo')); let turno = 0, via = 0;
  const vai = R => { if (via) return; via = 1; P.off(); parti(R.id); };
  function lista() {
    box.replaceChildren(); const mio = ++turno, coda = [], sezione = (t, Q) => { if (!Q.length) return; if (t) box.append(el('h3', 'rict', t)); const w = el('div', 'apgr ricg'); box.append(w); for (const R of Q) coda.push(() => w.append(carta(R))); };
    if (S.scat === 2) { box.append(el('p', 'vznota', 'Ora ogni piatto comprende già i suoi ingredienti. Quelli che avevi sono tornati stelline.')); S.scat = 1; save(); }
    if (ri?.t === 'piatto') { const c = el('div', 'bqr bqce', '<span></span><b></b>'); c.firstChild.textContent = cercaTesto(ri); c.lastChild.innerHTML = '+' + ri.piu + IC.stella; box.append(c); }
    sezione('', si); sezione('Con una cucina più bella', no);
    const dai = () => { if (mio !== turno) return; const t = performance.now(); let n = 0; while (coda.length && (n++ < 4 || performance.now() - t < 8)) coda.shift()(); if (coda.length) requestAnimationFrame(dai); }; dai();
  }
  function carta(R) {
    const alta = R.g > gr, q = alta ? 0 : quanti(R.id), b = el('button', 'apvo ricc' + (alta ? ' chiu' : q ? ' sip' : '') + (suo(R) ? ' vuole' : '')), f = el('div', 'apfo mag'), n = el('b'), s = el('span'); f.append(ritrattoR(g, R.id)); n.textContent = R.n; b.append(f, n, s);
    if (S.ric?.[R.id]) f.append(el('em', 'vzn', IC.ok)); if (alta) { s.className = 'rica'; s.textContent = cucinaN(R.g); } else if (q) { s.className = 'ricf'; s.textContent = 'Cucina'; } else if (R.pesce) { s.className = 'rica'; s.textContent = 'Serve un pesce'; } else s.innerHTML = IC.stella + R.p;
    b.onclick = () => { sfx.pop(); q ? vai(R) : scheda(R, alta); }; return b;
  }
  // il piatto da vicino: un tasto solo, compra e comincia
  function scheda(R, alta) {
    turno++; const c = el('div', 'rics2'), f = el('div', 'apfo mag'), t = el('div', 'aptx'), w = el('div', 'ricr'), manca = R.p - S.pts, posso = !alta && !R.pesce; f.append(ritrattoR(g, R.id, 300)); t.append(el('h2', '', R.n));
    t.append(el('p', '', alta ? nellaScatola(R.g) ? 'La cucina giusta ce l’hai: è negli scatoloni. Mettila in casa con «Arreda».' : `Ci vuole ${cucinaF(R.g)}. La vende Madame Trapunta, da ${bottegaDi(17).n}.` : R.pesce ? 'Basta un pesce. Si pescano alle Maldive.' : R.d)); if (suo(R)) t.append(el('p', 'vzco', `${PerChi(ri)} vale ${ri.piu} stelline in più.`)); w.append(el('button', 'bt lieve', 'Indietro', () => { sfx.tick(); lista(); P.body.scrollTop = 0; }));
    if (posso) w.append(el('button', 'bt' + (manca > 0 ? ' lieve' : ''), manca > 0 ? `Ti mancano ${manca} ${IC.stella}` : `Compra e cucina per ${R.p} ${IC.stella}`, () => { if (via) return; if (!g.spendi(R.p, 'scat:' + R.id)) return sfx.no(); riponi(R.id); g.emit('compra', 'scat:' + R.id); sfx.ok(); vai(R); }));
    t.append(w); c.append(f, t); box.replaceChildren(c); P.body.scrollTop = 0;
  }
  lista(); return P;
}
// ---------------------------------------------------------------- si cucina
export function cucina(g, r, q) { if (g.ride || g.cine || g.act) return; const gr = GRADO[q.n] || 1; return ricettario(g, gr, k => parti(g, r, q, gr, k)); }
// dallo zainetto, quando è a casa: ai fornelli più vicini, subito con quel piatto (senza piatto: si sceglie). Fuori casa non succede niente: non si viene portati da nessuna parte
export const aCasa = g => !!g.mobilia?.casa && g.inside === g.mobilia.casa;
export function cucinaQui(g, k) {
  const M = g.mobilia; if (!aCasa(g)) return; const L = M.L.filter(o => !o.vivo && CAT[o.id]?.az === 'cucina'); if (!L.length) return g.ui.toast('Prima metti in casa la cucina', 'gnam', 2600);
  const [px, pz] = inCasa(g.p.x, g.p.z), basta = o => k && (GRADO[o.id] || 1) < RICETTE[k].g ? 100 : 0, o = L.map(o => [hypot(o.x - px, o.z - pz) + (((o.p || 0) === (g.p.y > 1.4 ? 1 : 0)) ? 0 : 20) + basta(o), o]).sort((a, b) => a[0] - b[0])[0][1], [x, z] = inMondo(o.x, o.z), q = { n: o.id, x, z, ry: CASA.ry + o.ry, v: o.v, y: PIANO[o.p || 0], h: o.y || 0, px: g.p.x, pz: g.p.z, o }, gr = GRADO[o.id] || 1;
  if (k && gr < RICETTE[k].g) return g.ui.toast(`Ci vuole ${cucinaF(RICETTE[k].g)}`, 'gnam', 2800); return k ? parti(g, M.casa, q, gr, k) : ricettario(g, gr, id => parti(g, M.casa, q, gr, id));
}
export function parti(g, r, q, gr, id) {
  const R = RICETTE[id], D = { r: id }, mob = g.mobilia; let k = 0, finito = 0, K = null; const pn = (q.y || 0) > 1.4 ? 1 : 0, via = () => { if (!K) return; const x = K; K = null; x.chiudi(); if (!finito) save(); };
  K = banco(g, r, q, gr, { via, stanza: (x, z) => !!stanzaIn(mob.f, pn, ...inCasa(x, z), 0) }); K.D = D; const X = K;
  const poi = () => { if (K !== X) return; if (k < R.passi.length) X.gesto(R.passi[k++]); else fine(); }; X.fine = poi; setTimeout(() => poi(null), 420);
  // ---- il piatto finito: intero, davanti a lei, con il fumo e le stelle
  function fine() {
    finito = 1; const cu = ricco(D); usa(id);
    if (X.pesce) { const C = cesto(), j = C.indexOf(X.pesce); D.vp = X.pesce.v; if (j >= 0) C.splice(j, 1); } const n = nome(D), v = vale(D), C0 = S.ric ||= {}, nuova = !C0[id], O = { t: 'piatto', ...D, n, v }; delete O.vp; C0[id] = 1; S.n.cucinati = (S.n.cucinati || 0) + 1; save(); g.emit('cucina', id);
    X.gesto(() => {
      const o = X.mk(G => piatto(G, D)), fumo = sbuffi(g, X.st, [[-.04, .16, 0, .5], [.05, .15, .02, .6], [0, .17, -.04, .5]], 4), caldo = !/^(macedonia|panino|frullato|luna|torta|tortona|castello|galassia|crostata)$/.test(id); fumo.visible = caldo; X.mira(.10, .80); X.ma.x = X.por ? 0 : .24; X.dici(''); X.gioia(2.4); seq(nuova ? [67, 71, 74, 79, 83, 86] : [67, 72, 76, 79], .09, .18); X.scint(0, .22, 0, 12 + round(14 * cu), ['#ffd76a', '#ffffff', '#ffb3cf', '#a8e6ff']); let mangia = 0, morsi = 0; if (nuova) g.gain(3, g.p.x, g.p.y + 1.2, g.p.z);
      const C = el('div', 'pesk on cuk'), W = el('div', 'pesr'); C.append(el('b', '', n), el('div', 'cuvo', `<span>Vale</span>${IC.stella}<b>${v}</b>`)); const per = chiede(O) && richiesta(); if (per) { C.lastChild.querySelector('b').textContent = v + per.piu; C.append(el('span', 'cunu', `<em>${PerChi(per)}: vai da Matteo</em>`)); } if (nuova) C.append(el('span', 'cunu', `<em>Piatto nuovo: ${Object.keys(S.ric).length} di ${TANTE}</em>`)); const B = [el('button', 'bt' + (per ? ' lieve' : ''), 'Mangia', () => { C.remove(); mangia = .001; X.posa = 1; }), el('button', 'bt' + (per ? '' : ' lieve'), 'Nello zainetto', () => { if (!metti(O)) return g.zainoPieno(); C.remove(); sfx.pop(); via(); g.nelloZaino(); })]; if (per) B.reverse(); W.append(...B); C.append(W); X.el.append(C);
      return { upd(dt, t) {
        o.rotation.y = .22 * sin(t * .8); if (!mangia) return; mangia += dt; const e = clamp(mangia / 2.3), s = 1 - .96 * ss(.08, 1, floor(e * 4 + .999) / 4 * .5 + e * .5); o.scale.setScalar(lerp(o.scale.x, max(.001, s), exp(14, dt))); o.position.z = lerp(o.position.z, -.10, exp(4, dt)); if (fumo.material.uniforms?.uA) fumo.material.uniforms.uA.value = .5 * (1 - e); const b = floor(mangia / .55); if (b > morsi && morsi < 4) { morsi = b; sfx.eat(); X.gioia(1.2); X.scint(0, .10, 0, 9, ['#ffe0a0', '#ffffff', '#ffb3cf'], 1); }
        if (mangia > 2.5) { mangia = 0; S.n.mangiati = (S.n.mangiati || 0) + 1; g.sprint = max(g.sprint || 0, 60 + round(30 * cu)); save(); g.emit('gnam', 'piatto'); sfx.heart(); via(); const T = cu > .6 ? ['Il migliore della città. Lo dico piano, che gli altri sentono.', 'Ne voglio un altro. Anzi, due.', 'Ho leccato anche il piatto. Scusa. Non scusa.'] : siDecora(id) && !D.dec?.length ? ['Buono! Con due cose sopra era anche bello.', 'Di sapore ci siamo. Era un po’ nudo.'] : ['Buono! Hai un futuro ai fornelli.', 'La prossima volta mescolo io. Con la pinna.']; g.say('pet', T[random() * T.length | 0], 3200); }
      } };
    });
  }
  g._cucina = { K: X, get k() { return k; }, D, via, R }; return X;
}
