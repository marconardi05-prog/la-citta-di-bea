// Le magie, i vestiti fatati e i kart speciali: li vende la Professoressa Cometa, al suo carretto in piazza. Arrivano in un pacco, e poi si ritrovano nel menu.
// Sulla schermata principale non c'è niente: sono una piccola aggiunta per chi va a trovarlo.
import { sgombra } from './viaggio.js';
import { S, save } from './save.js';
import { el, IC } from './ui.js';
import { mat } from './core.js';
import { sfx, seq, note } from './audio.js';
import { MAGICI, figurina, indossa, addosso, ritratto } from './compra.js';
import { vesti, ruotaGeo, RUOTE } from './kartmodello.js';
import { MINI, statua, STATUA } from './doni.js';
import { VOCI, mancano, aperto as preso } from './crescendo.js';
import { CIELI } from './cieli.js';
const sv = b => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`, dentro = k => (IC[k] || '').replace(/^<svg[^>]*>|<\/svg>$/g, '');
const ICO = {
  bacchetta: sv('<path stroke="#8a6ad0" stroke-width="2.800" d="M4.500 20L13.500 11"/><path fill="#ffc94d" stroke="#e59f1e" d="M16 3.200l1.500 3.100 3.400.5-2.500 2.400.6 3.400-3-1.600-3 1.600.6-3.400-2.500-2.400 3.400-.5z"/><path stroke="#ff7f9d" d="M5.500 5v3M4 6.500h3M19.500 16v3M18 17.500h3"/>'),
  fuochi: sv('<path stroke="#ff5f8a" d="M12 3v3.500M12 12.500V16M5.500 9.500H9M15 9.500h3.500"/><path stroke="#4fa8e8" d="M7.400 4.900l2.400 2.400M14.200 11.700l2.400 2.400M16.600 4.900l-2.400 2.400M9.800 11.700l-2.400 2.400"/><circle cx="12" cy="9.500" r="1.700" fill="#ffc94d" stroke="#e59f1e"/><path stroke="#8a6ad0" d="M12 18v3.500"/>'),
  molle: sv('<path fill="#ff9fc0" stroke="#d9506f" d="M7 3h4.500v5.500c3.300.2 6.500 1 6.500 3.500v1.200H7z"/><path stroke="#8a6ad0" d="M8 15.500h8.500l-9 2.600h9L8 20.700h8.500"/>'),
  groppa: sv(`<g transform="translate(-1.500 3.500) scale(.9)">${dentro('tarta')}</g><path fill="#ff7f9d" stroke="#d9506f" stroke-width="1.500" d="M17.500 8.500s-3.300-2-3.300-4.300a1.900 1.900 0 0 1 3.300-1.200 1.900 1.900 0 0 1 3.300 1.200c0 2.300-3.300 4.300-3.300 4.300z"/>`),
  bolla: sv('<circle cx="12" cy="12" r="8.500" fill="#e3f4ff" stroke="#4fa8e8"/><path stroke="#ffffff" stroke-width="2.600" d="M7.800 10a5.200 5.200 0 0 1 3.400-3"/><path stroke="#ff9fc0" d="M16.500 13.500a5 5 0 0 1-3 3"/>'),
  gigante: sv(`<g transform="translate(-2.500 1.500) scale(1.020)">${dentro('tarta')}</g><path stroke="#8a6ad0" stroke-width="2.200" d="M20.500 10V3.500M17.800 6.200l2.700-2.700 2.700 2.700"/>`),
  nuvola: sv('<path fill="#eef4ff" stroke="#7f9fe0" d="M7 18.500a4.200 4.200 0 0 1-.4-8.400 5.700 5.700 0 0 1 10.900-1.200 4.800 4.800 0 0 1 .2 9.600z"/>'),
  pioggia: sv('<path fill="#ffc94d" stroke="#e59f1e" stroke-width="1.500" d="M15 9l1.500 3.100 3.400.5-2.500 2.400.6 3.400-3-1.600-3 1.600.6-3.400-2.500-2.400 3.400-.5z"/><path stroke="#8a6ad0" d="M10.500 8L6.500 3.500M7.500 12.500l-4-4.500M16 6l-2.500-3"/>'),
  aurora: sv('<path stroke="#2fc98c" stroke-width="2.400" d="M3 17c3-6 5 1 8-5s6 1 10-7"/><path stroke="#5f8ff0" stroke-width="2.200" d="M3 12.500c3-5 5 .5 8-4.500s5 0 8-5"/><path stroke="#d45fe0" stroke-width="2" d="M4 21c3-4 5 0 8-4s5 .5 9-4.500"/>'),
  notte: sv('<path fill="#ffe08a" stroke="#e59f1e" d="M14 3.500a8.500 8.500 0 1 0 6.500 12.700A7 7 0 0 1 14 3.500z"/><path stroke="#8a6ad0" d="M18.500 4v3M17 5.500h3M20.500 10.500v2M19.500 11.500h2"/>'),
  statua: sv('<path fill="#ffd45a" stroke="#c98a1e" d="M8.500 15.500l.8-5.200a2.700 2.700 0 0 1 5.400 0l.8 5.200z"/><circle cx="12" cy="5.300" r="2.700" fill="#ffd45a" stroke="#c98a1e"/><path fill="#efe6f6" stroke="#8a6ad0" d="M6 20.500v-3.500h12v3.500zM4.500 20.500h15"/>'),
  pacco: sv('<path fill="#ff8fb0" stroke="#d9506f" d="M4.500 11h15v9h-15z"/><path fill="#ffb3cb" stroke="#d9506f" d="M3.500 7.500h17V11h-17z"/><path stroke="#fff6ea" stroke-width="2.600" d="M12 7.800V20"/><path stroke="#8a6ad0" fill="#d9c8ff" d="M12 7.300C9 7.300 6.500 6 7.300 4 8.300 2 11.300 4 12 7.300 12.700 4 15.700 2 16.700 4c.8 2-1.700 3.300-4.700 3.300z"/>') };
Object.assign(IC, { bacchetta: ICO.bacchetta, pacco: ICO.pacco });
// t: magia = si usa dal menu; passo = vale sempre; veste, kart, posto = si trovano nel loro posto
export const DONI = [
  { id: 'fuochi', t: 'magia', k: 'fuochi' },
  { id: 'molle', t: 'passo', k: 'molle' },
  { id: 'groppa', t: 'magia', k: 'groppa' },
  { id: 'arcobaleno', t: 'kart', k: 'arcobaleno' },
  { id: 'neve', t: 'magia', k: 'neve', ic: 'neve' },
  { id: 'cappotto', t: 'veste', k: 'cappotto:stelle' },
  { id: 'bolla', t: 'magia', k: 'bolla' },
  { id: 'corona', t: 'veste', k: 'testa:corona' },
  { id: 'gigante', t: 'magia', k: 'gigante' },
  { id: 'nuvola', t: 'magia', k: 'nuvola' },
  { id: 'zucchero', t: 'kart', k: 'zucchero' },
  { id: 'pioggia', t: 'magia', k: 'pioggia' },
  { id: 'ali', t: 'veste', k: 'dorso:ali' },
  { id: 'fiori', t: 'magia', k: 'fiori', ic: 'fiore' },
  { id: 'balena', t: 'magia', k: 'balena', ic: 'balena' },
  { id: 'auroraK', t: 'kart', k: 'aurora' },
  { id: 'statua', t: 'posto', k: 'statua' },
  { id: 'mantello', t: 'veste', k: 'dorso:mantello' },
  ...CIELI.map(k => ({ id: k, t: 'magia', k, cielo: 1 }))];
for (const d of DONI) { d.n = VOCI[d.id].n; d.d = VOCI[d.id].d; }
const capo = d => MAGICI.find(a => a.id === d.k), icona = d => d.t === 'kart' ? IC.kart : d.t === 'veste' ? IC.abito : ICO[d.k] || IC[d.ic] || IC.stella, STELLA = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2.500l5.300 10.900 12 1.700-8.700 8.400 2.100 11.900L20 29.800 9.300 35.400l2.100-11.900-8.700-8.400 12-1.700z" fill="#ffc94d" stroke="#e59f1e" stroke-width="2.500" stroke-linejoin="round"/></svg>`;

export function setup(g) {
  const ui = g.ui, $ = q => document.querySelector(q), M = g.magie || {}; let carta = null; $('#ic2').innerHTML = STELLA;
  // quello che vale sempre: le scarpette a molla, e la statua in piazza
  const applica = () => { g.molle = preso('molle') ? 1 : 0; if (preso('statua') && !g.W.oro) { statua(g); g.thing({ x: STATUA.x, z: STATUA.z, y: 0, r: 2.6, icon: 'stella', label: 'Tocca la statua', fn: () => { sfx.star(); g.fx.burst(STATUA.x, 2.6, STATUA.z, 40, ['#ffe27a', '#ffffff', '#ffc23a'], 2.6, .22, 1.2, 1); g.hero.joy = 2; g.say('pet', ['Porta fortuna!', 'Siamo venute benissimo.', 'Brilla più di noi. Quasi.'][Math.random() * 3 | 0]); } }); } };
  // due magie durano finché vuole lei: solo allora, tra i pulsanti, c'è quello per smettere
  const QUI = { get x() { return g.p.x; }, get y() { return g.p.y; }, get z() { return g.p.z; }, r: 1, pr: -.72 }; for (const [k, label] of [['groppa', 'Scendi'], ['fiori', 'Basta fiori']]) g.things.push(Object.defineProperties({ icon: 'giu', label, when: () => !!M.on?.[k], fn: () => M.on[k]?.() }, Object.getOwnPropertyDescriptors(QUI)));

  // ---------------------------------------------------------------- le figure: vestiti e kart sono ritratti veri
  // grande per il pacco (si fa al momento e poi si butta), piccola per gli elenchi (si fa una volta sola)
  const QU = new Map(), modella = (d, px) => d.t === 'veste' ? figurina(g, capo(d)) : d.t === 'kart' ? ritratto(g, G => { vesti(G, d.k); const r = ruotaGeo(); for (const [x, y, z, k, w] of RUOTE) G.aggiungi(r, mat(x, y, z, 0, [w, k, k]), 0); }, { px, ry: -.62, su: .30 }) : MINI[d.k] ? ritratto(g, MINI[d.k][0], { px, ry: MINI[d.k][1], su: MINI[d.k][2] }) : null;
  const quadro = d => { let q = QU.get(d.id); if (!q) QU.set(d.id, q = modella(d, 200)); if (!q) return null; const c = el('canvas'); c.width = q.width; c.height = q.height; c.getContext('2d').drawImage(q, 0, 0); return c; };
  // le figurine piccole arrivano una alla volta, così il pannello si apre subito
  const coda = []; let gira = 0; const pros = () => { const q = coda.shift(); if (!q) { gira = 0; return; } if (q[0].isConnected) { const c = quadro(q[1]); if (c) { q[0].textContent = ''; q[0].append(c); } } setTimeout(pros, 24); }, foto = d => { const m = new Image(); m.alt = ''; m.decoding = 'async'; m.src = `apri/cielo-${d.id}.webp`; return m; }, piccola = (d, e) => { if (d.cielo) { e.replaceChildren(foto(d)); e.classList.add('cielo'); return; } if (QU.has(d.id)) { const c = quadro(d); if (c) { e.textContent = ''; e.append(c); return; } } coda.push([e, d]); if (!gira) { gira = 1; setTimeout(pros, 260); } };
  function figura(d) { if (d.cielo) { const b = el('span', 'lfig cielo'); b.append(foto(d)); return b; } const b = el('span', 'lfig'), c = d.t === 'veste' ? quadro(d) : modella(d, 420); if (c) b.append(c); else b.innerHTML = icona(d); return b; }
  g.figuraMagia = (id, grande) => { const d = DONI.find(d => d.id === id); if (!d) return null; if (grande) return figura(d); const b = el('span', 'lfig', icona(d)); piccola(d, b); return b; };
  const parola = d => d.t === 'magia' ? 'Provala' : d.t === 'veste' ? 'Indossa' : d.t === 'kart' ? 'Portami in pista' : d.t === 'posto' ? 'Portami a vederla' : '';
  // le magie si fanno all'aperto: se è in casa, prima si esce
  async function magia(d) { if (g.inside) { await g.esci(); for (let i = 0; i < 50 && !g.libera(); i++) await new Promise(r => setTimeout(r, 120)); g.yaw = sgombra(g, g.p.x, g.p.z, g.yaw + Math.PI); g.tele = 1; } M.usa(d.k); }
  function prova(d) { if (d.t === 'magia') setTimeout(() => magia(d), 90); else if (d.t === 'veste') { if (!addosso(capo(d))) indossa(g, capo(d)); sfx.velluto?.(); g.fx.burst(g.p.x, g.p.y + .7, g.p.z, 24, ['#ffe27a', '#ffffff', '#ffb3cf'], 1.8, .13, .9, .6); } else if (d.t === 'kart') { (S.kart ||= {}).col = d.k; save(); setTimeout(() => g.mappa?.({ su: 'kart' }), 90); } else if (d.t === 'posto') setTimeout(() => g.viaggia?.({ x: STATUA.x + Math.sin(STATUA.ry) * 2.4, z: STATUA.z + Math.cos(STATUA.ry) * 2.4, y: 0, ry: STATUA.ry + .62, pt: .12, nome: d.n, sotto: 'In piazza, davanti alla torre', poi: () => preso('fuochi') && g.magie.usa('fuochi') }), 90); }

  // ---------------------------------------------------------------- appena comprata arriva in un pacco, che trema e si apre
  g.magiaAperta = id => {
    const d = DONI.find(d => d.id === id); if (!d || carta?.isConnected) return; if (d.t === 'veste' && !S.own.includes(d.k)) S.own.push(d.k); applica(); save(true);
    const w = el('div', 'velo lpacco'), c = el('div', 'lscena'); carta = w; g.modal++; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', d.n);
    c.innerHTML = `<div class="lraggi"></div><div class="lbox"><svg viewBox="0 0 200 200"><g class="giu"><path d="M28 92h144v84a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10z" fill="#ff7fa8"/><path d="M28 92h144v16H28z" fill="#e85f8c"/><path d="M86 92h28v94H86z" fill="#fff3d6"/><path d="M50 128l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1zM146 136l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1z" fill="#ffd3e2"/></g><g class="cop"><rect x="18" y="62" width="164" height="36" rx="10" fill="#ff98bb"/><path d="M86 62h28v36H86z" fill="#fffaf0"/><path d="M100 62C70 62 46 48 54 28c8-18 38-4 46 34 8-38 38-52 46-34 8 20-16 34-46 34z" fill="#a98bf0" stroke="#8a6ad0" stroke-width="4"/><circle cx="100" cy="60" r="11" fill="#8a6ad0"/></g></svg></div>`; w.append(c); $('#pannelli').append(w); requestAnimationFrame(() => w.classList.add('on')); seq([67, 72, 76], .10, .12); const box = c.querySelector('.lbox');
    const fuori = f => { if (!w.isConnected) return; w.remove(); carta = null; setTimeout(() => { g.modal = Math.max(0, g.modal - 1); f?.(); }, 60); }; setTimeout(() => { box.classList.add('trema'); sfx.tonfo?.(); note(60, .2, .2); }, 420); setTimeout(apri, 1080);
    function apri() { w.classList.add('aperto'); seq([76, 79, 84, 88, 91, 96], .08, .18); sfx.boom?.(); const CO = ['#ff5f8a', '#ffd23f', '#4fc3f7', '#b07fff', '#5fe0a0', '#ffffff']; for (let i = 0; i < 44; i++) { const q = el('i', 'lco'), a = Math.random() * 6.283, r = 120 + Math.random() * 300; q.style.cssText = `--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r * .8 - 70).toFixed(0)}px;--g:${(Math.random() * 900 - 450).toFixed(0)}deg;background:${CO[i % 6]};animation-delay:${(Math.random() * .08).toFixed(2)}s;${i % 3 ? '' : 'border-radius:50%;'}`; c.append(q); }
      const k = el('div', 'lcarta'), t = el('div'); t.innerHTML = '<h2></h2><p></p><small></small><div class="lbt"></div>'; t.querySelector('h2').textContent = d.n; t.querySelector('p').textContent = d.d; t.querySelector('small').textContent = d.t === 'magia' ? 'La ritrovi nel Menu.' : d.t === 'veste' ? 'È nel tuo guardaroba.' : d.t === 'kart' ? 'Si sceglie prima della gara.' : ''; k.append(figura(d), t); const bt = t.querySelector('.lbt'), via = el('button', 'bt lieve', 'Dopo', () => { sfx.pop(); fuori(); }), p = parola(d), puo = d.t === 'veste' || !g.act && !g.ride; if (p && puo) bt.append(el('button', 'bt', p, () => { sfx.pop(); fuori(() => prova(d)); })); if (!p || !puo) via.textContent = 'Che bello!'; bt.append(via); setTimeout(() => { c.append(k); requestAnimationFrame(() => k.classList.add('on')); g.hero.joy = 4; g.pet.joy = 4; }, 420); }
  };

  // ---------------------------------------------------------------- nel menu: le magie che ha già, da usare quando vuole
  g.haMagie = () => DONI.some(d => d.t === 'magia' && preso(d.id));
  g.bacchetta = () => { const B = el('div', 'lmag'), P = ui.panel('Le tue magie', B, { cls: 'lstelle lbac' }); for (const d of DONI.filter(d => d.t === 'magia' && preso(d.id))) { const su = !!M.on[d.k], fin = d.k === 'pioggia' && !M.pioggiaOggi() && !su, b = el('button', su ? 'su' : fin ? 'fin' : '', `<span>${icona(d)}</span><b></b>`, () => { P.off(); setTimeout(() => { sfx.star?.(); M.usa(d.k); }, 80); }); piccola(d, b.querySelector('span')); b.querySelector('b').textContent = su ? 'Basta: ' + d.n : fin ? 'Domani' : d.n; B.append(b); } };
  // dal carretto di Cometa: quelle che le mancano, dalla meno cara. La carta col prezzo si apre sopra l'elenco
  g.magieCometa = () => { const L = mancano('magie'); if (!L.length) return false; const B = el('div', 'apel'), gr = el('div', 'apgr'), P = ui.panel('Le magie', B, { cls: 'apli', wide: 1 }), borsa = el('span', 'chip borsa', IC.stella + '<b></b>'); borsa.querySelector('b').textContent = S.pts; P.el.querySelector('header').insertBefore(borsa, P.el.querySelector('header .tondo'));
    for (const o of L) { const q = el('button', 'apvo' + (S.pts >= o.p ? ' sip' : ''), '', () => { sfx.pop(); g.carta(o, { verbo: 'Compra', compra: () => { P.off(); setTimeout(() => g.apriVoce(o.id), 120); } }); }), f = el('div', 'apfo mag'), t = el('b'), p = el('span', '', IC.stella + '<em></em>'); f.append(g.figuraMagia(o.id)); t.textContent = o.n; p.querySelector('em').textContent = o.p; q.append(f, t, p); gr.append(q); } B.append(gr); return true; };

  g.libera = () => !g.modal && !g.busy && !g.cine && !g.ride && !g.act && !g.shot && !g.gioco && !ui.tenda && !document.body.classList.contains('inizio') && !!(g.ground || g.inside);
  applica();
}
