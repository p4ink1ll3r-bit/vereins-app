/* ---------- Feste in der Nähe (Beispieldaten) ---------- */
const EVENTS=[
  {d:'2026-12-05',time:'ab 15 Uhr',title:'Christkindlmarkt',club:'Freiwillige Feuerwehr Musterdorf',place:'Feuerwehrhaus Musterdorf',km:1,desc:'Glühwein, Bratwurst und Basteleien der Jugendfeuerwehr. Der Erlös geht an die Jugendarbeit.'},
  {d:'2026-12-06',time:'17 Uhr',title:'Nikolausfeier',club:'Trachtenverein Edelweiß',place:'Pfarrsaal Bergham',km:7,desc:'Der Nikolaus kommt mit Knecht Ruprecht. Für Kinder gibt es kleine Geschenke.'},
  {d:'2026-12-12',time:'ab 16 Uhr',title:'Glühweinfest',club:'Schützenverein Hubertus',place:'Schützenheim Oberau',km:12,desc:'Gemütlicher Abend am Feuerkorb, mit Lichtpunktschießen für Kinder.'},
  {d:'2027-01-09',time:'19 Uhr',title:'Christbaumversteigerung',club:'Burschenverein Talheim',place:'Gasthaus zur Post, Talheim',km:18,desc:'Die traditionelle Versteigerung mit Blasmusik. Einlass ab 18 Uhr.'},
  {d:'2027-01-17',time:'10 Uhr',title:'Eisstockturnier',club:'Eisstockclub Bergblick',place:'Eisplatz am Weiher, Bergblick',km:22,desc:'Turnier für Vereins- und Hobbymannschaften. Anmeldung vor Ort bis 9:30 Uhr.'},
  {d:'2027-01-23',time:'20 Uhr',title:'Feuerwehrball',club:'Freiwillige Feuerwehr Talheim',place:'Mehrzweckhalle Talheim',km:31,desc:'Ball mit Liveband und Tombola.'},
  {d:'2027-02-06',time:'20 Uhr',title:'Faschingsball',club:'SV Oberau',place:'Sportheim Oberau',km:41,desc:'Kostümprämierung um 23 Uhr.'}
];
const HOME=[49.08,12.88];
EVENTS.forEach((e,i)=>{const a=i*2.2+.6;e.lat=HOME[0]+e.km*Math.cos(a)/111;e.lon=HOME[1]+e.km*Math.sin(a)/(111*Math.cos(HOME[0]*Math.PI/180))});
/* Postleitzahlen (ungefähre Ortsmitte) – im Prototyp nur eine Auswahl aus Ostbayern und großen Städten */
const PLZ={'94234':['Viechtach',49.08,12.88],'94209':['Regen',48.97,13.13],'94227':['Zwiesel',49.02,13.23],'94249':['Bodenmais',49.07,13.10],'94244':['Teisnach',49.04,12.99],'94253':['Bischofsmais',48.92,13.08],'94239':['Ruhmannsfelden',48.98,12.98],'94262':['Kollnburg',49.05,12.86],'94265':['Patersdorf',49.02,12.98],'93444':['Bad Kötzting',49.18,12.86],'93413':['Cham',49.22,12.66],'93437':['Furth im Wald',49.31,12.84],'94469':['Deggendorf',48.84,12.96],'94315':['Straubing',48.88,12.57],'94481':['Grafenau',48.86,13.40],'94032':['Passau',48.57,13.43],'94078':['Freyung',48.81,13.55],'93047':['Regensburg',49.02,12.10],'84028':['Landshut',48.54,12.15],'80331':['München',48.14,11.58],'90402':['Nürnberg',49.45,11.08]};
let loc=null;try{loc=JSON.parse(localStorage.getItem('vr-loc'))}catch(e){}
const saveLoc=()=>{try{localStorage.setItem('vr-loc',JSON.stringify(loc))}catch(e){}};
function distKm(a,b,c,d){const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 6371*2*Math.asin(Math.sqrt(x))}
const evKm=e=>e.own||!loc?0:Math.round(distKm(loc.lat,loc.lon,e.lat,e.lon));
function openLoc(){$('gpsMsg').hidden=$('plzMsg').hidden=true;$('plzIn').value=loc&&loc.plz||'';$('locSheet').hidden=false}
function setLoc(l){loc=l;saveLoc();$('locSheet').hidden=true;renderFeste()}
$('locBtn').onclick=openLoc;
/* Wer ohne Standort schließt, bleibt bei den Festen und sieht alle; „Standort wählen“ steht oben */
let locSpaeter=false;
$('locCancel').onclick=()=>{$('locSheet').hidden=true;locSpaeter=true};
$('plzGo').onclick=()=>{
  const p=$('plzIn').value.trim();
  if(!/^\d{5}$/.test(p)){$('plzMsg').textContent='Bitte eine fünfstellige Postleitzahl eintragen.';$('plzMsg').hidden=false;return}
  const h=PLZ[p];
  if(!h){$('plzMsg').textContent='Diese Postleitzahl kennt der Prototyp noch nicht. Probier z. B. 94234 (Viechtach), 94209 (Regen) oder 94469 (Deggendorf). In der echten App funktioniert jede PLZ.';$('plzMsg').hidden=false;return}
  setLoc({name:h[0],plz:p,lat:h[1],lon:h[2]});
};
$('plzIn').onkeydown=e=>{if(e.key==='Enter')$('plzGo').click()};
$('gpsBtn').onclick=()=>{
  const m=$('gpsMsg');m.hidden=false;m.textContent='Standort wird abgefragt …';
  const fail=()=>{m.textContent='Der Standort konnte nicht abgefragt werden. Im Prototyp blockiert die Vorschau das oft. Gib einfach eure Postleitzahl ein.'};
  if(!navigator.geolocation){fail();return}
  try{navigator.geolocation.getCurrentPosition(p=>{const {latitude:la,longitude:lo}=p.coords;let best=null,bd=1e9;for(const [k,v] of Object.entries(PLZ)){const d=distKm(la,lo,v[1],v[2]);if(d<bd){bd=d;best=v}}
    setLoc({name:bd<15&&best?'bei '+best[0]:'Mein Standort',lat:la,lon:lo})},fail,{timeout:8000,maximumAge:600000})}catch(e){fail()}
};
let radius=25,onlySaved=false,savedEv=new Set(),curEv=null;
try{savedEv=new Set(JSON.parse(localStorage.getItem('vr-saved')||'[]'))}catch(e){}
const dfmt=(d,o)=>new Date(d+'T12:00:00').toLocaleDateString('de-DE',o);
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.6-4.6-9.5-9.4C1.2 7.7 3.3 4.4 6.7 4.4c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.4 0 5.5 3.3 4.2 6.7-1.9 4.8-9.5 9.4-9.5 9.4z"/></svg>';
const evId=e=>e.d+e.title;
function toggleSave(e){const id=evId(e);savedEv.has(id)?savedEv.delete(id):savedEv.add(id);try{localStorage.setItem('vr-saved',JSON.stringify([...savedEv]))}catch(err){}}
function renderFeste(){
  $('locName').textContent=loc?(loc.plz?loc.plz+' '+loc.name:loc.name):'Standort wählen';
  if(!loc&&!locSpaeter&&view==='feste'&&$('locSheet').hidden){openLoc()}
  $('rVal').textContent=radius+' km';$('rIn').value=radius;
  $('rIn').style.setProperty('--p',((radius-5)/95*100)+'%');
  $('onlySaved').classList.toggle('on',onlySaved);$('onlySaved').setAttribute('aria-pressed',onlySaved);
  $('savedCnt').textContent=savedEv.size?` (${savedEv.size})`:'';
  const own=myEvents.filter(e=>istFest(e)&&daysTo(e.date)>=-1).map(e=>({own:true,ref:e,d:e.date,time:e.time||'',title:e.title,club:S.club.name+' (euer Verein)',place:e.place||'Ort folgt',km:0,desc:'Euer eigener Termin. Nur ihr könnt ihn ändern.'}));
  const list=[...own,...EVENTS].sort((a,b)=>a.d.localeCompare(b.d)).map(e=>({...e,km:evKm(e)})).filter(e=>onlySaved?savedEv.has(evId(e)):(e.own||!loc||e.km<=radius)),box=$('evList');box.innerHTML='';
  $('evCount').textContent=onlySaved?`${list.length} gemerkt`:!loc?'Wähl oben euren Standort, dann zeigen wir die Feste in eurer Nähe.':`${list.length} ${list.length===1?'Fest':'Feste'} im Umkreis von ${radius} km um ${loc.plz?loc.name:'euren Standort'}`;
  if(!list.length){const p=document.createElement('p');p.className='empty';p.textContent=onlySaved?'Du hast dir noch kein Fest gemerkt. Tipp auf das Herz neben einem Fest.':'In diesem Umkreis ist gerade nichts eingetragen. Zieh den Regler weiter nach rechts.';box.append(p);return}
  list.forEach(e=>{
    const card=document.createElement('div');card.className='ev';
    card.innerHTML='<button class="evm"><div class="date"><b></b><small></small></div><div><h3></h3><p class="c"></p><p class="w"></p></div></button><button class="heart">'+HEART+'</button>';
    card.querySelector('b').textContent=dfmt(e.d,{day:'numeric'});
    card.querySelector('small').textContent=dfmt(e.d,{weekday:'short'})+' · '+dfmt(e.d,{month:'short'});
    card.querySelector('h3').textContent=e.title;card.querySelector('.c').textContent=e.club;
    const w=card.querySelector('.w');w.textContent=e.place+' · ';
    const k=document.createElement('span');k.className='km';k.textContent=e.own?'euer Termin':loc?e.km+' km':'';w.append(k);
    const h=card.querySelector('.heart'),on=savedEv.has(evId(e));
    h.classList.toggle('on',on);h.setAttribute('aria-pressed',on);h.setAttribute('aria-label',(on?'Nicht mehr merken: ':'Merken: ')+e.title);
    h.onclick=()=>{toggleSave(e);h.classList.add('pulse');renderFeste()};
    card.querySelector('.evm').onclick=()=>openEv(e);box.append(card);
  });
}
$('rIn').oninput=e=>{radius=+e.target.value;onlySaved=false;renderFeste()};
$('onlySaved').onclick=()=>{onlySaved=!onlySaved;renderFeste()};
function setEvSave(){const on=savedEv.has(evId(curEv));$('evSave').innerHTML=HEART+(on?' Gemerkt':' Merken');$('evSave').classList.toggle('saved',on)}
function openEv(e){
  curEv=e;$('evT').textContent=e.title;$('evC').textContent=e.club;
  const kv=$('evKv');kv.innerHTML='';
  [['Wann',dfmt(e.d,{weekday:'long',day:'numeric',month:'long'})+', '+e.time],['Wo',e.place],...(e.own||e.intern||!loc?[]:[['Entfernung',e.km+' km']])].forEach(([a,b])=>{const dt=document.createElement('dt');dt.textContent=a;const dd=document.createElement('dd');dd.textContent=b;kv.append(dt,dd)});
  $('evD').textContent=e.desc;setEvSave();$('evSave').hidden=!!(e.own||e.intern);$('evDel').hidden=!e.own;$('evVid').hidden=!(e.own&&istFest(e.ref));$('evSheet').hidden=false;
}
$('evClose').onclick=()=>{$('evSheet').hidden=true};
$('evSave').onclick=()=>{toggleSave(curEv);setEvSave();renderFeste()};
$('evDel').onclick=()=>{myEvents=myEvents.filter(x=>x!==curEv.ref);saveMy();$('evSheet').hidden=true;renderFeste();if(view==='start')renderStart()};
$('evVid').onclick=()=>{const e=curEv.ref,d=daysTo(e.date),when=dfmt(e.date,{weekday:'long',day:'numeric',month:'long'})+(e.time?' · '+e.time:'');$('evSheet').hidden=true;
  if(d<0)presetTpl('rueck',{sub:e.title,title:'Danke an alle Helfer und Gäste!'});
  else if(d<=14&&d>=1)presetTpl('countdown',{days:String(d),title:e.title,date:when});
  else presetTpl('fest',{title:e.title,date:when,place:e.place||''});lastCreate='media'};


