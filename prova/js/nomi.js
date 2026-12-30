// I nomi con il titolo vogliono l'articolo: «al Signor Pisolo», «dalla Signora Teiera», «dello Chef Padella»; gli altri no: «a Nonna Lana».
const ART = n => /^(Signor|Professor|Maestro|Commendator|Comandante|Mago) /.test(n) ? 'il' : /^Chef /.test(n) ? 'lo' : /^Ispettor /.test(n) ? 'l' : /^(Signora|Signorina|Professoressa|Sciura) /.test(n) ? 'la' : '';
const PR = { '': { il: 'il ', lo: 'lo ', la: 'la ', l: 'l’' }, a: { il: 'al ', lo: 'allo ', la: 'alla ', l: 'all’' }, di: { il: 'del ', lo: 'dello ', la: 'della ', l: 'dell’' }, da: { il: 'dal ', lo: 'dallo ', la: 'dalla ', l: 'dall’' }, su: { il: 'sul ', lo: 'sullo ', la: 'sulla ', l: 'sull’' } };
// con('a', 'Signor Pisolo') → «al Signor Pisolo» · con('con', …) → «con il Signor Pisolo» · con('', …) → «il Signor Pisolo»
export const con = (p, n) => { const a = ART(n), T = PR[p]; return T ? (a ? T[a] : p && p + ' ') + n : p + ' ' + (a ? PR[''][a] : '') + n; };
export const Con = (p, n) => { const t = con(p, n); return t[0].toUpperCase() + t.slice(1); };
