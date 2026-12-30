// Bea ai comandi dell'idrovolante, con una levetta sola. Sull'acqua si spinge avanti e decolla da sé; in aria su sale, giù scende, di lato si gira. Non si può sbagliare: sopra i tetti l'aereo si alza da solo, e toccando il mare ammara.
import * as T from 'three';
import { Geo, clamp, lerp, ss } from './core.js';
import { MARE } from './acquamare.js';
import { S, save } from './save.js';
import { sfx, seq } from './audio.js';
import { luce } from './motore.js';
import { IC } from './ui.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot, atan2 } = Math, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, V = new T.Vector3();
const VOLO = 22, STACCA = 12.5, TETTO = 50;

// ---------------------------------------------------------------- quanto stare alti: una carta della città, letta una volta sola
const P = 5, X0 = -240, Z0 = -235, NC = 97, TORRE = { x: -66, z: 46, r: 15, su: 58 }, MONTE = { x: 5, z: -175, r: 78, su: 94 }; let CARTA = null;
export function cielo(g, moli) {
  const C = g.W.solids, vicino = (x, z) => moli.some(m => hypot(x - m.ax, z - m.az) < 17);
  if (!CARTA) {
    const h = new Float32Array(NC * NC), t = new Uint8Array(NC * NC); CARTA = new Float32Array(NC * NC);
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const x = X0 + i * P, z = Z0 + j * P; let q = C.top(x, z, 300, 0, 2.2).h; if (hypot(x - TORRE.x, z - TORRE.z) < TORRE.r + 3) q = min(q, 12); if (hypot(x - MONTE.x, z - MONTE.z) < MONTE.r) q = min(q, 30); h[j * NC + i] = q; t[j * NC + i] = q > MARE - .1 && !(q < 2.4 && vicino(x, z)) ? 1 : 0; }
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { let m = 0, terra = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = i + a, w = j + b; if (u < 0 || w < 0 || u >= NC || w >= NC || a * a + b * b > 5) continue; if (t[w * NC + u]) { terra = 1; m = max(m, h[w * NC + u]); } } CARTA[j * NC + i] = terra ? max(9, m + 7) : 0; }
  }
  const q = (i, j) => i < 0 || j < 0 || i >= NC || j >= NC ? 0 : CARTA[j * NC + i];
  return {
    alto(x, z) { const u = (x - X0) / P, w = (z - Z0) / P, i = Math.floor(u), j = Math.floor(w); return max(q(i, j), q(i + 1, j), q(i, j + 1), q(i + 1, j + 1)); },
    /* accostato al molo passa di misura, come sono larghi i galleggianti */ libera: (x, z) => { const r = moli.some(m => hypot(x - m.ax, z - m.az) < 7) ? .45 : 1.3; return C.top(x, z, MARE + 1.4, 0, r).h < MARE - .1 && !C.hit(x, MARE + .8, z, r); }, scogli: [TORRE, MONTE], limite: [0, 20, 290], lv: MARE,
  };
}

// ---------------------------------------------------------------- gli anelli di nuvole: indicano la strada
let FORME = null;
function forme() {
  if (FORME) return FORME; const a = new Geo(), b = new Geo(), N = 26, R = 6.2; let s = 7; const c = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const q = i / N * TAU; a.kind(0, () => a.ball(sin(q) * R, cos(q) * R, (c() - .5) * .5, .95 + c() * .75, ['#ffffff', '#fffafc', '#fff0f6'][i % 3], 12, .92)); } for (let i = 0; i < 18; i++) { const q = (i + c()) / 18 * TAU, r = R + (c() - .35) * 1.7; a.kind(0, () => a.ball(sin(q) * r, cos(q) * r, (c() - .5) * 1.7, .5 + c() * .45, i % 2 ? '#ffffff' : '#fff5fa', 9)); } a.lit(.55, () => a.kind(0, () => a.ring(0, 0, 0, R - 1.75, .13, '#ffcf4a', 44, 7, true)));
  /* il banco di nuvole in fondo: oltre c'è l'isola. Grandi in mezzo, piccole ai bordi, piatte sotto */
  const cu = [[0, 0, 13], [-13, -2, 10.5], [13, -1.5, 11], [-5, 7, 9.5], [7, 6.5, 9], [-23, -4.5, 7.5], [24, -4, 8], [-15, 5, 7], [17, 5.5, 6.5], [1, 13, 6], [-31, -6.5, 5], [32, -6, 5.2], [-9, 13, 4.2], [11, 12, 4], [-24, 1.5, 4.6], [26, 2, 4.4]];
  cu.forEach(([X, Y, r], i) => { b.kind(0, () => b.ball(X, Y, 8 + (i % 3) * 2.5, r, ['#ffffff', '#fffafd', '#fff4f9'][i % 3], 22, .82)); for (let k = 0; k < 4; k++) { const q = c() * TAU, e = r * (.74 + c() * .2); b.kind(0, () => b.ball(X + sin(q) * e, Y + cos(q) * e * .7 - r * .05, 6 + c() * 4, r * (.34 + c() * .16), '#ffffff', 14, .86)); } });
  return FORME = { a: a.build(), b: b.build(), M: luce({ nuvola: .30, rim: .55, nebbia: false }) };
}

/* o: { sale: [da, direzione] se parte dal molo · posa: [x, y, z, hd] se è già in volo · cielo · onde · anelli: [[x, y, z]…] · nuvole: 1 se l'ultimo è il banco di nuvole · moli: [{ax, az, nome}] · dice: { quanti anelli: frase } · suono, nube · padre }
   finisce con { nuvole: 1 } quando entra fra le nuvole, oppure { molo, x, y, z, hd } quando deve ammarare al molo */
export function pilota(g, A, o) {
  return new Promise(fine => {
    const { alto, libera, scogli = [], limite, lv: LV } = o.cielo, onde = o.onde, mo = g.W.motore, su = o.suono(), F = forme(), AN = o.anelli.map((p, i) => { const ult = o.nuvole && i === o.anelli.length - 1, m = mo.mobile(ult ? F.b : F.a, F.M, o.padre), d = o.anelli[i + 1] || p, e = o.anelli[i - 1] || (d === p ? [p[0], p[1], p[2] - 1] : p); m.position.set(...p); m.rotation.y = atan2(d[0] - e[0], d[2] - e[2]); return { p, m, ult, via: 0 }; });
    let x, y, z, hd, v = 0, vy = 0, w = 0, rol = 0, pit = 0, aria = 0, sali = 0, spinta = 0, giro = 0, verso = 1, qui = 0, presi = 0, t = 0, chiusa = 0, molo = null, detto = 0, chiuso = o.sale ? 0 : 1; const st = o.stato = {};
    if (o.posa) { [x, y, z, hd] = o.posa; aria = 1; v = VOLO; A.giri = A.vuole = 1; A.liv = null; } else { x = A.o.position.x; z = A.o.position.z; hd = A.o.rotation.y; y = LV; }
    const veli = []; if (g.inside) A.o.traverse(m => { if (m.material && m.material === mo.M.both) { m.material = mo.V.both; veli.push(m); } }); /* l'ala non deve coprire Bea neanche sull'isola */
    g.modal++; g.petMove = () => { }; g.ui.action(null);
    const js = document.querySelector('#salto'), tasto = on => { if (!js) return; js.innerHTML = on ? IC.gira : IC.salto; js.setAttribute('aria-label', on ? 'Fai una capriola in volo' : 'Salta, e tieni premuto per planare'); };
    const fini = q => { if (chiusa) return; chiusa = 1; g.ride = null; tasto(false); g.jb = 0; su.zitto(); A.scia.posa(0, 0, 0, 0, 0, 0); for (const a of AN) mo.togli(a.m); for (const m of veli) m.material = mo.M.both; delete g.petMove; A.o.rotation.z = rol; g.cine = () => { }; /* resta ai comandi finché non parte la scena dopo */ fine({ x, y, z, hd, v, ...q }); };
    const vicino = () => { let b = null, d = 62; for (const m of o.moli) { const q = hypot(m.ax - x, m.az - z); if (q < d) { d = q; b = m; } } return b; }, meta = () => { let b = o.moli[0], d = 1e9; for (const m of o.moli) { const q = hypot(m.ax - x, m.az - z); if (q < d) { d = q; b = m; } } return b; };
    const verso2 = () => AN[qui] && !AN[qui].via ? AN[qui] : null;

    function posa(dt) {
      const l = onde(x, z); if (!aria) { A.galleggia(x, z, hd, onde, g.t); A.o.position.y += .10 * ss(5, 14, v); A.o.rotation.x -= .055 * ss(1, 8, v); A.o.rotation.z += rol; y = l; } else { A.o.position.set(x, y + .08 * sin(g.t * 1.1), z); A.o.rotation.set(pit, hd, rol + .016 * sin(g.t * .9) + (giro ? verso * TAU * ss(0, 1, 1 - giro) : 0), 'YXZ'); }
      A.o.updateMatrixWorld(true); A.gira(dt); su.va(A.giri, ss(4, 26, v) * (aria ? 1 : .4)); const s = sin(hd), c = cos(hd); A.scia.posa(x - s * 1.5, l, z - c * 1.5, hd, aria ? 0 : ss(.4, 4, v), 1, onde);
      if (v > 3 && (!aria || y < l + 1.5)) { const n = Math.random() < dt * 60 ? 2 : 1; for (let i = 0; i < n; i++) for (const q of [-1, 1]) g.fx.add(x + c * q * (.45 + Math.random() * .3) - s * Math.random() * 1.2, l + .1, z - s * q * (.45 + Math.random() * .3) - c * Math.random() * 1.2, c * q * (1.2 + Math.random() * 2) + s * v * .3, 1.2 + v * .14 * Math.random(), -s * q * (1.2 + Math.random() * 2) + c * v * .3, Math.random() < .6 ? '#ffffff' : '#c9f4ff', .20 + Math.random() * .16, .6, 7); }
    }
    // gli anelli: quando ci si passa dentro l'aereo prende una spinta
    function anelli(dt) {
      for (let i = 0; i < AN.length; i++) { const a = AN[i], r = a.m; if (a.via) { a.via = min(1, a.via + dt * 3.8); r.scale.setScalar(max(.001, (1 + a.via * .7) * (1 - a.via))); r.visible = a.via < 1; continue; } if (!a.ult) { const k = i === qui ? 1 + .07 * sin(t * 4) : .86; r.scale.setScalar(lerp(r.scale.x, k, min(1, dt * 5))); r.rotation.z += dt * (i === qui ? .30 : .08); } }
      const a = verso2(); if (!a) return; const dx = a.p[0] - x, dy = a.p[1] - y, dz = a.p[2] - z, d = hypot(dx, dy, dz), avanti = dx * sin(hd) + dz * cos(hd);
      if (a.ult) { const k = clamp(1 - (d - 12) / 34); o.nube(k * k); if (d < 13) fini({ nuvole: 1 }); return; }
      if (d < (o.nuvole || qui < AN.length - 1 ? 8.6 : 6.4) && (avanti < 1.5 || d < 4)) { a.via = .01; presi++; qui++; spinta = 1; sfx.whoosh(); seq([72 + presi * 2, 76 + presi * 2, 79 + presi * 2], .06, .13); for (let i = 0; i < 26; i++) { const q = Math.random() * TAU; g.fx.add(x + cos(hd) * sin(q) * 3 + sin(hd) * 6, y + cos(q) * 3, z - sin(hd) * sin(q) * 3 + cos(hd) * 6, sin(q) * 2 + sin(hd) * v * .6, cos(q) * 2, cos(hd) * v * .6, ['#ffe27a', '#ffffff', '#ffc3dc', '#bff0e0'][i % 4], .22 + Math.random() * .2, 1.1, .5); } g.guadagna?.('anelli', 1, x, y + 1, z, 12); g.hero.joy = .8; const f = o.dice?.[presi]; if (f) g.say('pet', f, 3400); if (!o.nuvole && qui >= AN.length) fini({ molo: meta() }); }
      else if (avanti < -9 && qui < AN.length - 1) { a.via = .01; qui++; } /* mancato: si passa al prossimo */
    }
    const ride = {
      aereo: 1, get presi() { return presi; },
      get label() { return aria ? 'Atterra' : molo ? 'Scendi' : 'Torna al molo'; }, get icon() { return aria || !molo ? 'aereo' : 'giu'; }, d: 1, largo: 0, rigido: 1, pet: { x: 0, y: 0, z: 0, ry: 0 }, off() { if (t < 1 || chiusa) return; sfx.pop(); fini({ molo: molo || meta(), acqua: !aria, presso: !aria && !!molo }); },
      occhio(e) { e.y = max(e.y, LV + .9); },
      update(dt) {
        if (chiusa) return; if (g.modal) { posa(dt); A.monta(dt, 1, V, 0, ss(5, 20, v), 0); g.v.set(0, 0, 0); return; } /* col menu o la mappa aperti si resta sospesi ad aspettarla */ t += dt; const [ix, iy] = g.stick(), m = min(1, hypot(ix, iy)), a = verso2(), sx = abs(ix) < .12 ? 0 : Math.sign(ix) * ((abs(ix) - .12) / .88) ** 1.2; let wv = 0;
        if (g.jb > 0) { g.jb = 0; if (aria && !giro) { giro = 1; verso = ix > 0 ? -1 : 1; sfx.whoosh(); g.hero.joy = .6; } else if (!aria) sfx.pop(); } if (giro) giro = max(0, giro - dt / 1.05); spinta = max(0, spinta - dt / 1.7);
        if (!aria) {
          // sull'acqua è un motoscafo: se davanti c'è qualcosa rallenta da solo
          let d = 40; for (const q of [2.4, 4, 6, 9, 13, 18, 25, 33]) if (!libera(x + sin(hd) * q, z + cos(hd) * q)) { d = q; break; } let vuole = iy > .12 ? iy * 17 : m > .3 ? 3 : 0; if (d < 40 && v < STACCA) vuole = min(vuole, d <= 2.4 ? 0 : d * .45);
          v += clamp(vuole - v, -(d < 9 && v > 4 ? 16 : iy < -.2 ? 9 : 5.5) * dt, 6.4 * dt); wv = -sx * lerp(.75, 1.0, ss(0, 8, v)); A.vuole = max(.3, ss(0, 12, vuole)); molo = vicino();
          if (v > STACCA && iy > .12) { aria = 1; vy = 1.5; sali = 1.7; y = onde(x, z) + .12; sfx.whoosh(); if (!st.su) { st.su = 1; if (!S.seen.pilota) { S.seen.pilota = 1; save(); g.say('pet', 'Si vola! Su per salire, giù per scendere. Passa dentro gli anelli di nuvole!', 5200); } } }
        } else {
          A.vuole = 1; molo = null; wv = -sx * .95;
          let vv = abs(iy) > .12 ? Math.sign(iy) * ((abs(iy) - .12) / .88) * (iy > 0 ? 8.5 : 11) : 0; if (sali > 0) { sali -= dt; vv = max(vv, 4.2); }
          // con la levetta ferma l'aereo si raddrizza verso il prossimo anello
          if (a && sali <= 0) { const dx = a.p[0] - x, dz = a.p[2] - z, d = hypot(dx, dz), an = dAng(hd, atan2(dx, dz)); if (abs(an) < 1.9 && d > 3) { if (!sx) wv = clamp(an * 1.5, -.8, .8); if (abs(iy) <= .12) vv = clamp((a.p[1] - y) / max(10, d) * v * 1.3, -6, 6); /* e da vicino l'anello la tira un po' a sé, anche mentre lei guida */ const tira = .55 * clamp((46 - d) / 26) * clamp((.8 - abs(an)) / .4); wv = lerp(wv, clamp(an * 2.2, -.9, .9), tira); vv = lerp(vv, clamp((a.p[1] - y) / max(6, d) * v * 1.5, -9, 9), tira); } }
          // la Torre e la montagna si girano intorno; in mare aperto, dopo un po', si torna indietro
          for (const q of scogli) { const dx = q.x - x, dz = q.z - z, d = hypot(dx, dz), k = clamp(1 - (d - q.r) / 34); if (k <= 0) continue; const an = dAng(hd, atan2(dx, dz)); if (abs(an) < 1.75) wv = lerp(wv, -(an >= 0 ? 1 : -1) * 1.5, k * (1 - abs(an) / 1.75) ** .5); if (d < q.r) { x -= dx / d * (q.r - d); z -= dz / d * (q.r - d); } }
          { const [cx, cz, R] = limite, d = hypot(x - cx, z - cz), k = ss(R, R + 40, d); if (k > 0) { const q = a ? a.p : [cx, 0, cz], an = dAng(hd, atan2(q[0] - x, q[2] - z)); if (abs(an) > .4) wv = lerp(wv, clamp(an * 1.4, -1.1, 1.1), k); if (abs(an) > 1 && t - detto > 25) { detto = t; g.say('pet', o.nuvole ? 'Di qua c’è solo mare. Le Maldive sono oltre gli anelli!' : 'Di qua c’è solo mare. Torniamo verso l’isola!', 3800); } } }
          // sopra i tetti e gli alberi si alza da sé; vicino al mare guarda meno lontano, così si può ammarare
          const l = onde(x, z), mare = alto(x, z) <= 0, L = mare && y < l + 7 ? 15 : 50; let serve = 0; for (let i = 0; i <= 5; i++) serve = max(serve, alto(x + sin(hd) * L * i / 5, z + cos(hd) * L * i / 5)); if (serve && y < serve) vv = max(vv, clamp((serve - y) * 1.7 + 1.5, 0, 15)); else if (serve && vv < 0) vv *= clamp((y - serve) / 3); if (y > TETTO - 5) vv = min(vv, (TETTO - y) * 1.2);
          vy += (vv - vy) * min(1, dt * 2.8); y += vy * dt; v += (VOLO + spinta * 9 - vy * .35 - v) * min(1, dt * 1.6);
          if (y < l + .55 && !serve) { if (iy < -.12 && sali <= 0) { if (y < l + .15) { aria = 0; vy = 0; v *= .82; giro = 0; sfx.splash(); g.fx.burst(x, l + .2, z, 34, ['#ffffff', '#c9f4ff', '#9fe0ff'], 4.4, .34, 1.0, 8); } } else y = max(y, l + .55 - .4 * (sali > 0 ? 1 : 0)); }
        }
        w += (wv - w) * min(1, dt * 3.2); hd += w * dt; const nx = x + sin(hd) * v * dt, nz = z + cos(hd) * v * dt; if (aria || v < .05 || libera(nx + sin(hd) * 1.6, nz + cos(hd) * 1.6)) { x = nx; z = nz; } else v = 0;
        rol += (-w * (aria ? .78 : .12) - rol) * min(1, dt * 3.4); pit += (-Math.asin(clamp(vy / max(8, v), -.7, .7)) * .8 - .03 - pit) * min(1, dt * 5); posa(dt); A.monta(dt, 1, V, 0, ss(5, 20, v), clamp(w * 1.6, -2, 2));
        if (g.camT <= 0) { g.yaw += clamp(dAng(g.yaw, hd + PI) * min(1, dt * (aria ? 2.6 : 1.7)), -2.7 * dt, 2.7 * dt); g.pitch += (clamp((aria ? .23 : .27) - vy * .016, .06, .42) - g.pitch) * min(1, dt * 2.2); } ride.d = lerp(ride.d, aria ? 1.85 + .22 * spinta : 1.6, min(1, dt * 1.6)); ride.largo = lerp(ride.largo, aria ? 6 + 7 * spinta : 2, min(1, dt * 2)); g.spd = v; g.ground = !aria; g.v.set(0, 0, 0); anelli(dt);
        if (chiuso) { o.nube(clamp(chiuso)); chiuso = max(0, chiuso - dt / .9); if (!chiuso) o.nube(0); }
        if (o.nuvole && !aria && t > 9 && v < 1 && !st.detto && !S.seen.pilota) { st.detto = 1; g.say('pet', 'Spingi la levetta in avanti e tienila: decolla da solo.', 4200); }
      },
    };
    const via = () => { g.cine = null; g.modal--; g.ride = ride; g.camT = 0; tasto(true); if (o.sale) { if (!S.seen.pilota) g.say('pet', 'Guidi tu! Levetta in avanti, e quando va veloce decolla da solo.', 5200); } else { g.yaw = hd + PI; g.tele = 1; g.tgt.set(x, y + 1, z); ride.d = 1.85; } };
    if (!o.sale) { posa(0); A.monta(0, 1, V, 0); via(); return; }
    // sale a bordo con un saltello, e la telecamera le si mette dietro
    const da = o.sale[0].clone(), h0 = o.sale[1]; let k = 0; g.cine = dt => { k += dt; posa(dt); A.vuole = .35; A.monta(dt, clamp(k / .95), da, h0); { const e = ss(0, .55, k); g.yaw += clamp(dAng(g.yaw, hd + PI) * min(1, dt * 3.2 * e), -2.7 * dt, 2.7 * dt); g.pitch += (.27 - g.pitch) * min(1, dt * 2 * e); } if (k > 1.05) via(); };
  });
}
// la strada per tornare al molo da dovunque sia: prima si allontana dai tetti, poi scende sull'acqua come sempre. arriva: i punti dell'ultimo tratto, dal cielo al molo
export function rotta({ x, y, z, hd, acqua, presso }, arriva, cielo, da = 1) {
  const { alto, libera, lv, scogli = [] } = cielo, s = sin(hd), c = cos(hd), fine = arriva[arriva.length - 1]; if (presso) return [[x, lv, z], [x + s * 3, lv, z + c * 3], [lerp(x, fine[0], .6), lv, lerp(z, fine[2], .6)], fine];
  if (!acqua && da > 1) return [[x, y, z], [x + s * 7, y - 1, z + c * 7], ...arriva.slice(da)]; /* è già in fila per ammarare: scende e basta */
  /* dall'acqua decolla dove davanti c'è solo mare, anche se per farlo deve prima girarsi */ let D1 = 0; if (acqua) for (const q of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6, 2, -2, 2.4, -2.4, 2.8, -2.8, PI]) if ([3, 6, 9, 13, 18, 24, 31, 39, 48].every(m => libera(x + sin(hd + q * .5) * min(4, m) + sin(hd + q) * max(0, m - 4), z + cos(hd + q * .5) * min(4, m) + cos(hd + q) * max(0, m - 4)))) { D1 = q; break; } const s1 = sin(hd + D1), c1 = cos(hd + D1), s2 = sin(hd + D1 * .5), c2 = cos(hd + D1 * .5);
  const L = acqua ? [[x, lv, z], [x + s2 * 4, lv, z + c2 * 4], [x + s2 * 4 + s1 * 9, lv, z + c2 * 4 + c1 * 9], [x + s2 * 4 + s1 * 20, lv + .6, z + c2 * 4 + c1 * 20], [x + s2 * 4 + s1 * 46, 13, z + c2 * 4 + c1 * 46]] : [[x, y, z], [x + s * 20, max(y + 1, alto(x + s * 20, z + c * 20)), z + c * 20]], q = L[L.length - 1], b = arriva[da], D = hypot(b[0] - q[0], b[2] - q[2]), n = Math.floor(D / 42);
  for (let i = 1; i < n; i++) { const k = i / n, X = lerp(q[0], b[0], k), Z = lerp(q[2], b[2], k); let h = 22; for (const [a, e] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) h = max(h, alto(X + a, Z + e)); for (const o of scogli) if (hypot(X - o.x, Z - o.z) < o.r + 12) h = max(h, o.su); L.push([X, max(h, lerp(q[1], b[1], k)), Z]); } return [...L, ...arriva.slice(da)];
}
