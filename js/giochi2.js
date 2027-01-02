// Giochi delle botteghe di mestiere: gemme, profumi, formaggio, tè, fiori e la torta da inventare.
import { gemme } from './collana.js';
import { torta } from './dolci3.js';
import { profumi, formaggio, te, fiori } from './mestieri3.js';
export function setup(g) { Object.assign(g.giochi ||= {}, { gemme: () => gemme(g), profumi: () => profumi(g), formaggio: () => formaggio(g), te: () => te(g), fiori: () => fiori(g), torta: () => torta(g) }); }
