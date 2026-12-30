// La storia di Bea: «Le mille stelle». Dodici capitoli, una missione alla volta, raccontati dalla tartarughina. Qui ci sono solo le parole e che cosa bisogna fare: a farle succedere pensa missioni.js.
// Una missione: { id, t: titolo corto, d: come si fa, ic, va: dove (vedi missioni.js), p: stelline, poi: [[chi, frase]…], e una di queste:
//   apri: 'voce' (si apre con le stelline) · fase: n (la casa a quel livello) · st: () => [quanto, su quanto] · ev: 'evento', se: v => vale?, n: quante volte }
import { S } from './save.js';
import { aperto, VOCI } from './crescendo.js';
import { cose, BANCHI, inCielo } from './attivita.js';
const n = k => S.n[k] || 0, ord = id => (S.ord || {})[id] || 0, fino = (v, m = 1) => () => [Math.min(m, v()), m], V = () => S.villa || {}, lun = o => Array.isArray(o) ? o.length : Object.keys(o || {}).length;
const banchi = () => BANCHI.filter(([id]) => ord(id)).length, tutti = () => Object.values(S.ord || {}).reduce((a, b) => a + b, 0), porte = () => Object.keys(VOCI).filter(k => VOCI[k].k === 'vicini' && aperto(k)).length, vinte = () => S.hearts.slice(1).filter(Boolean).length;
const tinte = () => ['carte', 'pavi', 'tende', 'vernici'].reduce((a, k) => a + lun(V()[k]), 0), nomi = () => Object.values(V().st || {}).filter(q => q?.n).length, mieC = () => S.own.filter(q => /^(basco|cappotto|spilla|pom|scia)/.test(q)).length, posati = () => (V().m || []).length;
// quando una missione si può fare in tanti posti, la meta è quella che serve di più adesso: il banco servito di meno, la porta che costa di meno, la prima sfida non ancora vinta
const BOT = { forno: 0, crepe: 0, formaggio: 1, torta: 2, torre: 2, dolci: 2, cappuccino: 3, te: 3, gelati: 3, fiori: 4, piano: 6, cappelli: 7, gemme: 7, profumi: 7, parole: 8, artiglio: 8 }, SF = ['louvre', 'notre', 'mont', 'arc', 'cafe', 'lux', 'caro', 'tower'], costa = L => L.sort((a, b) => VOCI[a].p - VOCI[b].p);
const unBanco = o => { const L = Object.keys(BOT).filter(k => !o?.u?.includes(k)), m = Math.min(...L.map(ord)); return 'b' + BOT[L.find(k => ord(k) === m)]; };
const vicini = si => costa(Object.keys(VOCI).filter(k => VOCI[k].k === 'vicini' && !!aperto(k) === si)), unaPorta = () => vicini(false)[0], unAmico = o => { const L = vicini(true), M = L.filter(k => !o?.u?.includes('c' + k.slice(1))); return M[(S.days || 0) % (M.length || 1)] || L[0] || unaPorta(); };
const unaSfida = () => { const L = SF.filter((k, i) => !S.hearts[i + 1]); return L.find(k => aperto(k)) || costa(L)[0]; };
const P = (...L) => L.map(t => Array.isArray(t) ? t : ['pet', t]);
export const STORIA = [
  {
    t: 'Una casa vuota',
    apre: P('Eccoci a casa, Bea. È piccola, ma crescerà.', 'Una notte le stelle sono cadute sulla città. Sono mille, e ogni cosa nuova che fai ne riaccende una.'),
    M: [
      { id: 'scatole', t: 'Apri gli scatoloni', d: 'Metti le tue prime cose dove vuoi. Potrai sempre spostarle.', ic: 'scatola', va: 'dentro', st: fino(posati, 7), p: 10, poi: P('C’è tutto. Manca solo il profumo di pane.') },
      { id: 'forno', t: 'Vai al Panificio', d: 'È in Via Monte Napoleone. Segui la freccia.', ic: 'gnam', va: 'b0', ev: 'stanza', se: v => v === 'b0', p: 5 },
      { id: 'pane', t: 'Prepara il primo ordine', d: 'Parla con Zia Michetta.', ic: 'gnam', va: 'b0', st: fino(() => ord('forno')), p: 10, poi: P('Stelline! Con queste si compra tutto.') },
      { id: 'prima', t: 'Accendi la prima stella', d: 'Ogni cosa nuova accende una stella. Tocca la missione, lì in alto.', q: 'Ogni cosa nuova accende una stella e vale un premio.', ic: 'stella', va: 'quaderno', st: fino(inCielo), p: 5, poi: P('Eccola lassù. Quella un po’ storta è la nostra.') },
      { id: 'mobile', t: 'Compra un mobile', d: 'Da Arredamenti, in Via Monte Napoleone.', ic: 'sedia', va: 'b5', st: fino(() => n('mobili')), p: 10 },
      { id: 'posto', t: 'Mettilo al suo posto', d: 'A casa, tocca «Arreda».', ic: 'scatola', va: 'casa', st: fino(posati, 8), p: 10, poi: P('Ecco. Adesso sembra casa nostra.') },
      { id: 'notte', t: 'Vai a dormire', d: 'Avvicinati al letto.', ic: 'letto', va: 'dentro', ev: 'dormi', p: 5 },
    ],
    chiude: P('Stanotte una stella è tornata su, proprio sopra il nostro tetto.'), dono: ['neonstelle', 0], p: 25,
  },
  {
    t: 'Buongiorno, città',
    M: [
      { id: 'schiuma', t: 'Un ordine al Caffè', d: 'Cappuccino, tè o gelato: scegli tu.', ic: 'tazza', va: 'b3', st: fino(() => ord('cappuccino') + ord('te') + ord('gelati')), p: 10, poi: P('Ho la schiuma sul naso, vero?') },
      { id: 'seme', t: 'Un ordine dal Fioraio', d: 'Prepara il mazzo che ti chiedono.', ic: 'fiore', va: 'b4', st: fino(() => ord('fiori')), p: 10 },
      { id: 'giro', t: 'Ordini in cinque banchi', d: 'Uno per banco, in Via Monte Napoleone.', ic: 'borsa', va: unBanco, st: fino(banchi, 5), p: 20, poi: P('Ormai ci salutano per nome.') },
      { id: 'nastro', t: 'Apri la giostra', d: 'I posti con il nastro si aprono con le stelline.', ic: 'giostra', apri: 'giostra', p: 10 },
      { id: 'cavalli', t: 'Un giro in giostra', d: 'Prendi al volo tutto quello che luccica.', ic: 'giostra', va: 'giostra', ev: 'giostra', p: 5, poi: P('Il mio cavallo era più veloce.') },
      { id: 'toctoc', t: 'Conosci Nonna Lana', d: 'Abita appena fuori dalla piazza.', ic: 'porta', apri: 'v1', p: 10 },
      { id: 'pacchetto', t: 'Consegna un pacchetto', d: 'Chiedi a Nonna Lana se le serve una mano.', ic: 'pacco', va: 'v1', ev: 'pacco', p: 15, poi: P('Consegnato. E non ho sbirciato. Quasi.') },
    ],
    chiude: P('Che bel rumore fa la via, quando tutti si salutano.', 'Sai perché le stelle sono cadute? Qualcuno ha starnutito. Non si sa chi.'), dono: ['bandierine', 0], p: 30,
  },
  {
    t: 'La casetta cresce',
    M: [
      { id: 'martello', t: 'Parla con Mastro Martello', d: 'È davanti a casa tua, col casco giallo.', ic: 'pala', va: 'martello', ev: 'parla', se: v => v === 'martello', p: 5 },
      { id: 'dieci', t: 'Dieci cose in casa', d: 'Le trovi nelle botteghe.', ic: 'sedia', va: 'b5', st: fino(cose, 10), p: 15, poi: P('Dieci. Undici con me.') },
      { id: 'colori', t: 'Cambia colore a una stanza', d: 'In «Arreda»: pareti, pavimento o tende.', ic: 'pennello', va: 'dentro', st: fino(tinte), p: 10 },
      { id: 'voce', t: 'Dieci ordini nelle botteghe', d: 'Contano anche quelli già fatti.', ic: 'borsa', va: unBanco, st: fino(tutti, 10), p: 20, poi: P('Dicono che sei la più brava. Io lo dicevo già.') },
      { id: 'cresce', t: 'Ingrandisci la casetta', d: 'Il progetto di Mastro Martello è pronto.', ic: 'giraCasa', fase: 2, p: 25 },
      { id: 'nome', t: 'Dai un nome a una stanza', d: 'In «Arreda», tocca il nome in alto.', ic: 'matita', va: 'dentro', st: fino(nomi), p: 5 },
      { id: 'bolle', t: 'Lava la tartarughina', d: 'Tocca la sua faccina, in alto a destra.', ic: 'goccia', va: 'tarta', ev: 'bagno', p: 5, poi: P('Lucida come nuova!') },
    ],
    chiude: P('Dove c’era un muro, adesso c’è una finestra accesa.', 'Le case crescono quando qualcuno ci torna volentieri.'), dono: ['t_stella', 0], p: 40,
  },
  {
    t: 'Il fiume',
    M: [
      { id: 'lontano', t: 'Apri i cannocchiali', d: 'Sono tre, e si aprono tutti insieme.', ic: 'cannocchiale', apri: 'cannocchiale', p: 10 },
      { id: 'due', t: 'Guarda lontano', d: 'Trova due cose con il cannocchiale.', ic: 'cannocchiale', va: 'cannocchiale', st: fino(() => lun(S.avv), 2), p: 10 },
      { id: 'barchetta', t: 'Apri la barchetta', d: 'È al pontile sotto la Torre.', ic: 'barca', apri: 'barca', p: 15 },
      { id: 'papere', t: 'Salva cinque anatroccoli', d: 'Passa vicino a loro in barca: ti seguono.', ic: 'papera', va: 'barca', st: fino(() => lun(S.papere?.t), 5), p: 25 },
      { id: 'idro', t: 'Apri l’idrovolante', d: 'È al pontile dietro la piazza.', ic: 'aereo', apri: 'maldive', p: 15 },
      { id: 'amo', t: 'Parla con Zio Amo', d: 'È il gatto con il cappello di paglia, sul pontile dell’isola.', ic: 'pesce', va: 'amo', ev: 'parla', se: v => v === 'amo', p: 5 },
      { id: 'tre', t: 'Pesca tre pesci diversi', d: 'Dal pontile delle Maldive Ampezzane.', ic: 'pesce', va: 'pesca', st: fino(() => lun(S.fish), 3), p: 15, poi: P('Uno mi ha fatto la linguaccia.') },
    ],
    chiude: P('La Luna non si specchiava più nella Senna: senza stelle si sentiva un lampione.', 'Guarda stasera. È tornata.'), dono: ['q_mare', 0], p: 50,
  },
  {
    t: 'Luci, si gira!',
    M: [
      { id: 'cine', t: 'Apri il cinema', d: 'È in fondo al viale.', ic: 'ciak', apri: 'cinema', p: 10 },
      { id: 'pop', t: 'Prepara i popcorn', d: 'Al carretto davanti al cinema.', ic: 'popcorn', va: 'cinema', st: fino(() => n('popcorn') + n('pop2')), p: 5 },
      { id: 'azione', t: 'Gira una scena', d: 'Tocca il ciak davanti al cinema.', ic: 'ciak', va: 'cinema', st: fino(() => n('ciak')), p: 5 },
      { id: 'costume', t: 'Compra un costume di scena', d: 'Un cappello, un cappotto o una spilla, in Boutique.', ic: 'abito', va: 'b7', st: fino(mieC), p: 10, poi: P('Di profilo. Ecco: una diva.') },
      { id: 'piramide', t: 'Apri il museo', d: 'È sotto la piramide.', ic: 'foto', apri: 'museo', p: 10 },
      { id: 'quadri', t: 'Guarda cinque quadri', d: 'Avvicinati, uno per uno.', ic: 'foto', va: 'museo', st: fino(() => Object.keys(S.visti).filter(k => k.startsWith('f:')).length, 5), p: 15, poi: P('Quella che urla aveva finito i macaron.') },
      { id: 'cucinona', t: 'Costruisci la cucina', d: 'Una stanza in più, tutta per cucinare.', ic: 'giraCasa', fase: 3, p: 40 },
    ],
    chiude: P('Che film! Ho pianto tre volte. Due era il sale dei popcorn.'), dono: ['globoneve', 0], p: 60,
  },
  {
    t: 'La melodia perduta',
    apre: P('Una volta, la sera, la città cantava e le stelle si addormentavano.', 'Oggi ognuno ricorda solo un pezzetto di quella canzone. Li cerchiamo?'),
    M: [
      { id: 'do', t: 'Tre ordini a Musica', d: 'Il Signor Diesis ha perso il do.', ic: 'nota', va: 'b6', st: fino(() => ord('piano'), 3), p: 20 },
      { id: 'crescendo', t: 'Conosci Maestro Crescendo', d: 'Suona tutto il giorno, con le finestre chiuse.', ic: 'porta', apri: 'v4', p: 10 },
      { id: 'brano', t: 'Suona dal Maestro', d: 'Un brano, a casa sua.', ic: 'nota', va: 'v4', st: fino(() => n('brani')), p: 15, poi: P('Io ho fatto il triangolo. È la parte difficile.') },
      { id: 'nastro2', t: 'Apri l’isola delle Campane', d: 'Le campane di Notre-Dame ricordano la melodia.', ic: 'campana', apri: 'notre', p: 10 },
      { id: 'campane', t: 'Suona la melodia', d: 'Ascolta, poi tocca i fiori nello stesso ordine.', ic: 'campana', va: 'notre', st: fino(() => S.hearts[2] ? 1 : 0), p: 25 },
      { id: 'bilbo', t: 'Apri la discoteca', d: 'È in cima alla collina, da Bilbò.', ic: 'nota', apri: 'bilbo', p: 15 },
      { id: 'pista', t: 'Balla da Bilbò', d: 'In mezzo alla pista.', ic: 'nota', va: 'bilbo', st: fino(() => n('pista')), p: 20, poi: P('Ecco il ritornello! Fa tu-tum, tu-tum. Era un cuore.') },
    ],
    chiude: P('Era quella! L’ho riconosciuta alla terza nota.', 'Stasera le stelle dormono meglio.'), dono: ['carillon', 0], p: 80,
  },
  {
    t: 'La neve',
    M: [
      { id: 'baita', t: 'Apri la baita', d: 'È a Canale d’Agordo, dove nevica sempre.', ic: 'neve', apri: 'baita', p: 15 },
      { id: 'cioccolata', t: 'Prepara una cioccolata', d: 'Al fornello della baita.', ic: 'tazza', va: 'baita', st: fino(() => n('ciocc')), p: 10 },
      { id: 'pupazzo', t: 'Fai un pupazzo di neve', d: 'Davanti alla baita.', ic: 'neve', va: 'baita', st: fino(() => n('pupazzo')), p: 10, poi: P('Gli ho prestato il cappello. Me l’ha chiesto con i bottoni.') },
      { id: 'rosa', t: 'Guarda le montagne rosa', d: 'Dalla finestra della baita.', ic: 'cuore', va: 'baita', st: fino(() => n('enrosa')), p: 10 },
      { id: 'faloria', t: 'Apri il Monte Faloria', d: 'La seggiovia parte dietro la chiesa.', ic: 'scia', apri: 'monte', p: 20 },
      { id: 'discesa', t: 'Scendi con gli sci', d: 'Fino in fondo alla pista.', ic: 'scia', va: 'monte', st: fino(() => n('sci')), p: 20, poi: P('Sono arrivata prima io. Rotolando.') },
      { id: 'tuffo', t: 'Costruisci il piano di sopra', d: 'E dietro casa, una piscina a cuore.', ic: 'giraCasa', fase: 4, p: 60 },
    ],
    chiude: P('La neve è un’idea della Luna: voleva mandarci qualcosa di bianco, al posto delle stelle.'), dono: ['natale', 0], p: 100,
  },
  {
    t: 'A tutto gas',
    M: [
      { id: 'frizione', t: 'Parla con Nonna Frizione', d: 'È al Kartodromo.', ic: 'bandiera', va: 'frizione', ev: 'parla', se: v => v === 'frizione', p: 10 },
      { id: 'cancello', t: 'Apri il Kartodromo', d: 'Tredici curve, un ponte e cinque avversari.', ic: 'bandiera', apri: 'kart', p: 20 },
      { id: 'gara', t: 'Corri una gara', d: 'Basta arrivare in fondo.', ic: 'bandiera', va: 'kart', st: fino(() => n('kart')), p: 15 },
      { id: 'podio', t: 'Arriva sul podio', d: 'Fra i primi tre.', ic: 'bandiera', va: 'kart', st: () => [Math.min(9, ...Object.values(S.kart?.gara || {}).filter(Boolean)) <= 3 ? 1 : 0, 1], p: 25, poi: P('Dal podio si vede tutto. Soprattutto te.') },
      { id: 'prima', t: 'Vinci una gara', d: 'Quella che preferisci.', ic: 'bandiera', va: 'kart', st: fino(() => n('kartv')), p: 40 },
      { id: 'ruotona', t: 'Apri la ruota panoramica', d: 'Per vedere la città dall’alto.', ic: 'ruotona', apri: 'ruota', p: 15 },
      { id: 'confessione', t: 'Sali sulla ruota', d: 'La tartarughina ha una cosa da dirti.', ic: 'ruotona', va: 'ruota', ev: 'ruota', p: 15, poi: P('Bea, quella notte. Lo starnuto. Ero io.', 'Contavo le stelle per addormentarmi. A novecentonovantanove mi è venuto un prurito proprio qui.', 'Ti aiuto perché ti voglio bene. E un pochino per lo starnuto.') },
    ],
    chiude: P('Quindi non sei arrabbiata? Allora merenda.'), dono: ['tartapeluche', 0], p: 120,
  },
  {
    t: 'Tavola per due',
    M: [
      { id: 'tavolo', t: 'Apri Al Chianti', d: 'Il ristorante di Anna Rita ed Enzo.', ic: 'gnam', apri: 'chianti', p: 20 },
      { id: 'piatti', t: 'Assaggia due piatti', d: 'Siediti a un tavolo e ordina.', ic: 'gnam', va: 'chianti', st: fino(() => lun(S.chianti?.gus), 2), p: 10 },
      { id: 'gondola', t: 'Un giro in gondola', d: 'Tino aspetta davanti al ristorante.', ic: 'barca', va: 'chianti', ev: 'gondola', p: 10, poi: P('Ha preso una stecca sul finale. Bellissima.') },
      { id: 'sera', t: 'Servi ai tavoli', d: 'Aiuta Anna Rita per una sera.', ic: 'tazza', va: 'chianti', st: fino(() => n('chianti')), p: 25 },
      { id: 'slurp', t: 'Apri Slurp', d: 'Crêpe, cioccolata calda e un falò.', ic: 'tazza', apri: 'slurp', p: 20 },
      { id: 'caldo', t: 'Assaggia tre specialità', d: 'Da Slurp.', ic: 'tazza', va: 'slurp', st: fino(() => lun(S.slurp?.gus), 3), p: 10 },
      { id: 'falo', t: 'Arrostisci un marshmallow', d: 'Al falò di Slurp, seduta sul tronco.', ic: 'fuoco', va: 'slurp', ev: 'marsh', p: 10, poi: P('Perfetto. Il mio è caduto nel fuoco. Diciamo che l’ho offerto.') },
    ],
    chiude: P('Che profumo. La prossima volta apparecchiamo anche per la Luna.'), dono: ['candelabro', 0], p: 130,
  },
  {
    t: 'L’isola di cioccolata',
    M: [
      { id: 'ponte', t: 'Apri l’isola', d: 'Ci si arriva dal ponte di cialda, dietro il Kartodromo.', ic: 'gnam', apri: 'isola', p: 25 },
      { id: 'cacao', t: 'Parla con Maestro Cacao', d: 'È subito dopo il ponte.', ic: 'parla', va: 'cacao', ev: 'parla', se: v => v === 'cacao', p: 10 },
      { id: 'sei', t: 'Assaggia sei dolci', d: 'Sull’isola si può mordere quasi tutto.', ic: 'torta', va: 'isola', st: fino(() => lun(S.cio?.dolci), 6), p: 20 },
      { id: 'giu', t: 'Scendi dallo scivolo', d: 'Parte dalla cima della montagna.', ic: 'scivolo', va: 'isola', st: fino(() => n('scivolo')), p: 10 },
      { id: 'fave', t: 'Trova le cinque fave d’oro', d: 'Sono nascoste sull’isola.', ic: 'gnam', va: 'isola', st: fino(() => lun(S.cio?.fave), 5), p: 50, poi: P('Cinque! Ne ho leccata una. Era d’oro. Peccato.') },
      { id: 'villona', t: 'Costruisci la torre', d: 'E in giardino, una serra.', ic: 'giraCasa', fase: 5, p: 80 },
    ],
    chiude: P('Quest’isola è caduta da una scatola di cioccolatini. Ne mancava solo uno.'), dono: ['fontana', 0], p: 150,
  },
  {
    t: 'La villa',
    M: [
      { id: 'otto', t: 'Conosci otto vicini', d: 'Bussa alle porte ancora chiuse.', ic: 'porta', va: unaPorta, st: fino(porte, 8), p: 40 },
      { id: 'quattro', t: 'Vinci quattro sfide', d: 'Ogni quartiere ha la sua.', ic: 'stella', va: unaSfida, st: fino(vinte, 4), p: 60 },
      { id: 'quaranta', t: 'Quaranta cose in casa', d: 'C’è posto per tutte.', ic: 'sedia', va: 'b5', st: fino(cose, 40), p: 60 },
      { id: 'cinquanta', t: 'Cinquanta ordini nelle botteghe', d: 'Contano anche quelli già fatti.', ic: 'borsa', va: unBanco, st: fino(tutti, 50), p: 60, poi: P('Cinquanta. Ho le zampe piatte. Più di prima.') },
      { id: 'villa', t: 'Costruisci la villa', d: 'L’ultimo progetto di Mastro Martello.', ic: 'giraCasa', fase: 6, p: 150 },
      { id: 'nomi', t: 'Dai un nome a cinque stanze', d: 'In «Arreda», tocca il nome in alto.', ic: 'matita', va: 'dentro', st: fino(nomi, 5), p: 20 },
    ],
    chiude: P('Ti ricordi la casetta? Un letto, una cucina, una lampada.', 'Adesso, la sera, nella piscina ci galleggia la Luna.'), dono: ['lunalampada', 0], p: 200,
  },
  {
    t: 'Mille stelle',
    M: [
      { id: 'torre', t: 'Apri la Torre dei Desideri', d: 'Si apre dopo tutte le altre sfide.', ic: 'stella', apri: 'tower', p: 50 },
      { id: 'cima', t: 'Arriva in cima alla Torre', d: 'Sali di macaron in macaron.', ic: 'stella', va: 'tower', st: fino(() => S.hearts[8] ? 1 : 0), p: 100 },
      { id: 'cinquecento', t: 'Arriva a 500 stelle', d: 'È metà del cielo.', ic: 'stella', va: 'quaderno', cielo: 500, p: 100 },
      { id: 'settecento', t: 'Arriva a 750 stelle', d: 'Il cielo è quasi pieno.', ic: 'stella', va: 'quaderno', cielo: 750, p: 150, poi: P('Le conto tutte le sere. Mi tengo il naso.') },
      { id: 'ultima', t: 'Arriva a 999 stelle', d: 'Poi guarda chi hai accanto.', ic: 'stella', va: 'quaderno', cielo: 999, p: 300 },
    ],
    chiude: P('Novecentonovantanove. Ne manca una.', 'Io so dov’è. È caduta per ultima: aveva visto una finestra accesa, e qualcuno che apriva degli scatoloni.', 'Ha il guscio rosa e il vizio dei macaron.', 'Se torno su, siamo mille. Ma i macaron, lassù, chi me li porta?', 'Resto. La tua finestra, la sera, fa esattamente la luce di una stella.', 'Siamo mille. Ci siamo tutte.'), p: 500, fine: 1,
  },
];
// quando la storia è finita la città non smette di chiedere: richieste sempre nuove, una alla volta
export const SEMPRE = [
  { t: 'Tre ordini nelle botteghe', d: 'In tre banchi diversi.', ic: 'borsa', va: unBanco, ev: 'gioco', u: v => v.id, se: v => BANCHI.some(b => b[0] === v.id), n: 3, p: 25 },
  { t: 'Consegna due pacchetti', d: 'Chiedi ai vicini se serve una mano.', ic: 'pacco', va: unAmico, ev: 'pacco', n: 2, p: 25 },
  { t: 'Tre stelle in un gioco', d: 'Uno qualsiasi.', ic: 'stella', va: unBanco, ev: 'gioco', se: v => v.stelle >= 3, n: 1, p: 25 },
  { t: 'Vai a trovare tre vicini', d: 'Quelli che vuoi.', ic: 'porta', va: unAmico, ev: 'stanza', u: v => v, se: v => /^c\d/.test(v), n: 3, p: 20 },
  { t: 'Compra una cosa nuova', d: 'Per la casa, nella bottega che vuoi.', ic: 'sedia', va: 'b5', ev: 'mobile', n: 1, p: 20 },
];
export const MISSIONI = STORIA.reduce((a, c) => a + c.M.length, 0);
