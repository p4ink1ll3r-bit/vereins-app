/* ---------- Werkzeuge „Texte“, „Stil und Farbe“, „Effekte“, „Ton“ (Schritt 3: Bearbeiten) ---------- */
function renderAdj(){
  const t=T(),box=$('fields');box.innerHTML='';
  for(const f of t.fields){
    const l=document.createElement('label');l.className='f';l.textContent=f.l;
    const i=document.createElement('input');i.value=S.fields[t.id][f.k];i.maxLength=60;
    i.oninput=()=>{S.fields[t.id][f.k]=i.value;S.edited[t.id]=true;refresh()};l.append(i);box.append(l);
  }
  $('tplSel').innerHTML=TPL.map(x=>`<option value="${x.id}" ${x.id===S.tpl?'selected':''}>${x.name}</option>`).join('');

  $('optIntro').checked=S.intro;$('optOutro').checked=S.outro;$('optSound').checked=S.sound;
  $('soundRow').hidden=!S.media.some(m=>m.type==='vid');
  renderVideoStil();renderLook();renderVoice();
}
let fxWahl=new Set();
function renderLook(){
  const m0=S.media.find(m=>m.type==='img')||S.media[0],box=$('lookSel');box.innerHTML='';
  LOOKS2.forEach(([k,l])=>{
    const b=document.createElement('button');b.className='lk'+(S.look===k?' on':'');b.dataset.look=k;b.setAttribute('aria-label','Farbe '+l);
    const c=document.createElement('canvas');c.width=90;c.height=160;
    if(m0){const keep=ctx;ctx=c.getContext('2d');ctx.setTransform(90/W,0,0,90/W,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const src=m0.type==='img'?m0.el:(m0.sm||m0.el);cover(src,.5,0,0);const fx0=m0.fx;m0.fx='none';lookApply(m0,99,1,k);m0.fx=fx0;ctx=keep}
    const s=document.createElement('small');s.textContent=l;b.append(c,s);box.append(b);
  });
  $('optAuto').checked=S.auto;
  $('trSel').innerHTML=TRANS_WAHL.map(([v,l])=>`<button class="chip ${(S.trans||'vorlage')===v?'on':''}" data-tr="${v}">${l}</button>`).join('');
  $('optLogo').checked=!!S.logoAnim;
  /* Auswahl, für welche Clips der Effekt gilt: alle oder einzelne Nummern */
  const nClips=Math.min(S.media.length,T()?T().slots.length:0);
  fxWahl=new Set([...fxWahl].filter(i=>i<nClips));
  $('fxClips').innerHTML=`<button class="chip ${fxWahl.size?'':'on'}" data-fxc="alle">Alle Clips</button>`+Array.from({length:nClips},(_,i)=>`<button class="chip nr ${fxWahl.has(i)?'on':''}" data-fxc="${i}" aria-label="Clip ${i+1}">${i+1}</button>`).join('');
  const gewaehlt=fxWahl.size?[...fxWahl].map(i=>fxOf(S.media[i])):[S.fx||'none'],gleich=gewaehlt.every(x=>x===gewaehlt[0])?gewaehlt[0]:null;
  $('fxSel').innerHTML=FX.map(([v,l])=>`<button class="chip ${gleich===v?'on':''}" data-gfx="${v}">${l}</button>`).join('');
  $('lookSum').textContent=LOOKS2.find(x=>x[0]===S.look)[1]+(S.fx!=='none'?' · '+FX.find(x=>x[0]===S.fx)[1]:'');
  $('tonSum').textContent=S.voice?'mit Sprachaufnahme':S.sound?'Originalton an':'';
}
$('lookSel').addEventListener('click',e=>{const b=e.target.closest('[data-look]');if(!b)return;S.look=b.dataset.look;renderLook()});
$('optAuto').onchange=e=>{S.auto=e.target.checked;renderLook()};
$('fxSel').addEventListener('click',e=>{const b=e.target.closest('[data-gfx]');if(!b)return;const v=b.dataset.gfx;
  if(fxWahl.size)fxWahl.forEach(i=>{if(S.media[i])S.media[i].fx=v});
  else{S.fx=v;S.media.forEach(m=>delete m.fx)} /* „Alle Clips“ gilt wirklich für alle */
  renderLook();refresh();const ziel=fxWahl.size?Math.min(...fxWahl):0,s=segs.find(x=>x.k==='m'&&x.i===ziel);if(s)seek(s.t+.01)});
$('fxClips').addEventListener('click',e=>{const b=e.target.closest('[data-fxc]');if(!b)return;const v=b.dataset.fxc;
  if(v==='alle')fxWahl.clear();else{const i=+v;fxWahl.has(i)?fxWahl.delete(i):fxWahl.add(i)}
  renderLook();if(v!=='alle'){const s=segs.find(x=>x.k==='m'&&x.i===+v);if(s)seek(s.t+.01)}});
$('tplSel').onchange=e=>{freshDyn();S.tpl=e.target.value;S.express=false;refresh();pt=0;renderAdj()};

$('optIntro').onchange=e=>{S.intro=e.target.checked;refresh()};
$('optOutro').onchange=e=>{S.outro=e.target.checked;refresh()};
$('optSound').onchange=e=>{S.sound=e.target.checked;if(S.sound)unlockSound();else pauseVids();cur=-1;renderLook()};

$('trSel').addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(!b)return;S.trans=b.dataset.tr;renderLook();refresh();const s=segs.filter(x=>x.k==='m')[1];if(s)seek(Math.max(0,s.t-.4))});
$('optLogo').onchange=e=>{S.logoAnim=e.target.checked;cur=-1;refresh();const o=segs.find(x=>x.k==='outro');if(o)seek(o.t+.01)};
