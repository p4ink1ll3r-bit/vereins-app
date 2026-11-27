/* ---------- Echte Spracherkennung über den Untertitel-Dienst ---------- */
const DIENST='http://127.0.0.1:8001';
/* Den Dienst gibt es bisher nur am eigenen PC. Die Online-Version sucht gar nicht erst danach. */
const AM_PC=['localhost','127.0.0.1'].includes(location.hostname);
let clipNr=0,erkLauf=null;
const offeneJobs=new Set();
const warte=ms=>new Promise(r=>setTimeout(r,ms));
async function api(pfad,opt={},ms=10000){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
  try{const r=await fetch(DIENST+pfad,{...opt,signal:c.signal});if(!r.ok)throw new Error('Dienst antwortet mit '+r.status);return await r.json()}
  finally{clearTimeout(t)}
}
const dienstLaeuft=()=>!AM_PC?Promise.resolve(false):api('/api/jobs',{},4000).then(()=>true,()=>false);
/* Der Dienst soll keine Videos behalten: nach dem Übernehmen (oder Abbrechen) sofort dort löschen. */
function loescheJob(id){offeneJobs.delete(id);return fetch(DIENST+'/api/jobs/'+id,{method:'DELETE',keepalive:true}).catch(()=>{})}
window.addEventListener('pagehide',()=>offeneJobs.forEach(loescheJob));

/* Videoclips, die gerade im Video sind, in der Reihenfolge des Videos */
const clipsImVideo=()=>[...new Set(segs.filter(s=>s.k==='m'&&s.m.type==='vid').map(s=>s.m))];
const offeneClips=()=>clipsImVideo().filter(m=>!m.rec&&m.file);

/* Ein Clip: hochladen, warten, Wörter holen. Wirft nur, wenn der Dienst selbst nicht erreichbar ist. */
async function erkenneClip(m,lauf,melde){
  const fd=new FormData(),end=((m.file.name||'').match(/\.\w+$/)||['.mp4'])[0];
  fd.append('file',m.file,'clip'+end); /* der echte Dateiname bleibt in der App */
  melde('wird übertragen …');
  const {job_id}=await api('/api/upload',{method:'POST',body:fd},10*60000);
  offeneJobs.add(job_id);
  try{
    let fehler=0;
    while(!lauf.stopp){
      await warte(1000);
      let j;
      try{j=await api('/api/jobs/'+job_id);fehler=0}catch(e){if(++fehler>=8)throw e;continue}
      if(j.status==='done')return {words:j.words.map(w=>({text:w.text,a:w.start,b:w.end,unsure:w.p<.5||!!w.chk}))};
      if(j.status==='error'){
        const ohneTon=/does not contain any stream/i.test(j.error||'');
        if(!ohneTon)console.warn('Spracherkennung:',j.error);
        return ohneTon?{words:[]}:{fehler:true};
      }
      melde({queued:'wartet …',extracting:'Ton wird gelesen …',loading_model:'Spracherkennung startet …',
        transcribing:'Sprache wird erkannt …'+(j.progress?' '+Math.round(j.progress*100)+' %':''),aligning:'Zeiten werden abgeglichen …'}[j.status]||'läuft …');
    }
    return null;
  }finally{loescheJob(job_id)}
}

/* Liefert die neuen Wörter. null = abgebrochen. */
async function erkenneClips(clips){
  const lauf={stopp:false};erkLauf=lauf;
  const abbruch=new Promise(r=>{lauf.abbrechen=()=>{lauf.stopp=true;r(null)}});
  $('busyX').hidden=false;
  const arbeit=(async()=>{
    const out=[];let fehler=0;
    for(let k=0;k<clips.length;k++){
      if(lauf.stopp)return null;
      const m=clips[k],melde=t=>{if(!lauf.stopp)$('busyT').textContent=(clips.length>1?`Video ${k+1} von ${clips.length}: `:'')+t};
      const r=await erkenneClip(m,lauf,melde);
      if(!r||lauf.stopp)return null;
      if(r.fehler){fehler++;continue}
      m.uid=m.uid||++clipNr;m.rec=true;
      r.words.forEach(w=>out.push({...w,mid:m.uid}));
    }
    return {words:out,fehler};
  })();
  try{return await Promise.race([arbeit,abbruch])}
  finally{arbeit.catch(()=>{});$('busyX').hidden=true;erkLauf=null}
}
$('busyX').onclick=()=>{if(erkLauf)erkLauf.abbrechen()};

/* Echte Zeiten aus dem Clip auf die Stelle im fertigen Video umrechnen: Startpunkt, Zuschnitt (in), Tempo (rate) */
function echteZeiten(){
  for(const w of S.subs.words){w.on=false;delete w.s;delete w.e}
  for(const g of segs){
    if(g.k!=='m'||g.m.type!=='vid'||!g.m.uid)continue;
    const von=g.m.in||0,r=g.m.rate||1,bis=von+g.d*r;
    for(const w of S.subs.words){
      const mitte=(w.a+w.b)/2;
      if(w.mid!==g.m.uid||mitte<von||mitte>=bis)continue;
      w.on=true;w.s=g.t+Math.max(0,w.a-von)/r;w.e=g.t+Math.min(g.d,(w.b-von)/r);w.ende=g.t+g.d;
    }
  }
}
/* Neue Zeile bei: genug Wörter, Satzende, Sprechpause über 0,7 s oder neuem Clip */
function echteZeilen(L){
  let c=[];
  L.forEach((w,i)=>{
    c.push(w);const n=L[i+1];
    if(!n||c.length>=S.subs.wpl||endS(w)||n.s-w.e>.7||n.mid!==w.mid){chunks.push({ws:c,s:c[0].s,e:Math.min(w.e+.35,w.ende)});c=[]}
  });
  for(let i=0;i<chunks.length-1;i++)chunks[i].e=Math.min(chunks[i].e,chunks[i+1].s);
}
/* Reihenfolge der Wörter, wie sie im Video vorkommen (Nummern in S.subs.words) */
function wortFolge(){
  const W0=S.subs.words,ids=W0.map((_,i)=>i);
  return S.subs.real?ids.filter(i=>W0[i].on).sort((a,b)=>W0[a].s-W0[b].s):ids;
}

/* ---------- Gesprochenes nicht abschneiden ---------- */
/* Die Vorlage kürzt Clips auf ihren Takt. Hier werden die Clips gesucht, bei denen dadurch Sprache fehlt.
   Gezählt werden auch gelöschte Untertitel-Wörter, denn zu hören sind sie trotzdem. */
function abgeschnitten(){
  if(!S.subs.real||!S.subs.words)return [];
  return segs.filter(g=>g.k==='m'&&g.m.type==='vid'&&g.m.uid&&!g.m.lassen).flatMap(g=>{
    const m=g.m,wo=S.subs.words.filter(w=>w.mid===m.uid);if(!wo.length)return [];
    const von=m.in||0,bis=von+g.d*(m.rate||1),erstes=Math.min(...wo.map(w=>w.a)),letztes=Math.max(...wo.map(w=>w.b));
    if(erstes>=von-.05&&letztes<=bis+.1)return [];
    return [{m,in:Math.max(0,erstes-.3),out:Math.min(m.dur,letztes+.4)}];
  });
}
/* Wie lang würde das Video? Kurz einsetzen, neu zusammenbauen, wieder zurücksetzen */
function laengeMit(liste){
  const alt=liste.map(x=>[x.m.in,x.m.out]);
  liste.forEach(x=>{x.m.in=x.in;x.m.out=x.out});
  const t=build().reduce((a,g)=>a+g.d,0);
  liste.forEach((x,i)=>{[x.m.in,x.m.out]=alt[i]});
  return t;
}
/* Nur Clips, die seit dem Verlängern nicht von Hand geändert wurden, werden zurückgesetzt */
const verlaengert=()=>clipsImVideo().filter(m=>m.vorher&&m.in===m.vorher.neuIn&&m.out===m.vorher.neuOut);
function laengerBox(){
  const liste=abgeschnitten();
  if(liste.length){
    const jetzt=Math.round(total),dann=Math.round(laengeMit(liste));
    return `<div class="cta" style="margin:0 0 10px;border:0"><b>${liste.length===1?'In einem Video':'In '+liste.length+' Videos'} wird beim Sprechen abgeschnitten.</b><p style="margin:0 0 8px">${jetzt===dann?`Dein Video bleibt etwa ${dann} Sekunden lang.`:`Dein Video wird dann ${dann} statt ${jetzt} Sekunden lang.`}</p><div class="row left"><button class="chip" data-act="laenger" style="background:var(--c);border-color:var(--c);color:var(--ci)">Alles Gesprochene zeigen</button><button class="chip" data-act="lassen">So lassen</button></div></div>`;
  }
  return verlaengert().length?'<button class="chip" data-act="kurz" style="margin-bottom:10px">Wieder kurz machen</button>':'';
}
function zeigeAlles(){
  const liste=abgeschnitten();if(!liste.length)return;
  liste.forEach(x=>{x.m.vorher={in:x.m.in,out:x.m.out,neuIn:x.in,neuOut:x.out};x.m.in=x.in;x.m.out=x.out});
  refresh();const g=segs.find(s=>s.k==='m'&&s.m===liste[0].m);if(g)seek(g.t+.01);
}
function wiederKurz(){
  verlaengert().forEach(m=>{m.in=m.vorher.in;m.out=m.vorher.out;delete m.vorher});refresh();ensureVisible();
}
