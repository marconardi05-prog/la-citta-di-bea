// Bea ai comandi dell'idrovolante, con una levetta sola. Vola dove vuole e quanto vuole: una freccia piccola le ricorda dov'è l'isola, e «Atterra» la riporta al molo. Sull'acqua si spinge avanti e decolla da sé; in aria su sale, giù scende, di lato si gira. Non si può sbagliare: sopra i tetti l'aereo si alza da solo, e toccando il mare ammara.
import * as T from 'three';
import { Geo, clamp, lerp, ss } from './core.js';
import { MARE, ISOLA } from './acquamare.js';
import { S, save } from './save.js';
import { sfx, seq } from './audio.js';
import { luce, LUCE } from './motore.js';
import { IC } from './ui.js';
import { strada, traccia, Percorso } from './parcheggio.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot, atan2 } = Math, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, V = new T.Vector3(), SU = new T.Vector3(0, 1, 0), GIRO = new T.Quaternion();
const VOLO = 19, STACCA = 12.5, TETTO = 60;

// ---------------------------------------------------------------- quanto stare alti: una carta della città, letta una volta sola
const P = 5, X0 = -240, Z0 = -235, NC = 97, TORRE = { x: -66, z: 46, r: 15, su: 58 }, MONTE = { x: 5, z: -175, r: 78, su: 94 }; let CARTA = null;
export function cielo(g, moli, altri = []) {
  const C = g.W.solids, vicino = (x, z) => moli.some(m => hypot(x - m.ax, z - m.az) < 17);
  if (!CARTA) {
    const h = new Float32Array(NC * NC), t = new Uint8Array(NC * NC); CARTA = new Float32Array(NC * NC);
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const x = X0 + i * P, z = Z0 + j * P; let q = C.top(x, z, 300, 0, 2.2).h; if (hypot(x - TORRE.x, z - TORRE.z) < TORRE.r + 3) q = min(q, 12); if (hypot(x - MONTE.x, z - MONTE.z) < MONTE.r) q = min(q, 30); h[j * NC + i] = q; t[j * NC + i] = q > MARE - .1 && !(q < 2.4 && vicino(x, z)) ? 1 : 0; }
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { let m = 0, terra = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = i + a, w = j + b; if (u < 0 || w < 0 || u >= NC || w >= NC || a * a + b * b > 5) continue; if (t[w * NC + u]) { terra = 1; m = max(m, h[w * NC + u]); } } CARTA[j * NC + i] = terra ? max(9, m + 7) : 0; }
  }
  const q = (i, j) => i < 0 || j < 0 || i >= NC || j >= NC ? 0 : CARTA[j * NC + i];
  return {
    alto(x, z) { const u = (x - X0) / P, w = (z - Z0) / P, i = Math.floor(u), j = Math.floor(w); return max(q(i, j), q(i + 1, j), q(i, j + 1), q(i + 1, j + 1)); },
    /* accostato al molo passa di misura, come sono larghi i galleggianti */ libera: (x, z) => { const r = moli.some(m => hypot(x - m.ax, z - m.az) < 7) ? .45 : 1.3; return C.top(x, z, MARE + 1.4, 0, r).h < MARE - .1 && !C.hit(x, MARE + .8, z, r); }, scogli: [TORRE, MONTE, ...altri], limite: [0, 20, ISOLA.x, ISOLA.z, 290], lv: MARE,
  };
}

/* E, il posto dove vola: { A: l'aereo di lì · cielo · onde · moli: [{ ax, az, scendi: 'Atterra a casa', mete: [le direzioni in cui può stare fermo], dritto: i metri diritti prima di fermarsi }, uno può essere { ax, az, scendi, oltre: 1 }: sta nell'altro posto] · suono · largo(x, z): quanto si è in mare aperto · centro: il mezzo della città · oltre: { prova(x, z): 1 se è ora di passare nell'altro posto, passa(): { E, dove, giro, su, freccia } } · saluta() }
   o: { sale: [da, direzione] se parte dal molo · posa: [x, y, z, hd] se è già in volo · freccia: { p: [x, y, z], nome } · spiega: 1 se la tartarughina può dare i suoi consigli }
   finisce con { E, molo, meta } quando si è fermata al molo, e meta è da che parte guarda */
export function pilota(g, E, o) {
  return new Promise(fine => {
    let A = E.A, { alto, libera, scogli = [], limite, lv: LV } = E.cielo, onde = E.onde, moli = E.moli, FR = o.freccia; const mo = g.W.motore, su = E.suono();
    let x, y, z, hd, v = 0, vy = 0, w = 0, rol = 0, pit = 0, aria = 0, sali = 0, giro = 0, verso = 1, t = 0, ta = 0, auto = null, chiusa = 0, molo = null, detto = 0, tp = -9, passo = 0; const st = o.stato = { q: 0, qv: 0, p: 0, pv: 0, v0: 0 };
    if (o.posa) { [x, y, z, hd] = o.posa; aria = 1; v = VOLO; A.giri = A.vuole = 1; A.liv = null; } else { x = A.o.position.x; z = A.o.position.z; hd = A.o.rotation.y; y = LV; }
    const veli = [], vela = on => { for (const m of veli) m.material = mo.M.both; veli.length = 0; if (on && g.inside) A.o.traverse(m => { if (m.material && m.material === mo.M.both) { m.material = mo.V.both; veli.push(m); } }); }; vela(1); /* l'ala non deve coprire Bea neanche sull'isola */
    g.modal++; g.petMove = () => { }; g.ui.action(null);
    const js = document.querySelector('#salto'), tasto = on => { if (!js) return; js.innerHTML = on ? IC.gira : IC.salto; js.setAttribute('aria-label', on ? 'Fai una capriola in volo' : 'Salta, e tieni premuto per planare'); };
    const fini = q => { if (chiusa) return; chiusa = 1; g.ride = null; tasto(false); document.body.classList.remove('volo'); g.jb = 0; su.zitto(); g.ui.mira(null); vela(0); document.body.classList.remove('largo'); g.st.dopo = null; delete g.petMove; A.o.rotation.z = rol; g.cine = () => { }; /* resta ai comandi finché non parte la scena dopo */ fine({ E, x, y, z, hd, v, ...q }); };
    const /* il molo più vicino; per cambiarlo ce ne vuole uno più vicino di un bel po', così la scritta del tasto non balla */ scelta = { m: moli[0] }, meta = () => { let d0 = hypot(scelta.m.ax - x, scelta.m.az - z) - 14; for (const m of moli) { const d = hypot(m.ax - x, m.az - z); if (d < d0) { d0 = d; scelta.m = m; } } return scelta.m; };

    /* lo scafo sull'acqua è morbido: quando tocca affonda un po' e risale, se frena abbassa il muso, se accelera lo alza */
    function molla(dt) { if (!dt) return; const ac = clamp((v - st.v0) / dt, -7, 7), n = Math.ceil(dt / .012), d = dt / n; st.v0 = v; for (let i = 0; i < n; i++) { st.qv += (-70 * st.q - 6 * st.qv) * d; st.q += st.qv * d; st.pv += (55 * (ac * .010 - st.p) - 8 * st.pv) * d; st.p += st.pv * d; } }
    function posa(dt) {
      const l = onde(x, z); if (!aria) { A.galleggia(x, z, hd, onde, g.t); molla(dt); A.o.position.y += .10 * ss(5, 14, v) + st.q; A.o.rotation.x -= .080 * ss(1.4, 5, v) * (1 - .55 * ss(7, 13, v)) + st.p; A.o.rotation.z += rol; y = l; } else { A.o.position.set(x, y + .08 * sin(g.t * 1.1), z); A.o.rotation.set(pit, hd, rol + .016 * sin(g.t * .9) + (giro ? verso * TAU * ss(0, 1, 1 - giro) : 0), 'YXZ'); }
      A.o.updateMatrixWorld(true); A.gira(dt); su.va(A.giri, aria ? ss(4, 26, v) : .8 * ss(1.2, 11, v)); A.scia.va(dt, { x, z, ry: hd, h: max(0, y - l), v, giri: A.giri, aria, onde });
    }
    // ---- «Atterra»: l'aereo torna da solo, ma volando davvero: curva larga sul mare, discesa dolce, e poi piano piano fino al molo. Finché è in aria Bea può riprendere i comandi
    const liberoA = (h, q) => q.every(m => { const a = x + sin(h) * m, c = z + cos(h) * m; return libera(a, c) && scogli.every(s => hypot(a - s.x, c - s.z) > s.r + 4); });
    const accosta = b => { const q = strada(x, z, hd, v, b, libera); return q && { b, f: 'molo', t: 0, ost: q.ost, L: q.L, via: new Percorso(q, v) }; };
    /* in aria: una curva larga, un tratto dritto e un'altra curva, fino a trovarsi in fila con la discesa. Tocca l'acqua una cinquantina di metri prima del molo, col mare libero sotto e ai lati. Se è già basso sul mare non risale: comincia a scendere più vicino */
    function rotta(b) {
      let M = null, voto = 1e9; const RA = 24, TO = b.dritto > 5 ? 48 : 58; for (let i = 0; i < 48; i++) { const k = i / 48 * TAU, s = sin(k), c = cos(k), tx = b.ax - s * TO, tz = b.az - c * TO; let no = (b.linee ||= [])[i]; if (no == null) { no = 0; for (let m = -114; m <= 30; m += 6) for (const q of m > -40 ? [-8, 0, 8] : [0]) if (alto(tx + s * m + c * q, tz + c * m - s * q) > 0) no++; b.linee[i] = no; }
        for (const D of [58, 112]) { const fin = 30 * min(...b.mete.map(m => abs(dAng(k, m)))) + no * 90 + D, qx = tx - s * D, qz = tz - c * D; if (fin + hypot(qx - x, qz - z) >= voto) continue; for (const s1 of [1, -1]) for (const s2 of [1, -1]) { const q = traccia(x, z, hd, qx, qz, k, RA, s1, s2, 0); if (!q || q.L + fin >= voto) continue; const P = traccia(x, z, hd, qx, qz, k, RA, s1, s2, 3).P; let w = q.L + fin; for (const [a, d] of P) { for (const e of scogli) if (hypot(a - e.x, d - e.z) < e.r + 5) w += 25; } if (D < 100) { if (P.length * 3 < (y - 13.5) / .2) w += 400; for (const [a, d] of P.slice(-28)) if (alto(a, d) > 0) w += 60; } if (w < voto) { voto = w; P.push([qx, qz], [qx + s * 14, qz + c * 14]); M = { b, h: k, tx, tz, P, i: 0, t: 0, q: D < 100 ? 13.5 : 26, f: 'gira' }; } } } }
      return M;
    }
    function rientro(b) {
      if (b.oltre && aria) return { b, f: 'oltre', t: 0 };
      if (!aria) { const q = accosta(b); if (q && !q.ost && q.L < 170) return q; }
      const R = aria ? rotta(b) : { b, f: 'corre', t: 0 }; if (!aria) { R.d = hd; for (const e of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6, 2, -2, 2.4, -2.4, 2.8, -2.8, PI]) if (liberoA(hd + e, [4, 8, 13, 18, 24, 31, 39, 48, 58, 70])) { R.d = hd + e; break; } } return R;
    }
    // in aria: prima verso l'inizio della discesa, poi lungo la sua linea. Restituisce quanto girare e quanto salire
    function guida(l, dt) {
      const s = sin(auto.h), c = cos(auto.h), rx = x - auto.tx, rz = z - auto.tz, lungo = rx * s + rz * c, lato = rx * c - rz * s, e = dAng(hd, auto.h);
      if (auto.f === 'oltre') return [clamp(dAng(hd, atan2(auto.b.ax - x, auto.b.az - z)) * 2, -.95, .95), clamp((34 - y) * .45, -4.5, 5)]; /* verso l'altro posto: là poi trova il molo */
      if (auto.f === 'gira') { const P = auto.P, n = P.length - 1, lon = i => hypot(P[i][0] - x, P[i][1] - z); while (auto.i < n && lon(auto.i + 1) <= lon(auto.i)) auto.i++; if (auto.i >= n - 2) auto.f = 'scende'; else { const [a, d] = P[min(n, auto.i + 5)]; if (lon(auto.i) > 34) { auto = rotta(auto.b); return [0, 0]; } /* spinta fuori strada da uno scoglio: la ridisegna */ return [clamp(dAng(hd, atan2(a - x, d - z)) * 2.2, -.95, .95), clamp((auto.q - y) * .45, -4.5, 5)]; } }
      if (lungo > -22 && (abs(lato) > 12 || abs(e) > .6) || lungo > 45) { auto = rotta(auto.b); return [0, 3]; } /* storta: si rialza e ci riprova */
      const q = l + clamp(-lungo * .25, .05, 25), giu = y < l + 3.4 ? -(.75 + .62 * max(0, y - l)) : -6.2; return [clamp(dAng(hd, auto.h - clamp(Math.atan(lato / 24), -1.15, 1.15)) * 2, -.9, .9), clamp((q - y) * 1.3 - v * .25 * (lungo < 0 ? 1 : 0), giu, 4)];
    }
    // fra la città e l'isola si passa volando: l'aereo resta dov'è sullo schermo, con la stessa velocità, e intorno il mare è lo stesso
    function passa() {
      passo = 0; if (chiusa) return; vela(0); A.scia.spegni(); const q = E.oltre.passa(), { giri, vuole } = A, V3 = [g.tgt, g.p, g.pp, g.cam.position]; E = q.E; A = E.A; ({ alto, libera, scogli = [], limite, lv: LV } = E.cielo); onde = E.onde; moli = E.moli; FR = q.freccia; tp = t;
      [x, z] = q.dove(x, z); y += q.su; hd += q.giro; for (const p of V3) { [p.x, p.z] = q.dove(p.x, p.z); p.y += q.su; } { /* lo sguardo gira insieme al resto */ const c = g.cam; c.quaternion.premultiply(GIRO.setFromAxisAngle(SU, q.giro)); c.updateMatrixWorld(true); LUCE.uBea.value.set(g.p.x, LUCE.uBea.value.y + q.su, g.p.z, LUCE.uBea.value.w); } g.yaw += q.giro; g.head += q.giro; g.pet.root.rotation.y += q.giro; A.giri = giri; A.vuole = vuole; A.liv = null; molo = null; st.fuori = 1; scelta.m = moli[0]; vela(1); posa(0); A.monta(0, 1, V, 0, ss(5, 20, v), 0); if (auto) auto = rientro(moli[0]);
    }
    // la prima volta: due parole quando serve, e basta
    function parla() {
      if (!o.spiega) return; if (!st.dove) { if (ta > 6.5 && !S.seen.pilota) { st.dove = S.seen.pilota = 1; save(); g.say('pet', 'Vola dove vuoi! E se hai voglia di mare, la freccia indica le Maldive.', 5200); } return; }
      if (!st.isola && ta > 14 && E.centro && abs(dAng(hd, atan2(E.centro[0] - x, E.centro[1] - z))) < .7 && hypot(x - E.centro[0], z - E.centro[1]) > 110) { st.isola = 1; g.say('pet', 'Guarda, la città è tutta un’isola!', 3400); }
    }
    const ride = {
      aereo: 1, get auto() { return auto; },
      get label() { return auto ? aria ? 'Continua a volare' : 'Riparti' : aria ? meta().scendi || 'Atterra' : molo ? 'Scendi' : meta().oltre ? 'Vai alle Maldive' : 'Torna al molo'; }, get icon() { return auto || aria || !molo ? 'aereo' : 'giu'; }, d: 1, largo: 0, rigido: 1, pet: { x: 0, y: 0, z: 0, ry: 0 }, off() { if (t < 1 || chiusa) return; sfx.pop(); if (auto) { auto = null; st.fuori = 0; return; } auto = rientro(meta()); },
      occhio(e) { e.y = max(e.y, LV + .9); },
      update(dt) {
        if (chiusa) return; if (g.modal) { posa(dt); A.monta(dt, 1, V, 0, ss(5, 20, v), 0); g.v.set(0, 0, 0); return; } /* col menu o la mappa aperti si resta sospesi ad aspettarla */ t += dt; const [ix, iy] = g.stick(), m = min(1, hypot(ix, iy)), sx = abs(ix) < .12 ? 0 : Math.sign(ix) * ((abs(ix) - .12) / .88) ** 1.2; let wv = 0, sulla = 0;
        if (g.jb > 0) { g.jb = 0; if (aria && !giro) { giro = 1; verso = ix > 0 ? -1 : 1; sfx.whoosh(); g.hero.joy = .6; } else if (!aria) sfx.pop(); } if (giro) giro = max(0, giro - dt / 1.05);
        if (!aria && auto) {
          molo = null; if (auto.f === 'corre') { const an = dAng(hd, auto.d), dritta = abs(an) < .16; wv = clamp(an * 1.8, -1, 1); A.vuole = 1; v += clamp((dritta || auto.via ? 17 : 3) - v, -4 * dt, 6.4 * dt); if (dritta) auto.via = 1; auto.t += dt; if (v > STACCA) { aria = 1; vy = 1.5; sali = 1.7; y = onde(x, z) + .12; auto = auto.b.oltre ? rientro(auto.b) : rotta(auto.b); sfx.whoosh(); } } else { if (auto.f !== 'molo') auto = accosta(auto.b); sulla = 1; }
        } else if (!aria) {
          // sull'acqua è un motoscafo: se davanti c'è qualcosa rallenta da solo
          let d = 40; for (const q of [2.4, 4, 6, 9, 13, 18, 25, 33]) if (!libera(x + sin(hd) * q, z + cos(hd) * q)) { d = q; break; } let vuole = iy > .12 ? iy * 17 : m > .3 ? 3 : 0; if (d < 40 && v < STACCA) vuole = min(vuole, d <= 2.4 ? 0 : d * .45);
          v += clamp(vuole - v, -(d < 9 && v > 4 ? 16 : iy < -.2 ? 9 : 5.5) * dt, 6.4 * dt); wv = -sx * lerp(.75, 1.0, ss(0, 8, v)); A.vuole = max(.3, ss(0, 12, vuole)); { const b = meta(), q = b.oltre ? 99 : hypot(b.ax - x, b.az - z); molo = q < 9 ? b : null; if (q > 45) st.fuori = 1; /* chi torna vicino al molo non deve fare niente: si parcheggia da solo */ if (st.fuori && q < 26 + v * 1.4 && t > (st.prova || 0)) { st.prova = t + .35; const a = accosta(b); if (a && !a.ost && a.L < 110) { auto = a; sulla = 1; sfx.pop(); } } }
          if (v > STACCA && iy > .12) { aria = 1; vy = 1.5; sali = 1.7; y = onde(x, z) + .12; sfx.whoosh(); if (!st.su) { st.su = 1; if (!S.seen.pilota) g.say('pet', 'Si vola! Su per salire, giù per scendere.', 4200); } }
        } else {
          A.vuole = 1; molo = null; st.fuori = 1; wv = -sx * .95; ta += dt; parla();
          let vv = abs(iy) > .12 ? Math.sign(iy) * ((abs(iy) - .12) / .88) * (iy > 0 ? 7.5 : 9.5) : 0; if (auto) { [wv, vv] = guida(onde(x, z), dt); if (auto.f === 'scende') A.vuole = .7; } if (sali > 0) { sali -= dt; vv = max(vv, 4.2); if (auto) wv *= .3; }
          // la Torre e la montagna si girano intorno; in mare aperto, dopo un po', si torna indietro
          for (const q of scogli) { const dx = q.x - x, dz = q.z - z, d = hypot(dx, dz), k = clamp(1 - (d - q.r) / 34); if (k <= 0) continue; const an = dAng(hd, atan2(dx, dz)); if (abs(an) < 1.75) wv = lerp(wv, -(an >= 0 ? 1 : -1) * 1.5, k * (1 - abs(an) / 1.75) ** .5); if (d < q.r) { const e = min(q.r - d, 9 * dt); x -= dx / d * e; z -= dz / d * e; } }
          if (!auto) { /* si va dove si vuole intorno alla città, all'isola e al mare che c'è in mezzo */ const [ax, az, bx, bz, R] = limite, ux = bx - ax, uz = bz - az, e = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)), cx = ax + ux * e, cz = az + uz * e, d = hypot(x - cx, z - cz), k = ss(R, R + 40, d); if (k > 0) { const an = dAng(hd, atan2(cx - x, cz - z)); if (abs(an) > .4) wv = lerp(wv, clamp(an * 1.4, -1.1, 1.1), k); if (abs(an) > 1 && t - detto > 25) { detto = t; g.say('pet', 'Di qua c’è solo mare. Torniamo indietro!', 3400); } } }
          // sopra i tetti e gli alberi si alza da sé; vicino al mare guarda meno lontano, così si può ammarare
          const l = onde(x, z), mare = alto(x, z) <= 0, L = auto?.f === 'scende' ? clamp(26 - (x - auto.tx) * sin(auto.h) - (z - auto.tz) * cos(auto.h), 8, 50) : mare && y < l + 7 ? 15 : 50; /* chi atterra guarda fin dove tocca l'acqua, non la riva che c'è dopo */ let serve = 0; for (let i = 0; i <= 5; i++) serve = max(serve, alto(x + sin(hd) * L * i / 5, z + cos(hd) * L * i / 5)); if (serve && y < serve) vv = max(vv, clamp((serve - y) * 1.7 + 1.5, 0, 15)); else if (serve && vv < 0) vv *= clamp((y - serve) / 3); if (y > TETTO - 5) vv = min(vv, (TETTO - y) * 1.2);
          const ap = E.largo && !giro && (!auto || auto.f === 'oltre' || auto.f === 'gira' && auto.P.length - auto.i > 45) ? E.largo(x, z) : 0; vy += (vv - vy) * min(1, dt * 2.8); y += vy * dt; v += ((auto?.f === 'scende' ? 16 : VOLO + 9 * ap) - vy * .35 - v) * min(1, dt * 1.6);
          if (y < l + .55 && !serve) { if ((auto ? auto.f === 'scende' : iy < -.12) && sali <= 0) { if (y < l + .15) { aria = 0; st.qv = max(vy, -3) * .52; st.pv = .30; vy = 0; v *= .90; st.v0 = v; giro = 0; sfx.splash(); A.scia.tocca(x, l, z, 1); } } else y = max(y, l + .55 - .4 * (sali > 0 ? 1 : 0)); }
        }
        if (sulla) { const q = auto.via, ferma = q.passo(dt); x = q.x; z = q.z; hd = q.hd; v = q.v; w += (q.w - w) * min(1, dt * 5); A.vuole = q.resta < 5 ? .15 : .4; if (ferma) { posa(dt); A.monta(dt, 1, V, 0); return fini({ molo: auto.b, meta: q.meta }); } } else { w += (wv - w) * min(1, dt * 3.2); hd += w * dt; const nx = x + sin(hd) * v * dt, nz = z + cos(hd) * v * dt; if (aria || auto || v < .05 || libera(nx + sin(hd) * 1.6, nz + cos(hd) * 1.6)) { x = nx; z = nz; } else v = 0; }
        rol += (-w * (aria ? .78 : .12) - rol) * min(1, dt * 3.4); pit += (-Math.asin(clamp(vy / max(8, v), -.7, .7)) * .8 - .03 - pit) * min(1, dt * 5); posa(dt); A.monta(dt, 1, V, 0, ss(5, 20, v), clamp(w * 1.6, -2, 2));
        if (g.camT <= 0) { g.yaw += clamp(dAng(g.yaw, hd + PI) * min(1, dt * (aria ? 2.6 : 1.7)), -2.7 * dt, 2.7 * dt); g.pitch += (clamp((aria ? .23 : .27) - vy * .016, .06, .42) - g.pitch) * min(1, dt * 2.2); } ride.d = lerp(ride.d, aria ? 1.85 : 1.6, min(1, dt * 1.6)); ride.largo = lerp(ride.largo, aria ? 6 + 4 * clamp((v - VOLO) / 9) : 2, min(1, dt * 2)); g.spd = v; g.ground = !aria; g.v.set(0, 0, 0); { const p = E.oltre?.prova(x, z); if (p && !passo && !giro && t > tp + 3 && (!auto || auto.f === 'oltre')) { passo = 1; g.st.dopo = passa; } } if (E.saluta && !st.sal && E.vicina(x, z)) { st.sal = 1; E.saluta(); } document.body.classList.toggle('largo', !!E.largo && (g.inside || hypot(x - E.centro[0], z - E.centro[1]) > 290)); if (FR && aria && ta > 1.2 && !auto && hypot(x - FR.p[0], z - FR.p[2]) > (FR.r || 30)) g.ui.mira(FR.p, g.cam, FR.nome); else g.ui.mira(null);
        if (!aria && !auto && t > 9 && v < 1 && !st.detto && !S.seen.pilota) { st.detto = 1; g.say('pet', 'Spingi la levetta in avanti e tienila: decolla da solo.', 4200); }
      },
    };
    const via = () => { g.cine = null; g.modal--; g.ride = ride; g.camT = 0; tasto(true); document.body.classList.add('volo'); if (o.sale) { if (!S.seen.pilota) g.say('pet', 'Guidi tu! Levetta in avanti, e quando va veloce decolla da solo.', 5200); } else { g.yaw = hd + PI; g.tele = 1; g.tgt.set(x, y + 1, z); ride.d = 1.85; } };
    if (!o.sale) { posa(0); A.monta(0, 1, V, 0); via(); return; }
    // sale a bordo con un saltello, e la telecamera le si mette dietro
    const da = o.sale[0].clone(), h0 = o.sale[1]; let k = 0; g.cine = dt => { k += dt; posa(dt); A.vuole = .35; A.monta(dt, clamp(k / .95), da, h0); { const e = ss(0, .55, k); g.yaw += clamp(dAng(g.yaw, hd + PI) * min(1, dt * 3.2 * e), -2.7 * dt, 2.7 * dt); g.pitch += (.27 - g.pitch) * min(1, dt * 2 * e); } if (k > 1.05) via(); };
  });
}
