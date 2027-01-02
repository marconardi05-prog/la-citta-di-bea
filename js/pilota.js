// Bea ai comandi dell'idrovolante, con una levetta sola. Vola dove vuole e quanto vuole: una freccia piccola le ricorda dov'è l'isola, e fa tutto lei: sull'acqua va come una barca, avanti e indietro, e vola solo quando tocca «Decolla»; in aria su sale, giù scende, di lato si gira, toccando il mare si ammara. Vicino a un molo compare «Parcheggia al molo».
import * as T from 'three';
import { Geo, clamp, lerp, ss } from './core.js';
import { MARE, ISOLA } from './acquamare.js';
import { S, save } from './save.js';
import { sfx, seq } from './audio.js';
import { luce, LUCE } from './motore.js';
import { IC } from './ui.js';
import { strada, Percorso } from './parcheggio.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot, atan2 } = Math, dAng = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, V = new T.Vector3(), SU = new T.Vector3(0, 1, 0), GIRO = new T.Quaternion();
const VOLO = 19, STACCA = 12.5, BARCA = 8, TETTO = 60;

// ---------------------------------------------------------------- quanto stare alti: una carta della città, letta una volta sola
const P = 5, X0 = -240, Z0 = -235, NC = 97, TORRE = { x: -66, z: 46, r: 15, su: 58 }, MONTE = { x: 5, z: -175, r: 78, su: 94 }; let CARTA = null;
export function cielo(g, moli, altri = []) {
  const C = g.W.solids, vicino = (x, z) => moli.some(m => hypot(x - m.ax, z - m.az) < 17);
  if (!CARTA) {
    const h = new Float32Array(NC * NC), t = new Uint8Array(NC * NC); CARTA = new Float32Array(NC * NC);
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { const x = X0 + i * P, z = Z0 + j * P; let q = C.top(x, z, 300, 0, 2.2).h; if (hypot(x - TORRE.x, z - TORRE.z) < TORRE.r + 3) q = min(q, 12); if (hypot(x - MONTE.x, z - MONTE.z) < MONTE.r) q = min(q, 30); h[j * NC + i] = q; t[j * NC + i] = q > MARE - .1 && !(q < 2.4 && vicino(x, z)) ? 1 : 0; }
    for (let j = 0; j < NC; j++) for (let i = 0; i < NC; i++) { let m = 0, terra = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const u = i + a, w = j + b; if (u < 0 || w < 0 || u >= NC || w >= NC || a * a + b * b > 1) continue; if (t[w * NC + u]) { terra = 1; m = max(m, h[w * NC + u]); } } CARTA[j * NC + i] = terra ? max(6, m + 4.5) : 0; }
  }
  const q = (i, j) => i < 0 || j < 0 || i >= NC || j >= NC ? 0 : CARTA[j * NC + i];
  return {
    alto(x, z) { const u = (x - X0) / P, w = (z - Z0) / P, i = Math.floor(u), j = Math.floor(w); return max(q(i, j), q(i + 1, j), q(i, j + 1), q(i + 1, j + 1)); },
    /* accostato al molo passa di misura, come sono larghi i galleggianti */ libera: (x, z) => { const r = moli.some(m => hypot(x - m.ax, z - m.az) < 7) ? .45 : 1.3; return C.top(x, z, MARE + 1.4, 0, r).h < MARE - .1 && !C.hit(x, MARE + .8, z, r); }, scogli: [TORRE, MONTE, ...altri], limite: [0, 20, ISOLA.x, ISOLA.z, 290], lv: MARE,
  };
}

/* E, il posto dove vola: { A: l'aereo di lì · cielo · onde · moli: [{ ax, az, mete: [le direzioni in cui può stare fermo], dritto: i metri diritti prima di fermarsi }] · suono · largo(x, z): quanto si è in mare aperto · centro: il mezzo della città · oltre: { prova(x, z): 1 se è ora di passare nell'altro posto, passa(): { E, dove, giro, su, freccia } } · saluta() }
   o: { sale: [da, direzione] se parte dal molo · posa: [x, y, z, hd] se è già in volo · freccia: { p: [x, y, z], nome } · spiega: 1 se la tartarughina può dare i suoi consigli }
   finisce con { E, molo, meta } quando si è fermata al molo, e meta è da che parte guarda */
export function pilota(g, E, o) {
  return new Promise(fine => {
    let A = E.A, { alto, libera, scogli = [], limite, lv: LV } = E.cielo, onde = E.onde, moli = E.moli, FR = o.freccia; const mo = g.W.motore, su = E.suono();
    let x, y, z, hd, v = 0, vy = 0, w = 0, rol = 0, pit = 0, aria = 0, sali = 0, corre = 0, t = 0, ta = 0, auto = null, chiusa = 0, molo = null, detto = 0, tp = -9, passo = 0; const st = o.stato = { q: 0, qv: 0, p: 0, pv: 0, v0: 0 };
    if (o.posa) { [x, y, z, hd] = o.posa; aria = 1; v = VOLO; A.giri = A.vuole = 1; A.liv = null; } else { x = A.o.position.x; z = A.o.position.z; hd = A.o.rotation.y; y = LV; }
    /* l'aereo che guida è sempre intero: niente trasparenze, nemmeno quando l'ala le passa davanti */ const vela = on => A.o.traverse(m => { if (!m.isMesh) return; m.intero = on; if (on && m.material === mo.V?.both) m.material = mo.M.both; }); vela(1);
    g.modal++; g.petMove = () => { }; g.ui.action(null);
    /* il tasto tondo: sull'acqua è «Decolla», in volo non c'è, a terra torna il salto */ const js = document.querySelector('#salto'); let ts = 0; const tasto = k => { if (!js || k === ts) return; ts = k; js.classList.toggle('decolla', !!k); js.classList.toggle('spento', k === 2); js.innerHTML = k ? IC.decolla + '<b>Decolla</b>' : IC.salto; js.setAttribute('aria-label', k ? 'Decolla' : 'Salta, e tieni premuto per planare'); };
    const fini = q => { if (chiusa) return; chiusa = 1; g.ride = null; tasto(0); document.body.classList.remove('volo'); g.jb = 0; su.zitto(); g.ui.mira(null); vela(0); document.body.classList.remove('largo'); g.st.dopo = null; delete g.petMove; A.o.rotation.z = rol; g.cine = () => { }; /* resta ai comandi finché non parte la scena dopo */ fine({ E, x, y, z, hd, v, ...q }); };
    const /* il molo più vicino; per cambiarlo ce ne vuole uno più vicino di un bel po', così la scritta del tasto non balla */ scelta = { m: moli[0] }, meta = () => { let d0 = hypot(scelta.m.ax - x, scelta.m.az - z) - 14; for (const m of moli) { const d = hypot(m.ax - x, m.az - z); if (d < d0) { d0 = d; scelta.m = m; } } return scelta.m; };

    /* lo scafo sull'acqua è morbido: quando tocca affonda un po' e risale, se frena abbassa il muso, se accelera lo alza */
    function molla(dt) { if (!dt) return; const ac = clamp((v - st.v0) / dt, -7, 7), n = Math.ceil(dt / .012), d = dt / n; st.v0 = v; for (let i = 0; i < n; i++) { st.qv += (-70 * st.q - 6 * st.qv) * d; st.q += st.qv * d; st.pv += (55 * (ac * .010 - st.p) - 8 * st.pv) * d; st.p += st.pv * d; } }
    function posa(dt) {
      const l = onde(x, z); if (!aria) { A.galleggia(x, z, hd, onde, g.t); molla(dt); A.o.position.y += .10 * ss(5, 14, v) + st.q; A.o.rotation.x -= .080 * ss(1.4, 5, v) * (1 - .55 * ss(7, 13, v)) + st.p; A.o.rotation.z += rol; y = l; } else { A.o.position.set(x, y + .08 * sin(g.t * 1.1), z); A.o.rotation.set(pit, hd, rol + .016 * sin(g.t * .9), 'YXZ'); }
      A.o.updateMatrixWorld(true); A.gira(dt); su.va(A.giri, aria ? ss(4, 26, v) : .8 * ss(1.2, 11, v)); A.scia.va(dt, { x, z, ry: hd, h: max(0, y - l), v, giri: A.giri, aria, onde });
    }
    // ---- vicino a un molo, sull'acqua, c'è il tasto per parcheggiare: solo l'ultimo pezzetto, piano piano. In volo fa tutto Bea
    /* la strada fino al molo. Se davanti non c'è posto per girare, prima m metri di retromarcia, come una barca; e se è arrivata col muso contro il molo, gira piano sul posto verso p */
    const MODI = [[0], [6], [12], [18], [25], ...[1.5, 5, 10].flatMap(m => [0, .8, -.8, 1.6, -1.6].map(p => [m, p]))], accosta = (b, [m, p]) => {
      if (m && (abs(v) > 3 || [.35, .6, .8, 1].some(k => !libera(x - sin(hd) * (m * k + 1.6), z - cos(hd) * (m * k + 1.6))))) return null; const a = x - sin(hd) * m, c = z - cos(hd) * m, h = p == null ? hd : b.mete[0] + p; if (p != null && (hypot(b.ax - x, b.az - z) > 24 || [0, 1, 2, 3, 4, 5].some(i => !libera(a + 2.4 * sin(i * 1.05), c + 2.4 * cos(i * 1.05))))) return null;
      const v0 = m ? 0 : max(0, v), q = strada(a, c, h, v0, b, libera); return q && !q.ost && q.L < 130 ? { b, via: new Percorso(q, v0), dietro: m, fa: m, perno: p == null ? null : h } : null; };
    const MOLO = 60; /* il molo a portata di mano, se c'è: una prova per volta, così non pesa */
    function vicino(dt) { if ((st.gu = (st.gu || 0) - dt) > 0) return; const b = meta(); st.gu = .3; if (hypot(b.ax - x, b.az - z) > MOLO || v > 13) { molo = null; st.im = 0; return; } if (st.im && accosta(b, MODI[0])) { molo = b; st.im = 0; return; } st.im ||= 0; if (accosta(b, MODI[st.im])) molo = b; else { st.gu = .1; if (!(st.im = (st.im + 1) % MODI.length)) molo = null; } }
    // fra la città e l'isola si passa volando: l'aereo resta dov'è sullo schermo, con la stessa velocità, e intorno il mare è lo stesso
    function passa() {
      passo = 0; if (chiusa) return; vela(0); A.scia.spegni(); const q = E.oltre.passa(), { giri, vuole } = A, V3 = [g.tgt, g.p, g.pp, g.cam.position]; E = q.E; A = E.A; ({ alto, libera, scogli = [], limite, lv: LV } = E.cielo); onde = E.onde; moli = E.moli; FR = q.freccia; tp = t;
      [x, z] = q.dove(x, z); y += q.su; hd += q.giro; for (const p of V3) { [p.x, p.z] = q.dove(p.x, p.z); p.y += q.su; } { /* lo sguardo gira insieme al resto */ const c = g.cam; c.quaternion.premultiply(GIRO.setFromAxisAngle(SU, q.giro)); c.updateMatrixWorld(true); LUCE.uBea.value.set(g.p.x, LUCE.uBea.value.y + q.su, g.p.z, LUCE.uBea.value.w); } g.yaw += q.giro; g.head += q.giro; g.pet.root.rotation.y += q.giro; A.giri = giri; A.vuole = vuole; A.liv = null; molo = null; st.fuori = 1; scelta.m = moli[0]; vela(1); posa(0); A.monta(0, 1, V, 0, ss(5, 20, v), 0);
    }
    // la prima volta: due parole quando serve, e basta
    function parla() {
      if (!o.spiega) return; if (!st.dove) { if (ta > 6.5 && !S.seen.pilota) { st.dove = S.seen.pilota = 1; save(); g.say('pet', 'Vola dove vuoi! E se hai voglia di mare, la freccia indica le Maldive.', 5200); } return; }
      if (!st.isola && ta > 14 && E.centro && abs(dAng(hd, atan2(E.centro[0] - x, E.centro[1] - z))) < .7 && hypot(x - E.centro[0], z - E.centro[1]) > 110) { st.isola = 1; g.say('pet', 'Guarda, la città è tutta un’isola!', 3400); }
    }
    const ride = {
      aereo: 1, get auto() { return auto; },
      get muto() { return !auto && !molo; }, get label() { return auto ? 'Riparti' : 'Parcheggia al molo'; }, icon: 'aereo', d: 1, largo: 0, rigido: 1, pet: { x: 0, y: 0, z: 0, ry: 0 }, off() { if (t < 1 || chiusa) return; sfx.pop(); if (auto) { auto = null; return; } if (molo) { for (const m of [MODI[0], MODI[st.im || 0], ...MODI]) if ((auto = accosta(molo, m))) break; if (auto) molo = null; } },
      occhio(e) { e.y = max(e.y, LV + .9); },
      update(dt) {
        if (chiusa) return; if (g.modal) { posa(dt); A.monta(dt, 1, V, 0, ss(5, 20, v), 0); g.v.set(0, 0, 0); return; } /* col menu o la mappa aperti si resta sospesi ad aspettarla */ t += dt; const [ix, iy] = g.stick(), m = min(1, hypot(ix, iy)), sx = abs(ix) < .12 ? 0 : Math.sign(ix) * ((abs(ix) - .12) / .88) ** 1.2; let wv = 0, sulla = 0;
        if (g.jb > 0) { g.jb = 0; if (!aria && !auto && !corre) { corre = 1; sfx.pop(); } } if (corre && (aria || auto || iy < -.4)) corre = 0; /* chi tira la levetta indietro ci ripensa */ tasto(aria || auto ? 2 : 1); js?.classList.toggle('corre', !!corre);
        if (!aria && auto) {
          sulla = 1;
        } else if (!aria) {
          // sull'acqua è una barca: avanti, indietro piano, di lato si gira. Prende la rincorsa e si alza solo se Bea ha toccato «Decolla»
          const vuole = corre ? 17 : iy > .12 ? iy * BARCA : iy < -.3 ? iy * 3 : m > .3 ? 3 : 0;
          v += clamp(vuole - v, -(iy < -.2 ? 9 : 5.5) * dt, 6.4 * dt); wv = -sx * lerp(.75, 1.0, ss(0, 8, v)) * (v < -.2 ? -1 : 1); A.vuole = max(.3, ss(0, 12, abs(vuole))); vicino(dt);
          if (corre && v > STACCA) { corre = 0; aria = 1; vy = 1.5; sali = 1.7; y = onde(x, z) + .12; sfx.whoosh(); if (!st.su) { st.su = 1; if (!S.seen.pilota) g.say('pet', 'Si vola! Su per salire, giù per scendere.', 4200); } }
        } else {
          A.vuole = 1; molo = null; wv = -sx * .95; ta += dt; parla();
          let vv = abs(iy) > .12 ? Math.sign(iy) * ((abs(iy) - .12) / .88) * (iy > 0 ? 7.5 : 9.5) : 0; if (sali > 0) { sali -= dt; vv = max(vv, 4.2); }
          // la Torre e la montagna sono solide: ci si striscia contro. In mare aperto, molto lontano, finisce il mondo e si torna indietro
          for (const q of scogli) { const dx = q.x - x, dz = q.z - z, d = hypot(dx, dz) || .01; if (d < q.r) { x = q.x - dx / d * q.r; z = q.z - dz / d * q.r; } }
          { /* si va dove si vuole intorno alla città, all'isola e al mare che c'è in mezzo */ const [ax, az, bx, bz, R] = limite, ux = bx - ax, uz = bz - az, e = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)), cx = ax + ux * e, cz = az + uz * e, d = hypot(x - cx, z - cz), k = ss(R, R + 40, d); if (k > 0) { const an = dAng(hd, atan2(cx - x, cz - z)); if (abs(an) > .4) wv = lerp(wv, clamp(an * 1.4, -1.1, 1.1), k); if (abs(an) > 1 && t - detto > 25) { detto = t; g.say('pet', 'Di qua c’è solo mare. Torniamo indietro!', 3400); } } }
          // i tetti e gli alberi sono solidi: ci si passa sopra di un soffio
          const l = onde(x, z), su = () => { let m = 0; for (let q = 0; q <= 40; q += 5) { const h = alto(x + sin(hd) * q, z + cos(hd) * q); if (h > m && q <= 6 + 1.5 * max(0, h - y)) m = h; } return m; }, serve = su(); /* più un tetto è alto, più da lontano ci si alza: verso una riva bassa si può scendere fino all'ultimo */ if (serve && y < serve) vv = max(vv, clamp((serve - y) * 1.7 + 1.5, 0, 15)); else if (serve && vv < 0) vv *= clamp((y - serve) / 3); if (y > TETTO - 5) vv = min(vv, (TETTO - y) * 1.2);
          const ap = E.largo ? E.largo(x, z) : 0; vy += (vv - vy) * min(1, dt * 2.8); y += vy * dt; v += (VOLO + 9 * ap - vy * .35 - v) * min(1, dt * 1.6);
          if (y < l + .55 && !serve) { if (iy < -.12 && sali <= 0) { if (y < l + .15) { aria = 0; g.ui.zitto?.(); st.qv = max(vy, -3) * .52; st.pv = .30; vy = 0; v *= .90; st.v0 = v; sfx.splash(); A.scia.tocca(x, l, z, 1); } } else y = max(y, l + .55 - .4 * (sali > 0 ? 1 : 0)); }
        }
        if (sulla && auto.dietro > .02) { const d = min(2.4, .35 + (auto.fa - auto.dietro) * 1.2, .3 + auto.dietro * .9), s = min(auto.dietro, d * dt); v = -d; w = 0; auto.dietro -= s; x -= sin(hd) * s; z -= cos(hd) * s; A.vuole = .3; } else if (sulla && auto.perno != null) { const e = dAng(hd, auto.perno); w += (clamp(e * 1.6, -.75, .75) - w) * min(1, dt * 3); hd += w * dt; v = 0; A.vuole = .35; if (abs(e) < .03) { hd = auto.perno; w = 0; auto.perno = null; } } else if (sulla) { const q = auto.via, ferma = q.passo(dt); x = q.x; z = q.z; hd = q.hd; v = q.v; w += (q.w - w) * min(1, dt * 5); A.vuole = q.resta < 5 ? .15 : .4; if (ferma) { posa(dt); A.monta(dt, 1, V, 0); return fini({ molo: auto.b, meta: q.meta }); } } else { w += (wv - w) * min(1, dt * 3.2); hd += w * dt; const nx = x + sin(hd) * v * dt, nz = z + cos(hd) * v * dt; const q = v < 0 ? -1.6 : 1.6; if (aria || abs(v) < .02 || libera(nx + sin(hd) * q, nz + cos(hd) * q)) { x = nx; z = nz; } else { /* ha toccato: un colpetto, e rimbalza */ if (abs(v) > 1.5) { sfx.bussa?.(); st.pv += .02 * v; } v *= -.22; corre = 0; } }
        rol += (-w * (aria ? .78 : .12) - rol) * min(1, dt * 3.4); pit += (-Math.asin(clamp(vy / max(8, v), -.7, .7)) * .8 - .03 - pit) * min(1, dt * 5); posa(dt); A.monta(dt, 1, V, 0, ss(5, 20, v), clamp(w * 1.6, -2, 2));
        if (g.camT <= 0) { g.yaw += clamp(dAng(g.yaw, hd + PI) * min(1, dt * (aria ? 2.6 : 1.7)), -2.7 * dt, 2.7 * dt); g.pitch += (clamp((aria ? .125 : .13) - vy * .016, .05, .34) - g.pitch) * min(1, dt * 2.2); } ride.d = lerp(ride.d, (aria ? 1.85 : 1.6) * (g.cam.aspect < .85 ? 1.24 : 1), min(1, dt * 1.6)); /* col telefono in piedi un po' più lontano: le ali ci stanno tutte */ ride.largo = lerp(ride.largo, aria ? 6 + 4 * clamp((v - VOLO) / 9) : 2, min(1, dt * 2)); g.spd = v; g.ground = !aria; g.v.set(0, 0, 0); { const p = E.oltre?.prova(x, z); if (p && !passo && t > tp + 3) { passo = 1; g.st.dopo = passa; } } if (E.saluta && !st.sal && E.vicina(x, z)) { st.sal = 1; E.saluta(); } document.body.classList.toggle('largo', !!E.largo && (g.inside || hypot(x - E.centro[0], z - E.centro[1]) > 290)); { /* la freccina: in volo l'isola; quando c'è già, o se è sull'acqua, il molo */ const b = meta(), q = hypot(b.ax - x, b.az - z), k = FR && aria && ta > 1.2 && hypot(x - FR.p[0], z - FR.p[2]) > (FR.r || 30), n = !k && !auto && !molo && (!aria && t > 6 || E.saluta) && q > 14 && q < 170; if (k) g.ui.mira(FR.p, g.cam, FR.nome); else if (n) g.ui.mira([b.ax, 3.2, b.az], g.cam, 'Molo'); else g.ui.mira(null); }
        if (!aria && !auto && t > 9 && v < 1 && !st.detto && !S.seen.pilota) { st.detto = 1; g.say('pet', 'Con la levetta vai come in barca. Per volare tocca «Decolla»!', 4200); }
      },
    };
    const via = () => { g.cine = null; g.modal--; g.ride = ride; g.camT = 0; tasto(aria ? 2 : 1); document.body.classList.add('volo'); if (o.sale) { if (!S.seen.pilota) g.say('pet', 'Guidi tu! Sull’acqua vai come in barca. Per volare tocca «Decolla».', 5200); } else { g.yaw = hd + PI; g.tele = 1; g.tgt.set(x, y + 1, z); ride.d = 1.85; } };
    if (!o.sale) { posa(0); A.monta(0, 1, V, 0); via(); return; }
    // sale a bordo con un saltello, e la telecamera le si mette dietro
    const da = o.sale[0].clone(), h0 = o.sale[1]; let k = 0; g.cine = dt => { k += dt; posa(dt); A.vuole = .35; A.monta(dt, clamp(k / .95), da, h0); { const e = ss(0, .55, k); g.yaw += clamp(dAng(g.yaw, hd + PI) * min(1, dt * 3.2 * e), -2.7 * dt, 2.7 * dt); g.pitch += (.13 - g.pitch) * min(1, dt * 2 * e); } if (k > 1.05) via(); };
  });
}
