// La storia di Bea: «Le mille stelle». Dodici capitoli, una missione alla volta, raccontati dalla tartarughina. Qui ci sono solo le parole e che cosa bisogna fare: a farle succedere pensa missioni.js.
// Una missione: { id, t: titolo corto, d: come si fa, ic, va: dove (vedi missioni.js), p: stelline, poi: [[chi, frase]…], e una di queste:
//   apri: 'voce' (si apre con le stelline) · fase: n (la casa a quel livello) · st: () => [quanto, su quanto] · ev: 'evento', se: v => vale?, n: quante volte }
import { S } from './save.js';
import { aperto, VOCI } from './crescendo.js';
import { cose, BANCHI, inCielo } from './attivita.js';
const n = k => S.n[k] || 0, ord = id => (S.ord || {})[id] || 0, fino = (v, m = 1) => () => [Math.min(m, v()), m], V = () => S.villa || {}, lun = o => Array.isArray(o) ? o.length : Object.keys(o || {}).length;
const banchi = () => BANCHI.filter(([id]) => ord(id)).length, tutti = () => Object.values(S.ord || {}).reduce((a, b) => a + b, 0), porte = () => Object.keys(VOCI).filter(k => VOCI[k].k === 'vicini' && aperto(k)).length, vinte = () => S.hearts.slice(1).filter(Boolean).length;
const tinte = () => ['carte', 'pavi', 'tende', 'vernici'].reduce((a, k) => a + lun(V()[k]), 0), nomi = () => Object.values(V().st || {}).filter(q => q?.n).length, mieC = () => S.own.filter(q => /^(basco|cappotto|spilla|pom|scia)/.test(q)).length, posati = () => (V().m || []).length;
const P = (...L) => L.map(t => Array.isArray(t) ? t : ['pet', t]);
export const STORIA = [
  {
    t: 'Una casa vuota',
    apre: P('Eccoci, Bea. Casa nostra! È piccola, lo so. Ma le case sono come le tartarughe: se gli vuoi bene, crescono.', 'Lo sai che una notte le stelle sono cadute tutte sulla città? Sono finite nelle tasche, nei cassetti, in fondo alle tazze. Adesso le chiamano stelline.', 'Ogni volta che fai una cosa bella, una torna su. Sono mille. Le conto io.'),
    M: [
      { id: 'scatole', t: 'Apri gli scatoloni', d: 'Tocca «Arreda» e metti le tue prime cose dove piace a te. Si possono spostare sempre.', ic: 'scatola', va: 'dentro', st: fino(posati, 7), p: 10, poi: P('Un letto, una cucina, una vasca. Abbiamo tutto!', 'Quasi tutto. Manca il profumo di pane.') },
      { id: 'forno', t: 'Al forno di Zia Michetta', d: 'È in piazza: la bottega con il pane sull’insegna. Segui la freccia.', ic: 'gnam', va: 'b0', ev: 'stanza', se: v => v === 'b0', p: 5 },
      { id: 'pane', t: 'Il tuo primo ordine', d: 'Parla con Zia Michetta e scegli «Il forno di mezzanotte». C’è già un cliente che aspetta.', ic: 'gnam', va: 'b0', st: fino(() => ord('forno')), p: 10, poi: P('Hai visto? Stelline! Quelle vere. Un po’ infarinate.') },
      { id: 'prima', t: 'La prima stella', d: 'Ogni cosa nuova che fai è una stella. Tocca «Rimandale in cielo» e guarda dove va.', ic: 'stella', va: 'quaderno', st: fino(inCielo), p: 5, poi: P('Eccola lassù! Quella un po’ storta è la nostra.') },
      { id: 'mobile', t: 'Un mobile tutto tuo', d: 'Da Arredamenti si comincia con poche stelline. Scegli quello che ti fa simpatia.', ic: 'sedia', va: 'b5', st: fino(() => n('mobili')), p: 10, poi: P('Bellissimo. Dove lo mettiamo? Io dico vicino al frigo. Io dico sempre vicino al frigo.') },
      { id: 'posto', t: 'Ogni cosa al suo posto', d: 'Torna a casa, tocca «Arreda» e tira fuori quello che hai comprato.', ic: 'scatola', va: 'casa', st: fino(posati, 8), p: 10, poi: P('Ecco. Adesso sembra casa di qualcuno. Casa nostra.') },
      { id: 'notte', t: 'La prima notte', d: 'Il tuo letto ti aspetta: avvicinati e dormi.', ic: 'letto', va: 'dentro', ev: 'dormi', p: 5 },
    ],
    chiude: P('Bea, svegliati! Stanotte una stella è tornata su. Si è messa proprio sopra il nostro tetto, un po’ storta.', 'Negli scatoloni c’è una sorpresa. Di notte si accende.'), dono: ['neonstelle', 0], p: 25,
  },
  {
    t: 'Buongiorno, piazza',
    M: [
      { id: 'schiuma', t: 'Sveglia con la schiuma', d: 'Al Caffè e Gelati c’è un cliente per te: scegli il banco che vuoi e consegna un ordine.', ic: 'tazza', va: 'b3', st: fino(() => ord('cappuccino') + ord('te') + ord('gelati')), p: 10, poi: P('Ho la schiuma sul naso? No? Allora ne prendo un altro.') },
      { id: 'seme', t: 'Il seme che non parla', d: 'Un ordine dal Fioraio. Poi ascolta Mademoiselle Petunia: ha un vaso misterioso.', ic: 'fiore', va: 'b4', st: fino(() => ord('fiori')), p: 10 },
      { id: 'giro', t: 'Il giro delle botteghe', d: 'Consegna almeno un ordine in cinque banchi diversi. Ogni bottega ne ha più di uno.', ic: 'borsa', st: fino(banchi, 5), p: 20, poi: P('Ormai ci salutano per nome. A me danno anche del Lei.') },
      { id: 'nastro', t: 'Il primo nastro', d: 'I posti con il nastro si aprono con le stelline, e restano tuoi per sempre. La giostra è vicino al fiume.', ic: 'giostra', apri: 'giostra', p: 10 },
      { id: 'cavalli', t: 'Cavalli sopra i tetti', d: 'Sali sulla giostra e prendi al volo tutto quello che luccica.', ic: 'giostra', va: 'giostra', ev: 'giostra', p: 5, poi: P('Il mio cavallo era più veloce. Erano attaccati, ma il mio di più.') },
      { id: 'toctoc', t: 'Toc toc', d: 'Nonna Lana abita appena fuori dalla piazza. Per fare amicizia bastano otto stelline.', ic: 'porta', apri: 'v1', p: 10 },
      { id: 'pacchetto', t: 'Un pacchetto da portare', d: 'Entra da Nonna Lana e chiedi se le serve una mano. Poi bussa a chi dice lei.', ic: 'pacco', va: 'v1', ev: 'pacco', p: 15, poi: P('Consegnato. Senza neanche una briciola di curiosità. Va bene, una.') },
    ],
    chiude: P('Hai sentito che bel rumore fa la piazza? È quello di chi si saluta per nome.', 'Sai com’è che le stelle sono cadute? Qualcuno ha starnutito. Forte. Non si sa chi sia stato.', 'Et… et… No, niente. La polvere.'), dono: ['bandierine', 0], p: 30,
  },
  {
    t: 'La casetta cresce',
    M: [
      { id: 'martello', t: 'Una marmotta col casco', d: 'Davanti a casa tua c’è Mastro Martello. Sentiamo che cosa ha in mente.', ic: 'pala', va: 'martello', ev: 'parla', se: v => v === 'martello', p: 5 },
      { id: 'dieci', t: 'Una casa che si riempie', d: 'Arriva a dieci cose tue: mobili, lampade, piante. Vale tutto.', ic: 'sedia', va: 'b5', st: fino(cose, 10), p: 15, poi: P('Dieci cose. Undici con me. Io però non sono un mobile, eh.') },
      { id: 'colori', t: 'I colori li scegli tu', d: 'In «Arreda» tocca il pennello: una carta da parati, un pavimento, una tenda. Quello che vuoi.', ic: 'pennello', va: 'dentro', st: fino(tinte), p: 10 },
      { id: 'voce', t: 'La voce gira', d: 'Dieci ordini consegnati in tutta la piazza.', ic: 'borsa', st: fino(tutti, 10), p: 20, poi: P('Dicono che sei la più brava. L’ho detto io, ma lo dicono anche loro.') },
      { id: 'cresce', t: 'La casetta cresce', d: 'Mastro Martello ha il progetto pronto, il casco in testa e il metro in tasca.', ic: 'giraCasa', fase: 2, p: 25 },
      { id: 'nome', t: 'Una stanza con il nome', d: 'In «Arreda» tocca il nome della stanza e scrivi quello che vuoi tu.', ic: 'matita', va: 'dentro', st: fino(nomi), p: 5 },
      { id: 'bolle', t: 'Acqua fino al guscio', d: 'Tocca la faccina in alto a destra: la tartarughina vuole il bagnetto.', ic: 'goccia', ev: 'bagno', p: 5, poi: P('Lucida come nuova. Puoi specchiarti nel guscio, se vuoi.') },
    ],
    chiude: P('Dove prima c’era un muro, adesso c’è una finestra accesa.', 'Le case non diventano grandi per le stanze: diventano grandi quando qualcuno ci torna volentieri.', 'Comunque anche le stanze, eh. Aiutano.'), dono: ['t_stella', 0], p: 40,
  },
  {
    t: 'Il fiume',
    M: [
      { id: 'lontano', t: 'Guardare lontano', d: 'Ci sono tre cannocchiali in città. Si aprono tutti insieme.', ic: 'cannocchiale', apri: 'cannocchiale', p: 10 },
      { id: 'due', t: 'Due cose laggiù', d: 'Guarda nel cannocchiale e trova due cose. Se non le vedi, prova da un altro.', ic: 'cannocchiale', va: 'cannocchiale', st: fino(() => lun(S.avv), 2), p: 10 },
      { id: 'amo', t: 'Zio Amo ha fiuto', d: 'È il gatto con il cappello di paglia, sul pontile. Con i pesci parla poco.', ic: 'pesce', va: 'amo', ev: 'parla', se: v => v === 'amo', p: 5 },
      { id: 'canna', t: 'Canna e pazienza', d: 'Zio Amo ci mette le canne. La pazienza la mettiamo noi.', ic: 'pesce', apri: 'pesca', p: 10 },
      { id: 'tre', t: 'Tre pesci diversi', d: 'Si pesca dai cinque pontili: ognuno ha i suoi.', ic: 'pesce', va: 'pesca', st: fino(() => lun(S.fish), 3), p: 15, poi: P('Li abbiamo salutati e rimessi in acqua. Uno mi ha fatto la linguaccia.') },
      { id: 'barchetta', t: 'Una barchetta rossa', d: 'Aspetta al pontile sotto la Torre. Sa già la strada, ma le piace farsi guidare.', ic: 'barca', apri: 'barca', p: 15 },
      { id: 'papere', t: 'Cinque piccoli fuggitivi', d: 'Gli anatroccoli di Mamma Papera sono scappati lungo la Senna. Passa vicino con la barca: ti seguono.', ic: 'papera', va: 'barca', st: fino(() => lun(S.papere?.t), 5), p: 25 },
    ],
    chiude: P('La Luna si specchiava nella Senna tutte le sere. Poi ha smesso: senza stelle intorno si sentiva un lampione.', 'Stasera guarda nell’acqua. È tornata.'), dono: ['q_mare', 0], p: 50,
  },
  {
    t: 'Luci, si gira!',
    M: [
      { id: 'cine', t: 'Il cinema in fondo al viale', d: 'Taglia il nastro del Cinema: il posto nella fila due è già tuo.', ic: 'ciak', apri: 'cinema', p: 10 },
      { id: 'pop', t: 'Prima i popcorn', d: 'Davanti al cinema c’è il carretto. La tartarughina li prende al volo.', ic: 'popcorn', va: 'cinema', st: fino(() => n('popcorn') + n('pop2')), p: 5 },
      { id: 'azione', t: 'Buona la prima', d: 'Tocca il ciak davanti al cinema e mettiti in posa.', ic: 'ciak', va: 'cinema', st: fino(() => n('ciak')), p: 5 },
      { id: 'costume', t: 'Il costume di scena', d: 'Un cappello, un cappotto, una spilla: in Boutique c’è quello che fa per te.', ic: 'abito', va: 'b7', st: fino(mieC), p: 10, poi: P('Ferma così. Di profilo. Ecco: una diva. Io porto le borse.') },
      { id: 'piramide', t: 'Sotto la piramide', d: 'Il Museo dei Ricordi si apre con un nastro, e poi con tanta calma.', ic: 'foto', apri: 'museo', p: 10 },
      { id: 'quadri', t: 'Cinque quadri da vicino', d: 'Avvicinati ai quadri del museo e guardali uno per uno.', ic: 'foto', va: 'museo', st: fino(() => Object.keys(S.visti).filter(k => k.startsWith('f:')).length, 5), p: 15, poi: P('Quella che urla secondo me aveva finito i macaron.') },
      { id: 'cucinona', t: 'Una cucina vera', d: 'Mastro Martello ha un’idea: una stanza in più, solo per cucinare.', ic: 'giraCasa', fase: 3, p: 40 },
    ],
    chiude: P('Che film! Ho pianto tre volte. Due era il sale dei popcorn.', 'Se un giorno ne fanno uno su di te, voglio la parte della tartaruga. Quella la so fare.'), dono: ['globoneve', 0], p: 60,
  },
  {
    t: 'La melodia perduta',
    apre: P('La senti? Ecco, appunto. Una volta la sera la città cantava, e le stelle si addormentavano in fila.', 'Adesso quella canzone non se la ricorda più nessuno, non tutta. Ma qualcuno ne ha tenuto un pezzetto. Li cerchiamo?'),
    M: [
      { id: 'do', t: 'Il do che è scappato', d: 'Tre ordini alla bottega di Musica. Signor Diesis sa qualcosa di una nota sparita.', ic: 'nota', va: 'b6', st: fino(() => ord('piano'), 3), p: 20 },
      { id: 'crescendo', t: 'Il Maestro Crescendo', d: 'Suona tutto il giorno, con le finestre chiuse. Convincilo ad aprire.', ic: 'porta', apri: 'v4', p: 10 },
      { id: 'brano', t: 'Un’orchestra in salotto', d: 'Entra dal Maestro Crescendo e suona con lui.', ic: 'nota', va: 'v4', st: fino(() => n('brani')), p: 15, poi: P('Io ho fatto il triangolo. Il triangolo è la parte difficile.') },
      { id: 'nastro2', t: 'L’isola delle Campane', d: 'Le campane di Notre-Dame ricordano la melodia. Taglia il nastro e ascolta.', ic: 'campana', apri: 'notre', p: 10 },
      { id: 'campane', t: 'La melodia delle campane', d: 'Ascolta, poi tocca i fiori nello stesso ordine.', ic: 'campana', va: 'notre', st: fino(() => S.hearts[2] ? 1 : 0), p: 25 },
      { id: 'bilbo', t: 'La discoteca di Bilbò', d: 'Il ritornello, pare, lo sa solo il DJ. Il nastro è in cima alla collina.', ic: 'nota', apri: 'bilbo', p: 15 },
      { id: 'pista', t: 'Tutti in pista', d: 'Entra da Bilbò e balla finché la musica non ti riconosce.', ic: 'nota', va: 'bilbo', st: fino(() => n('pista')), p: 20, poi: P('Ecco il ritornello! Fa: tu-tum, tu-tum. Era un cuore, tutto qui.') },
    ],
    chiude: P('Era quella! L’ho riconosciuta alla terza nota.', 'Stasera dormono meglio anche le stelle che sono ancora quaggiù, nei cassetti.'), dono: ['carillon', 0], p: 80,
  },
  {
    t: 'La neve',
    M: [
      { id: 'baita', t: 'Una baita con la neve', d: 'A Canale d’Agordo nevica solo lì, e solo un po’. Il nastro è sulla porta.', ic: 'neve', apri: 'baita', p: 15 },
      { id: 'cioccolata', t: 'Cioccolata con vista', d: 'Accendi il fornello della baita e scegli la tua tazza.', ic: 'tazza', va: 'baita', st: fino(() => n('ciocc')), p: 10 },
      { id: 'pupazzo', t: 'Un amico di neve', d: 'Davanti alla baita c’è neve abbastanza per un pupazzo.', ic: 'neve', va: 'baita', st: fino(() => n('pupazzo')), p: 10, poi: P('Gli ho dato il mio cappello. Me lo ha chiesto con gli occhi. Erano due bottoni.') },
      { id: 'rosa', t: 'Le montagne rosa', d: 'Dalla finestra della baita si vedono arrossire. Aspetta con calma.', ic: 'cuore', va: 'baita', st: fino(() => n('enrosa')), p: 10 },
      { id: 'faloria', t: 'Il Monte Faloria', d: 'La seggiovia parte dietro la chiesa. Lassù ci sono tre piste e una palla di neve enorme.', ic: 'scia', apri: 'monte', p: 20 },
      { id: 'discesa', t: 'La prima discesa', d: 'Sci ai piedi. Per frenare c’è sempre la neve.', ic: 'scia', va: 'monte', st: fino(() => n('sci')), p: 20, poi: P('Sono arrivata prima io. Rotolando, ma prima.') },
      { id: 'tuffo', t: 'Un tuffo al cuore', d: 'Mastro Martello ha scavato una buca a forma di cuore, dietro casa. Dice che non è un errore.', ic: 'giraCasa', fase: 4, p: 60 },
    ],
    chiude: P('La neve è un’idea della Luna, sai? Voleva mandarci qualcosa di bianco, al posto delle stelle.', 'Il nostro pupazzo la saluta tutta la notte, con quella mano di rametto. Secondo me lei risponde.'), dono: ['natale', 0], p: 100,
  },
  {
    t: 'A tutto gas',
    M: [
      { id: 'frizione', t: 'Nonna Frizione', d: 'È al Kartodromo, con il cappello da aviatrice. Dice che da giovane andava più piano.', ic: 'bandiera', va: 'frizione', ev: 'parla', se: v => v === 'frizione', p: 10 },
      { id: 'cancello', t: 'Il cancello del Kartodromo', d: 'Tredici curve, un ponte e cinque avversari educatissimi.', ic: 'bandiera', apri: 'kart', p: 20 },
      { id: 'gara', t: 'Tre, due, uno…', d: 'Finisci la tua prima gara.', ic: 'bandiera', va: 'kart', st: fino(() => n('kart')), p: 15 },
      { id: 'podio', t: 'Un posto sul podio', d: 'Arriva fra i primi tre in una gara qualsiasi.', ic: 'bandiera', va: 'kart', st: () => [Math.min(9, ...Object.values(S.kart?.gara || {}).filter(Boolean)) <= 3 ? 1 : 0, 1], p: 25, poi: P('Dal podio si vede tutto. Anche il parcheggio, ma soprattutto tu.') },
      { id: 'prima', t: 'Tutti nello specchietto', d: 'Vinci una gara.', ic: 'bandiera', va: 'kart', st: fino(() => n('kartv')), p: 40 },
      { id: 'ruotona', t: 'Un giro per calmarsi', d: 'Dopo tanto correre, la ruota: gira tutto il giorno e non arriva mai da nessuna parte.', ic: 'ruotona', apri: 'ruota', p: 15 },
      { id: 'confessione', t: 'In cima, noi due', d: 'Sali sulla ruota. La tartarughina ha una cosa da dirti.', ic: 'ruotona', va: 'ruota', ev: 'ruota', p: 15, poi: P('Bea, ti devo dire una cosa. Siediti. Ah, sei già seduta.', 'Quella notte. Lo starnuto. Ero io.', 'Le stavo contando, per addormentarmi. Ero a novecentonovantanove, e mi è venuto un prurito proprio qui.', 'Per questo ti aiuto. Cioè, soprattutto perché ti voglio bene. Ma un pochino anche per lo starnuto.') },
    ],
    chiude: P('Quindi non sei arrabbiata?', 'Allora mi merito una merenda. Due: una per lo spavento.'), dono: ['tartapeluche', 0], p: 120,
  },
  {
    t: 'Tavola per due',
    M: [
      { id: 'tavolo', t: 'La tovaglia a quadri', d: 'Al Chianti: la sala di Anna Rita, i piatti di Enzo e una gondola alla porta.', ic: 'gnam', apri: 'chianti', p: 20 },
      { id: 'piatti', t: 'Assaggiare con calma', d: 'Siediti a un tavolo e prova due piatti diversi. Offre la casa.', ic: 'gnam', va: 'chianti', st: fino(() => lun(S.chianti?.gus), 2), p: 10 },
      { id: 'gondola', t: 'Una canzone in gondola', d: 'Tino aspetta nel canale, davanti al ristorante. È intonato quasi sempre.', ic: 'barca', va: 'chianti', ev: 'gondola', p: 10, poi: P('Ha preso una stecca sul finale. Era bellissima.') },
      { id: 'sera', t: 'Una sera ai tavoli', d: 'Anna Rita cerca una mano: porta i piatti giusti ai tavoli giusti.', ic: 'tazza', va: 'chianti', st: fino(() => n('chianti')), p: 25 },
      { id: 'slurp', t: 'Slurp!', d: 'Crêpe, cioccolata calda e un falò. Cannella ha già acceso la piastra.', ic: 'tazza', apri: 'slurp', p: 20 },
      { id: 'caldo', t: 'Tre cose calde', d: 'Assaggia tre specialità da Slurp. Si bevono passeggiando.', ic: 'tazza', va: 'slurp', st: fino(() => lun(S.slurp?.gus), 3), p: 10 },
      { id: 'falo', t: 'Né bianco né nero', d: 'Un marshmallow dorato, al falò di Slurp. Serve occhio.', ic: 'fuoco', va: 'slurp', ev: 'marsh', p: 10, poi: P('Dorato. Perfetto. Il mio invece è un pezzo di carbone, ma con personalità.') },
    ],
    chiude: P('Che profumo. Secondo me è arrivato fino alla Luna.', 'La prossima volta apparecchiamo anche per lei. Si mette alla finestra e non dà fastidio.'), dono: ['candelabro', 0], p: 130,
  },
  {
    t: 'L’isola di cioccolata',
    M: [
      { id: 'ponte', t: 'Il ponte di cialda', d: 'Dietro il Kartodromo, oltre il fiume di nuvole. Regge. Quasi tutto.', ic: 'gnam', apri: 'isola', p: 25 },
      { id: 'cacao', t: 'Maestro Cacao', d: 'Chiedigli dell’isola: la assaggia tutte le mattine, per controllare.', ic: 'parla', va: 'cacao', ev: 'parla', se: v => v === 'cacao', p: 10 },
      { id: 'sei', t: 'Sei dolci diversi', d: 'Sull’isola si può mordere quasi tutto. Prova sei dolci diversi.', ic: 'torta', va: 'isola', st: fino(() => lun(S.cio?.dolci), 6), p: 20 },
      { id: 'giu', t: 'Giù dalla montagna', d: 'Lo scivolo di cioccolato parte dalla cima. Si arriva zuccherate.', ic: 'scivolo', va: 'isola', st: fino(() => n('scivolo')), p: 10 },
      { id: 'fave', t: 'Le cinque fave d’oro', d: 'Sono nascoste per tutta l’isola. Maestro Cacao le cerca da una vita.', ic: 'gnam', va: 'isola', st: fino(() => lun(S.cio?.fave), 5), p: 50, poi: P('Cinque! Ne ho leccata una. Era d’oro. Peccato.') },
      { id: 'villona', t: 'La torre di Bea', d: 'Mastro Martello ha comprato una scala lunghissima. Dice che gli serve tutta.', ic: 'giraCasa', fase: 5, p: 80 },
    ],
    chiude: P('Lo sai che quest’isola è caduta in acqua da una scatola di cioccolatini?', 'Ne avevano mangiato solo uno. Io non ci dormirei la notte.'), dono: ['fontana', 0], p: 150,
  },
  {
    t: 'La villa',
    M: [
      { id: 'otto', t: 'Otto porte amiche', d: 'Fai amicizia con otto vicini. Ognuno ha in casa una cosa che non ti aspetti.', ic: 'porta', st: fino(porte, 8), p: 40 },
      { id: 'quattro', t: 'Quattro sfide vinte', d: 'Le sfide sono sparse per la città, ognuna col suo nastro e la sua lanterna.', ic: 'stella', st: fino(vinte, 4), p: 60 },
      { id: 'quaranta', t: 'Quaranta cose tue', d: 'La casa è grande: riempila di quello che ti piace.', ic: 'sedia', va: 'b5', st: fino(cose, 40), p: 60 },
      { id: 'cinquanta', t: 'Cinquanta ordini', d: 'La piazza ormai ti conosce. Arriva a cinquanta ordini consegnati.', ic: 'borsa', st: fino(tutti, 50), p: 60, poi: P('Cinquanta. Ho le zampe piatte. Le avevo già, ma adesso di più.') },
      { id: 'villa', t: 'La villa', d: 'L’ultimo progetto di Mastro Martello. Si è messo il casco della domenica.', ic: 'giraCasa', fase: 6, p: 150 },
      { id: 'nomi', t: 'Cinque stanze, cinque nomi', d: 'Una casa grande si capisce meglio se ogni stanza ha il suo nome.', ic: 'matita', va: 'dentro', st: fino(nomi, 5), p: 20 },
    ],
    chiude: P('Ti ricordi la casetta? Un letto, una cucina, una lampada.', 'Adesso c’è la torre, c’è il giardino, c’è la piscina. E la sera, nella piscina, ci galleggia la Luna.'), dono: ['lunalampada', 0], p: 200,
  },
  {
    t: 'Mille stelle',
    M: [
      { id: 'torre', t: 'La lanterna più alta', d: 'In cima alla Torre dei Desideri c’è l’ultima lanterna. Il nastro si apre dopo tutte le altre sfide.', ic: 'stella', apri: 'tower', p: 50 },
      { id: 'cima', t: 'In cima al mondo', d: 'Sali di macaron in macaron, fino alla lanterna.', ic: 'stella', va: 'tower', st: fino(() => S.hearts[8] ? 1 : 0), p: 100 },
      { id: 'cinquecento', t: 'Mezzo cielo', d: 'Riporta su cinquecento stelle. Nel quaderno vedi quali ti mancano.', ic: 'stella', cielo: 500, p: 100 },
      { id: 'settecento', t: 'Un cielo quasi pieno', d: 'Settecentocinquanta stelle. Lassù cominciano a stare strette.', ic: 'stella', cielo: 750, p: 150, poi: P('Le conto tutte le sere. Senza starnutire. Mi tengo il naso.') },
      { id: 'ultima', t: 'Ne manca una', d: 'Novecentonovantanove stelle. Poi guarda bene chi hai accanto.', ic: 'stella', cielo: 999, p: 300 },
    ],
    chiude: P('Novecentonovantanove. Ho ricontato tre volte: ne manca una.', 'Bea, io lo so dov’è. È caduta per ultima. Aveva visto una finestra accesa, e qualcuno che apriva degli scatoloni. Voleva un abbraccio.', 'Ha il guscio rosa e il vizio dei macaron.', 'Se torno su, siamo mille. Però i macaron, lassù, chi me li porta?', 'Resto. E poi ho guardato bene: la tua finestra accesa, la sera, fa esattamente la luce di una stella.', 'Quindi siamo mille. Ci siamo tutte.'), p: 500, fine: 1,
  },
];
// quando la storia è finita la città non smette di chiedere: richieste sempre nuove, una alla volta
export const SEMPRE = [
  { t: 'La piazza chiama', d: 'Tre ordini in tre banchi diversi. Oggi hanno tutti fame, fretta, o tutte e due.', ic: 'borsa', ev: 'gioco', u: v => v.id, se: v => BANCHI.some(b => b[0] === v.id), n: 3, p: 25 },
  { t: 'Pacchi in giro', d: 'Due pacchetti da consegnare. Chiedi a chi abita in una casa.', ic: 'pacco', ev: 'pacco', n: 2, p: 25 },
  { t: 'Tre stelle, per favore', d: 'Prendi tre stelle in un gioco qualsiasi.', ic: 'stella', ev: 'gioco', se: v => v.stelle >= 3, n: 1, p: 25 },
  { t: 'Un salto dai vicini', d: 'Vai a trovare tre case diverse. Basta un saluto.', ic: 'porta', ev: 'stanza', u: v => v, se: v => /^c\d/.test(v), n: 3, p: 20 },
  { t: 'Qualcosa di nuovo in casa', d: 'Compra una cosa nuova e mettila al suo posto.', ic: 'sedia', ev: 'mobile', n: 1, p: 20 },
];
export const MISSIONI = STORIA.reduce((a, c) => a + c.M.length, 0);
