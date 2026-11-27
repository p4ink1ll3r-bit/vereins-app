/* ---------- Eigenen Termin eintragen ---------- */
/* Nur Feste sind für andere gedacht und erscheinen auch bei „Feste“; Übungen und Versammlungen bleiben auf der Startseite. */
const istFest=e=>!e.art||e.art==='fest'; /* früher eingetragene Termine ohne Art waren Feste */
const ART_TEXT={fest:['Erscheint auch bei „Feste“.','z. B. Sommerfest'],uebung:['Steht nur auf eurer Startseite.','z. B. Atemschutzübung'],treffen:['Steht nur auf eurer Startseite.','z. B. Jahreshauptversammlung']};
let neueArt='fest';
function waehleArt(a){
  neueArt=a;
  for(const b of $('aArt').children){const an=b.dataset.art===a;b.classList.toggle('on',an);b.setAttribute('aria-pressed',an)}
  $('aArtHinweis').textContent=ART_TEXT[a][0];$('aT').placeholder=ART_TEXT[a][1];
}
$('aArt').addEventListener('click',e=>{const b=e.target.closest('[data-art]');if(b)waehleArt(b.dataset.art)});
function openAdd(){$('addForm').hidden=false;$('addDone').hidden=true;$('aErr').hidden=true;['aT','aD','aZ','aO'].forEach(i=>$(i).value='');waehleArt('fest');$('addSheet').hidden=false}
$('addEv').onclick=openAdd;
$('aCancel').onclick=()=>{$('addSheet').hidden=true};
$('aSave').onclick=()=>{
  const title=$('aT').value.trim(),date=$('aD').value;
  if(!title||!date){$('aErr').hidden=false;return}$('aErr').hidden=true;
  const e={title,date,time:$('aZ').value.trim(),place:$('aO').value.trim(),art:neueArt};myEvents.push(e);saveMy();
  $('addForm').hidden=true;$('addDone').hidden=false;
  const d=daysTo(date),fest=istFest(e);
  $('addDoneT').textContent=!fest?`„${title}“ steht jetzt auf eurer Startseite.`
    :`„${title}“ ist eingetragen und erscheint auch bei den Festen. `+(d>14?`${Math.min(d-1,7)>0?'Eine Woche vorher':'Kurz vorher'} erinnern wir euch ans Countdown-Video, danach an den Rückblick.`:'Wir erinnern euch ans Countdown-Video und danach an den Rückblick.');
  $('aAnn').hidden=!fest;$('aLater').textContent=fest?'Später':'Fertig';
  $('aKal').onclick=()=>inKalender({...e,club:S.club.name});
  $('aAnn').onclick=()=>{$('addSheet').hidden=true;presetTpl('fest',{title,date:dfmt(date,{weekday:'long',day:'numeric',month:'long'})+(e.time?' · '+e.time:''),place:e.place});lastCreate='media'};
  renderFeste();if(view==='start')renderStart();
};
$('aLater').onclick=()=>{$('addSheet').hidden=true};
