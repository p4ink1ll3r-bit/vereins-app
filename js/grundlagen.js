const $=id=>document.getElementById(id);
const cv=$('cv'),mainCtx=cv.getContext('2d');let W=720,H=1280;let ctx=mainCtx,mini=false;
const COLORS=[['Rot','#c8102e'],['Blau','#1f4fa3'],['Grün','#1e7d4f'],['Gelb','#f2b705'],['Orange','#e3591b'],['Weinrot','#7a1f3d'],['Türkis','#0f7c86'],['Schwarz','#1d1d1f']];
const I=(kick,head,d=2.2)=>({k:'intro',d,kick,head});
const O=(big,sub)=>({k:'outro',d:2.6,big,sub});
const N=(title,rows,d=3.4)=>({k:'info',d,title,rows});
const upcoming=()=>myEvents.filter(e=>daysTo(e.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
const terminDef=i=>()=>{const u=upcoming();if(u.length)return u[i]?dfmt(u[i].date,{weekday:'short',day:'numeric',month:'short'})+': '+u[i].title:'';return ['Sa., 5. Dez.: Christbaumfeier','Fr., 9. Jan.: Jahreshauptversammlung','Sa., 17. Jan.: Winterübung'][i]};
const termRows=f=>[f.t1,f.t2,f.t3].map(x=>String(x||'').trim()).filter(Boolean).map(x=>{const i=x.indexOf(':');return i>0?[x.slice(0,i).trim(),x.slice(i+1).trim()]:['',x]});
const C=(num,title)=>({k:'count',d:2.6,num,title});
const rep=(v,n)=>Array(n).fill(v);
/* Jedes Layout hat feste Vorgaben: slots = Anzahl Medien + Länge je Medium (Sekunden), trans = Übergang.
   Wörter mit * gelten in der Demo als unsicher erkannt. */
const TPL=[
  {id:'fest',name:'Fest ankündigen',slots:[2.4,2.4,2,2,2,2,2.4,2.4],trans:'zoom',tags:['Datum und Ort'],
   say:'Servus *mitanant*! Am Samstag feiern wir unser Sommerfest. Kommt vorbei, wir freuen uns auf euch!',
   fields:[{k:'title',l:'Was wird gefeiert?',v:'Sommerfest'},{k:'date',l:'Wann?',v:'Samstag, 19. Juni · ab 14 Uhr'},{k:'place',l:'Wo?',v:'Am Feuerwehrhaus'}],
   seq:(f,M)=>[I('Wir laden ein',f.title),...M(i=>i===0?f.title:i===1?f.date:null),N(f.title,[['Wann',f.date],['Wo',f.place]]),O('Wir sehen uns!')]},
  {id:'countdown',name:'Countdown',slots:rep(1.5,6),trans:'zoom',tags:['Noch X Tage','Kurz und knackig'],
   say:'Nur noch *siem* Tage, dann geht es los!',
   fields:[{k:'days',l:'Noch wie viele Tage?',v:'7'},{k:'title',l:'Bis zu welchem Fest?',v:'Sommerfest'},{k:'date',l:'Wann genau?',v:'Samstag, 19. Juni · ab 14 Uhr'}],
   seq:(f,M)=>[C(f.days,f.title),...M(()=>null),N(f.title,[['Wann',f.date]]),O('Wir sehen uns!')]},
  {id:'rueck',name:'Rückblick',slots:rep(3,10),trans:'fade',tags:['Ruhig'],
   say:'Danke an alle Helfer und Gäste. Es war ein *subba* Fest!',
   fields:[{k:'sub',l:'Welche Veranstaltung?',v:'Sommerfest 2026'},{k:'title',l:'Dein Dankeschön',v:'Danke für ein tolles Fest!'}],
   seq:(f,M)=>[I('Rückblick',f.sub),...M(i=>i===0?f.sub:null),O(f.title)]},
  {id:'highlights',name:'Highlights',slots:[.6,.6,.6,.6,.9,.6,.6,.6,.6,.9,.6,.6,1.2],trans:'flash',tags:['Superschnell'],
   say:'Was für ein Jahr! Danke an alle, die *dabei* waren.',
   fields:[{k:'title',l:'Überschrift',v:'Unser Jahr 2026'}],
   seq:(f,M)=>[I('Highlights',f.title,1.6),...M(()=>null),O('Danke für ein starkes Jahr')]},
  {id:'uebung',name:'Übung / Training',slots:[1.2,1.2,.8,.8,1.2,.8,.8,1.6,1.2,1.2],trans:'cut',tags:['Schnell','Textband'],
   say:'Heute üben wir den Ernstfall. Jeder *Handgriff* muss sitzen.',
   fields:[{k:'title',l:'Was war los?',v:'Herbstübung'},{k:'place',l:'Wo?',v:'Ortsmitte'},{k:'wann',l:'Wann? (freiwillig)',v:''},{k:'anzahl',l:'Wie viele waren dabei? (freiwillig)',v:''},{k:'mit',l:'Mit wem? (freiwillig)',v:''},{k:'ende',l:'Satz am Schluss (freiwillig)',v:''}],
   seq:(f,M)=>{const kopf=f.title+(f.place?' · '+f.place:''),wer=[f.anzahl?f.anzahl+' dabei':'',f.mit].filter(Boolean).join(' · ');
     /* Sind Angaben zu den Leuten da, steht nicht auf jedem Bild dasselbe */
     return [I('Übung',f.title),...M(i=>wer?(i===0?kopf:i===2?wer:null):kopf),O(f.ende||'Folgt uns für mehr')]}},
  {id:'mitglieder',name:'Mitglieder gesucht',slots:rep(2.2,9),trans:'slide',tags:['Frage als Einstieg'],
   say:'Servus! Wir suchen *Verstärkung*. Komm einfach mal am Freitag vorbei.',
   fields:[{k:'q',l:'Deine Frage zum Einstieg',v:'Lust auf was Sinnvolles?'},{k:'reasons',l:'Gründe (mit Komma trennen)',v:'Kameradschaft, Technik, Zusammenhalt'},{k:'contact',l:'Wie kommt man dazu?',v:'Komm vorbei: freitags um 19 Uhr'}],
   seq:(f,M)=>{const r=String(f.reasons).split(',').map(s=>s.trim()).filter(Boolean);return [I('Wir suchen dich',f.q),...M(i=>r.length?r[i%r.length]:null),O('Werde ein Teil von uns',f.contact)]}},
  {id:'vorstellung',name:'Vorstellung',slots:[2.6,2,2,2,2,2.6],trans:'zoom',tags:['Fahrzeug, Team, Vorstand'],
   say:'Das ist unser neues *HLF*. Damit sind wir für jeden Einsatz gerüstet.',
   fields:[{k:'what',l:'Das ist …',v:'unser neues Fahrzeug'},{k:'info',l:'Ein Satz dazu',v:'HLF 20 · im Dienst seit 2026'}],
   seq:(f,M)=>[I('Das ist',f.what),...M(i=>i===0?f.info:null),O('Folgt uns für mehr')]},
  {id:'ausruestung',name:'Ausrüstung erklärt',slots:rep(2.6,8),trans:'slide',tags:['Ein Gerät pro Bild','Mit Beschriftung'],
   say:'Heute zeigen wir euch, was alles in unserem *HLF* steckt.',
   fields:[{k:'title',l:'Überschrift',v:'Was steckt im HLF?'},{k:'items',l:'Geräte (mit Komma trennen, in der Reihenfolge der Bilder)',v:'Wärmebildkamera, Spreizer, Schere, Sprungpolster'},{k:'close',l:'Abschluss',v:'Noch Fragen? Ab in die Kommentare!'}],
   seq:(f,M)=>{const it=String(f.items).split(',').map(x=>x.trim()).filter(Boolean);return [I('Ausrüstung erklärt',f.title),...M(i=>it[i]||null).map((x,i)=>{if(it[i])x.count=`${i+1} / ${it.length}`;return x}),O(f.close)]}},
  {id:'mythos',name:'Mythos oder Fakt',slots:[2.4,2.4,2.4],trans:'zoom',tags:['Frage, dann Auflösung','Tipps'],
   say:'Fettbrand mit Wasser löschen? Auf *keinen* Fall! Deckel drauf und Herd aus.',
   fields:[{k:'claim',l:'Die Behauptung',v:'Fettbrand mit Wasser löschen?'},{k:'verdict',l:'Richtig oder falsch?',v:'Falsch'},{k:'explain',l:'Die Erklärung',v:'Deckel drauf, Herd aus!'}],
   seq:(f,M)=>[{k:'claim',d:2.8,text:f.claim},{k:'verdict',d:1.6,v:f.verdict},...M(i=>i===0?f.explain:null),O('Folgt uns für mehr Tipps')]},
  {id:'zahlen',name:'Wusstest du?',slots:[2.8,2.8,2.8,2],trans:'fade',tags:['Große Zahlen','Jahresbilanz'],
   say:'Wusstest du, dass bei uns alles *ehrenamtlich* läuft?',
   fields:[{k:'title',l:'Überschrift',v:'Unsere Feuerwehr in Zahlen'},{k:'s1',l:'Zahl 1 (erst die Zahl, dann der Text)',v:'34 Einsätze im Jahr 2026'},{k:'s2',l:'Zahl 2',v:'2.100 Stunden Ehrenamt'},{k:'s3',l:'Zahl 3',v:'0 € Gehalt, alles freiwillig'}],
   seq:(f,M)=>{const st=[f.s1,f.s2,f.s3].map(splitStat);return [I('Wusstest du?',f.title),...M(()=>null).map((x,i)=>{if(st[i]&&st[i].num)x.stat=st[i];return x}),O('Danke an alle Ehrenamtlichen')]}},
  {id:'ehrung',name:'Ehrungen & Jubiläen',slots:rep(3,5),trans:'fade',tags:['Würdevoll','Für Jubilare'],
   say:'Herzlichen Glückwunsch zu fünfundzwanzig Jahren im *aktiven* Dienst.',
   fields:[{k:'name',l:'Wer wird geehrt?',v:'Josef Huber'},{k:'what',l:'Wofür?',v:'25 Jahre aktiver Dienst'},{k:'thanks',l:'Dein Dankeschön',v:'Danke für deinen Einsatz!'}],
   seq:(f,M)=>[{k:'honor',d:3.2,name:f.name,what:f.what},...M(i=>i===0?f.what:null),O(f.thanks)]},
  {id:'einsatz',name:'Einsatzbericht',slots:rep(2.8,5),trans:'fade',tags:['Sachlich','Mit Sicherheits-Check'],check:true,
   say:'Wir wurden zu einem *umgestürzten* Baum alarmiert. Die Straße ist wieder frei.',
   fields:[{k:'what',l:'Was war los?',v:'Baum auf Fahrbahn'},{k:'when',l:'Wann?',v:()=>new Date().toLocaleDateString('de-DE',{day:'numeric',month:'long'})+' · '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr'},{k:'where',l:'Wo? (nur Ort oder Straße, keine Hausnummer)',v:'Musterdorf, Hauptstraße'},{k:'forces',l:'Wer war im Einsatz?',v:'12 Einsatzkräfte, 2 Fahrzeuge'}],
   seq:(f,M)=>[{k:'alarm',d:2.8,what:f.what,when:f.when},...M(()=>null),N('Einsatz',[['Was',f.what],['Wann',f.when],['Wo',f.where],['Im Einsatz',f.forces]],4.6),O('Danke an alle Einsatzkräfte')]},
  {id:'neu',name:'Neu im Team',slots:rep(2.6,4),trans:'zoom',tags:['Neues Mitglied vorstellen'],
   say:'Servus, ich bin die Anna und seit *heuer* bei der Feuerwehr.',
   fields:[{k:'name',l:'Wer ist neu?',v:'Anna Maier'},{k:'role',l:'Was macht sie oder er?',v:'Neu in der aktiven Mannschaft'},{k:'quote',l:'Warum bist du dabei? (ein Satz)',v:'Ich will helfen, wenn es drauf ankommt.'}],
   seq:(f,M)=>[I('Neu im Team',f.name),...M(i=>i===0?f.role:i===1&&String(f.quote||'').trim()?'„'+String(f.quote).trim()+'“':null),O('Herzlich willkommen!',f.name)]},
  {id:'termine',name:'Termine',slots:rep(2.4,4),trans:'slide',tags:['Eure nächsten Termine'],dyn:true,
   say:'Merkt euch die Termine vor, wir freuen uns auf *enk*.',
   fields:[{k:'title',l:'Überschrift',v:()=>upcoming().length?'Termine im '+dfmt(upcoming()[0].date,{month:'long'}):'Unsere nächsten Termine'},{k:'t1',l:'Termin 1 (Datum: Was)',v:terminDef(0)},{k:'t2',l:'Termin 2',v:terminDef(1)},{k:'t3',l:'Termin 3',v:terminDef(2)}],
   seq:(f,M)=>[I('Nicht verpassen',f.title),...M(()=>null),N(f.title,termRows(f),4.6),O('Wir freuen uns auf euch!')]},
  {id:'foto',name:'Fotostrecke',slots:rep(2.2,15),trans:'fade',tags:['Nur Bilder','Passt immer'],
   say:'Ein paar Eindrücke von unserem *Maibaumaufstellen*.',
   fields:[{k:'sub',l:'Welche Veranstaltung?',v:'Maibaumaufstellen 2026'},{k:'title',l:'Überschrift',v:'Impressionen'}],
   seq:(f,M)=>[I(f.sub,f.title),...M(()=>null),O('Danke fürs Anschauen')]}
];
const ORDER=['fest','countdown','termine','rueck','einsatz','uebung','mitglieder','neu','ehrung','vorstellung','ausruestung','mythos','zahlen','highlights','foto'];
TPL.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
const CAT={fest:'fest',countdown:'fest',termine:'fest',rueck:'fest',foto:'fest',highlights:'fest',einsatz:'dienst',uebung:'dienst',ausruestung:'dienst',vorstellung:'dienst',mitglieder:'leute',neu:'leute',ehrung:'leute',mythos:'wissen',zahlen:'wissen'};
function splitStat(x){const t=String(x||'').trim(),m=t.match(/^([\d.,]+\s*€?|\S+)\s+(.*)$/);return m?{num:m[1].trim(),label:m[2]}:{num:t,label:''}}
const TRANS={zoom:'Zoom-Übergänge',fade:'Überblendungen',flash:'Blitz-Schnitte',cut:'Harte Schnitte',slide:'Wisch-Übergänge'};
const DEFAULT_CLUB={name:'Freiwillige Feuerwehr Musterdorf',color:'#c8102e',insta:'@ff_musterdorf',design:'kraeftig'};
const S={edited:{},club:null,tpl:null,media:[],fields:{},sound:true,started:0,tempo:1,intro:true,outro:true,sel:0,preset:false,
  design:null,farbe:null,farbe2:null,trans:'vorlage',logoAnim:false,look:'natur',auto:true,fx:'none',duck:true,voice:null,fmt:'reel',
  subs:{on:false,words:null,look:'verein',style:'spoken',font:0,upper:true,color:'#ffffff',hl:'club',box:true,anim:'pop',glow:null,size:1,wpl:3,hlMode:'word',punct:'qe',shadow:true,keySize:1.25,off:0,x:.5,y:.48,bar:false,barPos:'top',zoomStart:false,loop:false}};
try{S.club=JSON.parse(localStorage.getItem('vr-club'))}catch(e){}
const hadClub=!!S.club;if(!S.club)S.club={...DEFAULT_CLUB};

const lum=h=>{const n=parseInt(h.slice(1),16);return .2126*(n>>16)/255+.7152*(n>>8&255)/255+.0722*(n&255)/255};
/* Kontrast zweier Farben (1 = gleich, 21 = Schwarz auf Weiß) */
const hell0=h=>{const n=parseInt(h.slice(1),16),k=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*k(n>>16)+.7152*k(n>>8&255)+.0722*k(n&255)};
const kontrast=(a,b)=>{const x=hell0(a),y=hell0(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const ink=c=>kontrast(c,'#ffffff')>=3?'#fff':'#14171a';
const initials=n=>String(n).split(/\s+/).filter(w=>/^[A-ZÄÖÜ]/.test(w)).slice(0,3).map(w=>w[0]).join('')||'V';
const cl=x=>Math.max(0,Math.min(1,x)),eo=t=>1-(1-t)**3,pop=t=>{const c=1.7;return t<=0?0:1+(c+1)*(t-1)**3+c*(t-1)**2};
const sec=x=>x.toFixed(1).replace('.',',')+' s';
const T=()=>TPL.find(t=>t.id===S.tpl);
function applyColor(){const r=document.documentElement.style;r.setProperty('--c',S.club.color);r.setProperty('--ci',ink(S.club.color))}
function localStore(){try{return !!localStorage.getItem('vr-club')}catch(e){return false}}
function ensureFields(id){const t=TPL.find(x=>x.id===id);if(!S.fields[id])S.fields[id]=Object.fromEntries(t.fields.map(f=>[f.k,typeof f.v==='function'?f.v():f.v]))}

