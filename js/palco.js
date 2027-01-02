// Il palco dei minigiochi: si gioca dentro la bottega vera. La telecamera si mette davanti al banco, Bea ci lavora, la tartarughina aiuta e il negoziante viene a guardare.
// Le regole restano nei giochi; qui ci sono i pezzi veri, l'inquadratura giusta per ogni schermo e il dito che tocca le cose.
import * as T from 'three';
import { Geo, clamp, lerp } from './core.js';
import { Nubi } from './banco.js';
import { S } from './save.js';
import { H as suolo } from './map.js';
import { el, IC } from './ui.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, max, min, tan, atan, hypot, abs } = Math, exp = (k, dt) => 1 - Math.exp(-k * dt), giro = d => { d %= TAU; return d > PI ? d - TAU : d < -PI ? d + TAU : d; };
// Il cerchietto dei minigiochi: si riempie mentre si aspetta e, quando è il momento, diventa verde con la spunta. Un disegno solo per tutti; ogni cerchietto ne mostra un pezzo.
const NC = 30, CC = 8, CR = 4; let CERCHI = null; const cerchi = () => {
  if (CERCHI) return CERCHI; const s = 128, c = document.createElement('canvas'); c.width = s * CC; c.height = s * CR; const x = c.getContext('2d'); for (let i = 0; i <= NC; i++) { const X = (i % CC + .5) * s, Y = ((i / CC | 0) + .5) * s, ok = i === NC, q = i / NC, D = (r, f) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = f; x.fill(); }; D(61, 'rgba(74,40,60,.30)'); D(58, ok ? '#ffffff' : '#fffaf0'); if (ok) { D(50, '#35c46a'); x.beginPath(); x.moveTo(X - 23, Y + 2); x.lineTo(X - 7, Y + 19); x.lineTo(X + 25, Y - 18); x.lineWidth = 13; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#ffffff'; x.stroke(); continue; } x.lineWidth = 19; x.beginPath(); x.arc(X, Y, 41, 0, TAU); x.strokeStyle = '#f3dcc0'; x.stroke(); if (i) { x.beginPath(); x.arc(X, Y, 41, -PI / 2, -PI / 2 + q * TAU); x.lineCap = 'round'; x.strokeStyle = q < .55 ? '#ffb03a' : q < .82 ? '#ff9130' : '#ff7a3a'; x.stroke(); } }
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 4; const mat = new T.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false }), L = Array.from({ length: NC + 1 }, (_, i) => { const G = new T.PlaneGeometry(1, 1), u = G.attributes.uv; for (let j = 0; j < 4; j++) u.setXY(j, (i % CC + u.getX(j)) / CC, 1 - ((i / CC | 0) + 1 - u.getY(j)) / CR); return G; }); return CERCHI = { mat, L };
};
// i cuori rimasti, in alto accanto ai punti
export const vite = (k, n) => { const c = el('span', 'chip gvite', IC.cuore.repeat(n)); k.xtra.append(c); return v => { [...c.children].forEach((q, i) => q.classList.toggle('no', i >= v)); }; };
// si gioca dove sta il gioco: se Bea è altrove (sala giochi del menu) la si porta in quella bottega, e quando esce è davanti alla sua porta
export async function raggiungi(g, k) {
  if (g.inside?.banco === k) return g.inside; if (g.ride || g.act || g.busy) { g.ui.toast('Prima finiamo qui', 'cuore'); return null; }
  const d = g.W.doors.find(d => d.i > 10 && (d.spec?.shop === k || d.spec?.rep?.includes(k))); if (!d) return null; const { negozio } = await import('./negozi.js'), s = sin(d.ry), c = cos(d.ry), di = d.spec.shop !== k, fuori = { x: d.x + s * .75, y: d.y, z: d.z + c * .75, head: d.ry, yaw: d.ry };
  await g.entra('b' + d.i + (di ? 'r' + k : ''), async () => negozio(g, d, k, di), fuori); const r = g.inside; if (r?.banco !== k) return null; r.torna = { ...r.torna, ...fuori, room: null }; return r;
}
// si gioca all'aperto: Bea esce dalla porta e il gioco comincia in strada, nel punto [x, z, ry]
async function inStrada(g, [x, z, ry]) {
  if (g.ride || g.act || g.busy) { g.ui.toast('Prima finiamo qui', 'cuore'); return null; } g.busy = 1; g.modal++; try { await g.ui.sipario(() => { g.posto(null, x, suolo(x, z), z, ry, ry); g.sfolla(); g.update(.016); }); } finally { g.modal--; g.busy = 0; } const mo = g.W.motore;
  return { root: g.world, mats: { both: mo.M.both }, w: 2e3, d: 2e3, h: 400, capo: null, pitch: g.pitch };
}
// si gioca in volo sopra la città: il palco si muove e la camera con lui; Bea resta a terra dov'era. Il cambio si fa dietro al sipario
async function inVolo(g, casa) {
  if (g.ride || g.act || g.busy) { g.ui.toast('Prima finiamo qui', 'cuore'); return null; } let apri; const R0 = g.inside, da = [g.p.x, g.p.y, g.p.z, g.head, g.yaw]; g.busy = 1; g.modal++;
  await new Promise(ok => { g.ui.sipario(() => { if (g.inside) { g.posto(null, casa[0], suolo(casa[0], casa[1]), casa[1], 0, 0); } ok(); return new Promise(q => { apri = q; }); }).finally(() => { g.modal--; g.busy = 0; }); });
  return { root: g.world, mats: { both: g.W.motore.M.both }, w: 2e3, d: 2e3, h: 400, capo: null, pitch: g.pitch, apri: () => apri(), rientra() { if (R0) g.posto(R0, ...da); } };
}
// o.vola: () → [x, y, z, ry] del palco in questo momento, con casa: [x, z] dove si torna se si era dentro; gira(q): come sta la tartarughina, a ogni passo
// o: { k reparto (oppure fuori: [x, z, ry], in strada), dove(r) → [x, y, z, ry], vista: { o, v } con { c, w, h, gira, alza, f }, bea: { o, v } [x, z, ry, su] (su: quanto sta in alto, su uno sgabello che non si vede), tarta: { o, v } [x, y, z, ry], capo: { o, v } [x, y, z, ry], cappello }
export async function palco(g, o) {
  const r = o.nel || await (o.vola ? inVolo(g, o.casa) : o.fuori ? inStrada(g, o.fuori) : raggiungi(g, o.k)); if (!r) return null; const mo = g.W.motore, H = g.hero, cam = g.cam, MB = r.mats.both, base = new T.Group(), POS = o.vola ? o.vola() : o.fuori ? [o.fuori[0], g.p.y, o.fuori[1], o.fuori[2]] : o.dove(r); let [bx, by, bz, bry] = POS; base.position.set(bx, by, bz); base.rotation.y = bry; r.root.add(base); base.updateMatrixWorld(true); for (const q of [r.riposo, r.stella]) if (q) q.visible = false;
  const roba = new Set(), forme = new Map(), por = () => cam.aspect < .85, qual = q => q && (por() && 'v' in q ? q.v : q.o), V = new T.Vector3(), nubi = new Nubi(g, base), capo = r.capo; let chiuso = 0, gioia = 0, t = 0, lavora = 0, verso = null, su = .16, giu = .04, meta = null, vista = o.vista;
  const P = { g, r, base, get por() { return por(); }, mats: r.mats,
    // una forma si disegna una volta sola, anche se serve a dieci pezzi
    forma(k, fn, pronta) { let q = forme.get(k); if (!q && pronta) forme.set(k, q = pronta()); if (!q) { const G = new Geo(); fn(G); forme.set(k, q = G.build()); } return q; },
    metti(f, { m, p = base, om = 1, x = 0, y = 0, z = 0, ry = 0, s = 1 } = {}) { let geo = f, suo = 0; if (typeof f === 'function') { const G = new Geo(); f(G); geo = G.build(); suo = 1; } const q = mo.mobile(geo, m || MB, p); q.userData.suo = suo; q.castShadow = !!om; q.receiveShadow = true; q.position.set(x, y, z); q.rotation.y = ry; q.scale.setScalar(s); q.updateWorldMatrix(true, false); /* chi nasce adesso è già al suo posto: senza, per qualche fotogramma il motore lo crede lontanissimo e non lo disegna */ roba.add(q); return q; },
    togli(q) { if (!roba.delete(q)) return; const i = mo.mob.indexOf(q); if (i >= 0) mo.mob.splice(i, 1); q.removeFromParent(); if (q.userData.suo) q.geometry.dispose(); },
    // una partita: tutto quello che si crea qui dentro se ne va da solo quando si ricomincia o si esce
    scena(k) {
      P.fine?.(); const tutto = new T.Group(), L = new Set(), D = [], M = [], W = k.xtra.closest('.gioco'); base.add(tutto); const sc = { tutto, mk(f, q = {}) { const o = P.metti(f, { p: tutto, ...q }); L.add(o); return o; }, no(o) { if (o && L.delete(o)) P.togli(o); }, gruppo(x = 0, y = 0, z = 0, p = tutto) { const q = new T.Group(); q.position.set(x, y, z); p.add(q); return q; }, mat(m) { M.push(m); return m; }, chip(c = 'chip') { const q = el('span', c); k.xtra.append(q); return q; },
        // quello che chiede il cliente, scritto in alto; e il tasto grande in basso
        cartello() { const q = el('div', 'gchiede'); let v = ''; W.append(q); D.push(q); return h => { if (h !== v) q.innerHTML = v = h; q.classList.toggle('on', !!h); }; }, tasto(t, f) { const q = el('button', 'bt gbott', t, f); W.append(q); D.push(q); return q; },
        // una targhetta con una scritta che cambia
        targa(w, h, x, y, z, p = tutto, { fondo = '#4a3040', c = '#8fffb0', px = 44 } = {}) { const cv = document.createElement('canvas'), H2 = 80; cv.height = H2; cv.width = Math.round(H2 * w / h); const m = new T.CanvasTexture(cv); m.colorSpace = T.SRGBColorSpace; const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: m })); q.position.set(x, y, z); p.add(q); let v = null; q.scrivi = (s, c2 = c) => { if (s + c2 === v) return; v = s + c2; const a = cv.getContext('2d'); a.fillStyle = fondo; a.fillRect(0, 0, cv.width, H2); a.font = `600 ${px}px Fredoka, sans-serif`; a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillStyle = c2; a.fillText(s, cv.width / 2, H2 / 2 + 3); m.needsUpdate = true; }; q.scrivi(''); M.push(m, q.material, q.geometry); return q; },
        fine() { if (P.fine !== sc.fine) return; P.fine = null; for (const o of L) P.togli(o); L.clear(); for (const q of D) q.remove(); for (const q of M) q.dispose(); tutto.removeFromParent(); } }; P.fine = sc.fine; return sc;
    },
    // un cerchietto largo d: mostra(quanto, pronto)
    cerchio(d, x, y, z, p = base) { const C = cerchi(), q = new T.Mesh(C.L[0], C.mat); q.position.set(x, y, z); q.scale.setScalar(d); q.renderOrder = 5; p.add(q); q.mostra = (v, ok, b = 0) => { q.geometry = C.L[ok ? NC : clamp(Math.floor(v * NC), 0, NC - 1)]; q.scale.setScalar(d * (1 + b)); }; return q; },
    mondo: (x, y, z) => base.localToWorld(new T.Vector3(x, y, z)),
    // dov'è sullo schermo un punto del palco, e quanto è grande lì un metro
    schermo(x, y, z) { base.localToWorld(V.set(x, y, z)); const d = V.distanceTo(cam.position); V.project(cam); return [(V.x + 1) / 2 * innerWidth - (P.L || 0), (1 - V.y) / 2 * innerHeight, innerHeight / (2 * d * tan(cam.fov * PI / 360))]; },
    // al contrario: il punto del palco che si vede in (x, y) a una certa distanza dalla telecamera ferma; m: quanto misura lì un punto dello schermo; q: girato come lo schermo
    piano(x, y, d) { const k = tan(meta.f * PI / 360), p = new T.Vector3(((x + (P.L || 0)) / innerWidth * 2 - 1) * k * cam.aspect * d, (1 - y / innerHeight * 2) * k * d, -d).applyQuaternion(meta.q).add(meta.p); return { p: base.worldToLocal(p), m: 2 * d * k / innerHeight, q: base.getWorldQuaternion(new T.Quaternion()).invert().multiply(meta.q) }; },
    // dove deve stare in piedi qualcuno perché il punto a quell'altezza da terra si veda in (x, y), con px punti dello schermo per metro: [x, y, z, ry], girato verso chi guarda
    sta(x, y, px, h) { const n = P.piano(x, y, P.distanza(px)).p, e = P.occhio(); return [n.x, n.y - h, n.z, Math.atan2(e.x - n.x, e.z - n.z) * .8]; },
    distanza: px => innerHeight / (2 * px * tan(meta.f * PI / 360)), occhio: () => base.worldToLocal(meta.p.clone()),
    // quale cosa sta toccando il dito: la più vicina, con un po' di margine perché il pollice è largo
    tocca(x, y, L, lar = 1.25) { let m = -1, b = 1; L.forEach((q, i) => { if (!q) return; const [a, c, m1] = P.schermo(q[0], q[1], q[2]), e = hypot(a - x, c - y) / max(26, (q[3] || .1) * m1 * lar); if (e < b) { b = e; m = i; } }); return m; },
    raggio(x, y) { const q = new T.Raycaster(); q.setFromCamera(new T.Vector2((x + (P.L || 0)) / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return q.ray; },
    // il dito su un piano del palco: 'y' orizzontale, 'z' di fronte
    sul(x, y, asse = 'y', h = 0) { const N = new T.Vector3(asse === 'x' ? 1 : 0, asse === 'y' ? 1 : 0, asse === 'z' ? 1 : 0).transformDirection(base.matrixWorld), A = P.mondo(asse === 'x' ? h : 0, asse === 'y' ? h : 0, asse === 'z' ? h : 0), ray = new T.Raycaster(), O = new T.Vector3(); ray.setFromCamera(new T.Vector2((x + (P.L || 0)) / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); if (!ray.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(N, A), O)) return null; return base.worldToLocal(O); },
    scint(x, y, z, n = 8, c = ['#ffd76a', '#fff3c0', '#ffffff'], v = .9) { const p = P.mondo(x, y, z); g.fx.burst(p.x, p.y, p.z, n, c, v, .06, .6, 2.4); },
    part(x, y, z, vx, vy, vz, c, s, l, gv) { const p = P.mondo(x, y, z), a = cos(bry), b = sin(bry); g.fx.add(p.x, p.y, p.z, vx * a + vz * b, vy, -vx * b + vz * a, c, s, l, gv); },
    nube: (x, y, z, vx, vy, vz, c = '#ffffff', s = .10, l = 1, a = .42) => nubi.una(x, y, z, vx, vy, vz, c, s, l, a),
    voce(k, x, y, z, s, c = '#fff', px = 26) { const [a, b] = P.schermo(x, y, z); k.voce(clamp(a, 60, k.W - 60), max(k.su + 24, b), s, c, px); },
    gioia(v = .8) { gioia = max(gioia, v); g.pet.joy = max(g.pet.joy || 0, v); }, ride() { if (capo && !(capo.salto > .2)) capo.salto = 1; }, lavora(v = .5, dove = null) { lavora = max(lavora, v); verso = dove; },
    guarda(v) { vista = v || o.vista; punta(); }, misura(k) { P.L = k.L; su = k.su / k.H; giu = k.giu / k.H; punta(); },
    chiudi() { if (chiuso) return; chiuso = 1; if (o.vola) { P.chiuso = g.ui.sipario(() => { P.fine?.(); for (const q of [...roba]) P.togli(q); for (const q of forme.values()) q.dispose(); nubi.via(); base.removeFromParent(); vesti(); g.cine = g.shot = null; g.petDopo = P.prima; g.petGo = null; g.pet.root.rotation.set(0, g.head, 0); g.pet.root.scale.setScalar(1); g.tele = 1; document.body.classList.remove('pescando'); g.modal = max(0, g.modal - 1); mo.P.x = 1e9; o.via?.(P); H.joy = 0; H.regge = 0; r.rientra(); g.hero.root.position.copy(g.p); }); return; } for (const q of [r.riposo, r.stella]) if (q) q.visible = true; P.fine?.(); o.via?.(P); for (const q of [...roba]) P.togli(q); for (const q of forme.values()) q.dispose(); nubi.via(); base.removeFromParent(); vesti(); H.regge = 0; H.joy = 0; g.cine = g.shot = null; g.petGo = null; if (capo) { capo.guida = null; capo.o.position.set(capo.x, capo.y, capo.z); } document.body.classList.remove('pescando'); const q = o.lascia || [0, 1.1], p = P.mondo(q[0], 0, q[1]); g.p.set(p.x, by, p.z); g.v.set(0, 0, 0); g.head = bry + PI; g.yaw = bry; g.pitch = r.pitch; g.modal = max(0, g.modal - 1); mo.P.x = 1e9; } };
  // quanto lontano deve stare la telecamera perché si veda tutto, su ogni schermo e senza uscire dalla stanza; se non basta, allarga la lente
  function punta() {
    const v = qual(vista), a = cam.aspect, lib = 1 - su - giu, C = P.mondo(...v.c), al = v.alza ?? .12, y0 = bry + (v.gira || 0), D = new T.Vector3(sin(y0) * cos(al), sin(al), cos(y0) * cos(al)), U = new T.Vector3(-sin(y0) * sin(al), cos(al), -cos(y0) * sin(al)); let f = v.f || (por() ? 66 : 48), k = tan(f * PI / 360), d = max(v.h / (2 * k * lib), v.w / (2 * k * a)), m = 1e9;
    for (const [c, e, l] of [[C.x, D.x, r.w / 2 - .25], [C.z, D.z, r.d / 2 - .25]]) if (abs(e) > 1e-4) m = min(m, (Math.sign(e) * l - c) / e); if (D.y > 1e-4) m = min(m, (r.h - .25 - C.y) / D.y);
    if (d > m) { d = max(.6, m); k = max(v.h / (2 * d * lib), v.w / (2 * d * a)); f = min(96, atan(k) * 360 / PI); k = tan(f * PI / 360); } const s = (su - giu) * d * k, p = C.clone().addScaledVector(D, d).addScaledVector(U, s), q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(p, C.clone().addScaledVector(U, s), new T.Vector3(0, 1, 0))); meta = { p, q, f };
  }
  const PL = S.look || {}, vesti = e => g.pet.veste({ basco: PL.basco, testa: e ? '' : PL.testa, pom: PL.pom, extra: e || PL.tarta || (PL.testa === 'corona' ? 'corona' : '') }); g.modal++; g.v.set(0, 0, 0); g.ui.action(null); document.body.classList.add('pescando'); if (o.cappello) vesti(o.cappello); punta();
  g.cine = dt => {
    dt = min(dt, .05); t += dt; nubi.upd(dt); gioia = max(0, gioia - dt); lavora = max(0, lavora - dt * 1.6); const b = qual(o.bea), p = g.p, q = P.mondo(b[0], 0, b[1]), vx = p.x, vz = p.z; p.x = lerp(p.x, q.x, exp(7, dt)); p.z = lerp(p.z, q.z, exp(7, dt)); p.y = lerp(p.y, by + (b[3] || 0), exp(9, dt)); const sp = hypot(p.x - vx, p.z - vz) / max(dt, .001); g.spd = 0; g.ground = true;
    const co = o.corre?.(); if (co) { const w = P.mondo(co[0], 0, co[1]); p.set(w.x, by, w.z); }
    const z = co ? co[2] : verso && lavora > .1 ? atan2p(verso, b) : b[2]; g.head += giro(bry + z - g.head) * exp(8, dt); H.joy = gioia; H.regge = min(1, .25 + lavora * 1.4); H.root.position.copy(p); if (!co) H.root.position.y += .010 * abs(sin(g.t * 2.2)); H.root.rotation.set(0, g.head, 0); H.root.visible = true; H.update(dt, co ? co[3] : sp > .5 ? sp : 0, 0, 0);
    const c = qual(o.tarta), w = P.mondo(c[0], c[1], c[2]); g.petGo = { x: w.x, y: w.y, z: w.z, ry: bry + c[3] }; const e = qual(o.capo); if (capo && e) { const w2 = P.mondo(e[0], e[1], e[2]); if (t < dt * 1.5) capo.o.position.copy(w2); capo.o.position.lerp(w2, exp(6, dt)); capo.guida = bry + e[3]; } P.passo?.(dt, g.t);
  };
  const atan2p = (v, b) => Math.atan2(v[0] - b[0], v[1] - b[1]);
  g.shot = dt => { const k = t < .05 ? 0 : exp(t < 1.4 ? 4.2 : 7, dt); cam.position.lerp(meta.p, k); cam.quaternion.slerp(meta.q, k); if (abs(cam.fov - meta.f) > .02) { cam.fov = lerp(cam.fov, meta.f, k); cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true); H.root.visible = true; };
  if (o.vola) {
    const PV = new T.Vector3();
    g.cine = dt => { dt = min(dt, .05); t += dt; nubi.upd(dt); gioia = max(0, gioia - dt); PV.copy(base.position); [bx, by, bz, bry] = o.vola(dt); base.position.set(bx, by, bz); base.rotation.y = bry; base.updateMatrixWorld(true); cam.position.add(PV.subVectors(base.position, PV)); punta(); g.spd = 0; g.ground = true; const b = qual(o.bea); H.joy = b ? gioia : 0; H.regge = b ? min(1, .25 + lavora * 1.4) : 0; lavora = max(0, lavora - dt * 1.6); if (b) { H.root.position.copy(P.mondo(b[0], b[3] || 0, b[1])); H.root.rotation.set(0, bry + b[2], 0); H.root.visible = true; } else { H.root.position.copy(g.p); H.root.rotation.set(0, g.head, 0); } H.update(dt, 0, 0, 0); P.passo?.(dt, g.t); };
    P.prima = g.petDopo; g.petDopo = (dt, q) => { const c = qual(o.tarta), w = P.mondo(c[0], c[1], c[2]); g.pp.copy(w); q.root.position.copy(w); q.root.rotation.set(c[4] || 0, bry + c[3], c[5] || 0, 'YXZ'); q.root.scale.setScalar(o.grande || 1); }; g.shot = dt => { const k = t < .5 ? 1 : exp(9, dt); cam.position.lerp(meta.p, k); cam.quaternion.slerp(meta.q, k); if (abs(cam.fov - meta.f) > .02) { cam.fov = meta.f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true); }; g.cine(.016); g.shot(.016); r.apri();
  }
  window.__P = P; return P;
}
