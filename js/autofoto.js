// Le foto delle macchine: la macchina vera, con la sua vernice e i suoi vetri, girata in un riquadro nascosto. Servono alla scheda in Officina e alle chiavi.
import * as T from 'three';
import { Vettura } from './vettura.js';
let SC, CM; const LUT = Uint8ClampedArray.from({ length: 1025 }, (_, i) => { const v = Math.min(1, i / 1024 * 1.42); return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); });
const inFoto = (geo, mat, p, M) => { const m = new T.Mesh(geo, mat.isMaterial ? mat : M[mat]), L = geo.userData.L; if (L) geo.setDrawRange(L[2], L[3]); m.frustumCulled = false; p.add(m); return m; };
export class Posa {
  // w, h: la grandezza della foto in punti veri
  constructor(g, w = 640, h = 400) { this.g = g; this.w = w; this.h = h; this.rt = new T.WebGLRenderTarget(w, h, { samples: 4 }); this.b = new Uint8Array(w * h * 4); this.k = document.createElement('canvas'); this.k.width = w; this.k.height = h; this.ry = -.78; this.n = 0; SC ||= new T.Scene(); CM ||= new T.PerspectiveCamera(24, 1, .1, 60); this.mo = { mobile: (G, m, p) => inFoto(G, m, p, g.W.motore.M), togli: m => { m.parent?.remove(m); m.geometry.dispose(); } }; }
  metti(id, v, num = 1) { this.c?.togli(); this.c = new Vettura(this.g, id, v, num, SC, this.mo); this.c.omb.visible = false; this.c.o.visible = false; const [a, b] = this.c.A.lungo; this.zm = (a + b) / 2; this.lu = b - a; this.la = this.c.A.largo * 2; this.c.o.updateMatrixWorld(true); return this; }
  scatta(su, fa) {
    const { g, w, h, rt, c } = this, r = g.st.r, asp = w / h, q = this.fermo ? Math.abs(Math.sin(this.ry)) * this.lu + Math.abs(Math.cos(this.ry)) * this.la : Math.hypot(this.lu, this.la) * .98, tg = Math.tan(12 * Math.PI / 180), D = Math.max(q / 2 / tg / asp, (c.A.alto + .45) * .56 / tg) * 1.03 + this.la * .5, y = c.A.alto * .48; CM.aspect = asp; CM.updateProjectionMatrix(); c.o.rotation.y = this.ry; c.o.position.set(-Math.sin(this.ry) * this.zm, 0, -Math.cos(this.ry) * this.zm); CM.position.set(0, y + Math.sin(su) * D, Math.cos(su) * D); CM.lookAt(0, y, 0); CM.updateMatrixWorld(); c.o.visible = true;
    const v = r.getRenderTarget(), cc = r.getClearColor(new T.Color()), ca = r.getClearAlpha(), au = r.autoClear, sh = r.shadowMap.enabled, ag = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.setClearColor(0, 0); r.autoClear = true; r.render(SC, CM); fa?.(r); r.setRenderTarget(v); r.setClearColor(cc, ca); r.autoClear = au; r.shadowMap.enabled = sh; r.shadowMap.autoUpdate = ag; c.o.visible = false;
  }
  sviluppa(k = this.k) { const { b, w, h } = this, x = k.getContext('2d'), im = x.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = ((h - 1 - j) * w + i) * 4, q = (j * w + i) * 4, a = b[p + 3]; if (!a) continue; const f = 1024 / Math.max(a, 1); d[q] = LUT[Math.min(1024, b[p] * f | 0)]; d[q + 1] = LUT[Math.min(1024, b[p + 1] * f | 0)]; d[q + 2] = LUT[Math.min(1024, b[p + 2] * f | 0)]; d[q + 3] = a; } x.putImageData(im, 0, 0); return k; }
  // una foto subito
  foto(su = .24) { this.fermo = 1; this.scatta(su, r => r.readRenderTargetPixels(this.rt, 0, 0, this.w, this.h, this.b)); this.n++; return this.sviluppa(); }
  // un giro lento: una foto per volta, senza far aspettare il gioco
  passo(dt, su = .24) { this.fermo = 0; this.ry += dt * .55; if (this.occ || this.fine || !this.c) return; this.occ = 1; this.scatta(su); this.g.st.r.readRenderTargetPixelsAsync(this.rt, 0, 0, this.w, this.h, this.b).then(() => { this.occ = 0; if (this.fine) return this.butta(); this.sviluppa(); this.n++; }, () => { this.occ = 0; this.ko = 1; }); }
  butta() { this.rt?.dispose(); this.rt = null; }
  via() { if (this.fine) return; this.fine = 1; this.c?.togli(); this.c = null; if (!this.occ) this.butta(); }
}
