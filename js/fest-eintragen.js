/* ---------- Eigenes Fest eintragen ---------- */
function openAdd(){$('addForm').hidden=false;$('addDone').hidden=true;['aT','aD','aZ','aO'].forEach(i=>$(i).value='');$('addSheet').hidden=false;setTimeout(()=>$('aT').focus(),50)}
$('addEv').onclick=openAdd;
$('aCancel').onclick=()=>{$('addSheet').hidden=true};
$('aSave').onclick=()=>{
  const title=$('aT').value.trim(),date=$('aD').value;
  if(!title||!date){$('aErr').hidden=false;return}$('aErr').hidden=true;
  const e={title,date,time:$('aZ').value.trim(),place:$('aO').value.trim()};myEvents.push(e);saveMy();
  $('addForm').hidden=true;$('addDone').hidden=false;
  const d=daysTo(date);$('addDoneT').textContent=`„${title}“ ist eingetragen und erscheint bei den Festen. `+(d>14?`${Math.min(d-1,7)>0?'Eine Woche vorher':'Kurz vorher'} erinnern wir euch ans Countdown-Video, danach an den Rückblick.`:'Wir erinnern euch ans Countdown-Video und danach an den Rückblick.');
  $('aAnn').onclick=()=>{$('addSheet').hidden=true;presetTpl('fest',{title,date:dfmt(date,{weekday:'long',day:'numeric',month:'long'})+(e.time?' · '+e.time:''),place:e.place});lastCreate='media'};
  renderFeste();if(view==='start')renderStart();
};
$('aLater').onclick=()=>{$('addSheet').hidden=true};

