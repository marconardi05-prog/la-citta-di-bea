// Le sfide di chi abita e di chi lavora in città: due parole per dire perché serve una mano, poi si gioca.
// t titolo · p stelline · d battute (con l'asterisco parla Bea), si sentono una volta sola · f come chiude chi l'ha chiesto
// ev/se/n quello che bisogna fare · via 'fai' parte da sola la cosa da fare in quella casa
// a/o/r da portare a qualcuno: a chi, che cosa, che cosa risponde · ch un oggetto da portare qui dallo zainetto (dove: va)
const almeno = n => v => v >= n;
export const CASE = {
  1: [
    { t: 'Raccogli i 5 gomitoli', p: 10, d: ['Bea, hai due minuti? Mi è caduto il cesto della lana.', '*Stai seduta, li raccolgo io. Quanti sono?', 'Cinque gomitoli.'], ev: 'gomitoli', via: 'fai', f: 'Ci sono tutti. Grazie, cara.' },
    { t: 'Porta la sciarpa al Signor Pisolo', p: 15, d: ['La sciarpa per Pisolo è finita, ma oggi non riesco a uscire.', '*Dammela, passo io da lui.'], a: 'v9', o: 'sciarpa', r: 'È caldissima. Dille che stasera la metto subito.' },
    { t: 'Porta i biscottini a Nonna Lana', p: 20, d: ['Stasera vengono le mie amiche e non ho niente da offrire.', '*Porto io i biscottini. Quali preferite?', 'Quelli della Signora Teiera, se ne ha ancora.'], ch: ['frolla', 'i biscottini da tè'], va: 'b3', f: 'Proprio questi. Le mie amiche saranno contente.' },
    { t: 'Porta la coperta a Mamma Quaqquà', p: 20, d: ['Ho finito la coperta per i piccoli di Mamma Quaqquà.', '*Gliela porto io.'], a: 'v3', o: 'coperta', r: 'Ne avevamo proprio bisogno. Di notte, vicino al fiume, fa fresco.' },
  ],
  9: [
    { t: 'Conta le pecore con il Signor Pisolo', p: 10, d: ['Stanotte non ho chiuso occhio.', '*Hai provato a contare le pecore?', 'Mi perdo sempre. Le conti tu?'], ev: 'pecore', via: 'fai', f: 'Adesso sì che dormo bene.' },
    { t: 'Porta la sveglia a Mastro Tictac', p: 15, d: ['Domani devo alzarmi presto e la sveglia si è fermata.', '*La faccio vedere a Mastro Tictac.'], a: 'v18', o: 'sveglia', r: 'È solo la molla. Stasera gliela riporto.' },
    { t: 'Porta una camomilla al Signor Pisolo', p: 20, d: ['Con una camomilla calda mi addormenterei subito.', '*Te la porto io.'], ch: ['tisana', 'la camomilla'], va: 'b3', f: 'È ancora calda. Grazie, Bea.' },
    { t: 'Conta le pecore del Signor Pisolo', p: 20, d: ['Ieri ho contato fino a tre e poi mi sono perso.', '*Allora le contiamo insieme.'], ev: 'pecore', via: 'fai', f: 'Stavolta ci siamo arrivati in fondo.' },
  ],
  7: [
    { t: 'Impila 10 pancake', p: 15, d: ['Ho ospiti tra mezz’ora e i pancake ancora da fare.', '*Dammi la padella. Quanti ne servono?', 'Dieci, uno sopra l’altro.'], ev: 'pancake', via: 'fai', f: 'Giusto in tempo. Stanno suonando adesso.' },
    { t: 'Porta la torta a Mastro Tictac', p: 15, d: ['Oggi Mastro Tictac compie gli anni e la torta è pronta.', '*Gliela porto subito.'], a: 'v18', o: [15, 2, 'la torta'], r: 'Se n’è ricordata! Resta, che ne tagliamo una fetta.' },
    { t: 'Porta un pesce allo Chef Padella', p: 30, d: ['Vorrei fare la zuppa, ma il pesce è finito.', '*Ne pesco uno io.', 'Va bene uno qualsiasi, basta che sia fresco.'], ch: ['pesce', 'un pesce appena pescato'], va: 'pesca', se0: 'maldive', f: 'Più fresco di così non si può. Grazie.' },
    { t: 'Prendi 4 pancake al volo perfetti', p: 25, d: ['L’ultima volta sei stata veloce. Sei anche precisa?', '*Dimmi come li vuoi.', 'Quattro presi nel momento giusto.'], ev: 'pancake', se: almeno(4), via: 'fai', f: 'Precisa e veloce. In cucina mi servirebbe una come te.' },
  ],
  19: [
    { t: 'Trova la tartaruga 3 volte di fila', p: 15, d: ['Sto provando il trucco dei tre cilindri.', '*Vuoi vedere se mi inganna?', 'Esatto. Trovala tre volte di fila.'], ev: 'cilindri', se: almeno(3), via: 'fai', f: 'Hai occhio. Devo farlo più veloce.' },
    { t: 'Porta il cappello a Madame Chapeau', p: 15, d: ['Questo cappello è di Madame Chapeau. Doveva essere un prestito.', '*Passo io da lei.'], a: 'k7', o: [7, 3, 'il cappello'], r: 'Finalmente! Lo aspettavo da un mese.' },
    { t: 'Prendi 5 stelle con la scopa', p: 25, d: ['Ho appeso le stelle per allenarmi con la scopa.', '*Posso provare io?', 'Prendine almeno cinque.'], ev: 'volamago', se: almeno(5), f: 'E non avevi mai volato su una scopa.' },
    { t: 'Trova la tartaruga 5 volte di fila', p: 30, d: ['Mi sono allenato con i cilindri. Adesso vado più veloce.', '*Vediamo.'], ev: 'cilindri', se: almeno(5), via: 'fai', f: 'Niente da fare, li segui sempre.' },
  ],
  10: [
    { t: 'Sfila sulla passerella', p: 10, d: ['Ho finito la collezione, ma devo vederla addosso a qualcuno.', '*La provo io.', 'Un giro sulla passerella basta.'], ev: 'sfilata', f: 'Adesso so che cosa cambiare. Grazie.' },
    { t: 'Porta il cappotto all’Ispettor Baffo', p: 15, d: ['Ho rifatto le tasche al cappotto dell’Ispettor Baffo.', '*Abita qui vicino, glielo porto io.'], a: 'v14', o: 'cappotto', r: 'Quattro tasche, come avevo chiesto. Perfetto.' },
    { t: 'Prova 2 abbinamenti', p: 20, d: ['Ho due abbinamenti pronti e nessuno che li provi.', '*Il camerino è libero?', 'È tutto tuo.'], ev: 'camerino', n: 2, via: 'fai', f: 'Il secondo ti stava meglio. Lo metto in vetrina.' },
    { t: 'Porta i tulipani a Madame Asola', p: 20, d: ['Cerco una stoffa del colore dei tulipani, ma dal disegno non si capisce.', '*Ti porto dei tulipani veri.'], ch: ['tulipano', 'i tulipani'], va: 'b4', f: 'Ecco, è proprio questo il rosa che volevo.' },
  ],
  8: [
    { t: 'Prendi le 3 stelle sopra il letto', p: 10, d: ['Ho appeso tre stelle sopra il letto, ma non ci arrivo.', '*Salto io.'], ev: 'lettone', via: 'fai', f: 'Tutte e tre! Domani ci provo anch’io.' },
    { t: 'Fai strike', p: 15, d: ['Al bowling non ho mai fatto strike.', '*Ti faccio vedere come si fa.'], ev: 'strike', f: 'Allora si può! Tocca a me.' },
    { t: 'Porta il trenino al Professor Bullone', p: 20, d: ['Il mio trenino non cammina più.', '*Professor Bullone lo aggiusta di sicuro. Dammelo.'], a: 'v17', o: 'trenino', r: 'Una ruota storta. Domani corre di nuovo.' },
    { t: 'Fai 2 strike', p: 25, d: ['Ieri ho fatto strike anch’io!', '*Allora per batterti me ne servono due.'], ev: 'strike', n: 2, f: 'Due! Va bene, hai vinto tu.' },
  ],
  14: [
    { t: 'Risolvi il caso del biscotto', p: 15, d: ['È sparito un biscotto e ho troppi sospettati.', '*Li hai già interrogati?', 'Con me non parlano. Prova tu.'], ev: 'caso', via: 'fai', f: 'Caso chiuso. Ottimo lavoro.' },
    { t: 'Porta gli occhiali a Madame Parentesi', p: 15, d: ['Ho ritrovato gli occhiali di Madame Parentesi.', '*La libreria è sulla mia strada.'], a: 'k4', o: 'occhiali', r: 'Ecco perché ieri leggevo così male. Grazie.' },
    { t: 'Risolvi un altro caso', p: 20, d: ['È successo di nuovo. Stesso biscotto, stessa ora.', '*Stessi sospettati?', 'Sì, ma con altri indizi.'], ev: 'caso', via: 'fai', f: 'Ti è bastato poco. Prendo appunti.' },
    { t: 'Risolvi 2 casi', p: 30, d: ['Due casi in un giorno solo. Non mi era mai successo.', '*Cominciamo dal primo.'], ev: 'caso', n: 2, via: 'fai', f: 'Due su due. Il biscotto adesso lo chiudo a chiave.' },
  ],
  18: [
    { t: 'Salta la lancetta 10 volte di fila', p: 15, d: ['Pippo ha saltato la lancetta otto volte di fila.', '*Io arrivo a dieci.', 'Fammi vedere.'], ev: 'lancetta', se: almeno(10), via: 'fai', f: 'Dieci. A Pippo lo dico io, con calma.' },
    { t: 'Porta l’orologio a Nonna Lana', p: 15, d: ['L’orologio di Nonna Lana è pronto.', '*Passo da lei, è a due passi.'], a: 'v1', o: 'orologio', r: 'Finalmente so di nuovo che ore sono.' },
    { t: 'Acchiappa la sveglia che scappa', p: 20, d: ['Questa sveglia non sta mai ferma. Stamattina è scesa dal banco.', '*Dov’è andata?', 'Senti il ticchettio? Rincorrila.'], ev: 'sveglia', f: 'Presa. Stavolta la tengo in un cassetto.' },
    { t: 'Salta la lancetta 20 volte di fila', p: 30, d: ['Il tuo record è ancora scritto sulla lavagna.', '*Allora oggi lo cambiamo.', 'Prova con venti.'], ev: 'lancetta', se: almeno(20), via: 'fai', f: 'Venti. Ho dovuto cancellare la riga.' },
  ],
  20: [
    { t: 'Fai 8 punti al timone', p: 15, d: ['Oggi c’è onda. Te la senti di tenere il timone?', '*Dimmi solo dove andiamo.', 'Dritto. Otto punti e siamo in porto.'], ev: 'timone', se: almeno(8), via: 'fai', f: 'Non ho sentito neanche una botta.' },
    { t: 'Porta la bussola a Mastro Tictac', p: 15, d: ['La mia bussola segna sempre la stessa direzione.', '*La porto a controllare da Mastro Tictac.'], a: 'v18', o: 'bussola', r: 'Segna il nord. Sta benissimo.' },
    { t: 'Porta un Limoncino a Capitan Tempesta', p: 35, d: ['Sto facendo l’elenco dei pesci del nostro mare. Mi manca il Limoncino.', '*Dove si trova?', 'Intorno alle Maldive Ampezzane. È giallo.'], ch: ['pesce3', 'un Limoncino'], va: 'pesca', se0: 'maldive', f: 'È lui. Adesso l’elenco va avanti.' },
    { t: 'Fai 16 punti al timone', p: 30, d: ['Rotta più lunga, oggi. E ci sono gli scogli.', '*Ho visto di peggio.', 'Allora sedici punti.'], ev: 'timone', se: almeno(16), via: 'fai', f: 'Sei più brava di metà del mio equipaggio.' },
  ],
  3: [
    { t: 'Fai il bagno alle 3 paperelle', p: 15, d: ['È ora del bagno e i piccoli non collaborano.', '*Ci provo io. Sono solo tre.'], ev: 'bagnetto', via: 'fai', f: 'Puliti tutti e tre. Non so come hai fatto.' },
    { t: 'Porta la marmellata a Madame Glicine', p: 20, d: ['Ho fatto troppa marmellata. Un barattolo è per Madame Glicine.', '*Glielo porto io, abita vicino a me.'], a: 'v5', o: 'barattolo', r: 'Albicocche! Sono quelle del mio albero.' },
    { t: 'Sveglia i gattini con le bolle', p: 20, d: ['I piccoli vogliono le bolle di sapone e io ho la cena sul fuoco.', '*Ci gioco io.'], ev: 'gioco', se: v => v.id === 'bolle' && v.stelle > 0, f: 'Hanno riso tutto il tempo. Grazie.' },
    { t: 'Fai un altro bagno alle paperelle', p: 20, d: ['Si sono già sporcati.', '*In dieci minuti?', 'In cinque.'], ev: 'bagnetto', via: 'fai', f: 'Speriamo che duri almeno fino a cena.' },
  ],
  5: [
    { t: 'Annaffia il fiore 2 volte', p: 10, d: ['Ho piantato un seme e non mi ricordo di che cosa.', '*Basta annaffiarlo e lo scopriamo.'], ev: 'fiore', n: 2, via: 'fai', f: 'Guarda com’è cresciuto. Ha buon carattere.' },
    { t: 'Porta la piantina alla Signora Teiera', p: 15, d: ['Signora Teiera mi ha chiesto un po’ di verde per il locale.', '*Gliela porto io, tanto passo di lì.'], a: 'k14', o: [1, 1, 'la piantina'], r: 'Che bella. La metto vicino alla finestra.' },
    { t: 'Porta il miele a Madame Glicine', p: 20, d: ['Quest’anno le mie api hanno fatto poco miele.', '*Te ne porto un barattolo.'], ch: ['miele', 'il miele'], va: 'b4', f: 'Buono. Quasi come il loro, ma non glielo dico.' },
    { t: 'Annaffia il fiore 4 volte', p: 25, d: ['Se lo segui bene, arriva fino al soffitto.', '*Quanta acqua ci vuole?', 'Quattro annaffiate, senza fretta.'], ev: 'fiore', n: 4, via: 'fai', f: 'Adesso serve una scala. Bellissimo.' },
  ],
  4: [
    { t: 'Suona una canzone con i piedi', p: 15, d: ['Ho scritto una canzone per il pavimento. Si suona camminando.', '*Fammi provare.'], ev: 'brano', via: 'fai', f: 'La lascio così. Non tocco più niente.' },
    { t: 'Porta gli spartiti al Signor Diesis', p: 20, d: ['Signor Diesis aspetta questi spartiti da lunedì.', '*Vado io in Via Monte Napoleone.'], a: 'k13', o: 'spartiti', r: 'Finalmente! Mi mancava il secondo tempo.' },
    { t: 'Porta un croissant al Maestro Crescendo', p: 20, d: ['Quando compongo mi dimentico di mangiare.', '*Ti porto qualcosa dal panificio.', 'Un croissant sarebbe perfetto.'], ch: ['croissant', 'un croissant'], va: 'b0', f: 'Adesso riesco a finire il pezzo.' },
    { t: 'Suona 2 canzoni con i piedi', p: 25, d: ['Per il concerto servono due canzoni.', '*Una la so già.'], ev: 'brano', n: 2, via: 'fai', f: 'Il programma è pronto. Sei la prima in scaletta.' },
  ],
  12: [
    { t: 'Fai un pupazzo di neve', p: 15, d: ['Il pupazzo di neve si è sciolto stanotte.', '*Lo rifacciamo subito.'], ev: 'pupazzo', via: 'fai', f: 'È venuto meglio dell’altro.' },
    { t: 'Suona le luci dell’albero', p: 15, d: ['Le luci dell’albero suonano, ma non ricordo in che ordine.', '*Le provo io.'], ev: 'albero', f: 'Era questa! La suonava sempre mia nonna.' },
    { t: 'Porta il regalo a Pippo Biglia', p: 25, d: ['Sotto l’albero è rimasto un regalo. È per Pippo.', '*Glielo porto subito.'], a: 'v8', o: 'regalo', r: 'Un regalo? Ma non è neanche il mio compleanno!' },
    { t: 'Porta una cioccolata a Nonno Vischio', p: 25, d: ['Fuori si gela e ho finito la cioccolata.', '*Te ne porto una calda.'], ch: ['caffelatte', 'la cioccolata calda'], va: 'b3', f: 'Ci voleva. Adesso posso spalare la neve.' },
  ],
  17: [
    { t: 'Tira la leva 3 volte', p: 15, d: ['Questa macchina fa dodici cose. Ne ho viste solo alcune.', '*E le altre?', 'Tira la leva tre volte e lo scopriamo.'], ev: 'leva', n: 3, via: 'fai', f: 'Interessante. Mi segno tutto.' },
    { t: 'Porta la lente alla Professoressa Cometa', p: 25, d: ['La lente nuova per la Professoressa Cometa è pronta.', '*La porto io. È fragile?', 'Abbastanza. Non correre.'], a: 'v6', o: 'lente', r: 'Perfetta. Stasera rivedo gli anelli di Saturno.' },
    { t: 'Guida Bip in una gara', p: 20, d: ['Bip ha le ruote nuove e devo collaudarlo.', '*Lo guido io.'], ev: 'bip', f: 'Ruote ottime. E chi guida, pure.' },
    { t: 'Guida Bip in meno di 22 secondi', p: 35, d: ['Secondo i miei calcoli Bip può scendere sotto i ventidue secondi.', '*Secondo me anche.'], ev: 'bip', se: v => v < 22, f: 'I calcoli erano giusti. Per una volta.' },
  ],
  0: [
    { t: 'Mettiti in posa per un ritratto', p: 15, d: ['Mi manca un ritratto per la mostra.', '*Di chi?', 'Tuo, se stai ferma un minuto.'], ev: 'ritratto', via: 'fai', f: 'È il migliore della mostra.' },
    { t: 'Disegna sulla parete', p: 15, d: ['Ho una parete bianca e nessuna idea.', '*Posso disegnarci io?', 'Speravo che lo chiedessi.'], ev: 'disegna', f: 'Non la cancello più.' },
    { t: 'Porta il quadro a Madame Trapunta', p: 25, d: ['Madame Trapunta vuole un mio quadro in negozio.', '*Glielo porto io, è asciutto?', 'Quasi. Tienilo per la cornice.'], a: 'k17', o: 'quadro', r: 'Sopra il divano blu sta benissimo.' },
    { t: 'Mettiti in posa con un altro look', p: 25, d: ['Il tuo ritratto l’hanno già chiesto in tre. Ne facciamo un altro?', '*Stavolta mi cambio il cappello.'], ev: 'ritratto', via: 'fai', f: 'Questo lo tengo per me.' },
  ],
  6: [
    { t: 'Prova il planetario', p: 15, d: ['Stasera i bambini vengono a vedere il planetario.', '*È tutto pronto?', 'Manca solo una prova.'], ev: 'planetario', f: 'Funziona tutto. Stasera vieni anche tu.' },
    { t: 'Collauda il razzo', p: 20, d: ['Il razzo è pronto, ma non l’ha ancora provato nessuno.', '*Vado io.'], ev: 'razzo', f: 'È tornato intero. E anche tu.' },
    { t: 'Porta la pietra lunare a Madame Perla', p: 25, d: ['Ho promesso una pietra lunare a Madame Perla.', '*Vera?', 'Verissima. Portagliela con calma.'], a: 'k9', o: 'pietra', r: 'Non luccica, ma è la cosa più rara che ho in negozio.' },
    { t: 'Collauda di nuovo il razzo', p: 30, d: ['Ho cambiato il motore del razzo.', '*Quindi si riparte.'], ev: 'razzo', f: 'Tre secondi più veloce. Ottimo.' },
  ],
};
// i banchi senza minigioco: qui si danno una mano con le consegne
export const CONSEGNE = {
  17: [
    { t: 'Porta il cuscino al Signor Pisolo', p: 12, d: ['Il cuscino del Signor Pisolo è arrivato e lui, indovina, dorme.', '*Glielo lascio io.'], a: 'v9', o: 'cuscino', r: 'Lo provo subito. Solo cinque minuti.' },
    { t: 'Porta la lampada a Nonna Lana', p: 15, d: ['Nonna Lana ha preso una lampada per lavorare la sera.', '*È leggera, la porto io.'], a: 'v1', o: 'lampada', r: 'Adesso vedo anche i punti piccoli. Grazie, cara.' },
    { t: 'Porta il tappeto a Capitan Tempesta', p: 20, d: ['Capitan Tempesta vuole un tappeto che non scivoli con le onde.', '*E ce l’hai?', 'È quello arrotolato vicino alla porta.'], a: 'v20', o: 'tappeto', r: 'Provato con mare mosso. Non si muove.' },
    { t: 'Porta la lampada a Mamma Quaqquà', p: 20, d: ['I piccoli di Mamma Quaqquà non dormono senza una luce accesa.', '*Allora gliela porto prima di sera.'], a: 'v3', o: 'lampada', r: 'Stasera si dorme. Tutti, spero.' },
  ],
};
// quando le parole sono finite restano le cose da fare: [titolo, evento, condizione, quante volte, stelline]
export const ANCORA = {
  1: [['Raccogli i 5 gomitoli', 'gomitoli', 0, 1, 10]], 9: [['Conta le pecore', 'pecore', 0, 1, 10]], 7: [['Impila 10 pancake', 'pancake', 0, 1, 12], ['Prendi 5 pancake al volo perfetti', 'pancake', almeno(5), 1, 22]],
  19: [['Trova la tartaruga 4 volte di fila', 'cilindri', almeno(4), 1, 18], ['Trova la tartaruga 6 volte di fila', 'cilindri', almeno(6), 1, 28], ['Prendi 7 stelle con la scopa', 'volamago', almeno(7), 1, 24]],
  10: [['Prova 2 abbinamenti', 'camerino', 0, 2, 12], ['Sfila 2 volte sulla passerella', 'sfilata', 0, 2, 14]], 8: [['Prendi le 3 stelle sopra il letto', 'lettone', 0, 1, 10], ['Fai strike', 'strike', 0, 1, 14]],
  14: [['Risolvi un caso', 'caso', 0, 1, 15]], 18: [['Salta la lancetta 12 volte di fila', 'lancetta', almeno(12), 1, 16], ['Acchiappa la sveglia che scappa', 'sveglia', 0, 1, 12], ['Salta la lancetta 25 volte di fila', 'lancetta', almeno(25), 1, 30]],
  20: [['Fai 12 punti al timone', 'timone', almeno(12), 1, 18], ['Fai 20 punti al timone', 'timone', almeno(20), 1, 30]], 3: [['Fai il bagno alle 3 paperelle', 'bagnetto', 0, 1, 12]],
  5: [['Annaffia il fiore 3 volte', 'fiore', 0, 3, 14]], 4: [['Suona una canzone con i piedi', 'brano', 0, 1, 14]], 12: [['Fai un pupazzo di neve', 'pupazzo', 0, 1, 12], ['Suona le luci dell’albero', 'albero', 0, 1, 12]],
  17: [['Tira la leva 3 volte', 'leva', 0, 3, 12], ['Guida Bip in meno di 25 secondi', 'bip', v => v < 25, 1, 24]], 0: [['Mettiti in posa per un ritratto', 'ritratto', 0, 1, 12], ['Disegna sulla parete', 'disegna', 0, 1, 10]], 6: [['Collauda il razzo', 'razzo', 0, 1, 14], ['Prova il planetario', 'planetario', 0, 1, 12]],
};
// quale tasto si tocca, in casa, per fare quella cosa (con = davanti: non è un tasto, è proprio la frase)
export const FARE = { volamago: 'Entra nel cerchio magico', sfilata: 'Mettiti in posa', strike: '=Spingi la palla contro i birilli', sveglia: '=Rincorri la sveglia e prendila', gioco: 'Gioca con le bolle', albero: ['Canta con l’albero', 'Accendi l’albero'], bip: 'Sali su Bip', disegna: 'Disegna sul muro', planetario: ['Spegni la luce', 'Accendi la luce'], razzo: 'Sali sul razzo' };
// mentre Bea è in groppa, a letto o sul lettone: che cosa si fa
export const CORSO = { lettone: 'Salta e prendi le tre stelle', pecore: 'Conta le pecore che saltano', razzo: 'Si parte!', camerino: 'Si prova un vestito…' };
export const NOMI = { 0: 'Zia Michetta', 8: 'Signor Giravolta', 6: 'Monsieur Brie', 15: 'Madame Ciliegina', 3: 'Monsieur Lampone', 5: 'Madame Gianduia', 2: 'Signor Schiumetta', 14: 'Signora Teiera', 12: 'Signor Stracciatella', 1: 'Mademoiselle Petunia', 13: 'Signor Diesis', 7: 'Madame Chapeau', 9: 'Madame Perla', 10: 'Mademoiselle Essenza', 4: 'Madame Parentesi', 11: 'Madame Bottoncino', 17: 'Madame Trapunta', 18: 'Signora Marmitta' };
// ================================================================ i banchi dei negozi
// g il gioco · u che cosa si conta ('fatti' i pezzi fatti, 'punti' il risultato del gioco) · m 1 = meno è meglio · L gli obiettivi, dal più facile · t il titolo · d le parole delle prime volte · f come chiude
const min = s => s >= 60 ? `${s / 60 | 0} minut${s < 120 ? 'o' : 'i'}${s % 60 ? ' e ' + s % 60 : ''}` : s + ' secondi';
export const BANCHI = {
  0: { g: 'forno', u: 'fatti', L: [20, 40, 50, 60, 70, 80], t: n => `Sforna ${n} pani`, d: [['Stamattina sono sola e c’è già la fila.', '*Ti do una mano al forno.', 'Con venti pani ce la caviamo.'], ['Ciao Bea. Domani c’è il mercato e sono in ritardo con il pane.', '*Quanto te ne manca?', 'Quaranta pezzi.', '*Va bene, comincio io.'], ['Domani arriva una comitiva.', '*Quanti sono?', 'Tanti da mangiarsi cinquanta pani.']], f: ['Fila finita. Grazie, Bea.', 'Ci sono tutti. Da sola non ce la facevo.', 'Pronti e ancora caldi. Perfetto.'] },
  8: { g: 'crepe', u: 'fatti', L: [5, 9, 12, 15, 18, 21], t: n => `Servi ${n} crêpes`, d: [['La piastra è calda e io devo correre un attimo fuori.', '*Ci penso io. Quante?', 'Cinque, per cominciare.'], ['Oggi escono tutti da scuola alla stessa ora.', '*Quindi hanno fame tutti insieme.', 'Nove crêpes, prima che arrivino.']], f: ['Buone e intere. Bravissima.', 'Finite in due minuti. Le tue piacciono.'] },
  6: { g: 'formaggio', u: 'fatti', L: [2, 4, 5, 6, 7, 8], t: n => `Taglia ${n} pezzi precisi`, d: [['La bilancia è rotta e oggi si taglia a occhio.', '*Posso provare?', 'Mi bastano due pezzi precisi.'], ['La bilancia nuova arriva giovedì.', '*Intanto continuo io.', 'Stavolta quattro precisi.']], f: ['Per essere a occhio, complimenti.', 'Quasi quasi la bilancia non la compro.'] },
  15: { g: 'torta', u: 'punti', L: [5, 8, 11, 14, 17, 20], t: n => `Metti ${n} decorazioni sulla torta`, d: [['Questa torta è per un compleanno, ma è ancora tutta bianca.', '*La decoro io.', 'Almeno cinque decorazioni.'], ['Per il matrimonio di sabato la vogliono ricca.', '*Quanto ricca?', 'Otto decorazioni, non una di meno.']], f: ['Che bella. La metto subito in vetrina.', 'Gli sposi saranno contenti.'] },
  3: { g: 'torre', u: 'punti', L: [7, 11, 15, 19, 23, 27], t: n => `Costruisci una torre di ${n} macaron`, d: [['In vetrina ci vuole una torre di macaron.', '*Alta quanto?', 'Sette, per adesso.'], ['La torre di ieri l’hanno comprata intera.', '*Allora la rifaccio più alta.', 'Undici macaron.']], f: ['Sta in piedi da sola. Ottimo.', 'La gente si ferma a guardarla.'] },
  5: { g: 'dolci', u: 'fatti', L: [4, 5, 6, 7, 8, 9], t: n => `Unisci i dolci fino ${['', '', '', '', 'al macaron', 'al biscotto', 'alla ciambella', 'al cupcake', 'alla crostata', 'alla torta di rose'][n]}`, d: [['Con questa pentola, due dolci uguali ne fanno uno più grande.', '*Fino a dove si arriva?', 'Per la vetrina mi serve un macaron.'], ['I macaron li ho finiti. Oggi chiedono tutti i biscotti.', '*Un passo in più, allora.']], f: ['Eccolo. Va dritto in vetrina.', 'Proprio quello che mi serviva.'] },
  2: { g: 'cappuccino', u: 'punti', L: [50, 60, 70, 78, 84, 90], t: n => `Copia il disegno: almeno ${n}%`, d: [['Un cliente vuole un disegno sul cappuccino.', '*Quanto deve somigliare?', 'Basta che si riconosca.'], ['Il cliente di ieri è tornato con due amici.', '*E vogliono il disegno anche loro.', 'Sì, ma un po’ più preciso.']], f: ['Ha fatto la foto prima di berlo.', 'Contenti tutti e tre.'] },
  14: { g: 'te', u: 'fatti', L: [3, 4, 5, 6, 7, 8], t: n => `Riempi ${n} tazze alla riga`, d: [['Ho dieci tazze da riempire e un braccio che mi fa male.', '*Verso io.', 'Tre devono essere proprio alla riga.'], ['Oggi viene il gruppo delle cinque. Sono esigenti.', '*Quante tazze alla riga?', 'Quattro.']], f: ['Neanche una goccia sul piattino.', 'Non si sono lamentati. È la prima volta.'] },
  12: { g: 'gelati', u: 'fatti', L: [5, 8, 11, 14, 17, 20], t: n => `Servi ${n} clienti`, d: [['C’è una fila che arriva alla porta.', '*Faccio io i coni.', 'Cinque clienti e respiro.'], ['Domenica di sole: non si finisce più.', '*Quanti ne mancano?', 'Otto.']], f: ['Fila sparita. Grazie.', 'Tutti serviti e nessun cono per terra.'] },
  1: { g: 'fiori', u: 'fatti', L: [5, 8, 11, 14, 17, 20], t: n => `Prepara ${n} mazzi`, d: [['Oggi vogliono tutti dei fiori e i mazzi sono da fare.', '*Quanti?', 'Cinque, e apriamo in orario.'], ['Per la festa di stasera mi hanno ordinato otto mazzi.', '*Iniziamo subito, allora.']], f: ['Che colori. Grazie, Bea.', 'Il furgone parte adesso. Appena in tempo.'] },
  13: { g: 'piano', u: 'punti', L: [55, 65, 72, 80, 86, 92], t: n => `Suona un brano: almeno ${n}%`, d: [['Vorrei un po’ di musica dal vivo in negozio.', '*Non suono da tanto.', 'Va bene anche con qualche errore.'], ['Ieri si sono fermati in sei ad ascoltarti.', '*Allora oggi mi impegno.']], f: ['Si è fermata gente davanti alla vetrina.', 'Oggi erano in dieci.'] },
  7: { g: 'cappelli', u: 'punti', L: [8, 12, 16, 20, 24, 28], t: n => `Impila ${n} cappelli`, d: [['Sono arrivati i cappelli nuovi e non so dove metterli.', '*Uno sopra l’altro.', 'Otto, senza farli cadere.'], ['I cappelli della settimana scorsa li ho venduti tutti.', '*Ne impilo di più, allora.', 'Dodici.']], f: ['Così la vetrina si nota.', 'Non pensavo che reggesse.'] },
  9: { g: 'gemme', u: 'vinto', L: [1], t: () => 'Finisci una collana', d: [['Ho una collana da consegnare stasera ed è ancora a metà.', '*La finisco io.'], ['La cliente di ieri ne vuole un’altra, diversa.', '*Vediamo che gemme abbiamo.']], f: ['Appena in tempo. È bellissima.', 'Diversa e più bella.'] },
  10: { g: 'profumi', u: 'punti', m: 1, L: [8, 7, 6, 5, 5, 4], t: n => `Indovina il profumo in ${n} tentativi`, d: [['Una cliente cerca un profumo, ma non si ricorda il nome.', '*Lo troviamo a naso.', 'Hai otto tentativi.'], ['Un altro cliente, un altro profumo senza nome.', '*Stavolta ci metto meno.']], f: ['È quello! L’ha riconosciuto subito.', 'Hai un ottimo naso.'] },
  4: { g: 'parole', u: 'punti', m: 1, L: [300, 240, 200, 170, 140, 110], t: n => `Trova tutte le parole in ${min(n)}`, d: [['Mi hanno prestato un gioco di parole e non ne trovo neanche una.', '*Fammi vedere.', 'Hai cinque minuti, poi chiudo.'], ['Ne è arrivato un altro, più difficile.', '*Meglio.']], f: ['Tutte! Io ero ferma alla prima.', 'Sei più veloce ogni volta.'] },
  11: { g: 'artiglio', u: 'punti', L: [1, 2, 2, 3, 3], t: n => n === 1 ? 'Pesca un peluche' : `Pesca ${n} peluche`, d: [['Una bambina vuole un peluche da stamattina, ma non riesce a prenderlo.', '*Ci provo io per lei.'], ['La bambina è tornata con sua sorella.', '*Quindi ne servono due.']], f: ['Gliel’ho dato. Non lo molla più.', 'Uno a testa. Niente litigi.'] },
  18: { g: 'gomme', u: 'fatti', L: [4, 6, 7, 8, 8, 9], t: n => `Cambia ${n} gomme`, d: [['Ho quattro macchine sul ponte e una mano sola libera.', '*L’altra?', 'Tiene il panino. Mi cambi quattro gomme?'], ['Domenica c’è il giro della Panoramica e vogliono tutti le gomme nuove.', '*Quante ne mancano?', 'Sei, se nessuno buca prima.']], f: ['Strette bene. Queste non le perde nessuno.', 'Hai più polso di me. Grazie, Bea.', 'Pronte per la Panoramica. Ottimo lavoro.'] },
};
