/* ---------- Termin in den Kalender des Handys übernehmen ---------- */
/* Erzeugt eine Kalenderdatei (.ics), die iPhone, Android und PC-Kalender öffnen können.
   Die App darf nicht selbst in den Kalender schreiben: übernommen wird erst, wenn man dort bestätigt. */
const zwei=n=>String(n).padStart(2,'0');
const kalText=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const kalTag=d=>d.getFullYear()+zwei(d.getMonth()+1)+zwei(d.getDate());
const kalZeit=d=>kalTag(d)+'T'+zwei(d.getHours())+zwei(d.getMinutes())+'00';
/* Die Uhrzeit ist freier Text („ab 14 Uhr“, „19:30“). Ohne erkennbare Zeit wird es ein ganztägiger Termin. */
function uhrzeit(text){
  const m=String(text||'').match(/(\d{1,2})(?:[:.](\d{2}))?/);
  if(!m)return null;
  const h=+m[1],min=+(m[2]||0);
  return h<24&&min<60?[h,min]:null;
}
function kalenderDatei(e){
  const tag=e.d||e.date,zeit=uhrzeit(e.time),start=new Date(tag+'T12:00:00');
  let von,bis;
  if(zeit){
    start.setHours(zeit[0],zeit[1],0,0);
    von='DTSTART:'+kalZeit(start);bis='DTEND:'+kalZeit(new Date(start.getTime()+2*36e5)); /* Dauer unbekannt: 2 Stunden */
  }else{
    von='DTSTART;VALUE=DATE:'+kalTag(start);bis='DTEND;VALUE=DATE:'+kalTag(new Date(start.getTime()+864e5));
  }
  const ort=e.place&&e.place!=='Ort folgt'?e.place:'';
  const titel=(e.intern?'Beispiel: ':'')+e.title;
  const info=[e.club||S.club.name,e.time&&!zeit?e.time:''].filter(Boolean).join('\n');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Vereins-App//DE','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    'UID:'+tag+'-'+slug(e.title)+'@vereins-app','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),
    von,bis,'SUMMARY:'+kalText(titel),...(ort?['LOCATION:'+kalText(ort)]:[]),'DESCRIPTION:'+kalText(info),
    'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
function inKalender(e){
  const url=URL.createObjectURL(new Blob([kalenderDatei(e)],{type:'text/calendar;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=(slug(e.title)||'termin')+'.ics';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  toast('Kalenderdatei erstellt. Öffne sie und tippe auf „Hinzufügen“.');
}
$('evKal').onclick=()=>inKalender(curEv);
