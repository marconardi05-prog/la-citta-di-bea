// L'orto di Bea: si semina, si innaffia, cresce col tempo vero (anche a gioco chiuso), si raccoglie. E l'orto stesso diventa sempre più grande, fino alla serra di vetro.
// Le forme: js/ortoforme.js e js/piante3.js. I semi: js/semi.js. Niente appassisce mai: chi non torna per una settimana trova tutto pronto.
import * as T from 'three';
import { Geo, clamp, lerp, ss } from './core.js';
import { S, save } from './save.js';
import { SEMI, ORTI, tempo } from './semi.js';
import { pianta, FRUTTI, bustina, raccolto, alta } from './piante3.js';
import { annaffiatoio, SUOLO_O, CART } from './ortoforme.js';
import { inMondo } from './villa.js';
import { metti, cista } from './merce.js';
import { fotina } from './banco.js';
import { el } from './ui.js';
import { sfx, note, seq } from './audio.js';
const PI = Math.PI, { sin, cos, max, min, hypot, random, atan2 } = Math, ADESSO = () => Date.now();
// lo stato: v la versione, p i posti { s: seme, t: quando, r: secondi guadagnati innaffiando, w: in quali fasi è stata innaffiata }
export const stato = () => { const o = S.orto ||= { v: 1, p: {} }; o.p ||= {}; o.v = clamp(o.v || 1, 1, 6); if (!S.semi) S.semi = { ravanello: 3, margherita: 1 }; return o; };
export const quantiSemi = k => S.semi?.[k] || 0;
const passati = p => max(0, (ADESSO() - p.t) / 1000) + (p.r || 0), dura = p => SEMI[p.s].m * 60;
export const fase = p => { if (p.t > ADESSO()) p.t = ADESSO(); const k = passati(p) / dura(p); return k >= 1 ? 4 : k >= .70 ? 3 : k >= .35 ? 2 : k >= .06 ? 1 : 0; };
export const manca = p => max(0, dura(p) - passati(p));
const sete = (p, f = fase(p)) => f < 4 && !((p.w || 0) >> f & 1);
// ogni forma si costruisce una volta sola, e poi si posa dove serve
const FORME = new Map(), forma = (k, f) => { const c = f < 1 ? 'seme' : k + f; let G = FORME.get(c); if (!G) { G = new Geo(); pianta(G, k, SEMI[k], f); FORME.set(c, G); } return G; };
const FR = new Map(), frutto = k => { let g = FR.get(k); if (!g) { const G = new Geo(); FRUTTI[k] ? FRUTTI[k](G, 1.15) : raccolto(G, k, SEMI[k]); FR.set(k, g = G.build()); } return g; };

export function setup(g) {
  const W = g.W, pod = W.podere, mo = W.motore, st = stato(); let verdi = null, firma = '', cose = [], occupato = 0, FA = null;
  const O = () => pod.orto, mondo = (u, w) => inMondo(O().X + u, O().Z + w), posto = i => { for (const a of O().aiuole) if (i >= a.da && i < a.da + a.P.length) return a.P[i - a.da]; return null; };
  const vicina = () => { const [x, z] = mondo(2.6, 0); return hypot(g.p.x - x, g.p.z - z); };
  // ---------------------------------------------------------------- le piante: un disegno solo per tutto l'orto, rifatto quando qualcosa cambia
  const scrivi = () => Object.entries(st.p).map(([i, p]) => { const f = fase(p); return i + p.s + f + (sete(p, f) ? '' : 'w'); }).join();
  function pianta3(brilla) {
    const q = scrivi(); if (q === firma && verdi) return; const prima = new Set(firma.split(',')); firma = q; if (verdi) { mo.togli(verdi); verdi = null; } const G = new Geo(), L = Object.entries(st.p); if (!L.length) return;
    for (const [i, p] of L) { const P = posto(+i); if (!P) continue; const f = fase(p), k = O().aiuole.find(a => +i >= a.da && +i < a.da + a.P.length)?.vasi, x = O().X + P[0], z = O().Z + P[1], bagnata = f < 4 && !sete(p, f); G.innesta(forma(p.s, f), x, SUOLO_O - .02, z, (+i * 2.4) % 6.28 * (/uva|mais|stella/.test(p.s) ? 0 : 1) - (/uva|stella/.test(p.s) ? PI / 2 : 0), (k ? .95 : 1.06) + (+i * 7 % 5) * .02); if (bagnata) G.disc(x, SUOLO_O - .010, z, k ? .20 : .235, '#5a3420', 18); if (brilla && !prima.has(i + p.s + f + (bagnata || f > 3 ? 'w' : ''))) { const [X, Z] = inMondo(x, z); g.fx.burst(X, SUOLO_O + alta(p.s, f) * .7, Z, 7, ['#c8f29e', '#ffffff', '#ffe27a'], 1, .13, .7, 1); } }
    verdi = mo.mobile(G.build({ k0: mo.k0 || 0 }), 'both', pod.root); verdi.castShadow = true; verdi.updateMatrixWorld(true); mo.pr = 0; mo.P.x = 1e9;
  }
  // ---------------------------------------------------------------- i tasti: uno per innaffiare o raccogliere, uno per seminare
  const pieni = a => a.P.map((_, k) => a.da + k).filter(i => st.p[i]), vuoti = a => a.P.map((_, k) => a.da + k).filter(i => !st.p[i]), pronti = a => pieni(a).filter(i => fase(st.p[i]) > 3), assetati = a => pieni(a).filter(i => sete(st.p[i]));
  function monta() {
    for (const q of cose) g.drop(q); cose = []; const cosa = o => { const q = g.thing(o); if (g.things !== g.fuori) { g.things.splice(g.things.indexOf(q), 1); g.fuori.push(q); } return q; }; const libero = () => !occupato && !g.arredo?.on;
    for (const a of O().aiuole) {
      const [x, z] = mondo(a.u, a.w), r = max(a.hu, a.hw) + .95, y = .3;
      const uno = cosa({ x, z, y, r, icon: 'goccia', label: 'Innaffia', when: () => { if (!libero() || !pieni(a).length) return false; const n = pronti(a).length, s = assetati(a).length; uno.label = n ? 'Raccogli' : s ? 'Innaffia' : 'Quanto manca?'; uno.icon = n ? 'mano' : s ? 'goccia' : 'orologio'; return true; }, fn: () => pronti(a).length ? raccogli(a) : assetati(a).length ? innaffia(a) : quanto(a) });
      const due = cosa({ x: x + .01, z, y, r, icon: 'fiore', label: 'Semina', when: () => libero() && vuoti(a).length > 0, fn: () => semina(a) }); cose.push(uno, due);
    }
    if (st.v < 6) { const [x, z] = mondo(CART(pod.f) - .1, 1.42); cose.push(cosa({ x, z, y: .3, r: 1.05, icon: 'piu', label: 'Ingrandisci l’orto', when: libero, fn: () => carta() })); }
    firma = ''; pianta3();
  }
  const quanto = a => { const L = pieni(a).map(i => st.p[i]).sort((p, q) => manca(p) - manca(q)), p = L[0]; g.say('pet', `${SEMI[p.s].n}: ${L.length > 1 && manca(L.at(-1)) - manca(p) > 60 ? 'le prime ' : ''}tra ${tempo(manca(p))}.`, 3600); };
  // Bea si gira verso quello che sta facendo
  const verso = (x, z) => { g.head = atan2(x - g.p.x, z - g.p.z); };
  // ---------------------------------------------------------------- raccogliere: una pianta dopo l'altra, e tutto vola nello zainetto
  const volo = []; g.ups.push(dt => { for (let i = volo.length; i--;) { const q = volo[i]; q.t += dt; if (q.t < 0) continue; if (!q.o) { q.o = new T.Mesh(frutto(q.k), mo.M.both); q.o.rotation.order = 'YXZ'; g.world.add(q.o); sfx.pop(); g.fx.burst(q.x, q.y, q.z, 5, ['#c8f29e', '#ffffff', '#c98a5a'], 1.1, .12, .5, 2); } const k = min(1, q.t / .62), e = k * k * (3 - 2 * k), a = g.head + PI; q.o.position.set(lerp(q.x, g.p.x + sin(a) * .12, e), lerp(q.y, g.p.y + .55, e) + sin(k * PI) * .55, lerp(q.z, g.p.z + cos(a) * .12, e)); q.o.rotation.y = q.t * 7; q.o.scale.setScalar(k < .2 ? .4 + k * 3 : k > .8 ? 1 - (k - .8) * 4 : 1); if (k >= 1) { q.o.removeFromParent(); volo.splice(i, 1); note(72 + (q.n * 2) % 14, .09, .10); } } });
  function raccogli(a) {
    const L = pronti(a), [bx, bz] = mondo(a.u, a.w); let n = 0, pieno = 0; const T0 = {}; verso(bx, bz);
    for (const i of L) { const p = st.p[i], s = SEMI[p.s], P = posto(i), [x, z] = mondo(...P); if (!cista({ t: 'orto', k: p.s })) { pieno = 1; break; } for (let j = 0; j < s.q; j++) { metti({ t: 'orto', k: p.s, v: s.v }); volo.push({ k: p.s, x: x + (j - (s.q - 1) / 2) * .10, y: SUOLO_O + alta(p.s, 4) * .7, z, t: -n * .09, n: n++ }); } T0[s.n] = (T0[s.n] || 0) + s.q; delete st.p[i]; S.n.orto = (S.n.orto || 0) + 1; g.emit('orto', p.s); }
    save(); firma = '-'; pianta3(); if (n) { g.hero.joy = 1.8; const N = Object.entries(T0); setTimeout(() => g.nelloZaino(N.length > 2 ? N.length + ' raccolti diversi' : N.map(([k, q]) => k + (q > 1 ? ' ×' + q : '')).join(' e ')), 420); } if (pieno) setTimeout(() => g.zainoPieno(), n ? 2200 : 0);
  }
  // ---------------------------------------------------------------- innaffiare: due secondi con l'annaffiatoio, su tutta l'aiuola
  let anna = null;
  function innaffia(a) {
    if (occupato) return; occupato = 1; const H = g.hero, L = assetati(a), [bx, bz] = mondo(a.u, a.w); verso(bx, bz); g.v.set(0, 0, 0); g.modal++; g.ui.action(null); if (!anna) { const G = new Geo(); annaffiatoio(G, .72); anna = G.build(); } const o = mo.mobile(anna, 'both', H.body); o.position.set(.02, .22, .27); o.rotation.set(0, -PI / 2, 0); o.castShadow = true; H.regge = 1; mo.pr = 0; mo.P.x = 1e9; let t = 0, fatto = 0; const DU = .5 + min(2.2, .9 + L.length * .22); sfx.acqua?.(1);
    const testa = new T.Vector3(); g.cine = dt => {
      t += dt; H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.update(dt, 0, 0, 0); H.regge = 1; const k = clamp(t / .35) * clamp((DU + .3 - t) / .3); o.rotation.z = -.62 * k; o.position.y = .22 + .10 * k;
      if (t > .3 && t < DU) { o.updateWorldMatrix(true, false); testa.set(.19, .19, 0).applyMatrix4(o.matrixWorld); for (let j = 0; j < 3; j++) { const [X, Z] = mondo(...posto(L[random() * L.length | 0])), dx = X - testa.x + (random() - .5) * .3, dz = Z - testa.z + (random() - .5) * .3, T1 = .55; g.fx.add(testa.x, testa.y, testa.z, dx / T1, 1.0, dz / T1, random() < .3 ? '#ffffff' : '#8fdcff', .09, T1, 6.2); } if (random() < dt * 9) note(84 + (random() * 9 | 0), .05, .03); }
      if (t > DU * .62 && !fatto) { fatto = 1; for (const i of L) { const p = st.p[i], f = fase(p); if (f > 3) continue; p.w = (p.w || 0) | 1 << f; p.r = (p.r || 0) + manca(p) * .18; } save(); firma = '-'; pianta3(1); g.emit('innaffia', L.length); }
      if (t > DU + .3) { g.cine = null; H.regge = 0; mo.mob.splice(mo.mob.indexOf(o), 1); o.removeFromParent(); g.modal = max(0, g.modal - 1); occupato = 0; H.joy = 1.2; }
    };
  }
  // ---------------------------------------------------------------- seminare: in basso le bustine che ha, ogni tocco un seme nel primo posto libero
  function semina(a) {
    const miei = () => Object.keys(SEMI).filter(k => quantiSemi(k) > 0); if (occupato) return; if (!miei().length) { sfx.no(); return g.say('pet', 'Ci vogliono i semi. Li vende il Fioraio, in piazza.', 4200); }
    occupato = 1; const H = g.hero, cam = g.cam, [bx, bz] = mondo(a.u, a.w), E = cam.position.clone(), L = g.tgt.clone(), A = new T.Vector3(), B = new T.Vector3(), por = () => cam.aspect < .85, lato = a.u > 2.6 ? -1 : 1; let t = 0, via = 0, chiudo = 0; const cade = []; verso(bx, bz); g.v.set(0, 0, 0); g.modal++; g.ui.action(null); document.body.classList.add('guarda'); sfx.velluto?.();
    // Bea si mette in fondo all'aiuola, di lato, così non copre i posti
    const largo = max(a.hw, a.hu), F = clamp(a.w + (a.w > 0 ? -1 : 1) * (a.hw + .52), -4.6, 4.6), [hx, hz] = mondo(a.u + lato * (a.hu + .42), a.vasi ? a.w * .80 : F), da = g.p.clone(), H0 = g.C.top(hx, hz, .5, .5).h || .03;
    const w = el('div', 'semw'), fi = el('div', 'semf'), fa = el('button', 'bt semx', 'Fatto', () => fine()), ti = el('b', 'semt'); w.append(ti, fa, fi); document.body.append(w); requestAnimationFrame(() => w.classList.add('on'));
    const scritte = () => { const n = vuoti(a).length; ti.textContent = n ? 'Che cosa piantiamo?' : 'Tutto pieno!'; }; const B1 = new Map();
    for (const k of miei()) { const s = SEMI[k], b = el('button', 'semb'), f = el('span'), n = el('em'); f.append(fotina(g, 'semi:' + k, G => bustina(G, k, s), 150)); b.append(f, el('b', '', s.n), el('small', '', tempo(s.m * 60)), n); b.setAttribute('aria-label', s.n); b.onclick = () => butta(k, b); b.agg = () => { n.textContent = '×' + quantiSemi(k); b.classList.toggle('zero', !quantiSemi(k)); }; b.agg(); B1.set(k, b); fi.append(b); }
    scritte();
    function butta(k, b) { if (chiudo) return; const i = vuoti(a)[0]; if (i == null || !quantiSemi(k)) return sfx.no(); S.semi[k]--; st.p[i] = { s: k, t: ADESSO() }; save(); b.agg(); b.classList.remove('si'); void b.offsetWidth; b.classList.add('si'); const [X, Z] = mondo(...posto(i)); cade.push({ X, Z, t: 0 }); g.hero.joy = .6; verso(X, Z); sfx.dig?.(); g.emit('semina', k); scritte(); if (!vuoti(a).length || !miei().length) setTimeout(fine, 900); }
    function fine() { if (chiudo) return; chiudo = 1; w.classList.remove('on'); setTimeout(() => w.remove(), 260); document.body.classList.remove('guarda'); g.cine = null; g.shot = null; g.modal = max(0, g.modal - 1); occupato = 0; firma = '-'; pianta3(); removeEventListener('keydown', tk); const p = Object.values(st.p).sort((p, q) => q.t - p.t)[0]; if (p && ADESSO() - p.t < 30e3 && !(S.n.semina > 2)) { S.n.semina = (S.n.semina || 0) + 1; g.say('pet', `Ora un po’ d’acqua, e tra ${tempo(manca(p))} si raccoglie.`, 4200); } }
    const tk = e => { if (e.key === 'Escape') fine(); }; addEventListener('keydown', tk);
    g.shot = dt => { t += dt; const p = por(), d = largo * (p ? 1.35 : .85) + (p ? 1.5 : 1.45), k = 1 - Math.exp(-dt * 5); const [ax, az] = mondo(a.u + lato * d * .86, a.w), [lx, lz] = mondo(a.u + lato * (p ? .22 : .50), a.w); A.set(ax, SUOLO_O + d * (p ? 1.45 : 1.22), az); B.set(lx, SUOLO_O - (p ? .42 : .24), lz); E.lerp(A, k); L.lerp(B, k); cam.position.copy(E); cam.lookAt(L); };
    g.cine = dt => { via = min(1, via + dt * 3); const e = ss(0, 1, via); g.p.set(lerp(da.x, hx, e), max(H0, lerp(da.y, H0, e)), lerp(da.z, hz, e)); H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.update(dt, via < 1 ? 2 : 0, 0, 0); if (via >= 1 && !cade.length) verso(bx, bz);
      for (let i = cade.length; i--;) { const q = cade[i]; q.t += dt; if (q.t < .36) { if (random() < dt * 60) g.fx.add(q.X + (random() - .5) * .05, SUOLO_O + .5 - q.t * 1.2, q.Z + (random() - .5) * .05, 0, -.5, 0, '#ffe0a0', .07, .3, 3); } else { g.fx.burst(q.X, SUOLO_O + .05, q.Z, 9, ['#8a5638', '#b07a50', '#c8f29e'], 1.2, .12, .5, 4); sfx.tonfo?.(); note(67 + i * 2, .08, .08); cade.splice(i, 1); firma = '-'; pianta3(); } } };
  }
  // ---------------------------------------------------------------- ingrandire
  const prossimo = () => { const n = st.v + 1, o = ORTI[n]; return o ? { id: 'orto:' + n, lv: n, n: o.n, p: o.p, d: o.d, ic: 'fiore', c: '#8fd46a', foto: 'orto' + n, fn: () => carta() } : null; }; g.ortoNuovo = prossimo;
  const carta = () => { const q = prossimo(); if (q && !g.progetti?.('orto', q.lv)) g.carta(q, { no: g.inside || vicina() > 16 ? 'Si ingrandisce dal cartello dell’orto, a casa tua.' : '', verbo: 'Costruisci', compra: () => cresce(q.lv) }); };
  function rifai() { pod.lOrto(st.v, 1); g.mobilia?.fuori(); g.st.citta(mo, [...W.ruota, W.caroG, ...(W.ombrosi || [])]); }
  // cinque secondi: la nuvola di terra e foglie, e l'orto nuovo che salta su
  function cresce(n) {
    const q = prossimo(); if (occupato || !q || q.lv !== n || !g.spendi(q.p, 'orto:' + n)) return; occupato = 1; st.v = n; if (S.meta === q.id) S.meta = ''; save(1); const cam = g.cam, H = g.hero, E = cam.position.clone(), L = g.tgt.clone(), A = new T.Vector3(), B = new T.Vector3(), [cx, cz] = mondo(2.6, 0), por = cam.aspect < .85, [bx, bz] = mondo(-1.9, .1); let t = 0, fatto = 0, botto = 0, M = null; const da = g.p.clone(); g.modal++; g.ui.action(null); g.v.set(0, 0, 0); g.ui.bars(true); sfx.fischio?.();
    g.shot = dt => { const u = ss(0, 1, clamp(t / 5.2)), D = (n > 4 ? 11.5 : 9) * (por ? 1.45 : 1), an = lerp(-.62, .42, u), [X, Z] = mondo(2.6 - cos(an) * D, sin(an) * D), k = 1 - Math.exp(-dt * 3); A.set(X, (n > 4 ? 5.0 : 4.6) * (por ? 1.3 : 1), Z); B.set(cx, n > 4 ? 1.7 : .7, cz); E.lerp(A, k); L.lerp(B, k); cam.position.copy(E); cam.lookAt(L); };
    g.cine = dt => { t += dt; const e = clamp(t / .7); g.p.set(lerp(da.x, bx, e), g.C.top(lerp(da.x, bx, e), lerp(da.z, bz, e), 1, .6).h, lerp(da.z, bz, e)); verso(cx, cz); H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.update(dt, e < 1 ? 3 : 0, 0, 0);
      if (t > .5 && t < 2.5) { for (let i = 0; i < 5; i++) { const [X, Z] = mondo(random() * 5.2, (random() - .5) * 10.6); g.fx.add(X, .2 + random() * 1.6, Z, (random() - .5) * 1.4, .7 + random() * 1.4, (random() - .5) * 1.4, ['#ffffff', '#f3e2cc', '#ffe6f0', '#c8f29e'][random() * 4 | 0], .55 + random() * .5, .9, .4); } if ((botto -= dt) < 0) { botto = .16; sfx.bussa?.(); } }
      if (t > 1.7 && !fatto) { fatto = 1; rifai(); M = [...pod.ortoO, verdi].filter(Boolean); seq([60, 64, 67, 72, 76, 79, 84], .09, .16); }
      if (M) { const u = t - 1.7, s = u > 1.5 ? 1 : 1 - Math.exp(-4.6 * u) * cos(9.5 * u); for (const o of M) { o.scale.set(1, max(.02, s), 1); o.updateMatrixWorld(true); } if (u > 1.6) M = null; }
      if (t > 3.3 && fatto < 2) { fatto = 2; H.joy = 3; for (let i = 0; i < 6; i++) { const [X, Z] = mondo(random() * 5.2, (random() - .5) * 9); g.fx.burst(X, 1.5 + random() * 2, Z, 14, ['#ffd23f', '#ff9fc4', '#8fe0ff', '#c8f29e'], 2.4, .22, 1.1, 1.6); } g.ui.big(q.n, `${ORTI[n].posti} posti da coltivare`, 2600); }
      if (t > 5.6) { g.cine = null; g.shot = null; g.modal = max(0, g.modal - 1); g.ui.bars(false); occupato = 0; g.emit('ortoNuovo', n); } };
  }
  // ---------------------------------------------------------------- le farfalle della grande serra
  function farfalle() { FA?.forEach(q => { q.a.removeFromParent(); }); FA = null; if (st.v < 6) return; const C = ['#ff8fc4', '#ffc83d', '#8f7cff', '#6fd0ff', '#ff9f5f']; FA = C.map((c, i) => { const a = new T.Group(), ali = [-1, 1].map(s => { const G = new Geo(); G.at(s * .045, 0, .012, 0, [.045, .006, .038]); G.ball(0, 0, 0, 1, c, 8); G.up(); G.at(s * .032, 0, -.034, 0, [.032, .006, .028]); G.ball(0, 0, 0, 1, '#fff3e0', 7); G.up(); const m = new T.Mesh(G.build(), mo.M.both); a.add(m); return m; }), G = new Geo(); G.rod([0, 0, -.04], [0, 0, .05], .007, '#5a3a5a', 5); a.add(new T.Mesh(G.build(), mo.M.both)); pod.root.add(a); return { a, ali, i }; }); }
  pod.dopoOrto = () => { monta(); farfalle(); }; pod.dopoOrto();
  let conto = 0; g.ups.push(dt => { if (g.inside) return; const d = vicina(); if (d > 60) return; if ((conto -= dt) < 0) { conto = 1; if (!occupato) pianta3(d < 14); }
    if (FA && d < 26) { const t = ADESSO() / 1000 % 1e5; for (const { a, ali, i } of FA) { const w = t * (.35 + i * .05) + i * 2.1; a.position.set(O().X + 2.6 + sin(w * 1.3 + i) * 1.9, 1.35 + sin(w * 2.1) * .45 + i * .12, O().Z + sin(w * .7 + i * 1.7) * 4.6); a.rotation.y = w * 1.3 + PI / 2; const s = sin(t * 15 + i) * 1.0; ali[0].rotation.z = -s; ali[1].rotation.z = s; } } });
  g.orto = { stato: st, raccogli, innaffia, semina, cresce, carta, rifai, pianta3, aiuole: () => O().aiuole, mondo };
}
