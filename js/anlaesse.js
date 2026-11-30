/* ---------- Anlässe als Daten: Erkennungswörter, Fragen, Antwortknöpfe ----------
   Hier kann man Wörter ergänzen, ohne die Erkennung selbst zu ändern. Vorerst nur Übung. */
const UEBUNG={
  vorlage:'uebung',
  /* Thema: [Titel im Video, Suchmuster]. Muster werden klein geschrieben verglichen. */
  themen:[
    ['Atemschutzübung','atemschutz|\\bmask(e|en|n)\\b|\\bmaschk|pressluftatm|geräteträger'],
    ['Löschübung','löschangriff|löschaufbau|löschübung|brandübung|brandbekämpfung'],
    ['Schlauchübung','schlauch|schläuche|schlauchmanagement'],
    ['Übung Wasserförderung','wasserförderung|wasserentnahme|saugleitung|tragkraftspritze|pumpenübung|\\bpumpen?\\b'],
    ['Übung Technische Hilfe','technische(r|n)? hilfe|\\bthl\\b|spreizer|rettungsschere|rettungssatz|unfallübung'],
    ['Funkübung','funkübung|sprechfunk|\\bfunk(en|gerät|geräte)?\\b|digitalfunk'],
    ['Erste-Hilfe-Übung','erste[ -]hilfe|reanimation|wiederbelebung|\\bdefi\\b'],
    ['Leiterübung','steckleiter|schiebleiter|drehleiter|leiterübung|\\bleitern\\b'],
    ['Motorsägenübung','motorsäge|kettensäge'],
    ['Hochwasserübung','hochwasser|sandsäcke|sandsack|tauchpumpe'],
    ['Knoten und Stiche','knotenkunde|\\bknoten\\b|stiche und'],
    ['Absturzsicherung','absturzsicherung'],
    ['Übung Personensuche','personensuche|vermisste'],
    ['Gefahrgutübung','gefahrgut'],
    ['Einsatzübung','einsatzübung|alarmübung'],
    ['Gemeinschaftsübung','gemeinschaftsübung'],
    ['Herbstübung','herbstübung'],['Frühjahrsübung','frühjahrsübung'],['Winterübung','winterübung'],['Sommerübung','sommerübung'],
    ['Hauptübung','hauptübung'],['Monatsübung','monatsübung'],['Großübung','großübung']
  ],
  /* Daran merkt die App, dass es um eine Übung geht */
  signale:'übung|uebung|\\biabung|geübt|gübt|geuebt|\\büben\\b|geprobt|\\bprobe\\b|trainiert|training|ausbildung',
  /* Wörter, nach denen ein Thema vielleicht gerade NICHT gemeint ist */
  zweifel:'\\b(kein|keine|keinen|keiner|nicht|ned|ohne|statt|anstatt|eigentlich|wollten|sollten|ausgefallen|abgesagt|verschoben)\\b',
  /* Hat sich jemand versprochen? Dann bei Zahlen lieber nachfragen */
  korrektur:'\\b(nein|ne|nee|naa|quatsch|sorry|doch|besser gesagt|beziehungsweise|bzw|korrektur|oder warte|wartet|warte)\\b',
  /* Mit wem? [Text im Video, Knopf, Suchmuster] */
  partner:[
    ['mit der Nachbarwehr','Mit Nachbarwehr','nachbarwehr|nachbarfeuerwehr|nachbarn aus|mit der (ff|feuerwehr|wehr) |kameraden (aus|von der)|gemeinsam mit der (ff|feuerwehr|wehr)'],
    ['mit der Jugendfeuerwehr','Mit der Jugend','jugendfeuerwehr|\\bjugend\\b|jugendgruppe|jugendliche|nachwuchs'],
    ['mit der Kinderfeuerwehr','Mit den Kindern','kinderfeuerwehr|\\bkinder\\b|löschzwerge'],
    ['mit dem Rettungsdienst','Mit Rettungsdienst','rettungsdienst|\\bbrk\\b|rotes kreuz|sanitäter|\\bmalteser\\b|johanniter'],
    ['mit dem THW','Mit dem THW','\\bthw\\b'],
    ['mit der Wasserwacht','Mit der Wasserwacht','wasserwacht|\\bdlrg\\b']
  ],
  nurWir:'nur wir|nur unsere|wir allein|alleine|unter uns',
  wirWoerter:'\\b(wir|mia|mir|uns|unsere|unser)\\b',
  /* Das Besondere: [Satz im Video, Suchmuster] */
  besonderes:[
    ['Hat super geklappt!','(super|sehr gut|gut|prima|sauber|top|bestens|einwandfrei|perfekt|spitze)\\s+(gelaufen|geklappt|funktioniert|gepasst)|(geklappt|gelaufen|funktioniert|gepasst)\\s+(hat\\s+)?(super|sehr gut|gut|prima|sauber|top|bestens|einwandfrei|perfekt)|(hat|lief|war)\\s+(alles\\s+)?(wirklich\\s+|echt\\s+)?(super|sehr gut|gut|prima|sauber|top|spitze|bestens|perfekt)\\b'],
    ['Wieder viel gelernt!','viel gelernt|einiges gelernt|was gelernt'],
    ['Danke an alle!','\\bdanke\\b|bedank|vergelt']
  ],
  /* Ortswörter. Nur nach „im, am, beim …“, damit nicht irgendein Wort zum Ort wird */
  orte:'[a-zäöüß-]*(gerätehaus|feuerwehrhaus|haus|keller|platz|halle|schule|hof|sägewerk|werk|kirche|wald|weiher|teich|bach|fluss|see|heim|mitte|garten|scheune|stadel|garage|turm|speicher|steinbruch|kiesgrube|gewerbegebiet)',
  /* Klingt nach etwas ganz anderem: dann baut die Testversion nichts */
  fremd:[
    ['einem Einsatz','alarmiert|ausgerückt|\\beinsatz\\b|zu einem einsatz|hat gebrannt|brandeinsatz|verkehrsunfall(?!übung)|\\bunfall\\b(?!übung)'],
    ['einem Fest','sommerfest|feuerwehrfest|gartenfest|weinfest|\\bfest\\b|einladung|laden ein|lädt ein'],
    ['einer Ehrung','geehrt|ehrung|jubiläum'],
    ['einem neuen Mitglied','neu im team|neues mitglied'],
    ['einer bestandenen Prüfung','leistungsprüfung|leistungsabzeichen|wissenstest|lehrgang bestanden|prüfung bestanden']
  ],
  /* Antwortknöpfe, wenn etwas fehlt */
  knoepfe:{
    was:['Atemschutzübung','Löschübung','Übung Technische Hilfe','Funkübung','Gemeinschaftsübung'],
    anzahl:['6','9','12','18','25'],
    ende:['Hat super geklappt!','Wieder viel gelernt!','Danke an alle!']
  },
  fragen:[
    {k:'was',frage:'Was habt ihr geübt?',kurz:'Was?',beispiel:'z. B. Atemschutz im Keller',pflicht:true},
    {k:'anzahl',frage:'Wie viele waren dabei?',kurz:'Wie viele?',beispiel:'z. B. 16'},
    {k:'mit',frage:'Mit wem habt ihr geübt?',kurz:'Mit wem?',beispiel:'z. B. mit der Feuerwehr Nachbarort',pflicht:true},
    {k:'wann',frage:'Wann war das?',kurz:'Wann?',beispiel:'z. B. Freitag, 27. November'},
    {k:'ort',frage:'Wo war das?',kurz:'Wo?',beispiel:'z. B. Gerätehaus'},
    {k:'ende',frage:'Was war besonders?',kurz:'Besonderes?',beispiel:'z. B. Hat super geklappt!'}
  ]
};
