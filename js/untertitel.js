/* ---------- Werkzeug „Untertitel“ (Schritt 3: Bearbeiten) ---------- */
let subTab='text',selW=-1,hist=[],fut=[];
const curW=()=>JSON.stringify(S.subs.words.map(({text,unsure,key,del,color,mid,a,b})=>({text,unsure,key,del,color,mid,a,b})));
function snap(){hist.push(curW());if(hist.length>100)hist.shift();fut=[]}
function restoreW(str){S.subs.words=JSON.parse(str);refresh()}
function pausePlay(){if(!paused){paused=true;pauseVids();updPlay()}}
function seekWord(i){const w=S.subs.words[i];pausePlay();if(w&&w.s!=null)seek(w.s+.01)}
function ensureVisible(){if(!chunks.length)return;const tt=pt-S.subs.off;if(!chunks.find(c=>tt>=c.s&&tt<c.e))seek(chunks[0].s+S.subs.off+.01)}
const chips=(act,list,cur,style)=>list.map(([v,l])=>`<button class="chip ${String(v)===String(cur)?'on':''}" data-act="${act}" data-v="${v}"${style?` style="${style(v)}"`:''}>${l}</button>`).join('');
const swatches=(act,list,cur)=>`<div class="sw sm">${list.map(c=>`<button type="button" data-act="${act}" data-v="${c===null?'':c}" aria-label="${c===null?'Standard':c==='club'?'Vereinsfarbe':c}" class="${(c===cur)?'on':''}" style="background:${c===null?'repeating-linear-gradient(45deg,#ddd 0 6px,#fff 6px 12px)':colOf(c)}"></button>`).join('')}</div>`;
/* Gelernte Schreibweisen auch auf echte Wörter anwenden */
function mitGelerntem(w){
  const k=bare(w.text),p=(w.text.match(/[.,!?;:]+$/)||[''])[0],neu={...w,key:false,del:false,color:null};
  if(learned[k]){neu.text=learned[k]+p;neu.unsure=false;S.subs.autoN++}return neu;
}
function zeigeSubs(){
  S.subs.on=true;hist=[];fut=[];selW=-1;refresh();
  $('next').textContent='Speichern & teilen';$('quick').hidden=true;$('stageHint').hidden=false;renderSub();if(chunks[0])seek(chunks[0].s+.01);
}
async function makeSubs(){
  if(erkLauf||!$('busy').hidden)return;
  refresh();
  const weitere=!!(S.subs.words&&S.subs.real),clips=clipsImVideo().filter(m=>m.file&&(weitere?!m.rec:true));
  $('busyT').textContent='Sprache wird erkannt …';$('busy').hidden=false;pausePlay();
  let ergebnis=null,grund='';
  if(!clips.length){grund='fotos';await warte(600)}
  else if(!await dienstLaeuft())grund=AM_PC?'aus':'online';
  else{
    try{
      if(!weitere)clips.forEach(m=>m.rec=false);
      ergebnis=await erkenneClips(clips);
      if(!ergebnis){$('busy').hidden=true;return} /* abgebrochen */
      if(ergebnis.fehler===clips.length){ergebnis=null;grund='fehler'}
    }catch(e){console.warn(e);grund='weg'}
  }
  $('busy').hidden=true;
  if(weitere&&!ergebnis){toast('Die neuen Videos konnten nicht erkannt werden. Deine bisherigen Untertitel bleiben.');return}
  if(!weitere)S.subs.autoN=0;
  if(ergebnis){
    const neu=ergebnis.words.map(mitGelerntem);
    S.subs.words=weitere?S.subs.words.concat(neu):neu;S.subs.real=true;S.subs.hinweis=ergebnis.fehler?'teil':'';
  }else{
    S.subs.words=makeWords();S.subs.real=false;S.subs.hinweis=grund;
    toast('Achtung: Die Untertitel sind nur ein Beispieltext.');
  }
  zeigeSubs();
  /* am Handy steht der Kasten unter der Vorschau, deshalb kurz darauf hinweisen */
  if(abgeschnitten().length)toast('Beim Sprechen wird abgeschnitten. Weiter unten kannst du das ändern.');
}
const HINWEIS={
  online:'In dieser Testversion gibt es noch keine echte Spracherkennung. Deshalb steht hier nur ein <b>Beispieltext</b>.',
  aus:'Die Spracherkennung läuft gerade nicht. Deshalb steht hier nur ein <b>Beispieltext</b>. Starte die App mit „Vereins-App starten“ und versuch es nochmal.',
  weg:'Die Verbindung zur Spracherkennung ist abgebrochen. Hier steht nur ein <b>Beispieltext</b>.',
  fehler:'In deinen Videos konnte nichts erkannt werden. Hier steht nur ein <b>Beispieltext</b>.',
  fotos:'In deinem Video sind keine Videoclips, aus denen man mitschreiben kann. Hier steht nur ein <b>Beispieltext</b>.',
  teil:'Bei mindestens einem Video hat die Erkennung nicht geklappt.'
};
function renderSub(){
  const box=$('subBox'),Wd=S.subs.words;$('stageHint').hidden=!Wd;
  if(!Wd){
    box.innerHTML='<div class="cta" style="margin-top:6px;border:0"><b>Untertitel für dein Video</b><p style="margin:0">'+(S.voice?'Die App schreibt mit, was du in deiner Sprachaufnahme sagst.':'Die App erkennt, was in deinen Videos gesprochen wird, und schreibt es automatisch mit.')+' Viele schauen Videos ohne Ton.</p></div>'+(hasVid()||S.voice?'':'<p class="demo">Untertitel lohnen sich vor allem bei Videos, in denen gesprochen wird. In deiner Auswahl sind nur Fotos, Untertitel brauchst du also nicht unbedingt.</p>')+'<button class="btn" id="subMake" type="button" style="width:100%;margin-top:10px">Untertitel erstellen</button>';
    $('subMake').onclick=()=>makeSubs();
    return;
  }
  const st=S.subs;
  let h=`<label class="toggle">Untertitel anzeigen<input type="checkbox" id="subOn" ${st.on?'checked':''}></label>
    <div class="seg">${[['text','Text'],['look','Look'],['fine','Feinschliff']].map(([v,l])=>`<button data-act="tab" data-v="${v}" class="${subTab===v?'on':''}">${l}</button>`).join('')}</div>`;
  if(subTab==='text'){
    const folge=wortFolge(),uns=folge.filter(i=>Wd[i].unsure&&Wd[i].text&&!Wd[i].del).length;
    if(HINWEIS[st.hinweis])h+=`<div class="warn">${HINWEIS[st.hinweis]}</div>`;
    if(['aus','weg','fehler'].includes(st.hinweis))h+='<button class="chip" data-act="retry" style="margin-bottom:10px">Nochmal versuchen</button>';
    h+=laengerBox();
    if(S.voice)h+='<div class="warn">Deine Sprachaufnahme wird noch nicht mitgeschrieben.</div>';
    if(st.real&&offeneClips().length)h+='<div class="warn">Im Video sind neue Clips ohne Untertitel.</div><button class="chip" data-act="more" style="margin-bottom:10px">Neue Clips erkennen</button>';
    if(st.real&&!folge.length)h+='<p class="hint">In den Videos haben wir keine Sprache gefunden.</p>';
    h+=`<div class="row left"><button class="chip" data-act="undo" ${hist.length?'':'disabled'}>↶ Rückgängig</button><button class="chip" data-act="redo" ${fut.length?'':'disabled'}>↷ Wiederholen</button>${uns?'<button class="chip" data-act="nextU">Nächstes prüfen</button>':''}</div>`;
    if(uns)h+=`<div class="warn">${uns} ${uns===1?'Wort':'Wörter'} bitte prüfen: gelb markiert, da war sich die Erkennung unsicher.</div>`;
    if(st.autoN)h+=`<p class="demo">${st.autoN} ${st.autoN===1?'Wort':'Wörter'} automatisch richtig geschrieben. Das hat die App aus deinen Korrekturen gelernt.</p>`;
    h+=`<div class="transcript" id="trans"></div><div id="wtools"></div><p class="demo">Wort antippen = auswählen und hinspringen. Nochmal antippen = ändern.${st.real?'':' Beispieltext, keine echte Spracherkennung.'}</p>`;
  }else if(subTab==='look'){
    h+=`<h3>Look</h3><div class="looks">${Object.entries(LOOKS).map(([k,l])=>`<button class="look ${st.look===k?'on':''}" data-act="look" data-v="${k}"><span style="font-family:'${FONTS[l.font][0]}';font-weight:${FONTS[l.font][1]};color:${l.color};${l.glow?`text-shadow:0 0 8px ${l.glow}`:'-webkit-text-stroke:1px #000'}">${l.upper?'SERVUS':'Servus'}</span><small>${l.name}</small></button>`).join('')}</div>
      <h3>Erscheinungsweise</h3><div class="row left">${chips('style',Object.entries(STYLES).map(([k,s])=>[k,s.name]),st.style)}</div>
      <h3>Größe</h3><input type="range" id="szR" min="50" max="200" value="${Math.round(st.size*100)}" aria-label="Größe">
      <h3>Farbe der Hervorhebung</h3>${swatches('hl',SWC,st.hl)}`;
  }else{
    h+=`<h3>Schrift</h3><div class="row left">${chips('font',FONTS.map((f,i)=>[i,f[2]]),st.font,v=>`font-family:'${FONTS[v][0]}';font-weight:${FONTS[v][1]}`)}</div>
      <h3>Textfarbe</h3>${swatches('color',['#ffffff','#ffd400','club','#00e5ff'],st.color)}
      <h3>Wörter pro Zeile</h3><div class="step"><button class="chip" data-act="wpl" data-v="-1" ${st.wpl<=1?'disabled':''}>−</button><b>${st.wpl}</b><button class="chip" data-act="wpl" data-v="1" ${st.wpl>=6?'disabled':''}>+</button></div>
      <label class="toggle">Großbuchstaben<input type="checkbox" id="upC" ${st.upper?'checked':''}></label>
      <label class="toggle">Schatten<input type="checkbox" id="shC" ${st.shadow?'checked':''}></label>
      <h3>Satzzeichen</h3><div class="row left">${chips('punct',[['all','Alle'],['qe','Nur , ? !'],['none','Keine']],st.punct)}</div>
      <h3>Animation</h3><div class="row left">${chips('anim',[['pop','Pop'],['fade','Einblenden'],['slide','Hochgleiten'],['bounce','Hüpfen'],['zoom','Zoom'],['none','Keine']],st.anim)}</div>
      <h3>Schlüsselwort-Größe</h3><input type="range" id="kyR" min="100" max="180" value="${Math.round(st.keySize*100)}" aria-label="Schlüsselwort-Größe">
      <h3>Zeitversatz</h3><div class="step"><button class="chip" data-act="off" data-v="-0.05">− früher</button><b>${st.off>0?'+':''}${st.off.toFixed(2).replace('.',',')} s</b><button class="chip" data-act="off" data-v="0.05">später +</button></div>
      <h3>Effekte</h3>
      <label class="toggle">Fortschrittsbalken<input type="checkbox" id="barC" ${st.bar?'checked':''}></label>
      ${st.bar?`<div class="row left" style="margin-bottom:8px">${chips('barPos',[['top','Oben'],['bottom','Unten']],st.barPos)}</div>`:''}
      <label class="toggle">Start-Zoom<input type="checkbox" id="zmC" ${st.zoomStart?'checked':''}></label>
      <label class="toggle">Loop-Ende (Ende blendet in den Anfang)<input type="checkbox" id="lpC" ${st.loop?'checked':''}></label>
      <button class="chip" data-act="resetPos" style="margin-top:10px">Position und Größe zurücksetzen</button>`;
  }
  box.innerHTML=h;
  $('subOn').onchange=e=>{S.subs.on=e.target.checked;if(!e.target.checked)selSub=false};
  const bind=(id,fn)=>{const el=$(id);if(el)el.oninput=el.onchange=fn};
  bind('szR',e=>{S.subs.size=e.target.value/100;ensureVisible()});
  bind('kyR',e=>{S.subs.keySize=e.target.value/100;ensureVisible()});
  bind('upC',e=>{S.subs.upper=e.target.checked});
  bind('shC',e=>{S.subs.shadow=e.target.checked});
  bind('barC',e=>{S.subs.bar=e.target.checked;renderSub()});
  bind('zmC',e=>{S.subs.zoomStart=e.target.checked;if(e.target.checked)seek(0)});
  bind('lpC',e=>{S.subs.loop=e.target.checked;if(e.target.checked)seek(Math.max(0,total-1.2))});
  if(subTab==='text')renderTranscript();
}
function renderTranscript(){
  const tr=$('trans'),Wd=S.subs.words;tr.innerHTML='';
  wortFolge().forEach(i=>{
    const w=Wd[i];if(!w.text)return;
    const b=document.createElement('button');b.className='w'+(w.unsure&&!w.del?' u':'')+(w.key?' k':'')+(w.del?' d':'')+(i===selW?' sel':'');
    b.textContent=w.text;b.dataset.act='w';b.dataset.v=i;if(w.color)b.style.color=colOf(w.color);
    tr.append(b,document.createTextNode(' '));
  });
  const wt=$('wtools');wt.innerHTML='';const w=Wd[selW];if(!w||(S.subs.real&&!w.on))return;
  wt.innerHTML=`<div class="wt"><b id="wtT"></b>
    <div class="row left"><button class="chip" data-act="edit">Ändern</button><button class="chip ${w.key?'on':''}" data-act="key">★ Schlüsselwort</button><button class="chip" data-act="del">${w.del?'Wiederherstellen':'Löschen'}</button><button class="chip" data-act="delSent">Ganzen Satz löschen</button></div>
    <div style="margin-top:10px;font-weight:600">Eigene Farbe für dieses Wort</div>${swatches('wcol',[null,...SWC],w.color)}</div>`;
  $('wtT').textContent='„'+w.text+'“';
}
function editWord(i){
  const b=$('trans').querySelector(`[data-v="${i}"]`),w=S.subs.words[i];if(!b||!w)return;
  const inp=document.createElement('input');inp.className='wedit';inp.value=w.text;inp.size=Math.max(3,w.text.length+1);
  b.replaceWith(inp);inp.focus();inp.select();
  let done=false;const fin=()=>{if(done)return;done=true;const v=inp.value.trim();if(v!==w.text||w.unsure){snap();if(v&&v!==w.text)learn(w.text,v);w.text=v;w.unsure=false;refresh()}renderSub()};
  inp.onblur=fin;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fin()}if(e.key==='Escape'){done=true;renderSub()}};
}
$('subBox').addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  const a=b.dataset.act,v=b.dataset.v,st=S.subs,Wd=st.words,w=Wd&&Wd[selW];
  switch(a){
    case 'tab':subTab=v;break;
    case 'undo':if(hist.length){fut.push(curW());restoreW(hist.pop())}break;
    case 'redo':if(fut.length){hist.push(curW());restoreW(fut.pop())}break;
    case 'nextU':{const f=wortFolge(),p=f.indexOf(selW),offen=i=>Wd[i].unsure&&Wd[i].text&&!Wd[i].del;const n=f.slice(p+1).find(offen)??f.find(offen);if(n!=null){selW=n;seekWord(n)}break}
    case 'retry':case 'more':makeSubs();return;
    case 'laenger':zeigeAlles();renderSub();return;
    case 'lassen':abgeschnitten().forEach(x=>x.m.lassen=true);renderSub();return;
    case 'kurz':wiederKurz();renderSub();return;
    case 'w':{const i=+v;if(selW===i&&!Wd[i].del){editWord(i);return}selW=i;seekWord(i);selSub=true;break}
    case 'edit':editWord(selW);return;
    case 'key':if(w){snap();w.key=!w.key;refresh()}break;
    case 'del':if(w){snap();w.del=!w.del;refresh()}break;
    case 'delSent':if(w){snap();const f=wortFolge(),gl=i=>Wd[i].mid===w.mid;let a0=f.indexOf(selW),b0=a0;while(a0>0&&gl(f[a0-1])&&!endS(Wd[f[a0-1]]))a0--;while(b0<f.length-1&&gl(f[b0+1])&&!endS(Wd[f[b0]]))b0++;for(let k=a0;k<=b0;k++)Wd[f[k]].del=true;refresh()}break;
    case 'wcol':if(w){snap();w.color=v||null}break;
    case 'look':Object.assign(st,LOOKS[v],{look:v});timeSubs();ensureVisible();break;
    case 'style':{const s=STYLES[v];st.style=v;st.wpl=s.wpl;st.hlMode=s.hlMode;if(s.anim)st.anim=s.anim;timeSubs();ensureVisible();break}
    case 'hl':st.hl=v;break;
    case 'color':st.color=v;break;
    case 'font':st.font=+v;document.fonts&&document.fonts.load(FS(+v,60)).catch(()=>{});break;
    case 'wpl':st.wpl=Math.max(1,Math.min(6,st.wpl+(+v)));timeSubs();break;
    case 'punct':st.punct=v;break;
    case 'anim':st.anim=v;ensureVisible();break;
    case 'off':st.off=Math.round(Math.max(-.3,Math.min(.3,st.off+(+v)))*100)/100;break;
    case 'barPos':st.barPos=v;break;
    case 'resetPos':st.x=.5;st.y=.48;st.size=LOOKS[st.look].size;break;
    default:return;
  }
  if(a!=='tab'&&a!=='nextU'&&a!=='w')st.on=true;
  renderSub();
});

/* Untertitel in der Vorschau antippen, ziehen, an der Ecke skalieren */
const stage=$('stage');let drag=null;
function cpos(e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('#ppBtn,#sndBtn,#grossBtn'))return;
  if(view==='cut'&&blurMode&&S.sel>=0){
    const m=S.media[S.sel],r=m&&m.rect,p=cpos(e);if(!r)return;
    const u=(p.x-r.x)/r.w,v=(p.y-r.y)/r.h;if(u<0||u>1||v<0||v>1)return;
    const t0=m.type==='vid'?m.el.currentTime:0,wo=x=>m.type==='vid'?spurStelle(x,t0):{u:x.u,v:x.v,f:1};
    m.blurs=m.blurs||[];let b=m.blurs.find(x=>{const q=wo(x);return Math.hypot((q.u-u)*r.w,(q.v-v)*r.h)<x.r*q.f*Math.min(r.w,r.h)+12}),neu=false;
    if(!b){b={u,v,r:blurSz};m.blurs.push(b);neu=true}
    else{const q=wo(b);b.u=q.u;b.v=q.v}
    b.zieht=true;selBlur=b;pausePlay();drag={kind:'blur',b,r,m,t0,neu,p0:p,u0:b.u,v0:b.v,moved:false};
    try{stage.setPointerCapture(e.pointerId)}catch(err){}return;
  }
  if(view==='cut'&&cedTab==='fx'&&S.sel>=0){const m=S.media[S.sel];
    if(m&&GFX_POS.includes(m.gfx)){const p=cpos(e);m.gx=cl(p.x/W);m.gy=cl(p.y/H);cur=-1;const sg=segs.find(x=>x.k==='m'&&x.i===S.sel);if(sg)seek(sg.t+Math.min(sg.d*.95,1.4));return}}
  const p=cpos(e);drag={kind:'tap',p0:p,moved:false};
  if(view==='sub'&&S.subs.on&&S.subs.words){
    const b=subBox||(selSub?lastBox:null);
    if(b){
      if(selSub&&Math.hypot(p.x-(b.x+b.w),p.y-(b.y+b.h))<80)drag={kind:'size',p0:p,moved:false,s0:S.subs.size,d0:Math.max(30,Math.hypot(p.x-S.subs.x*W,p.y-S.subs.y*H))};
      else if(p.x>=b.x-24&&p.x<=b.x+b.w+24&&p.y>=b.y-24&&p.y<=b.y+b.h+24)drag={kind:'move',p0:p,moved:false,x0:S.subs.x,y0:S.subs.y};
    }
  }
  if(view==='cut'&&S.sel>=0&&capBox&&capBox.i===S.sel){
    const b=capBox,m=S.media[S.sel],cx=b.x+b.w/2,cy=b.y+b.h/2;
    if(selSub&&Math.hypot(p.x-(b.x+b.w),p.y-(b.y+b.h))<80)drag={kind:'csize',p0:p,moved:false,m,s0:m.tsz||1,d0:Math.max(30,Math.hypot(p.x-cx,p.y-cy)),cx,cy};
    else if(p.x>=b.x-24&&p.x<=b.x+b.w+24&&p.y>=b.y-24&&p.y<=b.y+b.h+24)drag={kind:'cmove',p0:p,moved:false,m,x0:cx/W,y0:cy/H};
  }
  if(drag.kind!=='tap'){pausePlay();selSub=true}
  try{stage.setPointerCapture(e.pointerId)}catch(err){}
});
stage.addEventListener('pointermove',e=>{
  if(!drag)return;const p=cpos(e);
  if(Math.hypot(p.x-drag.p0.x,p.y-drag.p0.y)>10)drag.moved=true;if(!drag.moved)return;
  if(drag.kind==='move'){
    let x=drag.x0+(p.x-drag.p0.x)/W,y=drag.y0+(p.y-drag.p0.y)/H;
    x=Math.max(.12,Math.min(.88,x));y=Math.max(.17,Math.min(.63,y));
    const sn=Math.abs(x-.5)<.03;if(sn)x=.5;$('guide').hidden=!sn;
    if(lastBox)lastBox={...lastBox,x:lastBox.x+(x-S.subs.x)*W,y:lastBox.y+(y-S.subs.y)*H};
    S.subs.x=x;S.subs.y=y;
  }else if(drag.kind==='blur'){
    drag.b.u=cl(drag.u0+(p.x-drag.p0.x)/drag.r.w);drag.b.v=cl(drag.v0+(p.y-drag.p0.y)/drag.r.h);
  }else if(drag.kind==='cmove'){
    let x=drag.x0+(p.x-drag.p0.x)/W,y=drag.y0+(p.y-drag.p0.y)/H;
    x=Math.max(.15,Math.min(.85,x));y=Math.max(.17,Math.min(.63,y));
    const sn=Math.abs(x-.5)<.03;if(sn)x=.5;$('guide').hidden=!sn;drag.m.tx=x;drag.m.ty=y;
  }else if(drag.kind==='csize'){
    drag.m.tsz=Math.round(Math.max(.6,Math.min(2,drag.s0*Math.hypot(p.x-drag.cx,p.y-drag.cy)/drag.d0))*100)/100;
  }else if(drag.kind==='size'){
    S.subs.size=Math.max(.5,Math.min(2,drag.s0*Math.hypot(p.x-S.subs.x*W,p.y-S.subs.y*H)/drag.d0));
    const r=$('szR');if(r)r.value=Math.round(S.subs.size*100);
  }
});
const endDrag=()=>{
  $('guide').hidden=true;if(!drag)return;
  if(drag.kind==='blur'){
    const {b,m,t0,neu,moved}=drag;drag=null;
    /* neue oder verschobene Stelle im Video: ab hier mitverfolgen */
    if(m.type==='vid'&&(neu||moved||!b.spur)){b.zieht=true;verfolge(m,b,t0,neu||!b.spur)}else delete b.zieht;
    renderCut();return;
  }
  if(!drag.moved){
    if(drag.kind==='tap'){if(selSub)selSub=false;else togglePlay()}
    else if(view==='sub'&&subTab==='text'){const tt=pt-S.subs.off,ch=chunks.find(c=>tt>=c.s&&tt<c.e);if(ch){selW=S.subs.words.indexOf(ch.ws[0]);renderSub()}}
  }
  drag=null;
};
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);

