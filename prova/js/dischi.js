// I dischi di casa: si sceglie la copertina, la puntina scende e la musica resta nella stanza mentre Bea fa altro.
import * as T from 'three';
import { Geo, lerp, clamp } from './core.js';
import { S, save } from './save.js';
import { sfx, mood } from './audio.js';
import { PEZZI } from './strumenti.js';
import { VINILI } from './vinili.js';
import { Orchestra, accompagna, melodia, notte } from './orchestra.js';
import { STRUM } from './suona.js';
import { copertina, etichetta } from './copertine.js';
import { notina } from './imbraccia.js';
import { AZIONI } from './interni.js';
import { mio } from './compra.js';
import { possiede } from './mobilia.js';
import { el, IC } from './ui.js';
const { sin, cos, random } = Math, SUONANO = ['giradischi', 'jukebox', 'radio', 'grammofono'];
const TIMBRO = { carillon: ['xilofono', 12, .20], arpa: ['arpa', 0, .26], xilofono: ['xilofono', 12, .22], piano: ['piano', 0, .28], violino: ['violino', 0, .22], archi: ['archi', 0, .26], coda: ['coda', 0, .28], sax: ['sax', -12, .26], chitarra: ['chitarra', -12, .26] };
// tutte le note di un disco comprato
export function inciso(d) { const [a, b] = d.chi, c = d.brano, E = accompagna(c, { acc: b, tamburi: a === 'carillon' || a === 'coda' || c.st === 'ninna' ? 0 : .8, v: 1.05 }); if (a === 'coro') E.push(...melodia(c, 'microfono', { v: .16 }), ...melodia(c, 'microfono', { v: .13, ot: -12 }), ...melodia(c, 'archi', { v: .10 })); else { const [i, ot, v] = TIMBRO[a]; E.push(...melodia(c, i, { v, ot })); if (a === 'carillon') E.push(...melodia(c, 'arpa', { v: .10, ot: -12 })); } return { E: E.sort((x, y) => x[0] - y[0]), q: c.q, durata: c.m.reduce((s, n) => s + n[1], 0) + 1.5 }; }
// e quelli che ha inciso lei: i tempi sono i suoi, al centesimo
function suoi(d) { const E = []; let L = 0; for (let i = 0; i < d.e.length; i += 3) { const t = d.e[i] / 100, u = d.e[i + 2] / 100; E.push([t, d.s === 'batteria' ? 'batteria' : d.s, d.s === 'batteria' ? PEZZI[d.e[i + 1]] : d.e[i + 1], .32, d.s === 'batteria' ? 0 : ['violino', 'sax', 'microfono'].includes(d.s) ? u : Math.max(u, .9), 1]); L = Math.max(L, t + u); } return { E: E.sort((x, y) => x[0] - y[0]), q: 1, durata: L + 1.2 }; }
// il disco di casa arriva con il primo apparecchio che lo suona
export const miei = () => VINILI.filter(d => mio(d.id) || !d.p && SUONANO.some(k => possiede(k)));
export function setup(g) {
  const mo = g.W.motore; let D = null; // il disco che sta girando
  g.fermaDisco = (r = .6) => { if (!D) return; const d = D; D = null; d.o.via(r); if (mood.brano === d.brano) mood.brano = null; for (const m of d.roba) { m.removeFromParent(); m.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.map?.dispose(); if (q.material.map) q.material.dispose(); } }); } for (const m of d.note) mo.togli(m.o); };
  const sonoQui = () => D && g.inside === D.r;
  function avvia(d, q, r) {
    g.fermaDisco(.2); const X = d.mio ? suoi(d) : inciso(d); notte(X.E); const roba = [], note = [], base = new T.Group(), rad = r?.root || g.st.scene; rad.updateMatrixWorld(true); base.position.copy(rad.worldToLocal(new T.Vector3(q.x, q.y || 0, q.z))); base.rotation.y = (q.ry || 0) - (rad.rotation?.y || 0); rad.add(base); roba.push(base); let gira = null;
    if (q.n === 'giradischi') { const t = new T.CanvasTexture(etichetta(d)); t.colorSpace = T.SRGBColorSpace; gira = new T.Mesh(new T.CircleGeometry(.160, 40), new T.MeshBasicMaterial({ map: t, toneMapped: false })); gira.rotation.x = -Math.PI / 2; const p = new T.Group(); p.position.set(-.14, .6365, 0); p.add(gira); base.add(p); }
    for (let i = 0; i < 6; i++) { const G = new Geo(); G.at(0, 0, 0, 0, 1.2); notina(G, i); G.up(); const o = mo.mobile(G.build(), 'both', base); o.visible = false; note.push({ o, t: 9 }); } let nn = 0;
    const h = { giradischi: .72, jukebox: 1.35, radio: .32, grammofono: 1.1 }[q.n] || .8, o = new Orchestra([...X.E.map(e => { const c = e.slice(); c[5] = e[1] !== 'batteria' && e[3] > .12 ? 1 : 0; return c; })], X.q, { dove: 'mus', vol: 2.1, giri: d.mio ? 1 : 3, durata: X.durata, su: () => { const e = note[nn % 6]; if (e.t < 1.2) return; nn++; e.t = 0; e.o.visible = true; e.x = (random() - .5) * .4; e.dx = (random() - .5) * .5; e.f = random() * 6; }, fine: () => { if (D?.o === o) g.fermaDisco(1); } });
    const brano = () => { }; mood.brano = brano; D = { d, o, r, q, roba, note, brano, k: 0, balla: 0, passo(dt) { o.tick(); if (gira) gira.rotation.z -= dt * 3.4; for (const e of note) { if (e.t > 2) { e.o.visible = false; continue; } e.t += dt; const k = e.t / 2; e.o.position.set(e.x + e.dx * k + sin(e.t * 3 + e.f) * .06, h + k * .75, .12); e.o.rotation.set(0, g.yaw - base.rotation.y - (rad.rotation?.y || 0) + sin(e.t * 2.4 + e.f) * .35, sin(e.t * 4 + e.f) * .2); e.o.scale.setScalar(Math.min(1, k * 7) * (1 - clamp((k - .65) / .35))); } } };
    sfx.scatto(); S.n.dischi = (S.n.dischi || 0) + 1; g.emit('disco', d.mio ? 'mio' : d.k); g.ui.toast('«' + d.n + '»', 'nota'); save();
  }
  (g.ups ||= []).push(dt => { if (!D) return; if (g.inside !== D.r) return g.fermaDisco(1.2); if (mood.brano !== D.brano) { /* un gioco ha preso la musica: il disco aspetta in silenzio */ if (mood.brano) return g.fermaDisco(.4); mood.brano = D.brano; } D.passo(Math.min(dt, .05)); /* la tartarughina balla a modo suo, finché la musica va */ if ((D.balla -= dt) < 0) { D.balla = 3.4 + random() * 2; if (!g.modal && g.pet.joy < .1) g.pet.joy = .8; } });
  // la scelta: tutte le copertine, toccane una e parte
  function scegli(q, r) {
    const L = miei(), M = (S.miei || []).map((d, i) => ({ ...d, mio: 1, i })), b = el('div', 'disw'), P = g.ui.panel('I dischi di Bea', b, { cls: 'dischi', wide: 1 }); if (sonoQui()) b.append(el('button', 'bt disf', `Ferma «${D.d.n}»`, () => { g.fermaDisco(); sfx.tick(); P.off(); }));
    const riga = (t, V) => { if (!V.length) return; if (t) b.append(el('h4', '', t)); const w = el('div', 'disg'); for (const d of V) { const e = el('button', 'disc' + (sonoQui() && D.d.n === d.n ? ' on' : '')); e.append(copertina(d, 260), el('b', '', '')); e.lastChild.textContent = d.n; e.append(el('small', '', d.mio ? STRUM[d.s]?.n.replace(/^(il |la |lo |l’)/, m => ({ 'il ': 'Bea al ', 'la ': 'Bea alla ', 'lo ': 'Bea allo ', 'l’': 'Bea all’' })[m]) || 'Bea' : '')); e.onclick = () => { P.off(); setTimeout(() => avvia(d, q, r), 120); }; w.append(e); } b.append(w); };
    riga('', L); riga('Incisi da Bea', M); if (!L.length && !M.length) b.append(el('p', 'disn', 'Non hai ancora dischi. Li trovi nel negozio di musica.')); const mancano = VINILI.filter(d => d.p && !mio(d.id)).length; if (mancano) b.append(el('button', 'bt lieve disv', `Altri ${mancano} dischi al negozio di musica`, () => { P.off(); setTimeout(() => g.vaiA('b6'), 300); }));
  }
  // dal mobile (q) oppure dallo zainetto (un disco): in quel caso va sul primo apparecchio che c'è in casa
  g.dischi = q => {
    if (q?.t === 'disco') { const m = g.mobilia, o = g.inside && m?.casa === g.inside && m.L.find(o => SUONANO.includes(o.id) && o.p < 2); if (o) { const [X, Z] = [120 - o.z, 47 + o.x]; return avvia(VINILI[q.k], { n: o.id, x: X, y: [.07, 2.83][o.p], z: Z, ry: o.ry - Math.PI / 2 }, g.inside); } return g.ui.toast(SUONANO.some(k => possiede(k)) ? 'Si ascolta a casa, sul giradischi' : 'Serve un giradischi: lo vende il negozio di musica', 'nota'); }
    scegli(q, g.inside);
  };
  const A = AZIONI.dischi, lab = () => (sonoQui() ? 'Cambia disco' : 'Metti un disco'); AZIONI.dischi = { ...A, label: lab, fn: (gg, r, q) => scegli(q, r) };
  g.suonaDisco = avvia; g.discoOra = () => D;
}
