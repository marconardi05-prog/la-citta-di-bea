// Giochi delle botteghe di svago: qui si raccolgono, ognuno sta nel suo file.
import { cappelli } from './boutique3.js';
import { parole } from './parole3.js';
import { artiglio } from './peluche3.js';
import { cappuccino } from './dolci3.js';
import { piano } from './pianoforte3.js';
export function setup(g) { Object.assign(g.giochi ||= {}, { artiglio: () => artiglio(g), piano: () => piano(g), cappelli: () => cappelli(g), parole: () => parole(g), cappuccino: () => cappuccino(g) }); }
