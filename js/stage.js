// Il palcoscenico: qualità secondo il dispositivo, luci del tramonto e della notte, ombre, bagliori.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { U, OCCHIO, lerp, ss, vita } from './core.js';
import { LUCE, FUORI, grafica, copiaFuori, dividi, Ombra, conOmbra } from './motore.js';
import { Bagliori, soloColore } from './bagliori.js';
import { OmbreVive, OmbraVicina } from './ombreviva.js';
// scala: [nitidezza (pixel per punto), peso (quanto semplificare le cose lontane)], dal meglio al più leggero
export const TIERS = {
  alta: { specchio: 640, name: 'alta', fini: 110e6, stanze: 160e6, aniso: 8, trees: 400, bush: 340, petals: 420, flies: 240, clouds: 80, grass: 9000, hi: true, bloom: true, viva: true, raggio: 19, fur: 14, ombra: 4096, stanza: 2048, det: .17, sfuma: .5, scala: [[3, 1], [2.6, 1], [2.25, 1], [2, 1], [1.75, 1], [1.5, 1.1], [1.3, 1.3]], da: 2, cima: [1, 0, 1] },
  media: { specchio: 320, name: 'media', fini: 60e6, stanze: 36e6, aniso: 4, trees: 400, bush: 340, petals: 240, flies: 140, clouds: 60, grass: 1900, hi: false, bloom: false, fur: 8, ombra: 4096, stanza: 1536, det: .42, sfuma: .35, scala: [[3, 1], [2.6, 1], [2.25, 1], [1.95, 1], [1.7, 1.1], [1.5, 1.25], [1.3, 1.45], [1.1, 1.7]], da: 2, cima: [2, 1, 2] },
  leggera: { name: 'leggera', fini: 44e6, corta: true, stanze: 14e6, aniso: 2, trees: 400, bush: 340, petals: 120, flies: 70, clouds: 40, grass: 700, hi: false, bloom: false, fur: 6, ombra: 2048, stanza: 1024, det: .60, scala: [[2, 1], [1.75, 1], [1.5, 1.05], [1.3, 1.2], [1.15, 1.35]], da: 1 },
};
// sugli schermi dei computer la tela è già fine così: per alleggerire si accorcia la distanza dei dettagli
const TAVOLO = [[1.5, 1], [1.25, 1], [1, 1], [1, 1.35], [1, 1.8], [.85, 2.2], [.7, 2.6]];
const MELA = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
export function pickTier() { const touch = matchMedia('(pointer: coarse)').matches, mem = navigator.deviceMemory || 6, c = navigator.hardwareConcurrency || 6; return MELA ? 'media' : touch ? (mem <= 4 || c <= 4 ? 'leggera' : 'media') : c <= 4 ? 'media' : 'alta'; }
const A = s => new T.Color(s), CALDA = new T.Color('#ffb067'), SOLE = new T.Vector3(-66, 82, 50);
export class Stage {
  constructor(Q, host, da) {
    if ((devicePixelRatio || 1) < 1.6) Object.assign(Q, { scala: TAVOLO, da: 0, cima: [0, 0, 0] }); else if (MELA && Q.name === 'leggera') Q.insegne = 200; else if (MELA) { Object.assign(Q, { cima: [3, 2, 3], da: 3, ombra: Math.min(Q.ombra, 3072), insegne: 300 }); if (Q.name === 'alta') Object.assign(Q, { stanze: 34e6, campioni: 2, hi: false, magra: 1 }); } /* su iPhone la memoria della scheda grafica è poca: bordi a due campioni (lo schermo è già finissimo) e meno stanze tenute pronte */ this.Q = Q; grafica(Q); this.giu = true; const r = this.r = new T.WebGLRenderer({ antialias: !Q.bloom && Q.liscio !== false, powerPreference: 'high-performance' }); this.grs = [0, 1, 2].map(i => Math.min(Q.scala.length - 1, Math.max(Q.cima?.[i] ?? 0, (Array.isArray(da) ? da[i] : da) ?? Q.da))); this.ctx = 0; this.gr = this.grs[0]; this.px = Math.min(devicePixelRatio || 1, Q.scala[this.gr][0]); r.setPixelRatio(.5); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.06; r.shadowMap.enabled = false; host.prepend(r.domElement); host.classList.toggle('sfuma', !Q.bloom);
    const s = this.scene = new T.Scene(); { /* i riflessi degli oggetti lucidi: fatti una volta, e gli attrezzi per farli si buttano */ const pm = new T.PMREMGenerator(r), st = new RoomEnvironment(); s.environment = pm.fromScene(st, .04).texture; st.dispose?.(); pm.dispose(); } s.environmentIntensity = .5; s.fog = new T.Fog('#ffd3b8', 130, 560);
    this.hl = new T.HemisphereLight('#fff4fa', '#f0b2b4', 1.9); this.sun = new T.DirectionalLight('#ffe2b4', 2.75); this.sun.position.copy(SOLE); s.add(this.hl, this.sun, this.sun.target);
    this.cam = new T.PerspectiveCamera(55, 1, .12, 1300); if (Q.bloom) this.bloom = this.fx = new Bagliori(r, s, this.cam, Q.campioni);
    this.night(0); this.resize(); addEventListener('resize', () => this.resize());
  }
  // la città: il motore e le sue ombre, disegnate una volta sola
  citta(mo, mossi) { this.mo = mo; mo.peso = this.peso(); if (this.fx) soloColore(this.scene); mo.ombre(this.r, SOLE, mossi); }
  // un giro veloce dietro il sipario: tutto passa sulla scheda grafica e ogni materiale si disegna almeno una volta, così poi non ci sono scatti
  async riscalda(giro, su = () => { }) {
    await this.mo.carica(this.r, this.scene, k => su(k * .7)); const c = this.cam, p = c.position.clone(), q = c.quaternion.clone(), B = LUCE.uBea.value, b = B.clone(); let i = 0;
    for (const [x, y, z, a] of giro) { c.position.set(x, y, z); c.rotation.set(-.12, a, 0, 'YXZ'); B.set(x - Math.sin(a) * 5, y - .8, z - Math.cos(a) * 5, 1); this.draw(); su(.7 + .3 * ++i / giro.length); await new Promise(r => setTimeout(r, 0)); }
    if (this.mo.F) { const w = this.mo.peso; this.mo.peso = w * 1.9; this.mo.pr = 0; this.draw(); this.mo.peso = w; } /* anche i materiali che sfumano passano una volta dalla scheda grafica */ c.position.copy(p); c.quaternion.copy(q); B.copy(b); c.updateMatrixWorld(); this.mo.pr = 0;
  }
  // luci calde da interno, ombre della stanza. Una stanza con .fuori (la casa di Bea) sta nella città vera: la città si tiene luci, ombre e nebbia sue
  /* volo: si passa da un posto all'altro volando, la nitidezza non cambia proprio in quel momento e le ombre sono già pronte */
  dentro(r, volo) {
    const era = this.ind, s = this.scene; if (!volo) this.scegli(r ? r.ritmo ?? 1 : 0); s.background = r?.sfondo || null; if (era?.fuori) dividi(era.fuori, this.mo, 0);
    if (!r || r.fuori) { this.ind = null; s.fog.near = 130; s.fog.far = 560; this.sun.position.copy(SOLE); this.mo?.om?.usa(); this.night(this.n); if (!r) return; copiaFuori(); dividi(r.fuori, this.mo, 1); } else { s.fog.near = 900; s.fog.far = 2000; }
    this.ind = r; this.luci(r); if (volo && this.omDi === r) this.om.usa(); else this.ombre(r);
  }
  // le ombre di una stanza dove si sta per arrivare, mentre si è ancora in città
  ombreDi(r) { const p = this.sun.position.clone(); this.sun.position.fromArray(r.sole); this.ombre(r); this.mo.om.usa(); this.sun.position.copy(p); }
  luci(r) { const l = (typeof r.luci === 'function' ? r.luci(this.n) : r.luci) || {}, k = r.lontana || 0; let q = null; if (k > 0) { /* chi è in volo lontano dall'isola ha ancora la luce della città */ this.luceCitta(this.n); q = { c: this.hl.color.clone(), t: this.hl.groundColor.clone(), s: this.sun.color.clone(), hi: this.hl.intensity, si: this.sun.intensity, b: lerp(.14, .32, this.n) }; } this.sun.position.fromArray(r.sole || [-20, 84, 56]); this.hl.color.set(l.cielo || '#fffaf2'); this.hl.groundColor.set(l.terra || '#ffd9b8'); this.hl.intensity = l.hi ?? 2.0; this.sun.color.set(l.sole || '#fff0d2'); this.sun.intensity = l.si ?? 1.9; if (this.bloom) this.bloom.strength = l.bloom ?? .14; if (q) { this.hl.color.lerp(q.c, k); this.hl.groundColor.lerp(q.t, k); this.sun.color.lerp(q.s, k); this.hl.intensity = lerp(this.hl.intensity, q.hi, k); this.sun.intensity = lerp(this.sun.intensity, q.si, k); if (this.bloom) this.bloom.strength = lerp(this.bloom.strength, q.b, k); } this.tinte(); }
  // le ombre dei mobili, disegnate una volta: si rifanno quando qualcosa si sposta
  ombre(r) {
    const p = [], q = r.root, vis = q.visible, d = this.sun.position; q.visible = true; q.updateMatrixWorld(true); q.traverse(o => { if (!o.isMesh) return; for (const m of [o.material].flat()) if (m.isMeshStandardMaterial) conOmbra(m); if (!o.castShadow || !o.visible || r.fuori && o.parent?.visible === false || r.getta && !r.getta(o)) return; const L = o.geometry.userData.L, e = { g: o.geometry, f: !!o.material.uniforms?.uFo, ...(L ? { a: L[0], n: L[1] } : {}) }; if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { const M = new T.Matrix4(); o.getMatrixAt(i, M); p.push({ ...e, m: M.premultiply(o.matrixWorld) }); } else p.push({ ...e, m: o.matrixWorld.clone() }); }); q.visible = vis;
    const R = r.ombra || 9; this.om ||= new Ombra(this.Q.stanza); this.omDi = r; this.om.cuoci(this.r, p, d, r.scatola || new T.Box3(new T.Vector3(-R, -.5, -R), new T.Vector3(R, Math.min(14, R * 1.2), R))); this.om.usa();
  }
  night(n) { U.uNight.value = n; this.n = n; const r = this.ind; if (r && !r.fuori) return; this.luceCitta(n); if (this.bloom) this.bloom.strength = lerp(.14, .32, n); this.tinte(); if (r) { for (const k of ['uSole', 'uCielo', 'uTerra', 'uNebC', 'uNeb']) FUORI[k].value.copy(LUCE[k].value); this.luci(r); } }
  luceCitta(n) { this.hl.color.copy(A('#ffffff')).lerp(A('#a6a2ff'), n * .85); this.hl.groundColor.copy(A('#ffd2a0')).lerp(A('#7d5fb0'), n * .85); this.hl.intensity = lerp(1.95, 1.6, n); this.hc = this.hl.color.clone(); this.hi = this.hl.intensity; this.cal = -1; this.sun.color.copy(A('#ffedc4')).lerp(A('#b9c0ff'), n); this.sun.intensity = lerp(2.95, 1.3, n); this.scene.fog.color.copy(A('#ffd3b8')).lerp(A('#7a62b8'), n); const o = ss(.02, .36, n) * (1 - ss(.50, .88, n)); if (o) { this.sun.color.lerp(A('#ff9a4a'), o * .72); this.hl.color.lerp(A('#ffc4d2'), o * .62); this.hl.groundColor.lerp(A('#ff9a7a'), o * .5); this.scene.fog.color.lerp(A('#ff9c86'), o * .7); this.hc = this.hl.color.clone(); } }
  // la sera, vicino a un lampione, anche lei e la tartarughina prendono la luce calda
  calore(k) { k = Math.round(k * 50) / 50; if (this.ind || k === this.cal || !this.hc) return; this.cal = k; this.hl.color.copy(this.hc).lerp(CALDA, k * .60); this.hl.intensity = this.hi * (1 + k * .50); }
  // le stesse luci per i materiali della città
  tinte() { const f = this.scene.fog; LUCE.uSole.value.copy(this.sun.color).multiplyScalar(this.sun.intensity); LUCE.uCielo.value.copy(this.hl.color).multiplyScalar(this.hl.intensity); LUCE.uTerra.value.copy(this.hl.groundColor).multiplyScalar(this.hl.intensity); if (this.fx) LUCE.uNebC.value.copy(f.color); else f.color.getRGB(LUCE.uNebC.value, T.SRGBColorSpace); LUCE.uNeb.value.set(f.near, f.far); }
  // finché il sipario è giù la tela resta piccola: meno memoria proprio quando ne serve di più
  resize() { const w = innerWidth, h = innerHeight; this.tela(w, h, this.giu ? Math.min(.5, this.px) : this.px); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.mo) this.mo.peso = this.peso(); if (this.fx) { this.fx.setPixelRatio(this.giu ? Math.min(.5, this.px) : this.px); this.fx.setSize(w, h); } }
  // la tela si rifà solo se cambia davvero, e una volta sola: su iPhone ogni volta costa memoria
  tela(w, h, p) { const c = this.r.domElement, W = Math.floor(w * p), H = Math.floor(h * p); if (c.width !== W || c.height !== H || this.r.getPixelRatio() !== p) this.r.setDrawingBufferSize(w, h, p); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  setPx(v) { this.px = v; this.resize(); }
  // un gradino in più o in meno sulla scala della qualità
  // città, stanze e pista dei kart hanno ognuna il suo gradino
  scegli(c) { if (c === this.ctx) return; this.ctx = c; this.gradino(this.grs[c]); }
  gradino(i) { const S = this.Q.scala; i = Math.max(0, Math.min(S.length - 1, i)); this.grs[this.ctx] = i; if (i === this.gr) return false; const px = Math.min(devicePixelRatio || 1, S[i][0]), ug = px === this.px && S[i][1] === S[this.gr][1]; this.gr = i; if (this.acqua) this.acqua.h = i > 5 ? 0 : this.Q.specchio || 0; if (px !== this.px) this.setPx(px); else if (this.mo) this.mo.peso = this.peso(); return !ug; }
  // quanto semplificare le cose lontane: dipende da quanto si vedono grandi sullo schermo, non da quanti puntini ha la tela in quel momento. Così, se la tela si restringe, i dettagli restano al loro posto
  peso(i = this.gr) { return (this.svelta ? 2 : 1) * this.Q.det * this.Q.scala[i][1] * this.px * Math.max(1, Math.min(2.5, Math.min(innerWidth, innerHeight) / 402)); }
  // in gara: la città si disegna più semplice, perché passa in fretta e conta solo che scorra liscia
  gara(si) { if (!!this.svelta === !!si) return; this.svelta = si ? 1 : 0; this.mo.peso = this.peso(); this.mo.corri(si ? 30 : 0); }
  px2() { return this.r.domElement.height / 2 / Math.tan(this.cam.fov * Math.PI / 360); }
  // dentro una stanza si sta a due passi da tutto: il dettaglio si calcola lì, fine, senza badare a quanto la città stava risparmiando
  vicino() { OCCHIO.i = 1; OCCHIO.k = OCCHIO.n = 1.2 * Math.tan(this.cam.fov * Math.PI / 360) / Math.max(900, this.r.domElement.height); }
  draw() { if (this.altro) return this.altro(); vita(); if (this.mo && (!this.ind || this.ind.fuori)) { this.mo.run(this.cam, this.r.domElement.height); this.acqua?.specchia(this.r, this.cam); } else this.vicino(); if (this.Q.viva && this.eroi) { const p = this.eroi.hero.root.getWorldPosition(this.dove ||= new T.Vector3()); (this.vive ||= new OmbreVive()).disegna(this.r, p, [this.eroi.hero.root, this.eroi.pet.root], this.mo?.mob || []); this.vicina ||= new OmbraVicina(); if (this.ind || !this.mo?.L || !this.mo.om) this.vicina.via(); else this.vicina.segui(this.r, this.mo, p); } if (this.fx) { const lo = this.ind ? this.ind.lontana || 0 : 1; this.fx.raggi = lo; this.fx.ind = 1 - lo; this.fx.fondo = this.fondo; this.fx.render(); } else { if (this.fondo) { this.fondo(); this.r.autoClear = false; } this.r.render(this.scene, this.cam); this.r.autoClear = true; } const f = this.dopo; if (f) { this.dopo = null; f(); } }
  buttaFoto() { this.foto?.dispose(); this.foto = null; }
  // una stanza preparata in volo: ogni pezzo passa sulla scheda grafica un po' per volta, disegnato in un francobollo, così poi il primo sguardo non ha scatti
  async scalda(root, respiro) {
    const r = this.r, s = this.scene, c = this.cam.clone(), L = [], luci = [], LIV = 1 << 9, t = new T.WebGLRenderTarget(4, 4, this.fx ? { type: T.HalfFloatType, depthBuffer: true } : { depthBuffer: true }); if (!this.fx) { t.isXRRenderTarget = true; t.texture.colorSpace = T.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; }
    s.traverseVisible(o => { if (o.isLight) luci.push(o); }); const giu = o => { if (o !== root && !o.visible) return; if (o.isMesh || o.isPoints || o.isLine || o.isSprite) L.push(o); o.children.forEach(giu); }; giu(root); c.position.set(0, 60, 70); c.lookAt(0, 0, 0); c.layers.mask = LIV; c.updateMatrixWorld(true);
    /* prima i programmi, uno per volta e senza fermare niente */ const visti = new Set(); for (const o of L) for (const m of [o.material].flat()) { const k = m.uuid + !!o.isInstancedMesh + !!o.instanceColor; if (visti.has(k)) continue; visti.add(k); await respiro(); const e = o.layers.mask; for (const l of luci) l.layers.enable(9); o.layers.mask = LIV; r.setRenderTarget(t); let p; try { p = r.compileAsync(o, c, s); } catch { /* */ } r.setRenderTarget(null); o.layers.mask = e; for (const l of luci) l.layers.disable(9); await p?.catch?.(() => { }); }
    const w = this.mo.scene, vis = root.visible; for (const o of L) { await respiro(); if (!root.parent) break; const m = o.layers.mask, f = o.frustumCulled, v = w.visible, ac = r.autoClear, b = s.background; o.layers.mask = LIV; o.frustumCulled = false; root.visible = true; w.visible = false; s.background = null; for (const l of luci) l.layers.enable(9); r.autoClear = true; r.setRenderTarget(t); try { r.render(s, c); } catch (e) { console.error(e); } r.setRenderTarget(null); r.autoClear = ac; for (const l of luci) l.layers.disable(9); s.background = b; w.visible = v; root.visible = vis; o.layers.mask = m; o.frustumCulled = f; }
    t.dispose();
  }
}
