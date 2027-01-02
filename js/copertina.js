// La copertina: Bea e la tartarughina fotografate vestite come sono adesso. Alla prossima apertura sono loro ad aspettare davanti alla città.
// Le foto stanno in un cassetto loro, mai dentro il salvataggio: se il telefono le butta, tornano quelle di sempre (tex/copertina).
import * as T from 'three';
import { DEMO, S } from './save.js';
import { LOOK0 } from './figure.js';
export const CASSETTO = DEMO ? 'bea-prova-copertina' : 'bea-copertina';
const LIV = 9, su = new T.Vector3();
// una figura sola, senza niente intorno, con la luce del giorno: stessi materiali e stesse luci del gioco, così il telefono non deve preparare niente di nuovo
function scatta(g, root, W, H, cam, posa) {
  const st = g.st, r = st.r, sc = st.scene, rt = new T.WebGLRenderTarget(W, H, { samples: 4 }), P = root.position.clone(), Q = root.quaternion.clone(), vis = root.visible, M = [], n0 = st.n; rt.isXRRenderTarget = true; rt.texture.colorSpace = T.SRGBColorSpace; rt.texture.internalFormat = 'RGBA8';
  root.position.set(0, 300, 0); root.rotation.set(0, 0, 0); root.visible = true; posa(root); root.traverse(o => { M.push([o, o.layers.mask]); o.layers.set(LIV); }); sc.traverse(o => { if (o.isLight) { M.push([o, o.layers.mask]); o.layers.enable(LIV); } });
  cam.position.y += 300; su.y += 300; cam.lookAt(su); cam.layers.set(LIV); st.night(0); const sh = r.shadowMap, au = sh.autoUpdate, nu = sh.needsUpdate, v = r.getRenderTarget(), cc = r.getClearColor(new T.Color()), ca = r.getClearAlpha(), ac = r.autoClear, bg = sc.background; sh.autoUpdate = sh.needsUpdate = false; sc.background = null; r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(rt); r.render(sc, cam);
  r.setRenderTarget(v); r.setClearColor(cc, ca); r.autoClear = ac; sc.background = bg; sh.autoUpdate = au; sh.needsUpdate = nu; st.night(n0); for (const [o, m] of M) o.layers.mask = m; root.position.copy(P); root.quaternion.copy(Q); root.visible = vis; const b = new Uint8Array(W * H * 4); return r.readRenderTargetPixelsAsync(rt, 0, 0, W, H, b).then(() => { rt.dispose(); return sviluppa(b, W, H); }, e => { rt.dispose(); throw e; });
}
const sviluppa = (b, W, H) => new Promise((si, no) => { const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'), im = x.createImageData(W, H), d = im.data; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = ((H - 1 - j) * W + i) * 4, a = b[p + 3]; if (!a) continue; const q = (j * W + i) * 4, w = 255 / a; d[q] = b[p] * w; d[q + 1] = b[p + 1] * w; d[q + 2] = b[p + 2] * w; d[q + 3] = a; } x.putImageData(im, 0, 0); k.toBlob(q => q ? si(q) : no(new Error('foto vuota')), 'image/png'); });
const sorriso = o => { o.m0.visible = false; o.m1.visible = true; }, fermi = o => { o.joy = 0; o.blink = 2; };
export function foto(g) {
  const h = g.hero, p = g.pet, c = new T.PerspectiveCamera(17, 2 / 3, .1, 40), t0 = [h.t, h.joy, h.blink, p.t, p.joy, p.blink, p.sleep, p.root.scale.x]; c.position.set(0, .70, 4.05); su.set(0, .545, 0); fermi(h); h.t = 1.1; h.update(.0001, 0, 0, 0); sorriso(h); h.arm.forEach((A, k) => A.rotation.set(-.30, 0, (k ? 1 : -1) * .66)); h.head.rotation.z += .07;
  const uno = scatta(g, h.root, 760, 1140, c, r => { r.rotation.y = -.16; }), d = new T.PerspectiveCamera(17, 1, .1, 40); d.position.set(0, .28, 2.30); su.set(0, .195, 0); fermi(p); p.sleep = 0; p.t = .9; p.update(.0001, 0, 0); sorriso(p); p.ff.forEach((f, i) => f.rotation.set(0, (i ? 1 : -1) * .1, (i ? 1 : -1) * (i ? .15 : .80)));
  const due = scatta(g, p.root, 520, 520, d, r => { r.rotation.set(-.06, .30, .10); r.scale.setScalar(1); }); [h.t, h.joy, h.blink, p.t, p.joy, p.blink, p.sleep] = t0; p.root.scale.setScalar(t0[7]); return Promise.all([uno, due]);
}
const firma = () => { const l = { ...LOOK0, ...(S.look || {}) }; return JSON.stringify([l.basco || 'rosso', l.coat, l.testa || '', l.pom || '', l.sciarpa || '', l.spilla || 'stella', l.dorso || '', l.tarta || '', l.polso || '', l.zaino || '']); }, BASE = JSON.stringify(['rosso', 'panna', '', '', '', 'stella', '', '', '', '']);
export function setup(g) {
  let w = 5, occ = 0; const nota = v => { try { v == null ? localStorage.removeItem(CASSETTO) : localStorage.setItem(CASSETTO, v); } catch { /* pazienza */ } }, detta = () => { try { return localStorage.getItem(CASSETTO) || BASE; } catch { return null; } };
  if (!('caches' in window)) return;
  g.ups.push(dt => {
    if (occ || (w -= dt) > 0) return; w = 2; const f = firma(); if (f === detta() || detta() == null) return;
    /* solo quando Bea è fuori, ferma e libera: la foto non si vede e non disturba */
    if (g.inside || g.modal || g.cine || g.shot || g.act || g.ride || g.busy || g.gioco || g.nuota || g.spd > .1 || (g.hero.abito || 'citta') !== 'citta' || g.hero.regge || g.hero.cesta || g.hero.vassoi) return; occ = 1;
    (async () => { if (f === BASE) { await caches.delete(CASSETTO); nota(null); return; } const [a, b] = await foto(g), c = await caches.open(CASSETTO), q = new URL('./', location.href).href; await c.put(q + 'copertina-bea', new Response(a)); await c.put(q + 'copertina-tarta', new Response(b)); nota(f); })().catch(e => { console.warn('copertina', e); w = 600; }).finally(() => { occ = 0; });
  });
}
