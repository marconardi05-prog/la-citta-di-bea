// I progetti: tutti i modi in cui la casa, la cucina e l'orto possono crescere. Se ne tocca uno e la casa vera diventa così, fuori e dentro, senza pagare niente.
// Si paga solo con il suo tasto, e solo il primo che viene dopo. Chiudendo, torna tutto com'era: qui non si scrive niente nella partita, tranne la voglia.
import * as T from 'three';
import { clamp, lerp } from './core.js';
import { S, save } from './save.js';
import { sfx } from './audio.js';
import { CASE } from './crescendo.js';
import { ORTI } from './semi.js';
import { villa, inMondo, scatola } from './mobilia.js';
import { stanze } from './pianta.js';
import { PIANO } from './interno.js';
import { XG } from './giardino.js';
import { CAT } from './catalogo.js';
import { nomeStanza, figura, suTela } from './arreda.js';
import { mioGrado, GRADO } from './ricette.js';
import { diChi } from './house.js';
import { el, IC } from './ui.js';
const PI = Math.PI, { sin, cos, max, min, hypot, abs } = Math, ALTE = [0, 7.5, 7.5, 7.5, 11, 14.7, 14.7], V = new T.Vector3();
// le cucine, dalla più semplice alla più bella. Che piatti porta ognuna non si dice: è una sorpresa
const CUCINE = [null, 'cucinetta', 'cucina', 'campagna', 'chef', 'reale', 'spaziale'].map(id => id && { id, n: CAT[id].n, d: CAT[id].d, p: CAT[id].p, liv: CAT[id].liv || 1 });
const nuove = f => stanze(f).filter(s => s.f === f && s.p >= 0);

export function setup(g) {
  const W = g.W, pod = W.podere, mo = W.motore, ui = g.ui, cam = g.cam; let P = null;
  const libera = () => !P && !g.busy && !g.ride && !g.act && !g.cine && !g.arredo?.on && g.inside?.id !== 'maldive';
  // ---------------------------------------------------------------- la casa di un altro livello, solo da guardare
  const ombre = () => g.st.citta(mo, [...W.ruota, W.caroG, ...(W.ombrosi || [])]);
  function veste(f) {
    const m = g.mobilia, vero = villa().lv, L0 = m.L; m.finto = f === vero ? 0 : f; pod.metti(f);
    // le sue cose in giardino restano dove sono; quelle che non ci starebbero più non si vedono; i regali del cantiere compaiono già al loro posto
    if (f !== vero) { m.L = []; for (const o of L0) if (o.p !== 2 || m.va(o, o.x, o.z, o.ry)) m.L.push(o); for (let n = vero + 1; n <= f; n++) for (const [id, v, x, z, ry] of CASE[n].doni || []) { const o = { id, a: CAT[id], v, x, z, ry, p: 2, y: 0 }, q = m.vicino(o, x, z, ry, 2, 0, 3.6); if (q) { o.x = q[0]; o.z = q[1]; m.L.push(o); } } }
    try { m.fuori(); } finally { m.L = L0; } g.st.acqua?.aggiorna(); ombre(); mo.pr = 0; mo.P.x = 1e9; P.casa = f;
  }
  function semina(v) { pod.lOrto(v, 1); g.mobilia.fuori(); ombre(); P.orto = v; }
  // dentro si guarda dall'alto, come quando si arreda, un piano per volta
  function dentro(f, p) { const c = g.miaCasa(); if (g.inside !== c) { const [x, y, z, a, b] = c.ingresso || [g.p.x, PIANO[0], g.p.z, 0, 0]; g.posto(c, x, y, z, a, b); } if (c.f !== f) c.metti(f); c.vedi(p, 1); c.apre(1); g.st.dentro(c); P.p = p; }
  // una cucina nuova al posto di quella che ha; se vuole una casa più grande, la si vede nella casa giusta
  function cuoca(n) {
    const m = g.mobilia, q = CUCINE[n], f = max(villa().lv, q.liv), L0 = m.L, mia = L0.filter(o => o.p < 2 && GRADO[o.id]).sort((a, b) => GRADO[b.id] - GRADO[a.id])[0]; m.finto = f === villa().lv ? 0 : f; if (P.casa !== f) veste(f); P.sporca = 1; let o = mia;
    if (!mia || n !== ora()) { const via = new Set(mia ? [mia, ...m.sopra(mia)] : []), s = stanze(f, 0).find(s => s.id === 'cucina'), b = scatola(s || stanze(f, 0)[0]), c = mia && !(s && q.liv > villa().lv) ? { x: mia.x, z: mia.z } : { x: b.cx, z: b.cz }, p = mia && !(s && q.liv > villa().lv) ? mia.p : 0; o = { id: q.id, a: CAT[q.id], v: 0, x: c.x, z: c.z, ry: mia?.ry || 0, p, y: 0 }; m.L = L0.filter(w => !via.has(w)); const k = (p === mia?.p && (w => w && { x: w[0], z: w[1], ry: o.ry })(m.vicino(o, c.x, c.z, o.ry, p, 0, .9))) || m.ideale(o, c); if (k) { Object.assign(o, { x: k.x, z: k.z, ry: k.ry }); m.L.push(o); } else o = mia; }
    try { const c = g.miaCasa(); if (g.inside !== c) { const [x, y, z, a, b] = c.ingresso || [g.p.x, PIANO[0], g.p.z, 0, 0]; g.posto(c, x, y, z, a, b); } c.metti(f); } finally { m.L = L0; } const p = o?.p || 0; g.casa.vedi(p, 1); g.casa.apre(1); g.st.dentro(g.casa); P.p = p; P.ob = o; P.cuc = n; if (o && P.gir !== n) { P.gir = n; P.yaw = o.ry; P.su = .74; }
  }
  function fuori() { if (g.inside) { g.casa.fuoco = null; g.casa.apre(0); } const o = P.k === 'casa' ? [XG + .45, 9] : [pod.orto.X - 1.9, pod.orto.Z + .1], [X, Z] = inMondo(...o); if (g.inside || hypot(g.p.x - X, g.p.z - Z) > 2) g.posto(null, X, .1, Z, PI / 2, -PI / 2); P.p = -1; }

  // ---------------------------------------------------------------- si apre: k «casa» o «orto», n il progetto da mostrare subito
  g.progetti = (k = 'casa', n) => {
    if (!libera()) return false; if (k === 'casa' && villa().lv > 5 && !n) { if (mioGrado() < 6) k = 'cucina'; else if ((S.orto?.v || 1) < 6) k = 'orto'; else { ui.toast('Hai già costruito tutto', 'casa'); return true; } }
    const p = g.p; P = { k, da: { r: g.inside, x: p.x, y: p.y, z: p.z, head: g.head, yaw: g.yaw, pitch: g.pitch, dist: g.dist }, casa: villa().lv, orto: S.orto?.v || 1, p: -1, n: 0, yaw: k === 'casa' ? .34 : -PI / 2, su: k === 'casa' ? .24 : .66, giro: 1, tok: 0, c: null, a: null, fov: cam.fov };
    g.modal++; g.v.set(0, 0, 0); ui.action(null); sfx.velluto();
    ui.sipario(() => { try { g.nascosta = 1; g.hero.root.visible = g.pet.root.visible = false; g.mani = []; ui.scelte?.([]); document.body.classList.add('guarda'); g.cantiere?.via?.(1); if (k !== 'cucina') fuori(); telaio(); scegli(n || primo()); g.shot = tic; } catch (e) { console.error(e); rimetti(); } }).catch(e => { console.error(e); if (P) rimetti(); }); return true;
  };
  const ora = () => P.k === 'casa' ? villa().lv : P.k === 'cucina' ? mioGrado() : S.orto?.v || 1, LI = () => P.k === 'casa' ? CASE : P.k === 'cucina' ? CUCINE : ORTI, primo = () => min(6, ora() + 1);

  // ---------------------------------------------------------------- lo schermo: la scena, la carta a destra, la fila dei progetti sotto
  function telaio() {
    const w = P.w = el('div', 'prw'); P.top = el('div', 'prv'); P.nomi = el('div', 'prn'); P.card = el('section', 'prc'); P.fila = el('div', 'prs'); w.append(P.nomi, P.top, P.fila, P.card); $('#pannelli').before(w); requestAnimationFrame(() => w.classList.add('on'));
    let d = null; w.addEventListener('pointerdown', e => { if (e.target !== w && e.target !== P.nomi) return; d = { x: e.clientX, y: e.clientY, i: e.pointerId }; try { w.setPointerCapture(e.pointerId); } catch { /* pazienza */ } });
    w.addEventListener('pointermove', e => { if (!d || d.i !== e.pointerId || !P) return; P.giro = 0; P.yaw -= (e.clientX - d.x) * .0062; P.su = clamp(P.su + (e.clientY - d.y) * .004, P.p < 0 ? .08 : .55, P.p < 0 ? .95 : 1.4); d.x = e.clientX; d.y = e.clientY; }); for (const t of ['pointerup', 'pointercancel']) w.addEventListener(t, () => { d = null; });
    P.tk = e => { if (e.key === 'Escape') chiudi(); }; addEventListener('keydown', P.tk);
  }
  const $ = q => document.querySelector(q);
  // le figure dei progetti: la prima è la casa com'è adesso
  function fila() {
    const o = ora(), L = LI(); P.fila.replaceChildren(); for (let n = o; n <= 6; n++) { const q = el('button', 'prf' + (n === P.n ? ' on' : ''), `<i></i><b></b>`, () => { if (n === P.n) return; sfx.pop(); scegli(n); }); q.querySelector('b').textContent = n === o ? 'Adesso' : L[n].n; const i = q.querySelector('i'); if (P.k === 'cucina') i.append(suTela(figura(g, L[n].id, 0, 220), 90)); else if (n > 1) { const m = new Image(); m.alt = ''; m.src = `apri/${P.k}${n}.webp`; i.append(m); } else i.innerHTML = IC[P.k === 'casa' ? 'casa' : 'fiore'] || ''; if (n < o + 2 && n > o && S.pts >= L[n].p) q.classList.add('sip'); P.fila.append(q); if (n === P.n) requestAnimationFrame(() => q.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })); }
  }
  // da dove si guarda
  function viste() {
    const t = P.top; t.replaceChildren(); if (P.k !== 'casa') return; const f = P.n, d = P.p < 0 && abs(Math.atan2(sin(P.yaw - PI), cos(P.yaw - PI))) < .9 && !P.giro;
    const L = [['Fuori', P.p < 0 && !d, () => { fuori(); P.yaw = .34; P.su = .24; P.giro = 1; }], ...f > 3 ? [['Dietro', d, () => { fuori(); P.yaw = PI - .35; P.su = .42; P.giro = 0; }]] : [], [f > 3 ? 'Dentro, sotto' : 'Dentro', P.p === 0, () => piano(0)], ...f > 3 ? [['Dentro, sopra', P.p === 1, () => piano(1)]] : []];
    for (const [n, on, fn] of L) t.append(el('button', 'chip' + (on ? ' on' : ''), n, () => { sfx.tick(); ui.fade(); fn(); inquadra(); viste(); nomi(); }));
  }
  const piano = p => { dentro(P.n, p); P.yaw = 0; P.su = 1.02; P.giro = 0; };
  // sulle stanze, viste dall'alto, c'è scritto che cosa sono; quelle nuove si notano
  function nomi() { P.nomi.replaceChildren(); P.et = []; if (P.p < 0 || P.k !== 'casa') return; for (const s of stanze(P.n, P.p)) { const e = el('span', s.f === P.n && P.n > ora() ? 'nu' : ''), b = scatola(s), [X, Z] = inMondo(b.cx, b.cz); e.textContent = nomeStanza(s); P.nomi.append(e); P.et.push({ e, X, Y: PIANO[P.p] + .3, Z }); } }
  // ---------------------------------------------------------------- si tocca un progetto: prima cambia la carta, poi la casa
  function scegli(n) {
    P.n = n; fila(); carta(); const tok = ++P.tok, fai = () => { if (!P || P.tok !== tok) return; if (P.k === 'cucina') cuoca(n); else if (P.k === 'casa') { if (P.casa !== n) veste(n); if (P.p >= 0) dentro(n, n > 3 ? P.p : 0); } else if (P.orto !== n) semina(n); inquadra(); viste(); nomi(); }; if (!P.a) return fai(); ui.fade(); requestAnimationFrame(() => requestAnimationFrame(fai));
  }
  function cambia(k, n) {
    if (k === P.k) return; pulita(); if (P.casa !== villa().lv) veste(villa().lv); if (P.orto !== (S.orto?.v || 1)) semina(S.orto?.v || 1); P.k = k; P.a = null; P.yaw = k === 'casa' ? .34 : -PI / 2; P.su = k === 'casa' ? .24 : .66; P.giro = 1; P.gir = 0; ui.fade(); P.k = k; if (k !== 'cucina') fuori(); scegli(n || primo());
  }
  // se dentro c'è rimasta una cucina di prova, la casa si rifà con le sue cose
  function pulita() { if (!P.sporca) return; P.sporca = 0; g.mobilia.finto = 0; g.casa.aperta = 0; g.casa.metti(villa().lv); }
  function carta() {
    const c = P.card, n = P.n, o = ora(), q = LI()[n], casa = P.k === 'casa', cuc = P.k === 'cucina', x = el('button', 'tondo', IC.chiudi, () => { sfx.pop(); chiudi(); }), t = el('div', 'prt'); x.setAttribute('aria-label', 'Chiudi'); const su = el('div', 'prx'); su.append(x); c.replaceChildren(su, t); c.scrollTop = 0;
    const TB = [['casa', 'La casa', villa().lv], ['cucina', 'La cucina', mioGrado()], ['orto', 'L’orto', S.orto?.v || 1]].filter(q => q[2] < 6); if (TB.length > 1) { const l = el('div', 'prk'); for (const [k, a] of TB) l.append(el('button', k === P.k ? 'on' : '', a, () => { if (k !== P.k) { sfx.tick(); cambia(k); } })); t.append(l); }
    const h = el('h2'), d = el('p'); t.append(h, d); if (n === o) { h.textContent = casa ? 'La tua casa adesso' : cuc ? 'La tua cucina adesso' : 'Il tuo orto adesso'; d.textContent = 'Tocca un progetto, qui sotto, e guarda come diventa.'; return; } h.textContent = q.n; d.textContent = q.d;
    if (casa) { const L = el('div', 'prl'), R = nuove(n), D = (q.doni || []).map(([id]) => CAT[id].n).filter((a, i, A) => A.indexOf(a) === i), riga = (ic, tit, tx) => { const r = el('p', '', `<i>${IC[ic] || IC.stella}</i><span><b></b><br><em></em></span>`); r.querySelector('b').textContent = tit; r.querySelector('em').textContent = tx; L.append(r); }; if (R.length) riga('porta', R.length > 1 ? `${R.length} stanze nuove` : 'Una stanza nuova', R.map(s => s.n).join(', ')); if (D.length) riga('fiore', 'In giardino, in regalo', D.map((a, i) => i ? a.charAt(0).toLowerCase() + a.slice(1) : a).join(', ')); t.append(L); }
    if (cuc) {
      const id = `art:${q.id}:0`, mio = S.meta?.startsWith(`art:${q.id}:`), ho = S.pts >= q.p; if (q.liv > villa().lv) { const r = el('p', 'prq', `${IC.stella}<b>${q.p}</b><span></span>`); r.querySelector('span').textContent = `Entra in una casa con «${CASE[q.liv].n}».`; t.append(r, el('button', 'bt lieve', 'Guarda quella casa', () => { sfx.tick(); cambia('casa', q.liv); })); return; }
      if (!ho) { const b = el('div', 'apba', `<div class="barra"><i></i></div><b>${S.pts}/${q.p}</b>`); b.querySelector('i').style.width = S.pts / q.p * 100 + '%'; t.append(b); } else { const r = el('p', 'prq', `${IC.stella}<b>${q.p}</b>`); t.append(r); }
      t.append(el('button', 'bt apbt' + (ho ? '' : ' lieve'), ho ? 'Portami in bottega' : mio ? `Ti mancano ${q.p - S.pts} ${IC.stella}` : 'Voglio questa!', () => { if (ho) return bottega(CAT[q.id]); if (mio) return sfx.no(); S.meta = id; save(); sfx.ok(); g.aggVoglia?.(1); ui.toast(`Ti mancano ${q.p - S.pts} stelline`, 'stella', 2600); carta(); })); return;
    }
    const id = (casa ? 'casa:' : 'orto:') + n, ho = S.pts >= q.p; if (n > o + 1) { const r = el('p', 'prq', `${IC.stella}<b>${q.p}</b><span></span>`); r.querySelector('span').textContent = `Si costruisce dopo «${LI()[n - 1].n}».`; t.append(r); return; }
    if (!ho) { const b = el('div', 'apba', `<div class="barra"><i></i></div><b>${S.pts}/${q.p}</b>`); b.querySelector('i').style.width = S.pts / q.p * 100 + '%'; t.append(b); } const mio = S.meta === id;
    const bt = el('button', 'bt apbt' + (ho ? '' : ' lieve'), ho ? `Costruisci per ${q.p} ${IC.stella}` : mio ? `Ti mancano ${q.p - S.pts} ${IC.stella}` : 'Voglio questo!', () => { if (ho) return compra(n); if (mio) { sfx.no(); return; } S.meta = id; save(); sfx.ok(); g.aggVoglia?.(1); ui.toast(`Ti mancano ${q.p - S.pts} stelline`, 'stella', 2600); carta(); }); t.append(bt);
  }
  // ---------------------------------------------------------------- la telecamera gira piano intorno; col dito la si porta dove si vuole
  function spazio() { const w = innerWidth, h = innerHeight, c = P.card.getBoundingClientRect(), s = P.fila.getBoundingClientRect(), t = P.top.getBoundingClientRect(), largo = w > h; return { x0: 0, x1: largo ? c.left : w, y0: t.height ? t.bottom : 8, y1: largo ? s.top : min(c.top, s.top) }; }
  function inquadra() {
    const c = {}; let x0 = 99, x1 = -99, z0 = 99, z1 = -99; if (P.k === 'cucina') { const o = P.ob, s = o && g.mobilia.stanza(o) || stanze(g.casa.f, 0)[0], b = scatola(s); c.x = o ? lerp(b.cx, o.x, .8) : b.cx; c.z = o ? lerp(b.cz, o.z, .8) : b.cz; c.y = PIANO[P.p] + .5; c.h = 1.4; c.lx = 1.5; c.lz = .8; }
    else if (P.k === 'orto' && P.p < 0) { const O = pod.orto; c.x = O.X + 2.6; c.z = O.Z; c.lx = 3; c.lz = 5.7; c.h = P.n > 4 ? 3.4 : 1.4; c.y = P.n > 4 ? 1.0 : .4; }
    else { for (const s of stanze(P.n, P.p < 0 ? undefined : P.p)) { const b = scatola(s); x0 = min(x0, b.x0); x1 = max(x1, b.x1); z0 = min(z0, b.z0); z1 = max(z1, b.z1); } c.x = (x0 + x1) / 2; c.z = (z0 + z1) / 2; c.lx = (x1 - x0) / 2; c.lz = (z1 - z0) / 2; if (P.p < 0) { c.r = hypot(c.lx, c.lz) * .9 + .6; c.h = ALTE[P.n]; c.y = c.h * .44; } else { c.y = PIANO[P.p]; c.h = 0; } }
    P.c = c; if (P.p >= 0) { g.casa.fuoco = [c.x, c.z]; P.a = null; } if (!P.a) P.a = { ...c, yaw: P.yaw, su: P.su, d: 0 };
  }
  function tic(dt) {
    if (!P?.c) return; const c = P.c, a = P.a, k = 1 - Math.exp(-dt * 4.5), R = spazio(), w = innerWidth, h = innerHeight, fov = cam.aspect < .85 ? 60 : 48; if (abs(cam.fov - fov) > .1) { cam.fov = fov; cam.updateProjectionMatrix(); }
    if (P.giro) { P.t = (P.t || 0) + dt; if (P.k === 'casa') P.yaw += dt * .16; else P.yaw = -PI / 2 + sin(P.t * .3) * .45; } { const n = P.card.offsetHeight; if (n !== P.alta) { P.alta = n; P.w.style.setProperty('--ch', n + 'px'); } } const tv = Math.tan(fov * PI / 360), sv = tv * max(.2, (R.y1 - R.y0) / h), sh = tv * cam.aspect * max(.2, (R.x1 - R.x0) / w), sp = sin(a.su), cp = cos(a.su); let d;
    if (P.p < 0 && P.k === 'casa') d = max(c.r / sh, (c.h * .56 * cp + c.r * sp * .8) / sv + c.r * .35); else { const u = abs(cos(P.yaw)) * c.lx + abs(sin(P.yaw)) * c.lz + .5, v = abs(sin(P.yaw)) * c.lx + abs(cos(P.yaw)) * c.lz + .5; d = max(u / sh, (v * sp + (P.k === 'cucina' ? .7 : 1.2)) / sv) + v * cp; } d = clamp(d, P.k === 'cucina' ? 4 : 7, 64);
    for (const n of ['x', 'y', 'z']) a[n] = lerp(a[n], c[n], k); a.yaw = lerp(a.yaw, P.yaw, 1 - Math.exp(-dt * 9)); a.su = lerp(a.su, P.su, 1 - Math.exp(-dt * 9)); a.d = a.d ? lerp(a.d, d, k) : d;
    const [X, Z] = inMondo(a.x + sin(a.yaw) * cp * a.d, a.z + cos(a.yaw) * cp * a.d), [QX, QZ] = inMondo(a.x, a.z); cam.setViewOffset(w, h, Math.round(w / 2 - (R.x0 + R.x1) / 2), Math.round(h / 2 - (R.y0 + R.y1) / 2), w, h); cam.position.set(X, a.y + sp * a.d, Z); cam.lookAt(QX, a.y, QZ); cam.updateMatrixWorld();
    for (const q of P.et || []) { V.set(q.X, q.Y, q.Z).project(cam); q.e.style.transform = `translate(${((V.x + 1) / 2 * w).toFixed(1)}px,${((1 - V.y) / 2 * h).toFixed(1)}px) translate(-50%,-50%)`; }
  }
  // ---------------------------------------------------------------- si chiude: la casa, l'orto e Bea tornano com'erano
  function rimetti(resta) {
    const q = P; if (!q) return; try { if (g.casa) { g.casa.fuoco = null; if (g.inside === g.casa) g.casa.apre(0); pulita(); } if (q.casa !== villa().lv) veste(villa().lv); if (q.orto !== (S.orto?.v || 1)) semina(S.orto?.v || 1); if (g.casa && g.casa.f !== villa().lv) g.casa.metti(villa().lv); } catch (e) { console.error(e); }
    g.mobilia.finto = 0; if (q.w) { q.w.remove(); removeEventListener('keydown', q.tk); } document.body.classList.remove('guarda'); g.cantiere?.via?.(0); g.shot = null; cam.clearViewOffset(); cam.fov = q.fov; cam.updateProjectionMatrix(); g.nascosta = 0; g.hero.root.visible = g.pet.root.visible = true; const d = q.da; if (resta) { if (g.inside) { P.p = 0; fuori(); } } else { g.posto(d.r, d.x, d.y, d.z, d.head, d.yaw); g.pitch = d.pitch; g.dist = d.dist; } if (!g.casa || g.inside !== g.casa) pod.apri(null); g.modal = max(0, g.modal - 1); mo.pr = 0; mo.P.x = 1e9; P = null;
  }
  let chiude = 0; function chiudi() { if (!P || chiude) return; chiude = 1; P.tok++; ui.sipario(() => rimetti()).catch(e => { console.error(e); rimetti(); }).then(() => { chiude = 0; }); }
  function bottega(a) { if (chiude) return; P.tok++; const dove = typeof a.k === 'string' ? a.k : 'b' + diChi(a.k); ui.fade(); rimetti(); g.vaiA?.(dove); }
  function compra(n) { const k = P.k; if (chiude) return; P.tok++; ui.fade(); rimetti(1); k === 'casa' ? g.costruisci(n) : g.orto.cresce(n); }
  g.vistaProgetti = () => P;
}
