// Lo zainetto aperto: Bea dal vivo a sinistra con lo zaino ai piedi, a destra le caselle. Si tocca una cosa, lei la tira fuori e la tiene in mano;
// sotto ci sono i tasti per usarla: si mangia, si cucina, si regala, si legge, si rimette in acqua.
import { ricco, trasloca } from './ricette.js';
import { siVende, richiesta, chiede, prezzo, PerChi } from './banchetto.js';
import * as T from 'three';
import { Geo, clamp, lerp } from './core.js';
import { S, save, today } from './save.js';
import { voci, foto, suola, MESSAGGI } from './roba.js';
import { occupate } from './merce.js';
import { zaino, Addosso, portato, posti, ZAINI } from './zainetto.js';
import { angolo, nutri, care } from './cura.js';
import { leggi } from './compra.js';
import { cucina, cucinaQui, aCasa } from './cucinare.js';
import { dona } from './dimore.js';
import { casa } from './vicini.js';
import { acqua } from './nuoto.js';
import { IC, el } from './ui.js';
import { sfx, seq } from './audio.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, max, min, abs, hypot, floor, random } = Math, ss = k => k * k * (3 - 2 * k), V = new T.Vector3(), V2 = new T.Vector3(), W0 = '#fffaf2';
const GR = { scat: .22, piatto: .23, pesce: .27, scarpa: .19, bottiglia: .20, conch: .17, merenda: .185, fiori: .20, semi: .20, storia: .19, disco: .22 };
const LIBRO = c => G => { G.box(0, 0, 0, .34, .46, .09, c, { b: .012 }); G.box(.012, .015, .004, .325, .43, .078, W0); G.box(0, 0, .046, .34, .46, .010, c, { b: .004 }); G.shape('cuore', { rosa: '#ff5f83' }, 0, .25, .07, .20); };
const DISCO = c => G => { G.at(0, .30, 0, 0, 1, PI / 2); G.lathe(0, -.006, 0, [[.001, 0], [.30, 0], [.30, .012], [.001, .012]], '#3a2f56', 40); for (const q of [.14, .19, .24]) G.ring(0, .007, 0, q, .004, '#5a4d7e', 36, 4); G.lathe(0, .006, 0, [[.10, 0], [.10, .006], [.001, .006]], c, 24); G.up(); };
const FOGLIO = G => { G.box(0, 0, 0, .26, .32, .008, '#fff3d0', { b: .003 }); for (let i = 0; i < 5; i++) G.box(-.02 + (i % 2) * .01, .055 + i * .045, .006, .17 - (i % 3) * .03, .008, .003, '#c9a36a'); for (const y of [0, .32]) { G.at(0, y, .010, 0, 1, 0, PI / 2); G.lathe(0, -.13, 0, [[.018, 0], [.018, .26]], '#f3dfae', 12); G.up(); } };
const forma = v => v.f || (v.gen === 'disco' ? DISCO(v.a.c) : LIBRO(['#8f7fe8', '#ffb84a', '#5fcfa0'][+v.a.id.slice(-1)] || '#8f7fe8'));
// l'acqua più vicina, per rimetterci un pesce
const riva = g => { for (let d = .8; d < 5.4; d += .7) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = g.p.x + sin(a) * d, z = g.p.z + cos(a) * d, q = acqua(g, x, z); if (q && q.lv - q.f > .25) return [x, q.lv, z]; } return null; };
let aperto = null;
export function apri(g, o = {}) {
  if (aperto || g.modal || g.busy || g.cine) return; if (g.nuota) return g.say('pet', 'Prima usciamo dall’acqua. Lo zainetto non sa nuotare.'); if (g.act || g.ride) return g.say('pet', 'Un attimo: prima finiamo qui.');
  const P = g.p, In = g.inside, dir = angolo(g, .5, 1.9) ?? g.yaw, s0 = sin(dir), c0 = cos(dir), mo = g.W.motore, H = g.hero, sc = In ? In.root : g.world, cam = g.cam, e0 = cam.position.clone(), l0 = g.tgt.clone(), E = new T.Vector3(), L = new T.Vector3(), por = () => cam.aspect < .85;
  let t = 0, giro = 0, vg = 0, px = null, chiuso = 0, sel = null, mano = null, morde = null, soffio = 0; const volano = [];
  g.modal++; g.ui.action(null); g.v.set(0, 0, 0); g.head = dir; g.petFly = 1; document.body.classList.add('guarda'); sfx.velluto?.();
  // ---- lo zaino, aperto per terra accanto a lei
  const lato = (l, a) => [P.x + c0 * l + s0 * a, P.z - s0 * l + c0 * a], suolo = (x, z) => { const q = (In?.solidi || g.C)?.top?.(x, z, P.y + .5, .6), h = q && Number.isFinite(q.h) ? q.h : P.y; return abs(h - P.y) < .5 ? h : P.y; }, metti = (m, x, y, z, ry) => { sc.updateWorldMatrix(true, false); V2.set(x, y, z); sc.worldToLocal(V2); m.position.copy(V2); m.rotation.set(0, ry - (sc.rotation?.y || 0), 0, 'YXZ'); };
  const [zx, zz] = lato(.36, .06), zy = suolo(zx, zz), G0 = new Geo(); zaino(G0, portato(), 1); const Z = mo.mobile(G0.build(), 'both', sc); Z.castShadow = true; metti(Z, zx, zy, zz, dir - .35); Z.scale.setScalar(1.25); const bocca = () => [zx, zy + .30, zz];
  mo.pr = 0; mo.P.x = 1e9;
  // ---- lo schermo
  const w = el('div', 'armw zaiw'), A = el('section', 'arma'), te = el('header', 'zaih'), ti = el('b', '', 'Zainetto'), nu = el('span', 'zain'), ve = el('button', 'zaiv', IC.abito + '<span>Vestiti</span>', () => { sfx.pop(); via(() => g.guardaroba({ dir })); }), box = el('div', 'zaig'), ca = el('div', 'zaic'), ch = el('button', 'tondo chiudi', IC.chiudi, () => via()); ch.setAttribute('aria-label', 'Chiudi lo zainetto'); A.setAttribute('aria-label', 'Lo zainetto'); te.append(ti, nu, ve); A.append(te, box, ca, ch); w.append(A); document.body.append(w); requestAnimationFrame(() => w.classList.add('on'));
  let LV = [], bs = [];
  function griglia() {
    LV = voci(); const N = posti(), n = occupate(), su = box.scrollTop; box.replaceChildren(); bs = []; nu.textContent = `${n}/${N}`; nu.classList.toggle('pieno', n >= N); let i = 0;
    for (const v of LV) { const b = el('button', 'zai'), f = el('span'); b.setAttribute('aria-label', v.n + (v.q > 1 ? ', ' + v.q : '')); b.append(f); if (v.q > 1) b.append(el('em', '', '×' + v.q)); b.k = v.k; b.classList.toggle('on', sel?.k === v.k); b.classList.toggle('vuole', !!v.m && siVende(v.m) && v.L.some(chiede)); b.onclick = () => { if (morde) return; sfx.pop(); scegli(sel?.k === v.k ? null : v); }; box.append(b); bs.push(b); setTimeout(() => { if (f.isConnected) f.append(foto(g, v)); }, 15 + i++ * 14); }
    for (let k = n; k < N; k++) box.append(el('div', 'zai vuo')); box.scrollTop = su;
  }
  // ---- la carta di sotto: che cos'è e che cosa ci si può fare
  const tasto = (t, fn, cl = '') => el('button', 'bt ' + cl, t, () => { if (!morde) fn(); });
  function carta(tit, tx, B = []) { ca.replaceChildren(); const d = el('div', 'zait'), r = el('div', 'zair'); if (tit) d.append(el('b', '', tit)); if (tx) d.append(el('p', '', tx)); r.append(...B); ca.append(d); if (B.length) ca.append(r); ca.classList.toggle('sola', !B.length); }
  const vuota = () => { const n = occupate(), N = posti(); if (!LV.length) return carta('È vuoto', 'Riempilo nelle botteghe, in cucina o alle Maldive.'); if (n >= N) { const c = ZAINI.some(z => z.p && z.posti > N) && In?.id !== 'maldive'; return carta('È pieno', 'Mangia, regala o cucina qualcosa.', c ? [tasto('Zainetti più grandi', () => via(() => g.vaiA('b7')), 'lieve')] : []); } carta('', 'Tocca una cosa per tirarla fuori.'); };
  function usi(v) {
    const B = [], add = (t, f, c) => B.length < 3 && B.push(tasto(t, f, B.length ? 'lieve' : c)), isola = In?.id === 'maldive', qui = aCasa(g), vic = Number.isInteger(In?.j) && In.capo ? casa(In.j) : null;
    if (vic && !['scarpa', 'storia', 'disco', 'scat', 'bottiglia'].includes(v.gen)) add('Regala a ' + vic.nome, () => via(() => { const m = v.m; v.togli(m); dona(g, In, v, m, forma(v), GR[v.gen] || .18); }));
    if (v.gen === 'scat' && qui && !v.alta) add('Cucina', () => via(() => cucinaQui(g, v.id)));
    if (v.gen === 'pesce') { if (qui) add('Cucina', () => via(() => cucinaQui(g))); const a = riva(g); if (a) add('Rimetti in acqua', () => libera(v, a)); }
    if (v.gen === 'piatto' || v.gen === 'merenda') { add('Mangia', () => mangia(v, 0)); add('Alla tartarughina', () => mangia(v, 1)); }
    if (v.gen === 'fiori') add('Alla tartarughina', () => mangia(v, 1));
    if (v.gen === 'conch') add(S.look?.polso ? 'Togli dal polso' : 'Metti al polso', () => { S.look = { ...(S.look || {}), polso: S.look?.polso ? 0 : 1 }; save(); sfx.pop(); H.joy = 1.4; g.zainoA.polsino(); carta(v.n, v.d, usi(v)); });
    if (v.gen === 'storia') add('Leggi', () => via(() => leggi(g, v.a)));
    if (v.gen === 'disco' && g.dischi) add('Ascolta', () => via(() => g.dischi(v.a)));
    if (v.gen === 'bottiglia') add('Leggi il messaggio', () => messaggio(v));
    if (v.gen === 'scarpa') { const j = suola(v.m); if (vic && In.j === j) add('Restituisci la scarpetta', () => via(() => { const m = v.m; v.togli(m); dona(g, In, v, m, forma(v), GR[v.gen] || .18); })); }
    return B;
  }
  // che cosa se ne fa: quanto vale da Matteo, o chi la sta cercando proprio adesso
  const cheVale = v => { if (!v.m || !siVende(v.m)) return ''; const r = richiesta(); return chiede(v.m) ? ` ${PerChi(r)} vale ${prezzo(v.m) + r.piu} stelline${In?.j === r.j && In.capo ? '' : ': vai da Matteo'}.` : ` Da Matteo vale ${prezzo(v.m)} stelline.`; };
  function scegli(v) { rimetti(); sel = v; for (const b of bs) b.classList.toggle('on', b.k === v?.k); if (!v) return vuota(); tira(v); carta(v.n, ((v.d ?? 'Cucinato da te.') + cheVale(v)).trim(), usi(v)); }
  // ---- quello che tiene in mano
  const oggetto = (f, lungo) => { const G = new Geo(); f(G); const geo = G.build(); geo.computeBoundingBox(); const b = geo.boundingBox, d = max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) || 1, s = lungo / d; geo.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2); geo.boundingBox = null; geo.computeBoundingSphere(); const m = mo.mobile(geo, 'both', sc); m.castShadow = true; mo.pr = 0; mo.P.x = 1e9; return { o: m, s, a: (b.max.y - b.min.y) * s }; };
  const manoXYZ = (y = .262, z = .262) => { H.body.updateWorldMatrix(true, false); V.set(0, y, z); H.body.localToWorld(V); return [V.x, V.y, V.z]; };
  function vola(q, da, a, dur, poi, alto = .25, s1 = 1) { volano.push({ q, da, a, t: 0, dur, poi, alto, s0: q.k ?? .25, s1 }); }
  function tira(v) { const q = oggetto(forma(v), GR[v.gen] || .18); q.k = .2; q.o.scale.setScalar(q.s * .2); mano = q; H.regge = 1; sfx.whoosh?.(); vola(q, bocca(), manoXYZ, .42, () => { if (mano !== q) return; H.body.add(q.o); q.su = 1; }); }
  function rimetti() { const q = mano; mano = null; H.regge = 0; if (!q) return; if (q.su) { sc.updateWorldMatrix(true, false); q.o.updateWorldMatrix(true, false); V.setFromMatrixPosition(q.o.matrixWorld); const d = [V.x, V.y, V.z]; sc.add(q.o); vola(q, d, bocca, .26, () => mo.togli(q.o), .16, .2); } else { for (let i = volano.length; i--;) if (volano[i].q === q) volano.splice(i, 1); mo.togli(q.o); } }
  // ---- usare: mangia Bea (0) o la tartarughina (1)
  function mangia(v, chi) {
    if (!mano) return; if (chi && care().fame > .985) { sfx.no(); return carta(v.n, 'La tartarughina è piena come un uovo.', usi(v)); }
    const q = mano; morde = { v, chi, q, t: 0, n: 0, m: v.m }; ca.classList.add('via'); if (chi) { mano = null; H.regge = 0; const vai = () => { const [x, z] = lato(-.42, .34); return [x, P.y + .56, z]; }; if (q.su) { q.o.updateWorldMatrix(true, false); V.setFromMatrixPosition(q.o.matrixWorld); const d = [V.x, V.y, V.z]; sc.add(q.o); q.k = 1; vola(q, d, vai, .45, () => { morde.ok = 1; }); } else morde.ok = 1; g.curata = (dt, p) => { if (!morde?.ok) return; const f = morde.t / .42; p.head.rotation.x += .55 * abs(sin(f * PI)); p.head.position.z += .02 * abs(sin(f * PI)); }; } else morde.ok = 1;
  }
  function mastica(dt) {
    const m = morde, q = m.q; if (!m.ok) return; m.t += dt; const passo = m.chi ? .42 : .74, f = m.t / passo, n = floor(f + (m.chi ? .5 : .5)); if (!m.chi) { const u = sin(clamp(f % 1) * PI) ** .7; q.o.position.set(0, .262 + .150 * u, .262 - .020 * u); q.o.rotation.x = -.25 * u; }
    if (n > m.n && m.n < 4) { m.n = n; sfx.eat(); q.k = [1, .84, .64, .40, 0][min(4, n)]; q.o.scale.setScalar(max(.001, q.s * q.k)); if (!m.chi) H.joy = .5; q.o.updateWorldMatrix(true, false); V.setFromMatrixPosition(q.o.matrixWorld); g.fx.burst(V.x, V.y + q.a * .4, V.z, 7, ['#ffe2b0', '#fff6e0', '#ffc2a0'], .9, .05, .5, 3); }
    if (m.n >= 4 && f > 4.4) { mo.togli(q.o); g.curata = null; mano = null; H.regge = 0; const v = m.v, gr = v.gen === 'piatto' ? 3 : v.g || 1; morde = null; ca.classList.remove('via'); v.togli(m.m); let tx; if (m.chi) { nutri(g, gr, v.id || v.gen); g.pet.joy = 1.6; sfx.heart(); tx = gr > 3 ? 'Ha chiesto se ce n’è ancora.' : gr > 1 ? 'Le è piaciuto molto.' : 'L’ha mangiato lo stesso.'; } else { const sec = v.gen === 'piatto' ? 60 + Math.round(30 * ricco(v.m)) : 8 + 8 * gr; if (sec) g.sprint = max(g.sprint || 0, sec); S.n.mangiati = (S.n.mangiati || 0) + 1; save(); g.emit('gnam', v.id || 'piatto'); if (gr > 1) { H.joy = 1.6; sfx.heart(); } else sfx.tick(); tx = `${gr > 3 ? 'Buonissimo!' : 'Buono!'} Per ${sec} secondi corri di più.`; } ancora(v, tx); }
  }
  // dopo aver usato una cosa: se ce n'è ancora una la tira fuori, se no la casella resta vuota
  function ancora(v, tx) { griglia(); const w2 = LV.find(q => q.k === v.k && q.gen === v.gen && v.gen !== 'piatto'); if (w2) { sel = w2; for (const b of bs) b.classList.toggle('on', b.k === w2.k); tira(w2); carta(w2.n, tx || w2.d, usi(w2)); } else { sel = null; for (const b of bs) b.classList.remove('on'); carta('', tx || ''); } }
  function libera(v, [x, y, z]) { const q = mano; if (!q || !q.su) return; mano = null; H.regge = 0; q.o.updateWorldMatrix(true, false); V.setFromMatrixPosition(q.o.matrixWorld); const d = [V.x, V.y, V.z]; sc.add(q.o); q.k = 1; q.gira = 1; sfx.whoosh?.(); vola(q, d, () => [x, y, z], .85, () => { mo.togli(q.o); (sfx.splash || sfx.pop)(); g.fx.burst(x, y + .05, z, 18, ['#ffffff', '#c9f4ff'], 1.6, .12, .7, 4); H.joy = 1.2; }, .9); v.togli(v.m); S.n.liberi = (S.n.liberi || 0) + 1; save(); g.emit('libero'); ancora(v, 'Ti ha salutato con la coda.'); }
  function messaggio(v) { const n = S.msg || 0, tx = MESSAGGI[n % MESSAGGI.length], nuovo = n < MESSAGGI.length; v.togli(v.m); S.msg = n + 1; save(); rimetti(); griglia(); sel = null; const q = oggetto(FOGLIO, .22); q.k = .3; q.o.scale.setScalar(.001); mano = q; H.regge = 1; vola(q, bocca(), manoXYZ, .4, () => { if (mano === q) { H.body.add(q.o); q.su = 1; } }); seq([72, 79, 84], .09, .14); carta(nuovo ? `Messaggio ${n + 1} di ${MESSAGGI.length}` : 'Questo l’hai già letto', '«' + tx + '»'); if (nuovo) g.gain(5, P.x, P.y + 1.1, P.z); }
  griglia(); vuota();
  // ---- girare Bea col dito
  w.addEventListener('pointerdown', e => { if (e.target !== w) return; px = e.clientX; w.setPointerCapture?.(e.pointerId); }); w.addEventListener('pointermove', e => { if (px == null) return; vg = (e.clientX - px) * .012; giro += vg; px = e.clientX; }); const su = () => { px = null; }; w.addEventListener('pointerup', su); w.addEventListener('pointercancel', su);
  const pg = g.petGo = { x: P.x, y: P.y, z: P.z, ry: dir }, tasti = e => { if (e.key === 'Escape' || e.key === 'i' || e.key === 'I') { e.preventDefault(); via(); } }; addEventListener('keydown', tasti);
  g.shot = dt => {
    t += dt; const k = ss(clamp(t / .7)); if (px == null) { giro += vg; vg *= Math.exp(-dt * 4); if (abs(vg) < .002) giro += (Math.round(giro / TAU) * TAU - giro) * min(1, dt * 1.6); } const D = por() ? 2.45 : 1.84; E.set(P.x + s0 * D, P.y + .66, P.z + c0 * D); L.set(P.x, P.y + .46, P.z); cam.position.lerpVectors(e0, E, k); V.lerpVectors(l0, L, k); const W = innerWidth, Hh = innerHeight; cam.setViewOffset(W, Hh, por() ? 0 : .285 * W * k, por() ? .25 * Hh * k : 0, W, Hh); cam.lookAt(V); H.root.visible = true; H.root.rotation.y = dir + giro;
    const [x, z] = lato(-.42, .02); pg.x = x; pg.z = z; pg.y = P.y + .50 + .02 * sin(t * 1.6);
    for (let i = volano.length; i--;) { const q = volano[i]; q.t += dt; const u = clamp(q.t / q.dur), e = ss(u), a = typeof q.a === 'function' ? q.a() : q.a, b = q.da; metti(q.q.o, lerp(b[0], a[0], e), lerp(b[1], a[1], e) + sin(u * PI) * q.alto, lerp(b[2], a[2], e), dir - .25 * (1 - e)); if (q.q.gira) q.q.o.rotation.x = u * 7; q.q.k = lerp(q.s0, q.s1, e); q.q.o.scale.setScalar(q.q.s * q.q.k); if (u >= 1) { volano.splice(i, 1); q.poi?.(); } }
    if (mano?.su && !morde) { mano.o.position.set(0, .262 + .006 * sin(t * 2.2), .262); mano.o.rotation.set(0, sin(t * .9) * .5, 0); mano.o.scale.setScalar(mano.s); }
    if (morde) mastica(min(dt, .05)); soffio -= dt;
  };
  function via(poi) { if (chiuso) return; chiuso = 1; aperto = null; removeEventListener('keydown', tasti); if (morde) { const m = morde; morde = null; m.v.togli(m.m); } g.curata = null; for (const q of volano) mo.togli(q.q.o); volano.length = 0; if (mano) mo.togli(mano.o); mano = null; mo.togli(Z); H.regge = 0; cam.clearViewOffset(); g.shot = null; g.petGo = null; H.root.rotation.y = g.head; w.classList.remove('on'); setTimeout(() => w.remove(), 320); document.body.classList.remove('guarda'); g.modal = max(0, g.modal - 1); g.tgt.set(P.x, P.y + 1, P.z); mo.pr = 0; mo.P.x = 1e9; sfx.velluto?.(); if (poi) setTimeout(poi, 40); }
  return aperto = { via, scegli: k => { const v = LV.find(q => q.k === k); if (v) scegli(v); }, get voci() { return LV; }, get mano() { return mano; }, get morde() { return morde; } };
}
export function setup(g) {
  if (trasloca()) g.ui.pts(S.pts);
  const A = g.zainoA = new Addosso(g); g.zainoSi = () => !aperto; g.ups.push(dt => A.upd(dt)); const b = document.querySelector('#bzaino'); if (b) b.addEventListener('click', () => apri(g));
  // qualcosa di nuovo è entrato: il tasto saltella e lo dice in due parole
  const salta = () => { if (!b) return; b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); };
  g.nelloZaino = t => { salta(); g.ui.toast(t ? t + ': nello zainetto' : 'Nello zainetto', 'zaino', 1900); }; g.zainoPieno = () => { sfx.no(); salta(); g.ui.toast('Lo zainetto è pieno', 'zaino', 2400); };
  g.apriZaino = o => apri(g, o); g.fornelli = (r, q) => cucina(g, r, q); addEventListener('keydown', e => { if ((e.key === 'i' || e.key === 'I') && !e.repeat && !e.target.closest?.('input') && !g.modal && !aperto) { e.stopImmediatePropagation(); apri(g); } });
}
