/* ---------- Schritt 3: Schnitt ---------- */
function vidRange(m,i){const a=m.in||0,len=clipLen(m,i);return [a,Math.min(m.dur,a+len*(m.rate||1))]}
function renderCut(){
  const t=T(),max=t.slots.length,n=S.media.length;
  $('cutInfo').textContent=`${t.name}: ${sec(total)} · ${Math.min(n,max)} ${Math.min(n,max)===1?'Clip':'Clips'}.`+
    (n>max?` Die Vorlage hat Platz für ${max} Medien, die letzten ${n-max} sind nicht drin. Zieh sie nach vorne, wenn du sie willst.`:' Clip antippen zum Bearbeiten, halten und ziehen zum Sortieren.');
  const st=$('strip');st.innerHTML='';
  S.media.forEach((m,i)=>{
    const out=i>=max,b=document.createElement('button');b.className='clip'+(i===S.sel?' on':'')+(out?' out':'');b.setAttribute('aria-label','Clip '+(i+1)+' bearbeiten');
    const im=document.createElement('div');im.className='im';const nn=document.createElement('span');nn.className='n';nn.textContent=i+1;im.append(thumb(m),nn);
    const l=document.createElement('div');l.textContent=out?'nicht drin':sec(clipLen(m,i));
    b.append(im,l);b.onclick=()=>{S.sel=S.sel===i?-1:i;if(S.sel>=0&&paused){paused=false;updPlay()}seekClip();renderCut();if(S.sel>=0)sofortAbspielen()};st.append(b);
  });
  $('tempo').innerHTML=[[1.3,'Ruhig'],[1,'Normal'],[.7,'Schnell']].map(([v,l])=>`<button class="chip ${v===S.tempo?'on':''}" data-v="${v}">${l}</button>`).join('');
  const m=S.media[S.sel];$('ced').hidden=!m;$('cedHint').hidden=!!m;if(!m)return;
  const out=S.sel>=max,vid=m.type==='vid';
  $('cedT').textContent=`Clip ${S.sel+1} · ${vid?'Video':'Foto'}`+(out?' · nicht im Video':'');
  $('mvL').disabled=S.sel===0;$('mvR').disabled=S.sel===n-1;$('del').disabled=n<=1;
  $('trimBox').hidden=out;$('cedOut').hidden=!out;
  if(!out){
    const film=$('film');film.innerHTML='';for(let k=0;k<5;k++)film.append(thumb(m));
    $('trim').classList.toggle('photo',!vid);
    updTrim();zeichneTonspur(m);
  }
  const o=$('cedOpts');
  [...$('cedTabs').children].forEach(b=>b.classList.toggle('on',b.dataset.t===cedTab));$('cedTabs').hidden=out;
  if(out){o.innerHTML='';blurMode=false;return}
  $('trimBox').hidden=cedTab!=='len';blurMode=cedTab==='blur';
  if(cedTab==='fx'){const g=m.gfx||'',pos=GFX_POS.includes(g);
    o.innerHTML=`<p class="demo" style="margin-top:4px">Nur für diesen Clip. Für alle Clips stellst du das in Schritt 4 unter „Look und Effekte“ ein.</p><div class="row left">${[['','Wie alle'],...FX].map(([v,l])=>`<button class="chip ${(m.fx||'')===v?'on':''}" data-fx="${v}">${l}</button>`).join('')}</div>`
      +`<h3>Grafik im Bild</h3><div class="row left">${GFX.map(([v,l])=>`<button class="chip ${g===v?'on':''}" data-gfx="${v}">${l}</button>`).join('')}</div>`
      +(pos?`<p class="hint" style="margin-top:8px">Tipp in der Vorschau auf die Stelle, um die es geht.</p>`:'')
      +(g==='pfeil'||g==='pin'?`<label class="f">${g==='pin'?'Ort am Pin':'Text am Pfeil (freiwillig)'}<input id="gTxt" maxlength="30" placeholder="${g==='pin'?'z. B. Ortsmitte':'z. B. Wärmebildkamera'}"></label>`:'')
      +(g==='split'?`<p class="demo">Zeigt diesen und die beiden folgenden Clips untereinander. Die beiden anderen erscheinen als Standbild.</p>`:'');
    const gi=$('gTxt');if(gi){gi.value=m.gtext||'';gi.oninput=()=>{m.gtext=gi.value;cur=-1;if(paused)seekClip()}}
    if(pos)pausePlay();return}
  if(cedTab==='blur'){const n=(m.blurs||[]).length;o.innerHTML=`<p class="hint" style="margin-top:4px">Tipp in der Vorschau auf ein Gesicht oder Kennzeichen. Dort wird verpixelt. Kreis ziehen = verschieben.${m.type==='vid'?' Im Video geht der Kreis mit.':''}</p>${spurHinweis(m)}
    <h3>Größe</h3><div class="row left">${[[.06,'Klein'],[.1,'Mittel'],[.16,'Groß']].map(([v,l])=>`<button class="chip ${Math.abs((selBlur?selBlur.r:blurSz)-v)<.001?'on':''}" data-bsz="${v}">${l}</button>`).join('')}</div>
    <div class="row left" style="margin-top:10px"><button class="chip" data-bdel="sel" ${selBlur?'':'disabled'}>Markierte entfernen</button><button class="chip" data-bdel="all" ${n?'':'disabled'}>Alle entfernen (${n})</button></div>`;return}
  if(cedTab==='len'){o.innerHTML=(vid
    ?`<h3>Tempo von diesem Clip</h3><div class="row left">${[[.5,'Zeitlupe'],[1,'Normal'],[2,'Zeitraffer']].map(([v,l])=>`<button class="chip ${(m.rate||1)===v?'on':''}" data-rate="${v}">${l}</button>`).join('')}</div>
      <label class="toggle">Ton von diesem Clip<input type="checkbox" id="cSnd" ${(m.sound!=null?m.sound:S.sound)?'checked':''}></label>`
    :`<h3>Bewegung</h3><div class="row left">${[['in','Heranzoomen'],['out','Herauszoomen'],['none','Ruhig']].map(([v,l])=>`<button class="chip ${(m.move||'in')===v?'on':''}" data-move="${v}">${l}</button>`).join('')}</div>`);
    const sn=$('cSnd');if(sn)sn.onchange=e=>{m.sound=e.target.checked;if(!paused)sofortAbspielen();else cur=-1};return}
  o.innerHTML=`<label class="f" style="margin-top:6px">Eigener Text auf diesem Clip<input id="cTxt" maxlength="60"></label>`
    +`<h3>So sieht der Text aus</h3><div class="tstyles">${TSTY.map(([v,l])=>(v==='schlagzeile'?'<p class="tsh">Mehr Looks</p>':'')+`<button class="tsb ${(m.ts||'auto')===v?'on':''}" data-ts="${v}" aria-label="Textstil ${l}"><span class="ts-${v==='auto'?D().ban:v}">${v==='big'||v==='tag'||TL_GROSS.includes(v)||(v==='auto'&&D().upper)?'TEXT':v==='pille'?'TEXT 12':'Text'}</span><small>${l}</small></button>`).join('')}</div>`
    +`<h3>Einblendung</h3><div class="row left">${TANIM.map(([v,l])=>`<button class="chip ${(m.tanim||'auto')===v?'on':''}" data-tanim="${v}">${l}</button>`).join('')}</div>`
    +`<p class="demo" id="capHint"></p><button class="chip" data-treset="1">Text zurück an den Standardplatz</button>`;
  const ti=$('cTxt'),seg=segs.find(x=>x.k==='m'&&x.i===S.sel);
  ti.value=m.text||'';ti.placeholder=seg&&seg.cap&&!m.text?'Vorgabe: '+seg.cap:'Kein Text';
  ti.oninput=()=>{m.text=ti.value;refresh();capHintUpd()};
  capHintUpd();
}
function updTrim(){
  const m=S.media[S.sel];if(!m||S.sel>=T().slots.length)return;const vid=m.type==='vid',sel=$('tsel');
  if(vid){const [a,b]=vidRange(m,S.sel);sel.style.left=(a/m.dur*100)+'%';sel.style.width=((b-a)/m.dur*100)+'%';
    $('tinfo').innerHTML='';[['Start',sec(a)],['Länge',sec(clipLen(m,S.sel))],['Ende',sec(b)]].forEach(([k,v])=>{const sp=document.createElement('span');sp.textContent=k+' '+v;$('tinfo').append(sp)})}
  else{const L=clipLen(m,S.sel);sel.style.left='0';sel.style.width=(L/8*100)+'%';
    $('tinfo').innerHTML='';[['Länge',sec(L)],['','rechten Rand ziehen · 1 bis 8 s']].forEach(([k,v])=>{const sp=document.createElement('span');sp.textContent=(k?k+' ':'')+v;$('tinfo').append(sp)})}
  const c=$('strip').children[S.sel];if(c)c.lastChild.textContent=sec(clipLen(m,S.sel));
  $('cutInfo').firstChild&&($('cutInfo').textContent=$('cutInfo').textContent.replace(/: [\d,]+ s/,': '+sec(total)));
}
/* Zuschneiden mit Finger oder Maus */
let tdrag=null,tRaf=0,cedTab='len';
$('cedTabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;cedTab=b.dataset.t;selBlur=null;if(cedTab==='blur')pausePlay();renderCut();seekClip();if(!paused)sofortAbspielen()});
$('trim').addEventListener('pointerdown',e=>{
  const m=S.media[S.sel];if(!m)return;const r=$('trim').getBoundingClientRect(),vid=m.type==='vid';
  const f=(e.clientX-r.left)/r.width,h=e.target.dataset.h;
  if(vid){const [a,b]=vidRange(m,S.sel);const fa=a/m.dur,fb=b/m.dur;
    tdrag={m,vid,r,kind:h||(f>fa&&f<fb?'mid':(Math.abs(f-fa)<Math.abs(f-fb)?'l':'r')),a,b,f0:f}}
  else tdrag={m,vid,r,kind:'r'};
  pausePlay();try{$('trim').setPointerCapture(e.pointerId)}catch(err){}
  moveTrim(e);
});
function moveTrim(e){
  if(!tdrag)return;const {m,r}=tdrag,f=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
  if(tdrag.vid){
    const D=m.dur,min=.5;let a=m.in||0,b=tdrag.b;
    if(tdrag.kind==='l'){a=Math.min(f*D,b-min);a=Math.max(0,a)}
    else if(tdrag.kind==='r'){b=Math.max(f*D,a+min);b=Math.min(D,b)}
    else{const len=tdrag.b-tdrag.a;a=Math.max(0,Math.min(D-len,tdrag.a+(f-tdrag.f0)*D));b=a+len}
    m.in=Math.round(a*10)/10;m.out=Math.round(b*10)/10;tdrag.b=m.out;
  }else m.len=Math.round(Math.max(1,Math.min(8,f*8))*10)/10;
  if(!tRaf)tRaf=requestAnimationFrame(()=>{tRaf=0;refresh();updTrim();
    const s=segs.find(x=>x.k==='m'&&x.i===S.sel);if(s)seek(tdrag&&tdrag.kind==='r'?Math.max(s.t,s.t+s.d-.5):s.t+.01)});
}
$('trim').addEventListener('pointermove',moveTrim);
const endTrim=()=>{if(!tdrag)return;tdrag=null;renderCut();seekClip();if(paused)togglePlay();else sofortAbspielen()};
$('trim').addEventListener('pointerup',endTrim);$('trim').addEventListener('pointercancel',endTrim);
function capHintUpd(){const h=$('capHint');if(!h)return;const sg=segs.find(x=>x.k==='m'&&x.i===S.sel);h.textContent=sg&&sg.cap&&String(sg.cap).trim()?'Tipp den Text in der Vorschau an und zieh ihn, wohin du willst. Ecke ziehen = Größe.':'Dieser Clip hat gerade keinen Text. Schreib oben einen, dann kannst du ihn gestalten und verschieben.'}
$('cedOpts').addEventListener('click',e=>{
  const m=S.media[S.sel],b=e.target.closest('[data-rate],[data-move],[data-ts],[data-treset],[data-fx],[data-bsz],[data-bdel],[data-tanim],[data-gfx]');if(!m||!b||b.disabled)return;
  if(b.dataset.fx!=null){m.fx=b.dataset.fx||undefined;renderCut();seekClip();return}
  if(b.dataset.bsz){const v=+b.dataset.bsz;if(selBlur)selBlur.r=v;else blurSz=v;renderCut();return}
  if(b.dataset.bdel){if(b.dataset.bdel==='all')m.blurs=[];else m.blurs=(m.blurs||[]).filter(x=>x!==selBlur);selBlur=null;renderCut();return}
  if(b.dataset.rate){const [a0,o]=vidRange(m,S.sel);m.in=a0;m.out=o;m.rate=+b.dataset.rate}
  if(b.dataset.move)m.move=b.dataset.move;
  if(b.dataset.ts)m.ts=b.dataset.ts;
  if(b.dataset.tanim)m.tanim=b.dataset.tanim;
  if(b.dataset.gfx!=null){m.gfx=b.dataset.gfx||undefined;refresh();renderCut();seekClip();if(!paused&&!GFX_POS.includes(m.gfx))sofortAbspielen();return}
  if(b.dataset.treset){delete m.tx;delete m.ty;delete m.tsz}
  refresh();renderCut();seekClip();if(!paused)sofortAbspielen();
});
$('cedDone').onclick=()=>{S.sel=-1;blurMode=false;selBlur=null;renderCut()};
sortify($('strip'),ni=>{S.sel=ni;cutChanged()});
function seekClip(){const s=segs.find(x=>x.k==='m'&&x.i===S.sel);if(s)seek(s.t+(paused?Math.min(.6,s.d*.4):.01))}
function cutChanged(){refresh();renderCut();seekClip()}
$('mvL').onclick=()=>{const i=S.sel;[S.media[i-1],S.media[i]]=[S.media[i],S.media[i-1]];S.sel--;cutChanged()};
$('mvR').onclick=()=>{const i=S.sel;[S.media[i+1],S.media[i]]=[S.media[i],S.media[i+1]];S.sel++;cutChanged()};
$('del').onclick=()=>{S.media.splice(S.sel,1);S.sel=-1;renderGrid();cutChanged()};
$('tempo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.tempo=+b.dataset.v;refresh();renderCut()});

