// Il giardino che cresce, l'angolo della tartaruga e la capanna: si costruiscono un passo alla volta, e intanto si usano.
// I nomi e i prezzi: js/crescono.js. Le forme: js/angoliforme.js e js/capanna.js. Si guardano prima nei progetti (js/progetti.js).
import * as T from 'three';
import { Geo, U, clamp, lerp, ss } from './core.js';
import { S, save } from './save.js';
import { CRE, passo, dopo } from './crescono.js';
import { fotina } from './banco.js';
import { figurina, LAGO, CUSC, CASINA, SCIV, discesa } from './angoliforme.js';
import { inMondo } from './villa.js';
import { XG, ZG, VT, TERRA_T } from './giardino.js';
import { sfx, seq, note } from './audio.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, max, min, hypot, random, atan2 } = Math, V = new T.Vector3(), COR = ['#ffd23f', '#ff9fc4', '#8fe0ff', '#c8f29e'];

export function setup(g) {
  const W = g.W, pod = W.podere, mo = W.motore; let occupato = 0, cose = [], FA = null;
  const X0 = () => TERRA_T.x[pod.f], mondo = (u, w) => inMondo(X0() + u, VT.z + w), ombre = () => g.st.citta(mo, [...W.ruota, W.caroG, ...(W.ombrosi || [])]);
  // ---------------------------------------------------------------- rifare: prova dice quali passi si stanno solo guardando
  function rifai() { pod.gliAngoli(1); g.mobilia?.fuori(); ombre(); }
  const prova = (k, n) => { pod.prova = k ? { [k]: n } : null; rifai(); };
  // ---------------------------------------------------------------- i tasti vicino alla tartaruga
  function monta() {
    for (const q of cose) g.drop(q); cose = []; const cosa = o => { const q = g.thing(o); if (g.things !== g.fuori) { g.things.splice(g.things.indexOf(q), 1); g.fuori.push(q); } cose.push(q); }, libero = () => !occupato && !g.arredo?.on, v = passo('tarta'), [x, z] = mondo(-1.0, .15);
    cosa({ x, z, r: 1.7, icon: 'tarta', label: ['', 'Falla riposare', 'Mandala nella casetta', 'Falla nuotare', 'Falla scivolare', 'Falla giocare'][v], when: libero, fn: () => gioca(v) });
    if (dopo('tarta')) { const [a, b] = mondo(.95, 1.42); cosa({ x: a, z: b, r: 1.0, icon: 'piu', label: 'Ingrandisci il suo angolo', when: libero, fn: () => carta('tarta') }); } farfalle();
  }
  // ---------------------------------------------------------------- la tartarughina gioca: si riposa, entra in casa, nuota, scivola. Con la levetta si smette quando si vuole
  function gioca(v) {
    if (occupato) return; occupato = 1; const H = g.hero, E = g.cam.position.clone(), L = g.tgt.clone(), A = new T.Vector3(), B = new T.Vector3(), qui = (u, w, y = .06) => { const [x, z] = mondo(u, w); return [x, y, z]; }, P = [], da = (a, b, d, fn, su = 0) => P.push({ a, b, d, fn, su }), inizio = [g.pp.x, g.pp.y, g.pp.z], por = g.cam.aspect < .85; let t = 0, i = 0, fine = 0, giri = 0; g.v.set(0, 0, 0); g.modal++; g.ui.action(null);
    const lago = a => qui(LAGO.u + sin(a) * .58, LAGO.w + cos(a) * .58, .07), d0 = PI / 2 - .35, porta = [CASINA.u + sin(d0) * 1.15, CASINA.w + cos(d0) * 1.15], dentro = [CASINA.u + sin(d0) * .45, CASINA.w + cos(d0) * .45], spruzzo = (n = 16) => { g.fx.burst(g.pp.x, .2, g.pp.z, n, ['#ffffff', '#c9f4ff', '#9fe0ff'], 2.2, .17, .7, 6); sfx.acqua?.(.5); }, cuori = () => { g.fx.burst(g.pp.x, g.pp.y + .5, g.pp.z, 9, ['#ff6f9c', '#ffc2d8', '#ffffff'], 1.1, .17, .9, .8); g.pet.joy = 1.4; };
    if (v === 1) { const c = qui(CUSC.u, CUSC.w, .24); da(inizio, c, 1.1, () => { g.pet.sleep = 1; sfx.purr?.(); }, .25); da(c, c, 3.6, () => { g.pet.sleep = 0; cuori(); }); }
    else {
      const a = qui(...porta), b = qui(...dentro); da(inizio, a, 1.2, null, .25); da(a, b, .7, () => { g.pet.root.visible = false; sfx.pop(); note(72, .08, .1); });
      if (v < 5) { da(b, b, 1.1, () => { g.pet.root.visible = true; }); da(b, a, .7, cuori); if (v === 2) da(a, a, 1.3, null); } else { const c = qui(CASINA.u, CASINA.w, 1.12); da(c, c, .9, () => { g.pet.root.visible = true; g.fx.burst(c[0], c[1] + .4, c[2], 16, COR, 1.8, .18, .9, 1.4); seq([72, 76, 79, 84], .07, .12); g.pet.joy = 1.6; }); da(c, c, 1.5, null); }
      if (v >= 3) { let p = P.at(-1).b; if (v >= 4) { const s = qui(SCIV.u, SCIV.w + .52), c = qui(SCIV.u, SCIV.w, SCIV.h + .05), D = discesa().map(([q]) => qui(q[0], q[2], q[1] + .04)); da(p, s, 1.0, null, v > 4 ? .5 : .15); da(s, c, .9, () => sfx.whoosh?.()); D.forEach((q, j) => da(j ? D[j - 1] : c, q, .17 - j * .009, j === D.length - 1 ? () => spruzzo(34) : null)); p = D.at(-1); } const a0 = atan2(-.72, .30), R0 = lago(a0); da(p, R0, .35, () => { if (v === 3) spruzzo(); }, v === 3 ? .3 : 0); const n = 22; for (let j = 1; j <= n; j++) da(lago(a0 + (j - 1) / n * TAU * 1.5), lago(a0 + j / n * TAU * 1.5), .15, j % 4 ? null : () => spruzzo(5)); const u = lago(a0 + TAU * 1.5), f = qui(-.9, .6, .10); da(u, f, .8, cuori, .4); da(f, f, 1.1, null); }
    }
    const verso = () => { g.head += (((atan2(g.pp.x - g.p.x, g.pp.z - g.p.z) - g.head + PI * 3) % TAU) - PI) * .08; };
    g.shot = dt => { const [x, z] = mondo(por ? 2.7 : 1.35, .35), [a, b] = mondo(-2.15, .1), k = 1 - Math.exp(-dt * 3); A.set(x, por ? 4.0 : 2.95, z); B.set(lerp(a, g.pp.x, .25), .30, lerp(b, g.pp.z, .25)); E.lerp(A, k); L.lerp(B, k); g.cam.position.copy(E); g.cam.lookAt(L); };
    g.petGo = { x: inizio[0], y: inizio[1], z: inizio[2], ry: 0 };
    g.cine = dt => {
      t += dt; { const [bx, bz] = mondo(-.62, -1.02), k = 1 - Math.exp(-dt * 5); g.p.x += (bx - g.p.x) * k; g.p.z += (bz - g.p.z) * k; } H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.update(dt, 0, 0, 0); verso(); const q = P[i], k = clamp(t / q.d), e = q.d > .3 ? ss(0, 1, k) : k, o = g.petGo; o.x = lerp(q.a[0], q.b[0], e); o.y = lerp(q.a[1], q.b[1], e) + sin(k * PI) * q.su; o.z = lerp(q.a[2], q.b[2], e); if (hypot(q.b[0] - q.a[0], q.b[2] - q.a[2]) > .02) o.ry = atan2(q.b[0] - q.a[0], q.b[2] - q.a[2]); g.pp.set(o.x, o.y, o.z); giri += dt; if (k >= 1) { q.fn?.(); i++; t = 0; if (i >= P.length) fine = 1; } if (giri > .8 && hypot(...g.stick()) > .6) fine = 1;
      if (fine) { g.cine = g.shot = null; g.petGo = null; g.pet.sleep = 0; g.pet.root.visible = true; g.modal = max(0, g.modal - 1); occupato = 0; S.n.giocatarta = (S.n.giocatarta || 0) + 1; save(); g.emit('giocatarta', v); }
    };
  }
  // ---------------------------------------------------------------- andare avanti di un passo
  const figure = {}, figura = async (k, n) => { figure[k + n] ||= k === 'capanna' ? (C => G => C.capanna(G, n, .3))(await import('./capanna.js')) : G => figurina(G, k, n); }, conFigura = (q, k) => { const f = figure[k + q.lv]; return f ? { ...q, tela: () => fotina(g, 'cre:' + k + q.lv, f, 200) } : q; };
  const carta = async k => { let q = dopo(k); if (!q || g.progetti?.(k, q.lv)) return; const isola = k === 'capanna'; await figura(k, q.lv); q = conFigura(q, k); g.carta(q, { no: isola && g.inside?.id !== 'maldive' ? 'Si ingrandisce sull’isola, alle Maldive.' : '', verbo: 'Costruisci', compra: () => cresce(k, q.lv) }); };
  function paga(k, n) { const q = dopo(k); if (occupato || !q || q.lv !== n || !g.spendi(q.p, q.id)) return null; S.cre[k] = n; if (S.meta === q.id) S.meta = ''; save(1); return q; }
  function cresce(k, n) {
    const q = paga(k, n); if (!q) return; const isola = g.inside?.id === 'maldive';
    if (k === 'capanna' && !isola) { g.hero.joy = 2.4; seq([60, 64, 67, 72, 76, 79, 84], .09, .16); g.ui.big(q.n, 'Ti aspetta alle Maldive', 3000); g.stanze?.get('maldive')?.capanna?.metti(); g.emit('crescono', k); return; }
    occupato = 1; const cam = g.cam, H = g.hero, E = cam.position.clone(), L = g.tgt.clone(), A = new T.Vector3(), B = new T.Vector3(), por = cam.aspect < .85 ? 1.4 : 1, K = isola ? g.inside.capanna : null, luogo = K ? (a, b) => K.dove(a, b) : k === 'tarta' ? (a, b) => mondo(a, b) : (a, b) => inMondo(XG + a, 10.5 + b), C = K ? { c: [0, .6], y: 1.5 + K.y, h: 4.6, D: 9.5, bea: [0, 6.2], l: 5, p: 5, a: [-.5, .55] } : k === 'tarta' ? { c: [-2.2, 0], y: .6, h: 4.0, D: 7.4, bea: [1.5, 0], l: 4.4, p: 5.4, a: [PI / 2 - .6, PI / 2 + .35] } : { c: [0, 0], y: 1.2, h: 5.4, D: 12.5, bea: [.3, 6.9], l: 7, p: 9, a: [-.55, .40] };
    const [cx, cz] = luogo(...C.c), [bx, bz] = luogo(...C.bea), y0 = K ? K.y - .2 : 0; let t = 0, fatto = 0, botto = 0, M = null; const da = g.p.clone(); g.modal++; g.ui.action(null); g.v.set(0, 0, 0); g.ui.bars(true); sfx.fischio?.();
    g.shot = dt => { const u = ss(0, 1, clamp(t / 5.2)), D = C.D * por, an = lerp(C.a[0], C.a[1], u), [X, Z] = luogo(C.c[0] + sin(an) * D, C.c[1] + cos(an) * D), e = 1 - Math.exp(-dt * 3); A.set(X, y0 + C.h * (por > 1 ? 1.25 : 1), Z); B.set(cx, C.y, cz); E.lerp(A, e); L.lerp(B, e); cam.position.copy(E); cam.lookAt(L); };
    g.cine = dt => {
      t += dt; const e = clamp(t / .7), x = lerp(da.x, bx, e), z = lerp(da.z, bz, e); g.p.set(x, g.C.top(x, z, max(da.y, 1.5), .6).h, z); g.head = atan2(cx - g.p.x, cz - g.p.z); H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); H.update(dt, e < 1 ? 3 : 0, 0, 0);
      if (t > .5 && t < 2.5) { for (let i = 0; i < 5; i++) { const [X, Z] = luogo(C.c[0] + (random() - .5) * C.l, C.c[1] + (random() - .5) * C.p); g.fx.add(X, y0 + .2 + random() * 1.8, Z, (random() - .5) * 1.4, .7 + random() * 1.4, (random() - .5) * 1.4, ['#ffffff', '#f3e2cc', '#ffe6f0', '#c8f29e'][random() * 4 | 0], .55 + random() * .5, .9, .4); } if ((botto -= dt) < 0) { botto = .16; sfx.bussa?.(); } }
      if (t > 1.7 && !fatto) { fatto = 1; if (K) { K.metti(); M = [K.o]; } else { rifai(); M = [pod.angM[k === 'tarta' ? 1 : 0]].filter(Boolean); } seq([60, 64, 67, 72, 76, 79, 84], .09, .16); }
      if (M) { const u = t - 1.7, s = u > 1.5 ? 1 : 1 - Math.exp(-4.6 * u) * cos(9.5 * u); for (const o of M) { o.scale.set(1, max(.02, s), 1); o.updateMatrixWorld(true); } if (u > 1.6) M = null; }
      if (t > 3.3 && fatto < 2) { fatto = 2; H.joy = 3; for (let i = 0; i < 6; i++) { const [X, Z] = luogo(C.c[0] + (random() - .5) * C.l, C.c[1] + (random() - .5) * C.p); g.fx.burst(X, y0 + 1.5 + random() * 2, Z, 14, COR, 2.4, .22, 1.1, 1.6); } g.ui.big(q.n, k === 'giardino' ? 'Il tuo giardino' : k === 'tarta' ? 'È tutto per lei' : 'La tua capanna', 2600); }
      if (t > 5.6) { g.cine = null; g.shot = null; g.modal = max(0, g.modal - 1); g.ui.bars(false); occupato = 0; if (!K) g.mobilia?.controlla?.().length && g.mobilia.fuori(); g.emit('crescono', k); }
    };
  }
  // ---------------------------------------------------------------- farfalle di giorno, lucciole di notte: dal quarto passo del giardino
  function farfalle() {
    const v = pod.prova?.giardino || passo('giardino'); if (v < 4) { FA?.forEach(q => q.a.removeFromParent()); FA = null; return; } if (FA) return;
    FA = ['#ff8fc4', '#ffc83d', '#8f7cff', '#6fd0ff', '#ff9f5f', '#ffffff', '#c9a2ff', '#ff6f9c'].map((c, i) => { const a = new T.Group(), ali = [-1, 1].map(s => { const G = new Geo(); G.at(s * .060, 0, .016, 0, [.060, .007, .050]); G.ball(0, 0, 0, 1, c, 8); G.up(); G.at(s * .043, 0, -.045, 0, [.043, .007, .038]); G.ball(0, 0, 0, 1, '#fff3e0', 7); G.up(); const m = new T.Mesh(G.build(), mo.M.both); a.add(m); return m; }), G = new Geo(); G.rod([0, 0, -.05], [0, 0, .065], .009, '#5a3a5a', 5); a.add(new T.Mesh(G.build(), mo.M.both)); a.scale.setScalar(1.9); pod.root.add(a); return { a, ali, i }; });
  }
  let lu = 0; g.ups.push(dt => {
    if (g.inside || !FA) return; const [x, z] = inMondo(XG, 10), d = hypot(g.p.x - x, g.p.z - z), via = d > 42, notte = U.uNight.value > .5; for (const q of FA) q.a.visible = !via && !notte; if (via) return; const t = g.t;
    if (notte) { if ((lu -= dt) < 0) { lu = .10; const [X, Z] = inMondo(XG + (random() - .5) * 13, 9 + (random() - .5) * 13); g.fx.add(X, .35 + random() * 1.7, Z, (random() - .5) * .3, .12, (random() - .5) * .3, random() < .7 ? '#f4ff9a' : '#ffe9a0', .13, 2.2, -.02); } return; }
    for (const { a, ali, i } of FA) { const w = t * (.26 + i * .035) + i * 2.1, s = sin(t * 15 + i) * 1.0, r = 2.4 + (i % 4) * 1.15, X = XG + sin(w + i) * r, Z = 10 + cos(w * .8 + i * 1.3) * (r + .8); a.position.set(X, 1.15 + sin(w * 2.1) * .42 + (i % 3) * .25, Z); a.rotation.y = w + i + PI / 2; ali[0].rotation.z = -s; ali[1].rotation.z = s; }
  });
  pod.dopoAngoli = monta; monta();
  // chi ha già la villa: se dove ora c'è la tartaruga aveva messo qualcosa, la cosa si sposta lì accanto
  if (!S.cre.visto) { S.cre.visto = 1; setTimeout(() => { if (g.mobilia?.controlla().length) g.ui.toast('Qualcosa del giardino non ci stava: è in «Arreda»', 'scatola', 3600); g.mobilia?.fuori(); save(); }, 0); }
  g.angoli = { CRE, prova, rifai, carta, cresce, gioca, prossimo: k => { const q = dopo(k); if (q) figura(k, q.lv); return q && { ...conFigura(q, k), fn: () => carta(k) }; } };
}
