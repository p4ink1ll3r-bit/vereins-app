/* ---------- Medien ---------- */
/* Videos hängen unsichtbar im Dokument (manche Handys liefern sonst keine Bilder),
   und jedes Video bekommt ein Standbild als Ersatz, solange noch kein Bild geladen ist. */
function vpool(){let p=document.getElementById('vpool');if(!p){p=document.createElement('div');p.id='vpool';p.setAttribute('aria-hidden','true');document.body.append(p)}return p}
const once=(el,ev,ms)=>new Promise(r=>{let done=false;const f=()=>{if(!done){done=true;el.removeEventListener(ev,f);r()}};el.addEventListener(ev,f);setTimeout(f,ms)});
async function loadItem(f,teil=()=>{}){
  const url=URL.createObjectURL(f);teil(.1);
  if(f.type.startsWith('video/')||/\.(mov|mp4|m4v|webm)$/i.test(f.name||'')){
    const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';v.crossOrigin='anonymous';
    vpool().append(v);v.src=url;try{v.load()}catch(e){}
    await once(v,'loadeddata',6000);teil(.65);
    const dur=isFinite(v.duration)&&v.duration>0?v.duration:4;
    if(!v.videoWidth){v.remove();return {bad:true,name:f.name}}
    try{v.currentTime=Math.min(.15,dur/2)}catch(e){}
    await once(v,'seeked',3000);teil(.9);
    return {type:'vid',el:v,file:f,url,dur,len:null,sm:small(v),date:f.lastModified||Date.now()};
  }
  if(f.type.startsWith('image/')||!f.type){
    const im=new Image();im.src=url;
    try{await im.decode()}catch(e){return {bad:true,name:f.name}}
    teil(.9);
    return {type:'img',el:im,url,len:null,sm:small(im),date:f.lastModified||Date.now()};
  }
  return {bad:true,name:f.name};
}
let laedt=0; /* Dateien, die gerade geöffnet werden */
/* Fortschritt: wie viele Dateien in dieser Runde, wie viele fertig, wie weit die aktuelle ist */
let lade={gesamt:0,fertig:0,teil:0,fotos:0,videos:0},ladeZu=0;
function zeigeLaden(){
  const box=$('ladeBox');if(!lade.gesamt){box.hidden=true;return}
  clearTimeout(ladeZu);box.hidden=false;box.classList.toggle('fertig',!laedt);
  const p=Math.min(100,Math.round((lade.fertig+lade.teil)/lade.gesamt*100));
  $('ladeI').style.width=p+'%';$('ladeP').textContent=p+' %';$('ladeSpur').setAttribute('aria-valuenow',p);
  if(laedt){
    $('ladeT').textContent=lade.gesamt===1?'Datei wird geladen':'Fotos und Videos werden geladen';
    $('ladeN').textContent=`${Math.min(lade.gesamt,lade.fertig+1)} von ${lade.gesamt}`+(lade.aktVideo?' · Videos brauchen etwas länger':'');
  }else{
    const teile=[lade.fotos?lade.fotos+(lade.fotos===1?' Foto':' Fotos'):'',lade.videos?lade.videos+(lade.videos===1?' Video':' Videos'):''].filter(Boolean).join(' und ');
    $('ladeT').textContent='✓ Fertig geladen';$('ladeN').textContent=teile?teile+' dazugekommen':'';
    ladeZu=setTimeout(()=>{box.hidden=true;lade={gesamt:0,fertig:0,teil:0,fotos:0,videos:0}},1800);
  }
}
async function addFiles(list){
  if(!S.started)S.started=Date.now();
  const bad=[],neu=list.slice(0,Math.max(0,20-S.media.length-laedt));
  if(!neu.length)return;
  if(!laedt)lade={gesamt:0,fertig:0,teil:0,fotos:0,videos:0};
  lade.gesamt+=neu.length;
  laedt+=neu.length;renderGrid();zeigeLaden();if(view==='media')window.scrollTo(0,0);
  for(const f of neu){
    lade.teil=0;lade.aktVideo=/^video\//.test(f.type)||/\.(mov|mp4|m4v|webm)$/i.test(f.name||'');zeigeLaden();
    let it;try{it=await loadItem(f,x=>{lade.teil=x;zeigeLaden()})}catch(e){it={bad:true,name:f.name}}
    laedt--;lade.fertig++;lade.teil=0;
    if(it.bad)bad.push(it.name||'Datei');else if(S.media.length<20){S.media.push(it);it.type==='vid'?lade.videos++:lade.fotos++}
    renderGrid();zeigeLaden(); /* jede fertige Datei erscheint sofort */
  }
  if(bad.length)toast(`${bad.length===1?'Eine Datei konnte':bad.length+' Dateien konnten'} nicht geöffnet werden (${bad.slice(0,2).join(', ')}). Am besten als normales Foto oder MP4-Video speichern.`);
}
let toastT=0;function toast(t){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true},5000)}
function thumb(m){
  const e=document.createElement(m.type==='img'?'img':'video');
  if(m.type==='vid'){e.muted=true;e.playsInline=true;e.preload='metadata';e.src=m.url+'#t=0.3'}else{e.src=m.url;e.alt=''}
  return e;
}
function renderGrid(){
  const g=$('grid');g.innerHTML='';
  S.media.forEach((m,i)=>{
    const d=document.createElement('div');d.className='th';
    const n=document.createElement('span');n.className='n';n.textContent=i+1;
    const x=document.createElement('button');x.className='x';x.textContent='×';x.setAttribute('aria-label','Entfernen');
    x.onclick=()=>{S.media.splice(i,1);renderGrid()};
    d.append(thumb(m),n,x);
    if(m.type==='vid'){const v=document.createElement('span');v.className='v';v.textContent='Video '+Math.round(m.dur)+' s';d.append(v)}
    g.append(d);
  });
  /* letzte Kachel: entweder „lädt“ oder das kleine Plus zum Dazunehmen */
  if(laedt)for(let k=0;k<Math.min(laedt,20);k++){const d=document.createElement('div');d.className='th add busyth'+(k?' wartet':'');d.innerHTML=k?'':'<i></i><span>Lädt …</span>';g.append(d)}
  else if(S.media.length&&S.media.length<20){const b=document.createElement('button');b.type='button';b.className='th add';b.setAttribute('aria-label','Weitere Fotos oder Videos auswählen');b.innerHTML='<span class="pl"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><span>Mehr</span>';b.onclick=()=>$('file').click();g.append(b)}
  mediaKopf();
  if(view==='media'){$('next').disabled=!S.media.length||!!laedt;$('next').textContent=S.preset&&S.tpl?'Weiter: Schnitt':'Weiter: Vorlage wählen';$('bar').hidden=!S.media.length;renderIdeasAll();renderXcard();updSteps()}
  $('dragHint').hidden=S.media.length<2||!window.Sortable;
}
function mediaKopf(){
  const da=!!(S.media.length||laedt),f=S.media.filter(m=>m.type==='img').length,v=S.media.length-f;
  $('pickBig').hidden=da;$('sample').hidden=da;
  const teile=[f?f+(f===1?' Foto':' Fotos'):'',v?v+(v===1?' Video':' Videos'):''].filter(Boolean).join(' und ');
  $('mediaLead').textContent=laedt?'Einen Moment bitte, deine Auswahl kommt gleich.'
    :da?`✓ ${teile} ${S.media.length===1?'ist':'sind'} drin.`
    :'Wähl 3 bis 15 Fotos oder Videos aus. Den Rest machen wir zusammen.';
}
function sample(i){
  const c=document.createElement('canvas');c.width=720;c.height=1280;const g=c.getContext('2d');
  const h=[[200,225],[20,350],[140,95],[265,205],[38,12],[185,230]][i%6];
  const gr=g.createLinearGradient(0,0,0,1280);gr.addColorStop(0,`hsl(${h[0]} 60% 64%)`);gr.addColorStop(1,`hsl(${h[1]} 55% 26%)`);
  g.fillStyle=gr;g.fillRect(0,0,720,1280);
  g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(160+(i*90)%420,280+i*36,90,0,7);g.fill();
  g.fillStyle=`hsl(${h[1]} 40% 17%)`;g.beginPath();g.moveTo(0,1280);
  for(let x=0;x<=720;x+=30)g.lineTo(x,880-Math.sin((x+i*90)/120)*60);g.lineTo(720,1280);g.fill();
  g.fillStyle='rgba(0,0,0,.55)';
  for(let k=0;k<5;k++){const x=80+k*135+(i*23)%40,hh=150+(k*37+i*11)%70;g.beginPath();g.arc(x,1050-hh,30,0,7);g.fill();g.fillRect(x-32,1050-hh+34,64,hh)}
  g.fillStyle='rgba(255,255,255,.92)';g.font='600 40px Barlow,sans-serif';g.fillText('Beispielbild '+(i+1),40,1220);
  const im=new Image();im.src=c.toDataURL('image/jpeg',.82);return im;
}
$('sample').onclick=async()=>{if(!S.started)S.started=Date.now();for(let i=0;i<6&&S.media.length<20;i++){const im=sample(i);try{await im.decode()}catch(e){}S.media.push({type:'img',el:im,url:im.src,len:null,sm:small(im)})}renderGrid()};
function small(im){const iw=im.naturalWidth||im.videoWidth||1,ih=im.naturalHeight||im.videoHeight||1,c=document.createElement('canvas'),k=Math.min(1,480/Math.max(iw,ih));c.width=Math.max(1,Math.round(iw*k));c.height=Math.max(1,Math.round(ih*k));try{c.getContext('2d').drawImage(im,0,0,c.width,c.height)}catch(e){}return c}
/* Halten und ziehen. forceFallback: auf allen Handys dieselbe Finger-Steuerung statt der des jeweiligen Browsers. */
function sortify(el,after){
  if(!window.Sortable)return;
  /* sonst öffnet das Handy beim langen Drücken sein eigenes Bild-Menü */
  el.addEventListener('contextmenu',e=>e.preventDefault());
  Sortable.create(el,{animation:180,delay:220,delayOnTouchOnly:true,touchStartThreshold:8,
    forceFallback:true,fallbackOnBody:true,fallbackTolerance:4,fallbackClass:'zieh-schwebt',chosenClass:'zieh-gewaehlt',ghostClass:'sortable-ghost',
    draggable:'>:not(.add)',onMove:e=>!e.related.classList.contains('add'),filter:'.x',preventOnFilter:false,
    onChoose:()=>{if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}},
    onEnd:e=>{if(e.oldIndex===e.newIndex)return;const [m]=S.media.splice(e.oldIndex,1);S.media.splice(e.newIndex,0,m);after(e.newIndex)}});
}
sortify($('grid'),()=>renderGrid());
$('file').onchange=e=>{const l=[...e.target.files];e.target.value='';addFiles(l)};

