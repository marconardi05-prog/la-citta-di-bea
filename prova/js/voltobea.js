// Il ritratto di Bea per i dialoghi: vestita come adesso, perché quando si parla parla anche lei.
import { bea } from './disegno.js';
import { BASCO, COAT, LOOK0, POM, SCIARPE } from './figure.js';
import { S } from './save.js';
let img = '', chiave = null;
export function io() {
  const l = { ...LOOK0, ...(S.look || {}) }, k = [l.basco, l.coat, l.testa, l.pom, l.sciarpa].join('/');
  if (k !== chiave) { chiave = k; const o = document.createElement('canvas'); o.width = o.height = 170; const c = o.getContext('2d'), q = COAT[l.coat] || COAT.panna; bea(c, 85, 262, 150, { hat: (BASCO[l.basco] || BASCO.rosso)[0], coat: q[0], coat2: q[1], pom: l.testa === 'pom' ? POM[l.pom] : null, sciarpona: SCIARPE[l.sciarpa] }); img = `<img src="${o.toDataURL()}" alt="" style="width:100%;height:100%;object-fit:contain">`; }
  return { face: img, name: 'Bea' };
}
