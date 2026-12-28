// Quello che c'è da aprire: la carta con la foto e il prezzo, il prossimo traguardo sempre in vista, e l'elenco per sceglierne un altro.
import { S, save } from './save.js';
import { el, IC } from './ui.js';
import { sfx, note } from './audio.js';
import { VOCI, GRUPPI, DOPO, aperto, pronta, mancano, segnaAperto, traguardo, quante } from './crescendo.js';
import { Fiocchi } from './fiocchi.js';
const $ = q => document.querySelector(q), IN = new Set();
// la foto di un posto: vera, presa dal gioco; se non c'è, la sua figura
function figura(o, g, grande) { const f = el('div', 'apfo'); f.style.setProperty('--c', o.c); f.innerHTML = `<i>${IC[o.ic] || IC.stella}</i>`; if (o.k === 'magie') { const q = g.figuraMagia?.(o.id, grande); if (q) { f.classList.add('mag'); f.replaceChildren(q); } return f; } if (o.k === 'vicini') return f; const m = new Image(); m.alt = ''; m.decoding = 'async'; m.onload = () => f.append(m); m.src = `apri/${o.id}.webp`; return f; }
export function setup(g) {
  const ui = g.ui, F = g.fiocchi = new Fiocchi(g); g.ups.push(dt => F.update(dt));
  // ---------------------------------------------------------------- la carta di una cosa da aprire
  let carta = null;
  g.serra = id => {
    const o = VOCI[id]; if (!o || aperto(id) || carta) return; const ok = pronta(id), ho = S.pts >= o.p, w = el('div', 'velo apv'), c = el('section', 'apca' + (ho && ok ? ' sip' : '')); c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', o.n);
    const x = el('button', 'tondo', IC.chiudi, () => off()), t = el('div', 'aptx', '<h2></h2><p></p>'); x.setAttribute('aria-label', 'Chiudi'); t.querySelector('h2').textContent = o.n; t.querySelector('p').textContent = o.d;
    const off = poi => { if (!w.isConnected) return; w.classList.remove('on'); carta = null; setTimeout(() => { w.remove(); g.modal = Math.max(0, g.modal - 1); poi?.(); }, 170); };
    if (!ok) { const L = DOPO[id].filter(q => !aperto(q)); t.append(el('p', 'apno', L.length > 1 ? `Prima apri le altre sfide: ne mancano ${L.length}.` : 'Prima apri: ' + VOCI[L[0]].n + '.')); t.append(el('button', 'bt', 'Va bene', () => { sfx.pop(); off(); })); }
    else {
      if (!ho) { const b = el('div', 'apba', `<div class="barra"><i></i></div><b>${S.pts}/${o.p}</b>`); b.querySelector('i').style.width = S.pts / o.p * 100 + '%'; t.append(b); }
      // se non bastano, può farne il suo prossimo traguardo: lo ritrova sempre in alto, con quanto manca
      const mio = (g.meta?.() || traguardo())?.id === id, bt = el('button', 'bt apbt', ho ? `Apri per ${o.p} ${IC.stella}` : mio ? `Ti mancano ${o.p - S.pts} ${IC.stella}` : 'Voglio questo!', () => { if (ho) return off(() => apri(id)); if (mio) { sfx.no(); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); return; } S.meta = id; save(); sfx.ok(); off(() => { agg(1); ui.toast(`Ti mancano ${o.p - S.pts} stelline`, 'stella', 2600); }); }); if (!ho) bt.classList.add('lieve'); t.append(bt);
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

  // ---------------------------------------------------------------- il prossimo traguardo, sotto le stelline
  const b = $('#btra'); let chi = null, pr = null; b.innerHTML = '<i></i><div><b></b><span class="barra"><i></i></span></div><em></em>'; b.addEventListener('click', () => { if (g.modal || g.busy || g.cine) return; const o = g.meta?.() || traguardo(); if (!o) return elenco(); g.serraTraguardo(o); });
  g.serraTraguardo = o => { if (o.fn) return o.fn(); g.serra(o.id); const c = $('.apca .aptx'); if (c) c.append(el('button', 'aplt', 'Scegline un altro', () => { carta?.(() => elenco()); })); };
  function agg(salta) { const o = g.meta?.() || traguardo(); b.hidden = !o; if (!o) return; const k = Math.min(1, S.pts / o.p); if (chi !== o.id) { chi = o.id; b.querySelector('i').innerHTML = IC[o.ic] || IC.stella; b.style.setProperty('--c', o.c); b.querySelector('b').textContent = o.n; b.setAttribute('aria-label', 'Il prossimo traguardo: ' + o.n); if (salta) { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); } } b.querySelector('.barra i').style.width = k * 100 + '%'; b.querySelector('em').textContent = k >= 1 ? 'Apri!' : `${S.pts}/${o.p}`; const su = k >= 1; if (su !== pr) { if (su && pr === false) { sfx.ok(); [76, 81, 88].forEach((n, i) => setTimeout(() => note(n, .10, .3), 260 + i * 90)); } pr = su; b.classList.toggle('pronto', su); } }
  const pts0 = ui.pts.bind(ui); ui.pts = (n, plus) => { pts0(n, plus); agg(); }; g.aggTraguardo = agg; agg();
  // le prime volte una freccia dice da che parte andare
  g.ups.push(() => { if (g.act || (S.n.aperti || 0) > 2) return; const o = traguardo(), l = o && S.pts >= o.p && !g.inside && !g.cine && !g.modal && !g.ride && F.vicino(o.id), via = l && (l.x - g.p.x) ** 2 + (l.z - g.p.z) ** 2 > 20; if (via) { g._fr = 1; ui.mira([l.nodo.x, l.nodo.y + .5, l.nodo.z], g.cam); } else if (g._fr) { g._fr = 0; ui.mira(null); } });

  // ---------------------------------------------------------------- l'elenco: tutto quello che si può ancora aprire, dal meno caro
  function elenco(k0 = 'tutto') {
    let k = k0; const box = el('div', 'apel'), fil = el('div', 'apfi'), gr = el('div', 'apgr'), P = ui.panel('Da aprire', box, { cls: 'apli', wide: 1 }), borsa = el('span', 'chip borsa', IC.stella + '<b></b>'); borsa.querySelector('b').textContent = S.pts; P.el.querySelector('header').insertBefore(borsa, P.el.querySelector('header .tondo'));
    const riempi = () => { for (const q of fil.children) q.classList.toggle('sel', q.k === k); gr.replaceChildren(); let v1 = 0; const L = mancano(k).filter(o => k !== 'tutto' || o.k !== 'vicini' || !v1++); /* di porte chiuse, nell'elenco generale, basta la prima */ if (!L.length) { gr.append(el('p', 'nota', k === 'tutto' ? 'Hai aperto tutto. Tutta la città è tua!' : 'Qui hai già aperto tutto.')); return; } const m = traguardo(); for (const o of L.slice(0, 60)) { const q = el('button', 'apvo' + (S.pts >= o.p ? ' sip' : '') + (m?.id === o.id ? ' me' : ''), '', () => { P.off(); setTimeout(() => g.serra(o.id), 90); }), t = el('b'), p = el('span', '', IC.stella + '<em></em>'); t.textContent = o.n; p.querySelector('em').textContent = o.p; q.append(figura(o, g), t, p); gr.append(q); } gr.scrollTop = 0; };
    for (const [id, n] of GRUPPI) { if (id !== 'tutto' && !mancano(id).length) continue; const q = el('button', '', n, () => { sfx.tick(); k = id; riempi(); }); q.k = id; fil.append(q); } box.append(fil, gr); riempi();
  }
  g.daAprire = elenco; const bl = $('#bliv'); bl.addEventListener('click', () => { if (g.modal || g.busy || g.cine) return; sfx.pop(); elenco(); });
}
