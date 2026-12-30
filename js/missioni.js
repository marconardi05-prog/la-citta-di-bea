// Le missioni: sempre una sola, sempre in vista. In alto c'è scritto che cosa fare, una freccia dice da che parte, e il quaderno tiene insieme tutto il resto.
import { BANCHI } from './bancarelle.js';
import { S, save } from './save.js';
import { casa } from './vicini.js';
import { el, IC, FACES } from './ui.js';
import { sfx, seq, note } from './audio.js';
import { STORIA, SEMPRE, MISSIONI } from './storia.js';
import { VOCI, aperto, pronta } from './crescendo.js';
import { nuove, raccogli, inCielo, conStoria, totale } from './attivita.js';
import { TAPPE } from './cielo.js';
import { righe, fatti } from './desideri.js';
import { luoghi } from './fiocchi.js';
import { nelBox } from './mobilia.js';
import { CAT } from './catalogo.js';
const { sin, cos, min, max } = Math, $ = q => document.querySelector(q), ROM = ['Capitolo 1', 'Capitolo 2', 'Capitolo 3', 'Capitolo 4', 'Capitolo 5', 'Capitolo 6', 'Capitolo 7', 'Capitolo 8', 'Capitolo 9', 'Capitolo 10', 'Capitolo 11', 'Capitolo 12'];
const PRIMA = ['pet', 'Bea! Hanno rifatto tutta la città. Si ricomincia da capo, io e te.']; // per chi giocava già prima
conStoria(MISSIONI);
export const stato = () => S.sto ||= { c: 0, m: 0, n: 0, u: [], tot: 0, ap: 0 };
export const corrente = () => { const o = stato(), C = STORIA[o.c]; return C ? C.M[min(o.m, C.M.length - 1)] : SEMPRE[(o.s || 0) % SEMPRE.length]; };
// a che punto è una missione: [quanto, su quanto]
export function quanto(m) { if (m.apri) return [aperto(m.apri) ? 1 : 0, 1]; if (m.fase) return [(S.villa?.lv || 1) >= m.fase ? 1 : 0, 1]; if (m.cielo) { const t = min(m.cielo, totale()); return [min(t, inCielo()), t]; } if (m.st) return m.st(); const n = m.n || 1; return [min(n, stato().n), n]; }

export function setup(g) {
  const ui = g.ui, b = $('#btra'); let t = 0, lon = 0, preso = 0, chi = '', pr = null, fr = 14, LU = null, segno = null;
  b.innerHTML = '<i></i><div><b></b><span class="barra"><i></i></span></div><em></em><u hidden></u>'; b.setAttribute('aria-label', 'Il quaderno: la missione, le cose di oggi e le mille stelle');
  // ---------------------------------------------------------------- dove si va
  const posti = () => LU ||= luoghi(g), vicinoA = L => L.reduce((a, l) => { const d = (l.x - g.p.x) ** 2 + (l.z - g.p.z) ** 2; return !a || d < a[0] ? [d, l] : a; }, null)?.[1];
  function dove(v) {
    if (typeof v === 'function') v = v(stato()); if (!v || v === 'quaderno' || v === 'tarta') return null; if (Array.isArray(v)) return { x: v[0], y: v[1], z: v[2], ry: 0 }; const In = g.inside?.id;
    if (v === 'casa' || v === 'dentro') { if (In === 'casa' || g.inside && g.inside === g.casa) return null; const h = g.casaBea(); return { x: h.x, y: 1.9, z: h.z, ry: h.ry, casa: 1 }; }
    const st = BANCHI.find(b => b.k === v); if (st) return { x: st.x, y: 2.6, z: st.z, ry: st.ry };
    let m; if (m = /^b(\d)$/.exec(v)) { const d = g.W.doors.find(d => d.spec?.shop != null && d.spec.neg === +m[1]); return !d || In === 'b' + d.i ? null : { x: d.x, y: d.y + 2.3, z: d.z, ry: d.ry }; }
    if (m = /^v(\d+)$/.exec(v)) { const d = g.W.doors.find(d => d.j === +m[1]); return !d || In === 'c' + d.j ? null : { x: d.x, y: d.y + 2.3, z: d.z, ry: d.ry }; }
    if (v === 'amo' || v === 'pesca') { if (In !== 'maldive') v = 'maldive'; else if (v === 'pesca') return { x: .1, y: 2.4, z: 18.4, ry: 0 }; }
    const a = (g.abitanti || []).find(a => a.id === v && (!a.mondo || a.mondo === g.inside?.root)); if (a) return { x: a.x, y: a.y + 1.7, z: a.z, ry: a.ry }; const l = vicinoA(posti().filter(l => l.id === v)); return l ? { x: l.x, y: l.y + min(2.4, l.h + .5), z: l.z, ry: l.ry } : null;
  }
  // dove manda la missione adesso: se c'è un nastro da pagare e non bastano le stelline, non manda da nessuna parte
  const inMano = m => m.ev === 'pacco' && S.pacco; // il pacchetto ce l'ha già lei: si va da chi lo aspetta
  const meta = m => m.apri ? S.pts >= VOCI[m.apri].p && pronta(m.apri) ? dove(m.apri) : null : m.fase ? S.pts >= (g.progetto?.(m.fase)?.p ?? 1e9) ? dove('martello') : null : dove(inMano(m) ? 'v' + S.pacco.a : m.va);
  const costo = m => m.apri ? VOCI[m.apri].p : m.fase ? g.progetto?.(m.fase)?.p || 0 : 0;
  async function portami(m) {
    const d = meta(m) || (m.apri || m.fase ? { x: -66, z: 71.6, ry: Math.PI, piazza: 1 } : null); if (!d) return; const c = d.casa ? g.casaBea() : null, n = d.casa || d.piazza ? 0 : 1.9;
    await g.viaggia({ x: d.x + sin(d.ry) * n, z: d.z + cos(d.ry) * n, ry: d.ry, pt: d.piazza ? .10 : undefined, poi: c && (m.va === 'dentro') ? () => c.poi() : undefined });
  }
  g.vaiA = v => { const d = dove(v); return d ? g.viaggia({ x: d.x + sin(d.ry) * 1.9, z: d.z + cos(d.ry) * 1.9, ry: d.ry }) : null; };
  // ---------------------------------------------------------------- la missione, in alto
  function agg(salta) {
    const o = stato(), m = corrente(), fine = preso === 2; b.hidden = !o.ap && !fine; if (b.hidden || fine || o.fin) return; b.classList.remove('fatta'); const p = costo(m), [q, n] = p ? [min(S.pts, p), p] : quanto(m), su = p ? S.pts >= p && (!m.apri || pronta(m.apri)) : q >= n, id = o.c + ':' + o.m + ':' + (o.s || 0);
    if (chi !== id) { chi = id; b.querySelector('i').innerHTML = IC[m.ic] || IC.stella; b.querySelector('b').textContent = m.t; if (salta) { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); } }
    b.querySelector('.barra').style.display = n > 1 ? '' : 'none'; b.querySelector('.barra i').style.width = q / n * 100 + '%'; const e = b.querySelector('em'); e.textContent = p ? su ? 'Si può!' : `${q}/${n}` : n > 1 ? `${q}/${n}` : ''; e.style.display = e.textContent ? '' : 'none';
    const N = min(99, nuove().length), u = b.querySelector('u'); u.hidden = !N; u.textContent = N; const acceso = p > 0 && su || m.va === 'quaderno'; if (acceso !== pr) { if (acceso && pr === false && p) { sfx.ok(); [76, 81, 88].forEach((n, i) => setTimeout(() => note(n, .10, .3), 260 + i * 90)); fr = 16; } pr = acceso; b.classList.toggle('pronto', acceso); }
  }
  g.aggMissione = agg; const pts0 = ui.pts.bind(ui); ui.pts = (n, plus) => { pts0(n, plus); agg(); };
  // ---------------------------------------------------------------- quello che succede in città
  const porta = v => { const d = /^b(\d+)$/.exec(v) && g.W.doors.find(d => 'b' + d.i === v); return d ? 'b' + d.spec.neg : v; };
  g.on2((k, v) => { const o = stato(), m = corrente(); if (!o.ap || preso || m.ev !== k) return; if (k === 'stanza') v = porta(v); if (m.se && !m.se(v)) return; if (m.u) { const id = String(m.u(v)); if (o.u.includes(id)) return; o.u.push(id); } o.n++; save(); agg(); });
  // una missione alla volta: quando è fatta si aspetta che sia libera, poi il premio, due parole, e la prossima
  function passo() {
    const o = stato(); if (preso || document.body.classList.contains('inizio')) return; if (!o.ap) { if (g.libera() && !g.primaVolta) comincia(); return; }
    agg(); const m = corrente(), [q, n] = quanto(m); if (q < n || !g.libera()) return; compiuta(m);
  }
  const aspetta = f => { let n = 0; const id = setInterval(() => { n = g.libera() ? n + 1 : 0; if (n > 1) { clearInterval(id); f(); } }, 140); };
  function compiuta(m) {
    const o = stato(), C = STORIA[o.c]; preso = 2; o.tot++; o.n = 0; o.u = []; if (C) { o.m++; if (o.m >= C.M.length) o.fin = 1; } else o.s = (o.s || 0) + 1; g.gain(m.p, g.p.x, g.p.y + 1.1, g.p.z); save(true); g.emit('missione', m.id);
    b.classList.remove('pronto'); pr = null; b.classList.add('fatta'); b.querySelector('i').innerHTML = IC.ok; b.querySelector('b').textContent = m.t; b.querySelector('.barra').style.display = 'none'; const e = b.querySelector('em'); e.style.display = ''; e.innerHTML = `+${m.p} ${IC.stella}`; sfx.ok(); seq([72, 76, 79, 84], .08, .15); g.hero.joy = 1.8; g.pet.joy = 1.8;
    const poi = () => { if (o.fin) { chiudi(); return; } preso = 0; chi = ''; agg(1); fr = 16; annuncia(corrente()); }; setTimeout(() => m.poi ? aspetta(() => ui.talk(m.poi, null, poi)) : poi(), m.poi ? 1100 : 1900);
  }
  const annuncia = m => { if (quanto(m)[0] < quanto(m)[1]) setTimeout(() => { if (corrente() === m && g.libera()) g.say('pet', m.d, 4200); }, 700); };
  // un capitolo che comincia: due parole della tartarughina, il titolo, e la prima cosa da fare
  function comincia() { const o = stato(), i = o.c, C = STORIA[i]; if (!C) { o.ap = 1; agg(1); return; } preso = 1; const via = () => { o.ap = 1; save(true); preso = 0; ui.big(C.t, ROM[i], 3400); sfx.star(); setTimeout(() => { agg(1); fr = 16; annuncia(corrente()); }, 1500); }, dopo = () => i || !g.comandi ? via() : g.comandi(via); C.apre ? ui.talk(!i && S.prima ? [PRIMA, ...C.apre] : C.apre, null, dopo) : dopo(); }
  // un capitolo che finisce: due parole, il regalo negli scatoloni, e si volta pagina
  function chiudi() {
    const o = stato(), C = STORIA[o.c]; preso = 1; aspetta(() => ui.talk(C.chiude, null, () => {
      o.fin = 0; o.c++; o.m = 0; o.ap = 0; if (C.dono) nelBox(C.dono[0], C.dono[1], 1); g.gain(C.p, g.p.x, g.p.y + 1.1, g.p.z); save(true); sfx.win(); g.hero.joy = 2.4; g.pet.joy = 2.4; if (C.dono) ui.toast('Un regalo negli scatoloni: ' + CAT[C.dono[0]].n.replace(/^(Il|Lo|La|L’|I|Gli|Le|Un|Una|Uno)(?= |(?<=’))/, q => q.toLowerCase()), 'dono', 3800);
      setTimeout(() => { preso = 0; chi = ''; agg(); }, 2600);
    }));
  }
  // ---------------------------------------------------------------- la freccia: sempre nei primi due capitoli, poi solo per un po' quando la missione cambia o si guarda il quaderno
  g.ups.push(dt => {
    if ((t -= dt) < 0) { t = .4; passo(); const o = stato(); segno = o.ap && !preso ? meta(corrente()) : null; }
    const o = stato(), si = segno && o.ap && !preso && (o.c < 2 || fr > 0) && !g.inside && !g.cine && !g.modal && !g.ride && !g.act && !g.gioco && !g.corsa && (segno.x - g.p.x) ** 2 + (segno.z - g.p.z) ** 2 > 26; if (fr > 0 && !g.modal && !g.inside) fr -= dt;
    if (si && !S.seen.volo && o.tot && !g.ui.next && (segno.x - g.p.x) ** 2 + (segno.z - g.p.z) ** 2 > 3600 && (lon += dt) > 7) { S.seen.volo = 1; save(); g.say('pet', 'È lontano? Tocca la missione: ti ci porto in volo.', 4600); }
    if (si) { g._fm = 1; ui.mira([segno.x, segno.y, segno.z], g.cam); } else if (g._fm) { g._fm = 0; ui.mira(null); }
  });
  (g.segnali ||= []).push(() => segno && !preso ? [{ x: segno.x, z: segno.z, c: '#ff4f86', far: true, r: 8 }] : []);
  // ---------------------------------------------------------------- il quaderno
  // la mattina si apre da solo, col saluto della tartarughina: titolo, frase e quello che succede quando si chiude
  function quaderno({ titolo = 'Il quaderno', frase, poi } = {}) {
    const o = stato(), C = STORIA[o.c], m = corrente(), p = costo(m), [q, n] = p ? [min(S.pts, p), p] : quanto(m), B = el('div', 'qua'), P = ui.panel(titolo, B, { cls: 'lqua', wide: 1, close: () => { fr = 16; poi?.(); } }); if (frase) { const s = el('p', 'gsa', `<i>${FACES.pet}</i><span></span>`); s.querySelector('span').textContent = frase; B.append(s); }
    const M = el('section', 'qmis', '<small></small><div class="qti"><i></i><h3></h3></div><p></p>'); M.querySelector('small').textContent = C ? `${ROM[o.c]} · ${C.t}` : 'La città ti chiama'; M.querySelector('i').innerHTML = IC[m.ic] || IC.stella; M.querySelector('h3').textContent = m.t; M.querySelector('p').textContent = inMano(m) ? `Portalo a ${casa(S.pacco.a).nome}.` : m.q || m.d;
    if (n > 1) { const r = el('div', 'qpr', '<span class="barra"><i></i></span><b></b>'); r.querySelector('i').style.width = q / n * 100 + '%'; r.querySelector('b').textContent = `${q}/${n}`; M.append(r); }
    const G = el('div', 'qgi', `<span class="qpz">+${m.p} ${IC.stella}</span>`), va = !g.act && !g.gioco && !g.ride; if (p && q < n) { M.append(el('p', 'qman', `Ti mancano ${n - q} stelline. Con gli ordini nelle botteghe si fa presto.`)); } const d = p && q >= n ? 1 : p ? !g.inside && Math.hypot(g.p.x + 66, (g.p.z - 86) * .6) > 16 || g.inside?.id === 'casa' : meta(m);
    if (d && va) G.append(el('button', 'bt', p ? q >= n ? m.apri ? `${VOCI[m.apri].k === 'vicini' ? 'Porta un dolcetto ·' : 'Apri per'} ${p} ${IC.stella}` : 'Vai da Mastro Martello' : 'Portami alle botteghe' : 'Portami lì', () => { sfx.pop(); P.off(); setTimeout(() => p && q >= n && m.apri ? g.serra(m.apri) : portami(m), 120); })); M.append(G);
    const O = el('section', 'qog', '<h4></h4>'); O.querySelector('h4').textContent = fatti() === 3 ? 'Oggi: tutto fatto!' : 'Da fare oggi'; O.append(righe(1));
    const N = nuove(), tot = inCielo(), T = el('section', 'qst' + (N.length ? ' su' : ''), '<i></i><div><b></b><span class="barra"><i></i></span></div>'); T.querySelector('i').innerHTML = IC.stella; T.querySelector('b').textContent = N.length ? N.length === 1 ? 'Una cosa nuova fatta!' : `${N.length} cose nuove fatte!` : `${tot} ${tot === 1 ? 'stella' : 'stelle'} su 1000`; T.querySelector('.barra i').style.width = max(tot ? 1.5 : 0, tot / 10) + '%';
    T.append(el('button', 'bt' + (N.length ? '' : ' lieve'), N.length ? `Ritira +${valgono(N)} ${IC.stella}` : 'Guarda il cielo', () => { sfx.pop(); P.off(); setTimeout(rimanda, 160); })); B.append(M, O, T);
  }
  // quanto vale quello che c'è da ritirare: le cose nuove, più il premio di ogni figura del cielo che si completa
  function valgono(N) { const da = inCielo(), quale = n => TAPPE.filter(q => q <= n).length; let p = N.reduce((s, q) => s + q.premio, 0); for (let k = quale(da), k1 = quale(min(1000, da + N.length)); k < k1; k++) p += 15 + k * 10; return p; }
  function rimanda() { const N = nuove(), da = inCielo(), p = valgono(N); raccogli(N); const a = min(1000, inCielo()); if (p) g.gain(p); save(true); g.cielo?.metti(a); agg(); g.firmamento({ da, a, premio: p }); }
  g.quaderno = quaderno; g.rimanda = rimanda; b.addEventListener('click', () => { if (g.modal || g.busy || g.cine) return; sfx.pop(); const m = corrente(); if (!preso && costo(m) && S.pts >= costo(m) && m.apri && pronta(m.apri) && !nuove().length) return g.serra(m.apri); quaderno(); });
  g.missioni = { stato, corrente, quanto, dove, meta, portami, agg, passo, get preso() { return preso; } }; agg();
}
