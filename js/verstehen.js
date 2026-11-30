/* ---------- Erzähltext verstehen, ohne KI ----------
   Grundsatz: Ist etwas nicht eindeutig, wird nichts eingetragen, sondern nachgefragt.
   Ergebnis je Angabe: {wert:'…'} = erkannt, {frage:[…]} = unsicher, null = nicht genannt. */
const ZAHLWOERTER={zwei:2,zwoa:2,drei:3,vier:4,fünf:5,fünfe:5,sechs:6,sieben:7,siebn:7,acht:8,neun:9,zehn:10,elf:11,zwölf:12,dreizehn:13,vierzehn:14,fünfzehn:15,sechzehn:16,siebzehn:17,achtzehn:18,neunzehn:19,zwanzig:20,einundzwanzig:21,zweiundzwanzig:22,dreiundzwanzig:23,vierundzwanzig:24,fünfundzwanzig:25,sechsundzwanzig:26,siebenundzwanzig:27,achtundzwanzig:28,neunundzwanzig:29,dreißig:30,fünfunddreißig:35,vierzig:40,fünfzig:50};
const LEUTE='(leute|leuten|leit|mann|männer|frauen|personen|aktive|aktiven|kameraden|kameradinnen|einsatzkräfte|kräfte|teilnehmer|teilnehmende|feuerwehrler|mitglieder|jugendliche|jugendlichen|kinder|floriansjünger)';
const ANDERE='^\\s*(stunde|stunden|stund|minute|minuten|uhr|fahrzeug|fahrzeuge|fahrzeugen|auto|autos|wehr|wehren|feuerwehr|feuerwehren|jahr|jahre|jahren|meter|grad|liter|schlauch|schläuche|trupp|trupps|gruppe|gruppen|station|stationen|mal|euro|prozent|tag|tage|woche|wochen|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|\\.|:|%|,\\d)';
const MONATE=['januar','februar','märz','april','mai','juni','juli','august','september','oktober','november','dezember'];
const TAGE=['sonntag','montag','dienstag','mittwoch','donnerstag','freitag','samstag'];
const einmalig=a=>[...new Set(a)];
const such=(muster,t)=>new RegExp(muster,'i').test(t);
/* Satzteile: Zweifelswörter zählen nur in ihrem eigenen Teil */
const teile=t=>t.split(/[.,;!?]|\baber\b|\bsondern\b|\bdann\b/).map(x=>x.trim()).filter(Boolean);
const tagText=d=>d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});

function findeThema(t){
  const treffer=[];let zweifel=false;
  for(const teil of teile(t))for(const [titel,muster] of UEBUNG.themen)if(such(muster,teil)){treffer.push(titel);if(such(UEBUNG.zweifel,teil))zweifel=true}
  /* Ein ausgeschriebenes eigenes Übungswort, das nicht in der Liste steht: „Rettungsübung“ */
  for(const m of t.matchAll(/(?:^|[^a-zäöüß])([a-zäöüß-]{4,}übung)(?![a-zäöüß])/g)){
    const w=m[1][0].toUpperCase()+m[1].slice(1);
    if(!UEBUNG.themen.some(([,mu])=>such(mu,m[1])))treffer.push(w);
  }
  const alle=einmalig(treffer);
  if(!alle.length)return null;
  if(alle.length>1||zweifel)return {frage:alle,warum:alle.length>1?'Du hast mehreres genannt. Was soll groß ins Video?':'Ich bin nicht sicher, ob ihr das wirklich geübt habt.'};
  return {wert:alle[0]};
}
function zahlen(t){
  /* Zahlwörter in Ziffern wandeln, auch „zu zwölft“ */
  let s=' '+t+' ';
  s=s.replace(/\bzu\s+([a-zäöüß]+?)t\b/g,(a,w)=>ZAHLWOERTER[w]?'zu '+ZAHLWOERTER[w]+' leute':a);
  s=s.replace(/\bzu\s+(\d{1,3})t\b/g,'zu $1 leute');
  return s.replace(/(^|[^a-zäöüß])([a-zäöüß]+)(?![a-zäöüß])/g,(a,vor,w)=>ZAHLWOERTER[w]?vor+ZAHLWOERTER[w]:a);
}
function findeAnzahl(t){
  const s=zahlen(t),sicher=[],alle=[];let unklar=false,rund=false;
  for(const m of s.matchAll(/\d{1,3}/g)){
    const n=+m[0],davor=s.slice(Math.max(0,m.index-30),m.index),danach=s.slice(m.index+m[0].length);
    if(new RegExp(ANDERE).test(danach)||/\d[.,:]$/.test(davor)||n<2||n>300)continue;
    if(/\bam\s$/.test(davor))continue;
    alle.push(n);
    const mitWort=new RegExp('^\\s*(aktive\\s+|junge\\s+)?'+LEUTE+'(?![a-zäöüß])').test(danach);
    const imSatz=/\b(waren|warn|warens|wir waren|waren wir|waren es|warn ma|zu|insgesamt|dabei|nur|waren nur|waren noch)\s+(so\s+|circa\s+|ca\.?\s+|ungefähr\s+|etwa\s+|rund\s+|knapp\s+|gut\s+|bestimmt\s+)?$/.test(davor)||/^\s*(waren\s+)?(da|dabei|vor ort|mit dabei|am start)\b/.test(danach);
    if(mitWort||imSatz){sicher.push(n);if(/\b(circa|ca\.?|ungefähr|etwa|rund|so|knapp|gut|bestimmt)\s+$/.test(davor))rund=true}
    if(/\d+\s*(bis|oder|-)\s*$/.test(davor)||/^\s*(bis|oder|-)\s*\d+/.test(danach))unklar=true;
  }
  const s1=einmalig(sicher),a1=einmalig(alle);
  const versprochen=such(UEBUNG.korrektur,t)&&a1.length>1;
  if(/zwischen\s+\d+\s+(und|bis)\s+\d+/.test(s))unklar=true;
  if(!s1.length&&!unklar&&!versprochen)return null;
  /* Steht neben der erkannten Zahl noch eine weitere ohne klare Bedeutung, wird immer gefragt */
  if(unklar||versprochen||a1.length>1){
    const wahl=a1.slice(0,4);
    const plus=a1.length===2&&!versprochen&&!unklar&&/\d+[^.!?]*\b(und|plus|dazu)\b[^.!?]*\d+/.test(s);
    if(plus)wahl.push(a1[0]+a1[1]);
    return {frage:einmalig(wahl).map(String),warum:versprochen||unklar?'Ich bin nicht sicher, welche Zahl stimmt.':'Du hast mehrere Zahlen genannt. Wie viele waren insgesamt dabei?'};
  }
  return {wert:(rund?'rund ':'')+s1[0]+' Leute'};
}
function findePartner(t){
  const da=[],nein=[];
  for(const teil of teile(t))for(const [text,,muster] of UEBUNG.partner)if(such(muster,teil))(such('\\b(ohne|kein|keine|nicht|ned)\\b',teil)?nein:da).push(text);
  const alle=einmalig(da);
  /* Nachfragen nur, wenn dieselben Leute einmal genannt und einmal ausgeschlossen werden */
  if(alle.some(x=>nein.includes(x)))return {frage:[...alle,'nur wir'],warum:'Ich bin nicht sicher, wer dabei war.'};
  if(alle.length>1)return {wert:alle.map((x,i)=>i?x.replace(/^mit /,''):x).join(' und ')};
  if(alle.length===1)return {wert:alle[0]};
  if(such(UEBUNG.nurWir,t))return {wert:'nur wir'};
  return null;
}
function findeWann(t,jetzt){
  const zurueck=n=>{const d=new Date(jetzt);d.setDate(d.getDate()-n);return d};
  const gefunden=[];
  const datum=t.match(new RegExp('\\b(\\d{1,2})\\.\\s*('+MONATE.join('|')+'|\\d{1,2}\\.)'));
  if(datum){const mo=isNaN(parseInt(datum[2]))?MONATE.indexOf(datum[2]):parseInt(datum[2])-1;
    if(mo>=0&&mo<12){const d=new Date(jetzt.getFullYear(),mo,+datum[1],12);if(d>jetzt)d.setFullYear(d.getFullYear()-1);if(d.getDate()===+datum[1])gefunden.push(tagText(d))}}
  if(such('\\bvorgestern\\b',t))gefunden.push(tagText(zurueck(2)));
  else if(such('\\bgestern\\b',t))gefunden.push(tagText(zurueck(1)));
  if(such('\\b(heute|heid|heit)\\b',t))gefunden.push(tagText(zurueck(0)));
  /* Ein Wochentag meint den letzten vergangenen. Zur Kontrolle steht das Datum dabei. */
  if(!gefunden.length)TAGE.forEach((name,i)=>{if(such('\\b(am|letzten|letzte|vergangenen)\\s+'+name,t)){const n=(jetzt.getDay()-i+7)%7;gefunden.push(tagText(zurueck(n)))}});
  const alle=einmalig(gefunden);
  if(!alle.length)return null;
  return alle.length>1?{frage:alle,warum:'Du hast zwei Tage genannt. Wann war die Übung?'}:{wert:alle[0]};
}
function findeOrt(t){
  const re=new RegExp('\\b(?:im|am|beim|in der|in dem|in unserem|an der|an unserem|auf dem|auf der|bei der|bei dem|vorm|hinterm|hinter dem|vor dem|ins|zum|zur|aufm|in)\\s+(?:(?:alten|neuen|alte|neue|unserem|unserer)\\s+)?('+UEBUNG.orte+')(?![a-zäöüß])','g');
  const orte=einmalig([...t.matchAll(re)].map(m=>m[1]).map(w=>w.replace(/(^|-)([a-zäöü])/g,(a,x,y)=>x+y.toUpperCase())));
  if(!orte.length)return null;
  return orte.length>1?{frage:orte,warum:'Du hast mehrere Orte genannt. Welcher soll ins Video?'}:{wert:orte[0]};
}
function findeEnde(t){
  const da=[];
  for(const teil of teile(t))for(const [satz,muster] of UEBUNG.besonderes)if(such(muster,teil)&&!such('\\b(nicht|ned|kein|keine|leider|weniger)\\b',teil))da.push(satz);
  return da.length?{wert:da[0]}:null;
}
function verstehe(roh,jetzt=new Date()){
  const t=String(roh||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!t)return {leer:true,werte:{}};
  const istUebung=such(UEBUNG.signale,t);
  /* Ohne Übungswort und mit klaren Zeichen für etwas anderes bauen wir nichts */
  let fremd=null;
  if(!istUebung)for(const [name,muster] of UEBUNG.fremd)if(such(muster,t)){fremd=name;break}
  if(istUebung&&such('alarmiert|ausgerückt',t)&&!such('einsatzübung|alarmübung',t))fremd='einem Einsatz';
  const werte={was:findeThema(t),anzahl:findeAnzahl(t),mit:findePartner(t),wann:findeWann(t,jetzt),ort:findeOrt(t),ende:findeEnde(t)};
  /* Jugend und Kinder: nur zählen, wenn sie nicht ausgeschlossen sind („ohne die Jugend“) */
  return {fremd,istUebung,wir:such(UEBUNG.wirWoerter,t),kinder:teile(t).some(x=>such('jugend|\\bkinder|löschzwerge|nachwuchs',x)&&!such('\\b(ohne|kein|keine)\\b',x)),werte};
}
