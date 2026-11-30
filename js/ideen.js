/* ---------- Ideen und Erinnerungen ---------- */
let myEvents=[];try{myEvents=JSON.parse(localStorage.getItem('vr-my')||'[]')}catch(e){}
const saveMy=()=>{try{localStorage.setItem('vr-my',JSON.stringify(myEvents))}catch(e){}};
const daysTo=d=>{const n=new Date();n.setHours(12,0,0,0);return Math.round((new Date(d+'T12:00:00')-n)/864e5)};
function presetTpl(id,vals){S.tpl=id;delete S.fields[id];ensureFields(id);Object.assign(S.fields[id],vals);S.edited[id]=true;S.preset=true;S.express=false;if(!S.started)S.started=Date.now();show('media')}
function ideas(){
  const out=[],mo=new Date().getMonth(),day=new Date().getDate();
  myEvents.filter(istFest).forEach(e=>{
    const d=daysTo(e.date),when=dfmt(e.date,{weekday:'long',day:'numeric',month:'long'})+(e.time?' · '+e.time:'');
    if(d>=1&&d<=14)out.push({t:`Noch ${d} ${d===1?'Tag':'Tage'} bis „${e.title}“`,s:'Countdown-Video machen',go:()=>presetTpl('countdown',{days:String(d),title:e.title,date:when})});
    else if(d>14&&d<=60)out.push({t:`„${e.title}“ am ${dfmt(e.date,{day:'numeric',month:'long'})}`,s:'Jetzt ankündigen',go:()=>presetTpl('fest',{title:e.title,date:when,place:e.place||''})});
    else if(d<=0&&d>=-3)out.push({t:`Wie war „${e.title}“?`,s:'Rückblick mit den Fotos machen',go:()=>presetTpl('rueck',{sub:e.title,title:'Danke an alle Helfer und Gäste!'})});
  });
  const tip=(t,claim,explain)=>({t,s:'Brandschutz-Tipp als „Mythos oder Fakt“',go:()=>presetTpl('mythos',{claim,verdict:'Falsch',explain})});
  if(mo===11&&day>=20)out.push(tip('Silvester steht vor der Tür','Blindgänger einfach nochmal anzünden?','Niemals! Liegen lassen und mit Wasser übergießen.'));
  else if(mo===10||mo===11)out.push(tip('Advent: Tipp zum Adventskranz','Adventskranz kurz unbeaufsichtigt brennen lassen?','Kerzen immer auspusten, wenn ihr den Raum verlasst!'));
  else if(mo===0)out.push({t:'Neues Jahr: zeigt eure Bilanz',s:'„Wusstest du?“ mit euren Zahlen',go:()=>presetTpl('zahlen',{})});
  else if(mo>=4&&mo<=7)out.push(tip('Grillsaison: Tipp zum Grillen','Spiritus ins Feuer, damit es schneller geht?','Lebensgefahr! Nur feste Grillanzünder verwenden.'));
  else out.push(tip('Rauchmelder schon getestet?','Rauchmelder piept nicht, also ist alles okay?','Einmal im Monat den Testknopf drücken!'));
  if(!myEvents.some(e=>istFest(e)&&daysTo(e.date)>=-3))out.push({t:'Tragt euer nächstes Fest ein',s:'Dann erinnern wir euch rechtzeitig',go:()=>openAdd()});
  return out.slice(0,3);
}
function renderIdeas(){
  const box=$('ideas');box.innerHTML='';
  const pi=$('presetInfo');pi.hidden=!(S.preset&&S.tpl);if(S.preset&&S.tpl)pi.textContent=S.media.length?`Vorlage „${T().name}“ ist schon gewählt. Du kannst noch Fotos dazunehmen oder gleich weiter.`:`Vorlage „${T().name}“ ist schon gewählt. Jetzt nur noch Fotos und Videos auswählen.`;
  if(S.media.length||(S.preset&&S.tpl)){box.hidden=true;return}
  box.hidden=false;const h=document.createElement('h3');h.textContent='Ideen für euch';h.style.marginTop='4px';box.append(h);
  const IC={cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',fire:'<path d="M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-3-1-6-4-9 0 4-4 7-4 13 0 4 3 7 7 7z"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'};
  ideas().forEach(i=>{const k=/Brandschutz/.test(i.s)?'fire':/erinnern/.test(i.s)?'plus':/Zahlen|Bilanz/.test(i.s)?'chart':'cal';
    const b=document.createElement('button');b.className='idea';b.innerHTML='<em class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg></em><span><b></b><small></small></span><i aria-hidden="true">›</i>';
    b.querySelector('b').textContent=i.t;b.querySelector('small').textContent=i.s;b.onclick=i.go;box.append(b)});
}
function renderIdeasAll(){renderIdeas();renderHist()}
/* „Schnell fertig“ ist vorerst ausgeblendet; der Code bleibt, bis das entschieden ist */
function renderXcard(){$('xcard').hidden=true;renderAssi()}

