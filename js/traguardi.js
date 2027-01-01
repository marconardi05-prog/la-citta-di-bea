// Quello che c'è da aprire: la carta con la foto e il prezzo, la voglia che ha scelto lei accanto alle stelline, e l'elenco di tutto il resto.
import { S, save } from './save.js';
import { el, IC } from './ui.js';
import { sfx, note } from './audio.js';
import { VOCI, GRUPPI, DOPO, aperto, pronta, mancano, segnaAperto } from './crescendo.js';
import { Fiocchi } from './fiocchi.js';
import { CAT } from './catalogo.js';
import { prezzoDi } from './bottega.js';
import { figura as pezzo } from './arreda.js';
import { faccia } from './dimore.js';
import { PARCO, mia } from './parco.js';
const $ = q => document.querySelector(q), IN = new Set();
// la foto di un posto: vera, presa dal gioco; se non c'è, la sua figura
function figura(o, g, grande) { const f = el('div', 'apfo'); f.style.setProperty('--c', o.c); f.innerHTML = `<i>${IC[o.ic] || IC.stella}</i>`; if (o.k === 'magie') { const q = g.figuraMagia?.(o.id, grande); if (q) { f.classList.add('mag'); f.replaceChildren(q); } return f; } if (o.k === 'vicini') { f.classList.add('vic'); f.innerHTML = faccia(+o.id.slice(1)); return f; } if (o.tela) { f.classList.add('mag'); f.replaceChildren(o.tela()); return f; } if (o.art) { const k = pezzo(g, o.art, o.v, grande ? 420 : 200); if (k) { f.classList.add('mag'); f.replaceChildren(k); } return f; } const m = new Image(); m.alt = ''; m.decoding = 'async'; m.onload = () => f.append(m); m.src = `apri/${o.foto || o.id}.webp`; return f; }
export function setup(g) {
  const ui = g.ui, F = g.fiocchi = new Fiocchi(g); g.ups.push(dt => F.update(dt));
  // ---------------------------------------------------------------- la carta di una cosa da aprire
  let carta = null;
  g.serra = id => { const o = VOCI[id]; if (!o || aperto(id)) return; const L = pronta(id) ? [] : DOPO[id].filter(q => !aperto(q)); g.carta(o, { no: L.length > 1 ? `Prima apri le altre sfide: ne mancano ${L.length}.` : L.length ? 'Prima apri: ' + VOCI[L[0]].n + '.' : '', verbo: o.k === 'magie' ? 'Compra' : o.k === 'vicini' ? 'Fai amicizia' : undefined, compra: () => apri(id) }); };
  // no: perché non si può ancora; verbo: che cosa si fa pagando
  g.carta = (o, { no = '', verbo = 'Apri', compra }) => {
    if (carta) return; const id = o.id, ok = !no, ho = S.pts >= o.p, w = el('div', 'velo apv'), c = el('section', 'apca' + (ho && ok ? ' sip' : '')); c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', o.n);
    const x = el('button', 'tondo', IC.chiudi, () => off()), t = el('div', 'aptx', '<h2></h2><p></p>'); x.setAttribute('aria-label', 'Chiudi'); t.querySelector('h2').textContent = o.n; t.querySelector('p').textContent = o.d;
    const off = poi => { if (!w.isConnected) return; w.classList.remove('on'); carta = null; setTimeout(() => { w.remove(); g.modal = Math.max(0, g.modal - 1); poi?.(); }, 170); };
    if (!ok) { t.append(el('p', 'apno', no)); t.append(el('button', 'bt', 'Va bene', () => { sfx.pop(); off(); })); }
    else {
      if (!ho) { const b = el('div', 'apba', `<div class="barra"><i></i></div><b>${S.pts}/${o.p}</b>`); b.querySelector('i').style.width = S.pts / o.p * 100 + '%'; t.append(b); }
      // se non bastano, può farne il suo prossimo traguardo: lo ritrova sempre in alto, con quanto manca
      const mio = S.meta === id, bt = el('button', 'bt apbt', ho ? `${verbo} ${o.k === 'vicini' ? '·' : 'per'} ${o.p} ${IC.stella}` : mio ? `Ti mancano ${o.p - S.pts} ${IC.stella}` : 'Voglio questo!', () => { if (ho) return off(compra); if (mio) { sfx.no(); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); return; } S.meta = id; save(); sfx.ok(); off(() => { agg(1); ui.toast(`Ti mancano ${o.p - S.pts} stelline`, 'stella', 2600); }); }); if (!ho) bt.classList.add('lieve'); t.append(bt);
    }
    c.append(figura(o, g, 1), t, x); w.append(c); w.addEventListener('pointerdown', e => { if (e.target === w) off(); }); $('#pannelli').append(w); g.modal++; carta = off; requestAnimationFrame(() => w.classList.add('on')); sfx.pop();
  };
  // si paga, e il nastro si taglia davanti a lei, dovunque fosse
  async function apri(id) {
    const o = VOCI[id]; if (aperto(id) || !pronta(id) || IN.has(id) || !g.spendi(o.p, 'apri:' + id)) return; IN.add(id); segnaAperto(id); S.n.aperti = (S.n.aperti || 0) + 1;
    const dopo = () => { IN.delete(id); g.dipingiSfide?.(); g.emit('apri', id); setTimeout(() => agg(1), 300); };
    if (o.k === 'magie') { g.magiaAperta?.(id); return dopo(); }
    const l = F.vicino(id); if (!l) return dopo();
    try { if (g.inside || Math.hypot(l.x - g.p.x, l.z - g.p.z) > 9) { const x = l.x + Math.sin(l.ry) * 2.2, z = l.z + Math.cos(l.ry) * 2.2; await g.viaggia({ x, z, ry: l.ry }); } await F.taglia(l, o.p); } catch (e) { console.error(e); F.togli(id); }
    dopo();
  }
  g.apriVoce = apri;

  // ---------------------------------------------------------------- la voglia: una cosa scelta da lei, dentro la pillola delle stelline, con quanto manca
  const bl = $('#bliv'), vo = el('span', 'vo', '<i></i><span class="barra"><i></i></span>'); bl.append(vo); let pr = null;
  // una voglia può essere un posto, una fase della casa o un mobile visto in bottega
  g.voglia = () => { const id = S.meta; if (!id) return null; if (VOCI[id]) return aperto(id) ? null : VOCI[id]; const [k, a, v] = id.split(':'); if (k === 'casa') return g.progetto?.(+a) || null; if (k === 'giardino' || k === 'tarta' || k === 'capanna') { const q = g.angoli?.prossimo(k); return q?.lv === +a ? q : null; } if (k === 'orto') { const q = g.ortoNuovo?.(); return q?.lv === +a ? q : null; } if (k === 'auto') { const q = PARCO[a]; return q && !mia(a) ? { id, n: q.n, p: q.p, ic: 'auto', c: '#4f7ff5', fn: () => g.vetrinaAuto?.(a, +v || 0) } : null; } const q = k === 'art' && CAT[a]; return q ? { id, n: q.n, p: prezzoDi(q), ic: 'sedia', c: '#ff9fb8', art: a, v: +v || 0, fn: () => g.vetrina?.(a, +v || 0) } : null; };
  function agg(salta) { const o = g.voglia(); if (!o && S.meta) { S.meta = ''; } vo.hidden = !o; bl.classList.toggle('con', !!o); if (!o) { bl.classList.remove('pronto'); pr = null; return; } const k = Math.min(1, S.pts / o.p), su = k >= 1; vo.querySelector('i').innerHTML = IC[o.ic] || IC.stella; vo.style.setProperty('--c', o.c); vo.querySelector('.barra i').style.width = k * 100 + '%'; bl.setAttribute('aria-label', `Le tue stelline. Voglia: ${o.n}, ${S.pts} su ${o.p}`); bl.classList.toggle('pronto', su); if (su && pr === false) { sfx.ok(); ui.toast(`Adesso si può: ${o.n}`, o.ic, 3200); } pr = su; }
  const pts0 = ui.pts.bind(ui); ui.pts = (n, plus) => { pts0(n, plus); agg(); }; g.aggVoglia = agg; agg();

  // ---------------------------------------------------------------- l'elenco: tutto quello che si può ancora aprire, dal meno caro
  function elenco(k0 = 'tutto') {
    let k = k0; const box = el('div', 'apel'), fil = el('div', 'apfi'), gr = el('div', 'apgr'), P = ui.panel('Da aprire', box, { cls: 'apli', wide: 1 }), borsa = el('span', 'chip borsa', IC.stella + '<b></b>'); borsa.querySelector('b').textContent = S.pts; P.el.querySelector('header').insertBefore(borsa, P.el.querySelector('header .tondo'));
    const riempi = () => { for (const q of fil.children) q.classList.toggle('sel', q.k === k); gr.replaceChildren(); let v1 = 0; const L = mancano(k).filter(o => k !== 'tutto' || o.k !== 'vicini' || !v1++); /* di porte chiuse, nell'elenco generale, basta la prima */ const cima = k === 'tutto' ? [g.voglia()?.art && g.voglia(), g.progetto?.(), g.ortoNuovo?.()].filter(Boolean) : []; const nuovo = (o, i) => i < cima.length ? 'Per la tua casa' : { citta: 'In città', sfide: 'Sfide', vicini: 'Vicini' }[o.k]; if (k === 'tutto') L.sort((a, b) => ['citta', 'sfide', 'vicini'].indexOf(a.k) - ['citta', 'sfide', 'vicini'].indexOf(b.k)); L.unshift(...cima); let tit = ''; if (!L.length) { gr.append(el('p', 'nota', k === 'tutto' ? 'Tutta la città è tua!' : 'Qui hai già aperto tutto.')); return; } for (const [i, o] of L.slice(0, 60).entries()) { if (k === 'tutto' && nuovo(o, i) !== tit) gr.append(el('h3', 'rict', tit = nuovo(o, i))); const q = el('button', 'apvo' + (S.pts >= o.p ? ' sip' : '') + (S.meta === o.id ? ' me' : ''), '', () => { P.off(); setTimeout(() => o.fn ? o.fn() : g.serra(o.id), 90); }), t = el('b'), p = el('span', '', IC.stella + '<em></em>'); t.textContent = o.n; p.querySelector('em').textContent = o.p; q.append(figura(o, g), t, p); gr.append(q); } gr.scrollTop = 0; };
    for (const [id, n] of GRUPPI) { if (id !== 'tutto' && !mancano(id).length) continue; const q = el('button', '', n, () => { sfx.tick(); k = id; riempi(); }); q.k = id; fil.append(q); } box.append(fil, gr); riempi();
  }
  g.daAprire = elenco; bl.addEventListener('click', () => { if (g.modal || g.busy || g.cine) return; sfx.pop(); elenco(); });
}
