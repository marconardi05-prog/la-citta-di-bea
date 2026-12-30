// Bea ai comandi dell'idrovolante, con una levetta sola. Vola dove vuole e quanto vuole: una freccia piccola le ricorda dov'è l'isola, e «Atterra» la riporta al molo. Sull'acqua si spinge avanti e decolla da sé; in aria su sale, giù scende, di lato si gira. Non si può sbagliare: sopra i tetti l'aereo si alza da solo, e toccando il mare ammara.
import * as T from 'three';
import { Geo, clamp, lerp, ss } from './core.js';
import { MARE } from './acquamare.js';
import { S, save } from './save.js';
import { sfx, seq } from './audio.js';
import { luce } from './motore.js';
import { IC } from './ui.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot, atan2 } = Math, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, V = new T.Vector3();
const VOLO = 19, STACCA = 12.5, TETTO = 60;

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

/* o: { sale: [da, direzione] se parte dal molo · posa: [x, y, z, hd] se è già in volo · cielo · onde · isola: { x, z, r } se ci arriva entra fra le nuvole · freccia: { p: [x, y, z], nome } · moli: [{ ax, az, scendi: 'Atterra a casa', acqua: [x, z di dove tocca l'acqua, poi [x, z] una boa dopo l'altra fino al molo] }] · spiega: 1 se la tartarughina può dare i suoi consigli · suono, nube · padre }
   finisce con { nuvole: 1 } quando arriva all'isola, oppure { molo, x, y, z, hd } quando è tornata davanti al molo */
export function pilota(g, A, o) {
  return new Promise(fine => {
    const { alto, libera, scogli = [], limite, lv: LV } = o.cielo, onde = o.onde, mo = g.W.motore, su = o.suono(), IS = o.isola, FR = o.freccia;
    let x, y, z, hd, v = 0, vy = 0, w = 0, rol = 0, pit = 0, aria = 0, sali = 0, giro = 0, verso = 1, t = 0, ta = 0, velo = 0, auto = null, chiusa = 0, molo = null, detto = 0, chiuso = o.sale ? 0 : 1; const st = o.stato = {};
    if (o.posa) { [x, y, z, hd] = o.posa; aria = 1; v = VOLO; A.giri = A.vuole = 1; A.liv = null; } else { x = A.o.position.x; z = A.o.position.z; hd = A.o.rotation.y; y = LV; }
    const veli = []; if (g.inside) A.o.traverse(m => { if (m.material && m.material === mo.M.both) { m.material = mo.V.both; veli.push(m); } }); /* l'ala non deve coprire Bea neanche sull'isola */
    g.modal++; g.petMove = () => { }; g.ui.action(null);
    const js = document.querySelector('#salto'), tasto = on => { if (!js) return; js.innerHTML = on ? IC.gira : IC.salto; js.setAttribute('aria-label', on ? 'Fai una capriola in volo' : 'Salta, e tieni premuto per planare'); };
    const fini = q => { if (chiusa) return; chiusa = 1; g.ride = null; tasto(false); document.body.classList.remove('volo'); g.jb = 0; su.zitto(); A.scia.posa(0, 0, 0, 0, 0, 0); g.ui.mira(null); for (const m of veli) m.material = mo.M.both; delete g.petMove; A.o.rotation.z = rol; g.cine = () => { }; /* resta ai comandi finché non parte la scena dopo */ fine({ x, y, z, hd, v, ...q }); };
    const vicino = () => { let b = null, d = 62; for (const m of o.moli) { const q = hypot(m.ax - x, m.az - z); if (q < d) { d = q; b = m; } } return b; }, /* il molo più vicino; per cambiarlo ce ne vuole uno più vicino di un bel po', così la scritta del tasto non balla */ scelta = { m: o.moli[0] }, meta = () => { const d0 = hypot(scelta.m.ax - x, scelta.m.az - z); for (const m of o.moli) if (hypot(m.ax - x, m.az - z) < d0 - 14) scelta.m = m; return scelta.m; };

    function posa(dt) {
      const l = onde(x, z); if (!aria) { A.galleggia(x, z, hd, onde, g.t); A.o.position.y += .10 * ss(5, 14, v); A.o.rotation.x -= .055 * ss(1, 8, v); A.o.rotation.z += rol; y = l; } else { A.o.position.set(x, y + .08 * sin(g.t * 1.1), z); A.o.rotation.set(pit, hd, rol + .016 * sin(g.t * .9) + (giro ? verso * TAU * ss(0, 1, 1 - giro) : 0), 'YXZ'); }
      A.o.updateMatrixWorld(true); A.gira(dt); su.va(A.giri, ss(4, 26, v) * (aria ? 1 : .4)); const s = sin(hd), c = cos(hd); A.scia.posa(x - s * 1.5, l, z - c * 1.5, hd, aria ? 0 : ss(.4, 4, v), 1, onde);
      if (v > 3 && (!aria || y < l + 1.5)) { const n = Math.random() < dt * 60 ? 2 : 1; for (let i = 0; i < n; i++) for (const q of [-1, 1]) g.fx.add(x + c * q * (.45 + Math.random() * .3) - s * Math.random() * 1.2, l + .1, z - s * q * (.45 + Math.random() * .3) - c * Math.random() * 1.2, c * q * (1.2 + Math.random() * 2) + s * v * .3, 1.2 + v * .14 * Math.random(), -s * q * (1.2 + Math.random() * 2) + c * v * .3, Math.random() < .6 ? '#ffffff' : '#c9f4ff', .20 + Math.random() * .16, .6, 7); }
    }
    // ---- «Atterra»: l'aereo torna da solo, ma volando davvero: curva larga sul mare, discesa dolce, e poi piano piano fino al molo. Finché è in aria Bea può riprendere i comandi
    const liberoA = (h, q) => q.every(m => libera(x + sin(h) * m, z + cos(h) * m));
    function rientro(b) {
      const [tx, tz] = b.acqua, W = b.acqua.slice(2), wx = W[0][0] - tx, wz = W[0][1] - tz; let h = b.verso ?? 0, voto = 1e9;
      for (let i = 0; i < 24; i++) { const k = i / 24 * TAU, s = sin(k), c = cos(k); let ok = 1; for (let m = -114; m <= 30 && ok; m += 6) if (alto(tx + s * m, tz + c * m) > 0) ok = 0; if (!ok) continue; const qx = tx - s * 105, qz = tz - c * 105, a = atan2(qx - x, qz - z), d = hypot(qx - x, qz - z), v = d + 26 * abs(dAng(hd, a)) + 30 * abs(dAng(a, k)) + 9 * abs(dAng(k, atan2(wx, wz))); if (v < voto) { voto = v; h = k; } }
      const f = W[W.length - 1], R = { b, h, tx, tz, W, i: 0, t: 0, f: 'gira' }; if (!aria) { const d = hypot(f[0] - x, f[1] - z), a = atan2(f[0] - x, f[1] - z), q = []; for (let m = 3; m < d - 9; m += 3) q.push(m); R.f = d < 22 || d < 120 && liberoA(a, q) ? 'molo' : 'corre'; if (R.f === 'molo') R.i = d < 60 ? W.length - 1 : 0; else { R.d = hd; for (const e of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6, 2, -2, 2.4, -2.4, 2.8, -2.8, PI]) if (liberoA(hd + e, [4, 8, 13, 18, 24, 31, 39, 48, 58])) { R.d = hd + e; break; } } } return R;
    }
    // in aria: prima verso l'inizio della discesa, poi lungo la sua linea. Restituisce quanto girare e quanto salire
    function guida(l) {
      const s = sin(auto.h), c = cos(auto.h), rx = x - auto.tx, rz = z - auto.tz, lungo = rx * s + rz * c, lato = rx * c - rz * s, e = dAng(hd, auto.h);
      if (auto.f === 'gira') { const qx = auto.tx - s * 105 - x, qz = auto.tz - c * 105 - z; if (hypot(qx, qz) < 26 || lungo < -66 && abs(lato) < .55 * (-lungo - 48) && abs(e) < 1.2) auto.f = 'scende'; else return [clamp(dAng(hd, atan2(qx, qz)) * 1.6, -.85, .85), clamp((26 - y) * .45, -4.5, 5)]; }
      if (lungo > -22 && (abs(lato) > 12 || abs(e) > .6) || lungo > 45) { auto.f = 'gira'; return [0, 3]; } /* storta: si rialza e ci riprova */
      const q = l + clamp(-lungo * .25, .05, 25), giu = y < l + 3.4 ? -(.75 + .62 * max(0, y - l)) : -6.2; return [clamp(dAng(hd, auto.h - clamp(Math.atan(lato / 24), -1.15, 1.15)) * 2, -.9, .9), clamp((q - y) * 1.3 - v * .25 * (lungo < 0 ? 1 : 0), giu, 4)];
    }
    // sull'acqua: piano, una boa dopo l'altra, fino al posto del molo
    function accosta(dt) { const W = auto.W, p = W[auto.i], d = hypot(p[0] - x, p[1] - z), ult = auto.i === W.length - 1, an = dAng(hd, atan2(p[0] - x, p[1] - z)); auto.t += dt; if (!ult && (d < 9 || abs(an) > 1.4 && d < 22)) { auto.i++; return accosta(0); } if (ult && (d < 1.5 || d < 6 && abs(an) > 1.5) || auto.t > 26) { fini({ molo: auto.b }); return 0; } const vuole = clamp(d * (ult ? .5 : .7), 1.3, 9) * clamp(1.25 - abs(an) * .7, .3, 1); v += clamp(vuole - v, -7 * dt, 3 * dt); A.vuole = .4; return clamp(an * 1.8, -1, 1); }
    // vicino all'isola le nuvole si chiudono, e dall'altra parte c'è lei
    function arriva() { const d = hypot(IS.x - x, IS.z - z) - IS.r, k = clamp(1 - d / 24); if (d < 0) return fini({ nuvole: 1 }); if (k || velo) o.nube(velo = k * k * (3 - 2 * k)); }
    // la prima volta: due parole quando serve, e basta
    function parla() {
      if (!o.spiega) return; if (!st.dove) { if (ta > 6.5 && !S.seen.pilota) { st.dove = S.seen.pilota = 1; save(); g.say('pet', 'Vola dove vuoi! E se hai voglia di mare, la freccia indica le Maldive.', 5200); } return; }
      if (!st.isola && ta > 14 && abs(dAng(hd, atan2(limite[0] - x, limite[1] - z))) < .7 && hypot(x - limite[0], z - limite[1]) > 110) { st.isola = 1; g.say('pet', 'Guarda, la città è tutta un’isola!', 3400); }
    }
    const ride = {
      aereo: 1,
      get label() { return auto ? 'Continua a volare' : aria ? meta().scendi || 'Atterra' : molo ? 'Scendi' : 'Torna al molo'; }, get icon() { return auto || aria || !molo ? 'aereo' : 'giu'; }, d: 1, largo: 0, rigido: 1, pet: { x: 0, y: 0, z: 0, ry: 0 }, off() { if (t < 1 || chiusa) return; sfx.pop(); if (auto) { if (auto.f !== 'molo') auto = null; return; } auto = rientro(molo || meta()); },
      occhio(e) { e.y = max(e.y, LV + .9); },
      update(dt) {
        if (chiusa) return; if (g.modal) { posa(dt); A.monta(dt, 1, V, 0, ss(5, 20, v), 0); g.v.set(0, 0, 0); return; } /* col menu o la mappa aperti si resta sospesi ad aspettarla */ t += dt; const [ix, iy] = g.stick(), m = min(1, hypot(ix, iy)), sx = abs(ix) < .12 ? 0 : Math.sign(ix) * ((abs(ix) - .12) / .88) ** 1.2; let wv = 0;
        if (g.jb > 0) { g.jb = 0; if (aria && !giro) { giro = 1; verso = ix > 0 ? -1 : 1; sfx.whoosh(); g.hero.joy = .6; } else if (!aria) sfx.pop(); } if (giro) giro = max(0, giro - dt / 1.05);
        if (!aria && auto) {
          molo = null; if (auto.f === 'corre') { const an = dAng(hd, auto.d), dritta = abs(an) < .16; wv = clamp(an * 1.8, -1, 1); A.vuole = 1; v += clamp((dritta || auto.via ? 17 : 3) - v, -4 * dt, 6.4 * dt); if (dritta) auto.via = 1; auto.t += dt; if (v > STACCA) { aria = 1; vy = 1.5; sali = 1.7; y = onde(x, z) + .12; auto.f = 'gira'; sfx.whoosh(); } } else { if (auto.f !== 'molo') { auto.f = 'molo'; auto.t = 0; } wv = accosta(dt); if (chiusa) return; }
        } else if (!aria) {
          // sull'acqua è un motoscafo: se davanti c'è qualcosa rallenta da solo
          let d = 40; for (const q of [2.4, 4, 6, 9, 13, 18, 25, 33]) if (!libera(x + sin(hd) * q, z + cos(hd) * q)) { d = q; break; } let vuole = iy > .12 ? iy * 17 : m > .3 ? 3 : 0; if (d < 40 && v < STACCA) vuole = min(vuole, d <= 2.4 ? 0 : d * .45);
          v += clamp(vuole - v, -(d < 9 && v > 4 ? 16 : iy < -.2 ? 9 : 5.5) * dt, 6.4 * dt); wv = -sx * lerp(.75, 1.0, ss(0, 8, v)); A.vuole = max(.3, ss(0, 12, vuole)); molo = vicino();
          if (v > STACCA && iy > .12) { aria = 1; vy = 1.5; sali = 1.7; y = onde(x, z) + .12; sfx.whoosh(); if (!st.su) { st.su = 1; if (!S.seen.pilota) g.say('pet', 'Si vola! Su per salire, giù per scendere.', 4200); } }
        } else {
          A.vuole = 1; molo = null; wv = -sx * .95; ta += dt; parla();
          let vv = abs(iy) > .12 ? Math.sign(iy) * ((abs(iy) - .12) / .88) * (iy > 0 ? 7.5 : 9.5) : 0; if (auto) { [wv, vv] = guida(onde(x, z)); if (auto.f === 'scende') A.vuole = .7; } if (sali > 0) { sali -= dt; vv = max(vv, 4.2); if (auto) wv *= .3; }
          // la Torre e la montagna si girano intorno; in mare aperto, dopo un po', si torna indietro
          for (const q of scogli) { const dx = q.x - x, dz = q.z - z, d = hypot(dx, dz), k = clamp(1 - (d - q.r) / 34); if (k <= 0) continue; const an = dAng(hd, atan2(dx, dz)); if (abs(an) < 1.75) wv = lerp(wv, -(an >= 0 ? 1 : -1) * 1.5, k * (1 - abs(an) / 1.75) ** .5); if (d < q.r) { x -= dx / d * (q.r - d); z -= dz / d * (q.r - d); } }
          if (!auto) { const [cx, cz, R] = limite, d = hypot(x - cx, z - cz), k = ss(R, R + 40, d); if (k > 0) { const an = dAng(hd, atan2(cx - x, cz - z)); if (abs(an) > .4) wv = lerp(wv, clamp(an * 1.4, -1.1, 1.1), k); if (abs(an) > 1 && t - detto > 25) { detto = t; g.say('pet', 'Di qua c’è solo mare. Torniamo indietro!', 3400); } } }
          // sopra i tetti e gli alberi si alza da sé; vicino al mare guarda meno lontano, così si può ammarare
          const l = onde(x, z), mare = alto(x, z) <= 0, L = mare && y < l + 7 ? 15 : 50; let serve = 0; for (let i = 0; i <= 5; i++) serve = max(serve, alto(x + sin(hd) * L * i / 5, z + cos(hd) * L * i / 5)); if (serve && y < serve) vv = max(vv, clamp((serve - y) * 1.7 + 1.5, 0, 15)); else if (serve && vv < 0) vv *= clamp((y - serve) / 3); if (y > TETTO - 5) vv = min(vv, (TETTO - y) * 1.2);
          vy += (vv - vy) * min(1, dt * 2.8); y += vy * dt; v += ((auto?.f === 'scende' ? 16 : VOLO) - vy * .35 - v) * min(1, dt * 1.6);
          if (y < l + .55 && !serve) { if ((auto ? auto.f === 'scende' : iy < -.12) && sali <= 0) { if (y < l + .15) { aria = 0; vy = 0; v *= .82; giro = 0; sfx.splash(); g.fx.burst(x, l + .2, z, 34, ['#ffffff', '#c9f4ff', '#9fe0ff'], 4.4, .34, 1.0, 8); } } else y = max(y, l + .55 - .4 * (sali > 0 ? 1 : 0)); }
        }
        w += (wv - w) * min(1, dt * 3.2); hd += w * dt; const nx = x + sin(hd) * v * dt, nz = z + cos(hd) * v * dt; if (aria || auto || v < .05 || libera(nx + sin(hd) * 1.6, nz + cos(hd) * 1.6)) { x = nx; z = nz; } else v = 0;
        rol += (-w * (aria ? .78 : .12) - rol) * min(1, dt * 3.4); pit += (-Math.asin(clamp(vy / max(8, v), -.7, .7)) * .8 - .03 - pit) * min(1, dt * 5); posa(dt); A.monta(dt, 1, V, 0, ss(5, 20, v), clamp(w * 1.6, -2, 2));
        if (g.camT <= 0) { g.yaw += clamp(dAng(g.yaw, hd + PI) * min(1, dt * (aria ? 2.6 : 1.7)), -2.7 * dt, 2.7 * dt); g.pitch += (clamp((aria ? .23 : .27) - vy * .016, .06, .42) - g.pitch) * min(1, dt * 2.2); } ride.d = lerp(ride.d, aria ? 1.85 : 1.6, min(1, dt * 1.6)); ride.largo = lerp(ride.largo, aria ? 6 : 2, min(1, dt * 2)); g.spd = v; g.ground = !aria; g.v.set(0, 0, 0); if (IS && !chiuso && !auto) arriva(); else if (auto && velo) o.nube(velo = max(0, velo - dt * 1.5)); if (chiusa) return; if (FR && aria && ta > 1.2 && !auto) g.ui.mira(FR.p, g.cam, FR.nome); else g.ui.mira(null);
        if (chiuso) { o.nube(clamp(chiuso)); chiuso = max(0, chiuso - dt / .9); if (!chiuso) o.nube(0); }
        if (!aria && !auto && t > 9 && v < 1 && !st.detto && !S.seen.pilota) { st.detto = 1; g.say('pet', 'Spingi la levetta in avanti e tienila: decolla da solo.', 4200); }
      },
    };
    const via = () => { g.cine = null; g.modal--; g.ride = ride; g.camT = 0; tasto(true); document.body.classList.add('volo'); if (o.sale) { if (!S.seen.pilota) g.say('pet', 'Guidi tu! Levetta in avanti, e quando va veloce decolla da solo.', 5200); } else { g.yaw = hd + PI; g.tele = 1; g.tgt.set(x, y + 1, z); ride.d = 1.85; } };
    if (!o.sale) { posa(0); A.monta(0, 1, V, 0); via(); return; }
    // sale a bordo con un saltello, e la telecamera le si mette dietro
    const da = o.sale[0].clone(), h0 = o.sale[1]; let k = 0; g.cine = dt => { k += dt; posa(dt); A.vuole = .35; A.monta(dt, clamp(k / .95), da, h0); { const e = ss(0, .55, k); g.yaw += clamp(dAng(g.yaw, hd + PI) * min(1, dt * 3.2 * e), -2.7 * dt, 2.7 * dt); g.pitch += (.27 - g.pitch) * min(1, dt * 2 * e); } if (k > 1.05) via(); };
  });
}
