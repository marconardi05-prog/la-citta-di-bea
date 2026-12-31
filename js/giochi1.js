// Giochi delle botteghe golose: la pentola dei dolci, la torre di macaron, le crêpes al volo, la gelateria, il forno.
import { dolci } from './pentola.js';
import { forno } from './fornone.js';
import { torre, crepe, gelati } from './golosi3.js';
export function setup(g) { Object.assign(g.giochi ||= {}, { dolci: () => dolci(g), torre: () => torre(g), crepe: () => crepe(g), gelati: () => gelati(g), forno: () => forno(g) }); }
