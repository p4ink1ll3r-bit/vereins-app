/* ---------- Unkenntlich machen: die verpixelte Stelle im Video mitverfolgen ---------- */
/* Ohne Zusatz-Software: Die App merkt sich den eingekreisten Bildausschnitt und sucht ihn Bild für Bild wieder.
   Wichtigste Regel: Wenn sie nicht mehr sicher ist, wird der Kreis größer UND das wird deutlich gesagt.
   Gespeichert wird je Stelle b.spur = [{t, u, v, s, ok}] (t = Sekunde im Video, u/v = Lage 0..1, s = Größenfaktor). */
const SPUR_TAKT=.1,MP=24; /* 10 Bilder je Sekunde, Muster 24 x 24 Punkte */

/* Lage der Stelle zur Zeit t */
function spurStelle(b,t){
  const L=b.spur;
  if(!L||!L.length||b.zieht)return {u:b.u,v:b.v,f:1,ok:true};
  if(t<=L[0].t)return {u:L[0].u,v:L[0].v,f:spurGroesse(L[0].s,L[0].ok&&t>L[0].t-.25),ok:L[0].ok&&t>L[0].t-.25};
  const z=L[L.length-1];
  if(t>=z.t)return {u:z.u,v:z.v,f:spurGroesse(z.s,z.ok&&t<z.t+.25),ok:z.ok&&t<z.t+.25};
  let lo=0,hi=L.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(L[m].t<=t)lo=m;else hi=m}
  const a=L[lo],c=L[hi],k=(t-a.t)/(c.t-a.t||1),ok=a.ok&&c.ok;
  return {u:a.u+(c.u-a.u)*k,v:a.v+(c.v-a.v)*k,f:spurGroesse(a.s+(c.s-a.s)*k,ok),ok};
}
/* Sicherheitsrand: verfolgt etwas größer, bei Unsicherheit deutlich größer */
const spurGroesse=(s,ok)=>Math.max(.9,s)*(ok?1.18:1.6);

/* Ein Muster aus dem Graubild lesen, Mittelwert 0 und Länge 1. null = außerhalb oder ohne Struktur */
function muster(g,w,h,cx,cy,seite,ziel){
  const a=ziel||new Float32Array(MP*MP);let sum=0,i=0;
  for(let y=0;y<MP;y++){
    const py=Math.min(h-1,Math.max(0,Math.round(cy+((y+.5)/MP-.5)*seite)))*w;
    for(let x=0;x<MP;x++,i++){const val=g[py+Math.min(w-1,Math.max(0,Math.round(cx+((x+.5)/MP-.5)*seite)))];a[i]=val;sum+=val}
  }
  const mw=sum/a.length;let q=0;for(i=0;i<a.length;i++){a[i]-=mw;q+=a[i]*a[i]}
  if(q<a.length*20)return null; /* fast einfarbig: daran kann man sich nicht festhalten */
  const n=Math.sqrt(q);for(i=0;i<a.length;i++)a[i]/=n;return a;
}
const gleich=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s}; /* 1 = identisch */

/* Rechnet die Spur von einem Startbild aus in eine Richtung. holeBild(t) liefert das Graubild. */
async function spurRechnen(holeBild,zeiten,start,melde){
  let {g,w,h}=await holeBild(start.t);
  const R=start.rad;let x=start.u*w,y=start.v*h,s=1,vx=0,vy=0,verloren=0;
  const erst=muster(g,w,h,x,y,2*R);if(!erst)return null;
  let jetzt=erst.slice();const probe=new Float32Array(MP*MP),out=[];
  for(const t of zeiten){
    const bild=await holeBild(t);if(!bild)return 'abbruch';g=bild.g;
    const weit=verloren?Math.min(4,2+verloren*.3):1.8,suche=Math.round(R*weit),px=x+vx*.6,py=y+vy*.6;
    let best=null;
    const pruefe=(cx,cy,ss)=>{
      if(cx<-R*.4||cy<-R*.4||cx>w+R*.4||cy>h+R*.4)return;
      const m=muster(g,w,h,cx,cy,2*R*ss,probe);if(!m)return;
      const a=gleich(m,jetzt),e=gleich(m,erst);
      /* leichte Vorliebe für die erwartete Stelle, damit es nicht zu Ähnlichem springt */
      const wert=.65*a+.35*e-.06*Math.hypot(cx-px,cy-py)/(suche||1)-.15*Math.abs(ss-s);
      if(!best||wert>best.wert)best={cx,cy,ss,a,e,wert};
    };
    const groessen=[s,Math.max(.6,s*.93),Math.min(2.2,s*1.07)],grob=Math.max(2,Math.round(R/8));
    for(const ss of groessen)for(let dy=-suche;dy<=suche;dy+=grob)for(let dx=-suche;dx<=suche;dx+=grob)pruefe(px+dx,py+dy,ss);
    if(best){const b0=best;for(const ss of [b0.ss,Math.max(.6,b0.ss*.97),Math.min(2.2,b0.ss*1.03)])for(let dy=-grob;dy<=grob;dy++)for(let dx=-grob;dx<=grob;dx++)pruefe(b0.cx+dx,b0.cy+dy,ss)}
    const sicher=best&&Math.max(best.a,best.e)>.58&&(best.e>.28||best.a>.8)&&(!verloren||Math.max(best.a,best.e)>.68);
    if(sicher){
      vx=verloren?0:best.cx-x;vy=verloren?0:best.cy-y;x=best.cx;y=best.cy;s=best.ss;verloren=0;
      if(best.a>.72&&best.e>.35){ /* Muster behutsam nachführen (Kopf dreht sich, Licht ändert sich) */
        const m=muster(g,w,h,x,y,2*R*s,probe);
        if(m){let q=0;for(let i=0;i<jetzt.length;i++){jetzt[i]=.85*jetzt[i]+.15*m[i];q+=jetzt[i]*jetzt[i]}q=Math.sqrt(q);for(let i=0;i<jetzt.length;i++)jetzt[i]/=q}
      }
    }else{verloren++;vx=vy=0} /* stehen bleiben und weiter suchen */
    out.push({t,u:x/w,v:y/h,s,ok:!verloren});
    if(melde)melde();
  }
  return out;
}

/* Eigenes, unsichtbares Video nur zum Auswerten, damit die Vorschau nicht gestört wird */
async function auswerteVideo(m,b){
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
  vpool().append(v);v.src=m.url;await once(v,'loadeddata',8000);
  const iw=v.videoWidth,ih=v.videoHeight;
  /* so verkleinern, dass der Kreis etwa 20 Punkte Halbmesser hat */
  const k=Math.min(1,480/Math.max(iw,ih),Math.max(20/(b.r*Math.min(iw,ih)),.12));
  const c=document.createElement('canvas');c.width=Math.max(2,Math.round(iw*k));c.height=Math.max(2,Math.round(ih*k));
  const cx=c.getContext('2d',{willReadFrequently:true});
  return {v,rad:b.r*Math.min(c.width,c.height)*.95,async bild(t){
    const ziel=Math.max(0,Math.min(t,(v.duration||m.dur)-.03));
    if(Math.abs(v.currentTime-ziel)>.001){const p=once(v,'seeked',4000);v.currentTime=ziel;await p}
    cx.drawImage(v,0,0,c.width,c.height);
    const d=cx.getImageData(0,0,c.width,c.height).data,g=new Uint8Array(c.width*c.height);
    for(let i=0;i<g.length;i++)g[i]=(d[4*i]*54+d[4*i+1]*183+d[4*i+2]*19)>>8;
    return {g,w:c.width,h:c.height};
  },weg(){v.removeAttribute('src');try{v.load()}catch(e){}v.remove()}};
}

let spurLauf=null;
$('busyX').addEventListener('click',()=>{if(spurLauf)spurLauf.stopp=true});
/* Verfolgt die Stelle b ab Sekunde t0. neu = erste Spur (vorwärts und rückwärts), sonst Korrektur ab hier. */
async function verfolge(m,b,t0,neu){
  if(spurLauf)return;
  const lauf=spurLauf={stopp:false};
  /* kurze Videos ganz, bei langen den benutzten Ausschnitt mit etwas Rand */
  const [a,e]=S.sel>=0?vidRange(m,S.sel):[0,m.dur];
  const von=m.dur<=60?0:Math.max(0,a-1),bis=m.dur<=60?m.dur:Math.min(m.dur,e+1);
  const vor=[],zurueck=[];
  for(let t=t0+SPUR_TAKT;t<bis-.02;t+=SPUR_TAKT)vor.push(+t.toFixed(3));
  if(neu||!b.spur)for(let t=t0-SPUR_TAKT;t>=von-.001;t-=SPUR_TAKT)zurueck.push(+t.toFixed(3));
  const alle=vor.length+zurueck.length||1;let fertig=0;
  $('busyT').textContent='Stelle wird verfolgt … 0 %';$('busy').hidden=false;$('busyX').hidden=false;pausePlay();
  let video=null;
  try{
    video=await auswerteVideo(m,b);
    const hole=async t=>lauf.stopp?null:video.bild(t);
    const melde=()=>{fertig++;if(fertig%3===0||fertig===alle)$('busyT').textContent=`Stelle wird verfolgt … ${Math.round(fertig/alle*100)} %`};
    const start={t:t0,u:b.u,v:b.v,rad:video.rad};
    const f=await spurRechnen(hole,vor,start,melde);
    const r=f&&f!=='abbruch'&&zurueck.length?await spurRechnen(hole,zurueck,start,melde):[];
    if(f===null){delete b.spur;toast('An dieser Stelle gibt es nichts, woran man sich festhalten kann. Der Kreis bleibt stehen.')}
    else if(f==='abbruch'||r==='abbruch'){delete b.spur;toast('Abgebrochen. Der Kreis bleibt jetzt an einer Stelle stehen.')}
    else{
      const vorher=neu||!b.spur?(r||[]).reverse():b.spur.filter(p=>p.t<t0-.05);
      b.spur=[...vorher,{t:t0,u:b.u,v:b.v,s:1,ok:true},...f];
    }
  }catch(err){console.warn('Verfolgen:',err);delete b.spur;toast('Das Verfolgen hat nicht geklappt. Der Kreis bleibt an einer Stelle stehen.')}
  finally{
    if(video)video.weg();delete b.zieht;spurLauf=null;$('busy').hidden=true;$('busyX').hidden=true;
    cur=-1;if(view==='cut')renderCut();
  }
}

/* Abschnitte, in denen die App unsicher ist, im benutzten Teil des Clips (Sekunden im Video) */
function spurLuecken(m,b,i){
  if(m.type!=='vid'||!b.spur)return [];
  const [a,e]=vidRange(m,i),out=[];
  for(let t=a;t<=e-.05;t+=SPUR_TAKT){
    if(spurStelle(b,t).ok)continue;
    const z=out[out.length-1];if(z&&t-z[1]<=.35)z[1]=t;else out.push([t,t]);
  }
  return out;
}
const offeneStellen=()=>segs.filter(g=>g.k==='m'&&g.m.type==='vid').flatMap(g=>(g.m.blurs||[]).flatMap(b=>
  !b.spur?[{g,t:null}]:spurLuecken(g.m,b,g.i).map(l=>({g,t:g.t+Math.max(0,l[0]-(g.m.in||0))/(g.m.rate||1)}))));

/* Hinweise im Reiter „Unkenntlich“ */
function spurHinweis(m){
  if(m.type!=='vid'||!(m.blurs||[]).length)return '';
  const g=segs.find(x=>x.k==='m'&&x.i===S.sel);if(!g)return '';
  const meine=offeneStellen().filter(o=>o.g.m===m);
  if(meine.some(o=>o.t===null))return '<div class="warn">Mindestens ein Kreis steht fest und verfolgt nichts. Zieh ihn kurz an, dann wird er verfolgt.</div>';
  if(meine.length)return `<div class="warn">Achtung: Ab ${mmss(meine[0].t)} bin ich nicht mehr sicher, ob der Kreis noch passt. Spring hin, zieh den Kreis wieder auf den Kopf, dann verfolge ich ab dort weiter.</div><button class="chip" type="button" data-spurhin="${meine[0].t}">Zur unsicheren Stelle springen</button>`;
  return '<p class="demo"><b>Der Kreis geht mit.</b> Die App kann sich trotzdem irren. Sieh dir vor dem Posten das ganze Video an.</p>';
}
$('cedOpts').addEventListener('click',e=>{const k=e.target.closest('[data-spurhin]');if(!k)return;pausePlay();spuleZu(+k.dataset.spurhin+.02);$('pvwrap').scrollIntoView({block:'start',behavior:'smooth'})});

/* Warnung vor dem Teilen */
function spurWarnung(){
  const hat=segs.some(g=>g.k==='m'&&g.m.type==='vid'&&(g.m.blurs||[]).length),offen=hat?offeneStellen():[];
  const el=$('spurWarn');el.hidden=!hat;
  el.textContent=offen.length
    ?'Achtung: Beim Verpixeln gibt es unsichere Stellen. Ein Gesicht oder Kennzeichen könnte zu sehen sein. Geh zurück zu „Clips“ und dort zu „Unkenntlich“ oder prüf das Video sehr genau.'
    :'Du hast etwas verpixelt. Sieh dir vor dem Teilen das ganze Video an, ob alles verdeckt bleibt.';
}
