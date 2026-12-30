// Chi lavora Al Chianti: Anna Rita, Vladi ed Enzo coi loro vestiti. E il grembiule che si mette Bea quando dà una mano.
import { mixc } from './core.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos } = Math, W0 = '#fffaf0', GOLD = '#ffc83d', VINO = '#d0204f', VIN2 = '#a01240';
// una rosa coi petali e due foglie
const rosa = (G, x, y, z, s, c = '#ff3f66') => { G.ball(x, y, z + .010 * s, .017 * s, mixc(c, '#7a0a2a', .28), 7); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; G.ball(x + sin(a) * .020 * s, y + cos(a) * .020 * s, z, .017 * s, i % 2 ? c : mixc(c, '#ffffff', .22), 7); } for (const e of [-1, 1]) { G.at(x + e * .036 * s, y - .018 * s, z - .008 * s, 0, [1.5, .55, .4], 0, -e * .5); G.ball(0, 0, 0, .016 * s, '#3fae4a', 6); G.up(); } };
const fiocco = (G, x, y, z, s, c, nodo = c) => { for (const e of [-1, 1]) { G.at(x + e * .040 * s, y, z, 0, [1.3, .92, .55], 0, e * .22); G.ball(0, 0, 0, .031 * s, c, 9); G.up(); } G.ball(x, y, z + .010 * s, .017 * s, nodo, 8); };
// un pezzo di stoffa girato attorno al corpo: profilo, colore, ampiezza a destra e a sinistra
const stoffa = (G, prof, c, a, sq, n = 18, g = 0) => G.lathe(0, 0, 0, prof, c, n, { sq, a0: g - a, a1: g + a });
const orlo = (G, r, y, a, sq, c, R = .010, g = 0) => { const P = []; for (let i = 0; i <= 18; i++) { const q = g - a + 2 * a * i / 18; P.push([sin(q) * r, y, cos(q) * r * sq]); } G.pipe(P, R, c, 6); };
const ORLETTO = (G, r, y, a, sq, c, n) => { for (let i = 0; i <= n; i++) { const q = -a + 2 * a * i / n; G.ball(sin(q) * r, y, cos(q) * r * sq, .017, c, 6); } };
export const STAFF = {
  // Anna Rita: grembiule rosso vino coi pois, fiocco dietro, una rosa sull'orecchio
  anna: { id: 'annarita', nome: 'Anna Rita', k: 'gatto', s: 1.62, seme: 1, opt: { coat: ['#eab37e', '#fff4e6'], hat: false, hatC: '#ff5f83' }, extra: G => {
    stoffa(G, [[.158, .026], [.163, .040], [.152, .085], [.137, .142]], [W0, VINO, VINO, VINO], 1.78, .99, 24); ORLETTO(G, .161, .030, 1.78, .99, W0, 22); for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const q = -1.50 + (i + (j % 2) * .5) * .40, y = .066 + j * .040, r = .1625 - (y - .05) * .26; G.ball(sin(q) * r, y, cos(q) * r * .99, .0095, W0, 5); }
    stoffa(G, [[.137, .142], [.144, .200], [.146, .262]], VINO, .66, .99, 10); for (const e of [-1, 1]) G.pipe([[e * sin(.66) * .140, .142, cos(.66) * .139], [e * sin(.66) * .147, .200, cos(.66) * .146], [e * sin(.66) * .149, .262, cos(.66) * .148], [e * .104, .300, .080]], .0085, W0, 5); orlo(G, .148, .262, .66, .99, W0, .0085); orlo(G, .140, .144, 2.0, .99, W0, .0105); for (const e of [-1, 1]) G.pipe([[e * sin(2.0) * .140, .144, cos(2.0) * .139], [e * .130, .146, -.110], [e * .070, .146, -.165], [0, .146, -.172]], .0105, W0, 5); G.shape('cuore', { rosa: W0 }, 0, .203, .143, .110); fiocco(G, 0, .144, -.165, 1.5, W0, VINO);
    rosa(G, .094, .545, .060, 1.35); for (const e of [-1, 1]) for (const [a, b] of [[.022, .016], [.028, .006]]) G.pipe([[e * .090, .446 + b * .4, .150], [e * (.090 + a * .6), .452 + b * .8, .143], [e * (.090 + a), .456 + b * 1.4, .132]], .0036, '#3a2836', 4);
  } },
  // Vladi: camicia bianca, gilet verde acqua coi bottoni d'oro, papillon
  vladi: { id: 'vladi', nome: 'Vladi', k: 'volpe', s: 1.50, seme: 0, opt: { coat: ['#ff8a3f', '#fff6ea'], hat: false }, extra: G => {
    stoffa(G, [[.166, .100], [.171, .170], [.172, .230], [.160, .290], [.136, .330]], W0, .62, .80, 10); for (const e of [-1, 1]) stoffa(G, [[.170, .092], [.177, .170], [.179, .235], [.168, .292], [.146, .322]], '#12a596', .62, .80, 10, e * 1.02); for (const e of [-1, 1]) G.pipe([[e * sin(.40) * .172, .092, cos(.40) * .140], [e * sin(.40) * .180, .170, cos(.40) * .146], [e * sin(.40) * .180, .235, cos(.40) * .146], [e * sin(.40) * .160, .310, cos(.40) * .130]], .008, '#0c7d73', 5); for (let i = 0; i < 3; i++) G.ball(0, .135 + i * .052, .1425, .0105, GOLD, 7); fiocco(G, 0, .322, .128, 1.25, '#ff3f58', GOLD);
    stoffa(G, [[.176, .020], [.180, .032], [.176, .070], [.171, .112]], [W0, VINO, VINO, VINO], 1.35, .84, 20); orlo(G, .173, .114, PI, .84, W0, .009); orlo(G, .180, .028, 1.35, .84, W0, .008); G.shape('cuore', { rosa: GOLD }, .075, .068, .138, .070);
  } },
  // Enzo: giacca bianca a doppio petto, fazzoletto rosso, cappello da cuoco e due baffi seri
  enzo: { id: 'enzo', nome: 'Enzo', k: 'orso', s: 1.62, seme: 0, cap: 'chef', opt: { coat: ['#b5764a', '#ffe9d2'] }, extra: G => {
    stoffa(G, [[.200, .050], [.222, .110], [.226, .185], [.212, .260], [.180, .345]], W0, 1.30, .83, 24); orlo(G, .202, .052, 1.30, .83, '#ffd9e2', .009); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const y = .125 + i * .070, q = .30; G.ball(e * sin(q) * .230, y, cos(q) * .230 * .83, .0135, '#ff4a5e', 7); } G.pipe([[.030, .060, .168], [.030, .185, .196], [.026, .335, .150]], .0055, '#ffd9e2', 4);
    G.at(0, .352, .004, 0, [1, .8, .84]); G.ring(0, 0, 0, .176, .030, '#ff4a5e', 24, 7); G.up(); for (const e of [-1, 1]) { G.at(e * .026, .318, .176, 0, [.72, 1.35, .45], 0, e * .45); G.ball(0, 0, 0, .030, '#ff4a5e', 8); G.up(); } G.ball(0, .345, .178, .021, '#ff7a88', 8);
    for (const e of [-1, 1]) G.pipe([[e * .006, .438, .212], [e * .034, .428, .208], [e * .066, .432, .190], [e * .090, .452, .166], [e * .086, .468, .162]], .0135, '#5a3428', 7);
  } },
};
// il grembiule di Bea: rosso vino, taschino a cuore, fiocco grande dietro
export function grembiule(G) {
  const q = .885; stoffa(G, [[.196, .168], [.203, .182], [.198, .225], [.182, .285], [.174, .305]], [W0, VINO, VINO, VINO, VINO], 1.42, q, 24); for (let i = 0; i <= 18; i++) { const a = -1.42 + 2.84 * i / 18; G.ball(sin(a) * .200, .173, cos(a) * .200 * q, .0165, W0, 6); }
  stoffa(G, [[.174, .305], [.166, .340], [.150, .378]], VINO, .66, q, 10); for (const e of [-1, 1]) G.pipe([[e * sin(.66) * .176, .305, cos(.66) * .156], [e * sin(.66) * .168, .342, cos(.66) * .149], [e * sin(.66) * .152, .380, cos(.66) * .135], [e * .072, .420, .062]], .0085, W0, 5); orlo(G, .152, .379, .66, q, W0, .0085); orlo(G, .177, .306, PI, q, W0, .0105); G.shape('cuore', { rosa: W0 }, .062, .215, .176, .085, .30); fiocco(G, 0, .306, -.172, 1.75, W0, VINO); for (const e of [-1, 1]) G.pipe([[e * .010, .298, -.176], [e * .034, .262, -.186], [e * .046, .222, -.190]], .012, W0, 5);
}
