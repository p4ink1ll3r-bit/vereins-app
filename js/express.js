/* ---------- Express: „Mach du einfach“ ---------- */
function guessTpl(t){
  const s=t.toLowerCase();
  const rules=[['einsatz',/einsatz|alarmiert|ausgerückt|unfall|\bbrand\b/],['termine',/termine/],['neu',/neu im team|neues mitglied|willkommen/],['ehrung',/ehrung|jubil|gratul|geehrt|jahre (aktiv|dabei|mitglied)/],['countdown',/noch \d+ tag|countdown/],
    ['mitglieder',/such|mitglied|mitmach|verstärkung|nachwuchs/],['uebung',/übung|uebung|training|geprobt|leistungsprüfung/],
    ['mythos',/mythos|stimmt es|richtig oder falsch|tipp/],['ausruestung',/ausrüstung|gerät|was steckt/],
    ['rueck',/danke|war (ein|eine|super|toll|schön|klasse)|rückblick|gestern|vergangen|lief /],['fest',/fest|feier|einladung|lädt|kirchweih|markt|ball|party|grill/],
    ['vorstellung',/neu(es|er|e)? |vorstell|fahrzeug/],['highlights',/jahr 20|highlights|jahresrück/]];
  for(const [id,re] of rules)if(re.test(s))return id;
  return S.media.length>=8?'foto':'rueck';
}
const cut60=x=>String(x||'').slice(0,60);
function fillFields(id,t){
  delete S.fields[id];ensureFields(id);S.edited[id]=true;const f=S.fields[id],s=t.trim().replace(/[.!]+$/,'');if(!s)return;
  const when=(s.match(/((am |ab |um )?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|morgen)[^,]*|\d{1,2}\.\s?\d{1,2}\.(\d{2,4})?[^,]*)/i)||[])[0]||'';
  const wd=/^(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Wochenende|Abend|Morgen|Nachmittag)/;
  const wh=[...s.matchAll(/\b(?:am|im|beim|in der|auf dem|an der|in)\s+([A-ZÄÖÜ][\wäöüß-]*(?:\s[A-ZÄÖÜ][\wäöüß-]*)*)/g)].find(m=>!wd.test(m[1]));
  const where=wh?wh[1]:'',whereFull=wh?wh[0][0].toUpperCase()+wh[0].slice(1):'';
  const word=(s.match(/\b[\wäöüß]*(fest|feier|übung|markt|ball|turnier|versammlung|ausflug|prüfung)\b/i)||[])[0]||'';
  const W=word?word[0].toUpperCase()+word.slice(1):'';
  if(id==='fest'){f.title=cut60(W||s);f.date=cut60(when);f.place=cut60(whereFull)}
  else if(id==='countdown'){const d=s.match(/noch (\d+) tag/i);if(d)f.days=d[1];f.title=cut60(W||'Fest');f.date=cut60(when)}
  else if(id==='uebung'){f.title=cut60(W||'Übung');f.place=cut60(where)}
  else if(id==='rueck'){f.sub=cut60(W||'unser Fest');f.title=/danke/i.test(s)?cut60(s+'!'):'Danke an alle, die dabei waren!'}
  else if(id==='mitglieder'){if(/\?$/.test(t.trim()))f.q=cut60(t.trim())}
  else if(id==='vorstellung'){f.what=cut60(s.replace(/^das ist\s*/i,''));f.info=''}
  else if(id==='ehrung'){const n=s.match(/([A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+)/);if(n)f.name=n[1];const y=s.match(/\d+\s*Jahre[^,.]*/i);if(y)f.what=cut60(y[0])}
  else if(id==='einsatz'){const w=s.replace(/^(einsatz|alarm)\w*[:\s,]*/i,'').replace(/^(heute( nacht| früh| abend)?|gestern( abend)?|soeben|gerade)[:\s,]*/i,'').replace(/\s+(in|im|am|bei|auf der)\s+[A-ZÄÖÜ].*$/,'');if(w)f.what=cut60(w[0].toUpperCase()+w.slice(1));if(where)f.where=cut60(where)}
  else if(id==='neu'){const n=s.match(/([A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+)/);if(n)f.name=n[1]}
  else if(id==='termine'){}
  else if(id==='mythos'){f.claim=cut60(s.endsWith('?')?s:s+'?')}
  else{const k=TPL.find(x=>x.id===id).fields.find(x=>x.k==='title');if(k)f.title=cut60(s)}
}
$('xGo').onclick=()=>{
  if(!S.media.length)return;if(!S.started)S.started=Date.now();
  const t=$('xIn').value,id=guessTpl(t);S.tpl=id;fillFields(id,t);S.preset=false;S.express=true;
  const nS=T().slots.length,nM=S.media.length;
  if(nM>nS){const keep=new Set(Array.from({length:nS},(_,i)=>Math.round(i*(nM-1)/(nS-1||1))));S.media=[...S.media.filter((_,i)=>keep.has(i)),...S.media.filter((_,i)=>!keep.has(i))];renderGrid()}
  S.media.forEach(m=>m.len=null);S.sel=-1;
  $('busyT').textContent='Wir machen dein Video …';$('busy').hidden=false;
  setTimeout(()=>{$('busy').hidden=true;stop();show('sub');openDone()},1100);
};
$('autoEdit').onclick=()=>{doneTok++;if(recorder){const r=recorder;recorder=null;r.stop()}S.fmt='reel';refresh();paused=false;updPlay();$('done').hidden=true;show('cut')};

