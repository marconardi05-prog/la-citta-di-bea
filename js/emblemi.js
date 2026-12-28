// Una figura piatta disegnata per punti: serve ai maglioni stesi, alle macchie di colore, agli ingranaggi.
import { sagoma } from './tetti.js';
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, ORO = '#ffc83d';
export const tondo = (r, x = 0, y = 0, s = 1) => Array.from({ length: 20 }, (_, i) => [x + cos(i / 20 * TAU) * r, y + sin(i / 20 * TAU) * r * s]), cuore = (s, x = 0, y = 0) => Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, k = sin(a); return [x - s * k * k * k, y + s * (.8125 * cos(a) - .3125 * cos(2 * a) - .125 * cos(3 * a) - .0625 * cos(4 * a))]; });
// una figura disegnata per punti attorno al suo mezzo, così va bene anche se non è convessa
export function figura(G, o, a, b, pts, c) { let sx = 0, sy = 0, A = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], k = p[0] * q[1] - q[0] * p[1]; A += k; sx += (p[0] + q[0]) * k; sy += (p[1] + q[1]) * k; }); if (A < 0) pts = [...pts].reverse(); const cx = sx / (3 * A), cy = sy / (3 * A), r = sagoma(G, [0, 1, 2].map(i => o[i] + a[i] * cx + b[i] * cy), a, b, pts.map(([x, y]) => [x - cx, y - cy]), c); return r; }
