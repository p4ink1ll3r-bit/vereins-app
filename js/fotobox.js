/* ---------- Fotobox ---------- */
let boxItems=[],boxSel='allg',boxPick=new Set(),boxKind='img',boxFolder=null;
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayName=k=>{const d=new Date(k+'T12:00:00'),t=dayKey(Date.now()),y=dayKey(Date.now()-864e5);return k===t?'Heute':k===y?'Gestern':d.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'long',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'})};
const slug=x=>String(x||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function boxes(){
  const own=myEvents.filter(e=>istFest(e)&&daysTo(e.date)>=-30).sort((a,b)=>a.date.localeCompare(b.date)).map(e=>({id:'e-'+e.date+'-'+slug(e.title),name:e.title,sub:dfmt(e.date,{day:'numeric',month:'long'})}));
  return [{id:'allg',name:'Allgemein',sub:'für alles'},...own];
}
const curBox=()=>boxes().find(b=>b.id===boxSel)||boxes()[0];
const APP_URL=location.origin+location.pathname; /* die Adresse, unter der die App gerade läuft */
const boxUrl=b=>`${APP_URL}#gast-${b.id}`;
function qrSvg(text,el){
  el.innerHTML='';
  if(!window.qrcode){el.classList.add('noqr');el.textContent='QR-Code wird geladen …';return}
  el.classList.remove('noqr');
  try{const q=qrcode(0,'M');q.addData(text);q.make();el.innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){el.textContent='QR-Code konnte nicht erzeugt werden.'}
}
function renderBox(){
  const bs=boxes();if(!bs.some(b=>b.id===boxSel))boxSel='allg';const b=curBox();
  $('boxSel').innerHTML=bs.map((x,k)=>`<button class="chip ${x.id===boxSel?'on':''}" data-k="${k}"></button>`).join('');
  [...$('boxSel').children].forEach((c,k)=>{c.dataset.b=bs[k].id;c.textContent=bs[k].name+(boxItems.filter(i=>i.box===bs[k].id).length?' ('+boxItems.filter(i=>i.box===bs[k].id).length+')':'')});
  $('boxName').textContent=b.id==='allg'?'Fotobox „Allgemein“':'Fotobox „'+b.name+'“';
  $('boxLink').textContent=boxUrl(b);qrSvg(boxUrl(b),$('qr'));
  const all=boxItems.filter(i=>i.box===b.id),nI=all.filter(i=>i.type==='img').length,nV=all.length-nI;
  $('boxCnt').textContent=all.length?`Eingegangen: ${all.length} ${all.length===1?'Datei':'Dateien'}`:'Eingegangen';
  $('boxEmpty').hidden=!!all.length;$('boxKind').hidden=!all.length;
  const kb=$('boxKind').children;kb[0].textContent=`Fotos (${nI})`;kb[1].textContent=`Videos (${nV})`;
  [...kb].forEach(x=>x.classList.toggle('on',x.dataset.k===boxKind));
  const kind=all.filter(i=>i.type===boxKind),groups={};
  kind.forEach(i=>{const k=dayKey(i.date||i.at||Date.now());(groups[k]=groups[k]||[]).push(i)});
  const keys=Object.keys(groups).sort().reverse();
  if(boxFolder&&!groups[boxFolder])boxFolder=null;
  $('folderView').hidden=!boxFolder;$('boxFolders').hidden=!!boxFolder;
  const fo=$('boxFolders');fo.innerHTML='';
  if(all.length&&!kind.length){const p=document.createElement('p');p.className='demo';p.textContent=boxKind==='img'?'Noch keine Fotos in dieser Fotobox.':'Noch keine Videos in dieser Fotobox.';fo.append(p)}
  keys.forEach(k=>{
    const its=groups[k].sort((a,c)=>(a.date||0)-(c.date||0)),sel=its.filter(i=>boxPick.has(i)).length;
    const f=document.createElement('button');f.className='folder';f.setAttribute('aria-label',`Ordner ${dayName(k)}, ${its.length} ${boxKind==='img'?'Fotos':'Videos'}`);
    const st=document.createElement('div');st.className='stack';its.slice(0,3).forEach(i=>{const t=thumb(i);st.append(t)});
    const ic=document.createElement('span');ic.className='fic';ic.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    const tt=document.createElement('b');tt.textContent=dayName(k);
    const sm=document.createElement('small');sm.textContent=`${its.length} ${boxKind==='img'?(its.length===1?'Foto':'Fotos'):(its.length===1?'Video':'Videos')}`+(sel?` · ${sel} ausgewählt`:'');
    f.append(st,ic,tt,sm);f.onclick=()=>{boxFolder=k;renderBox();window.scrollTo(0,$('boxCnt').offsetTop-80)};fo.append(f);
  });
  const g=$('boxGrid');g.innerHTML='';
  const list=boxFolder?groups[boxFolder].sort((a,c)=>(a.date||0)-(c.date||0)):[];
  if(boxFolder){$('folderT').textContent=dayName(boxFolder);$('folderS').textContent=`${list.length} ${boxKind==='img'?(list.length===1?'Foto':'Fotos'):(list.length===1?'Video':'Videos')}`;
    $('boxAll').textContent=list.length&&list.every(i=>boxPick.has(i))?'Keine auswählen':'Alle auswählen'}
  list.forEach(it=>{
    const d=document.createElement('button');d.className='th bx'+(boxPick.has(it)?' on':'');d.setAttribute('aria-pressed',boxPick.has(it));d.setAttribute('aria-label',(it.by||'Gast')+(it.type==='vid'?', Video':', Foto'));
    d.append(thumb(it));
    const by=document.createElement('span');by.className='by';by.textContent=it.by||'Gast';d.append(by);
    if(it.type==='vid'){const v=document.createElement('span');v.className='v';v.textContent='Video '+Math.round(it.dur)+' s';d.append(v)}
    const ck=document.createElement('span');ck.className='ck';ck.textContent='✓';d.append(ck);
    d.onclick=()=>{boxPick.has(it)?boxPick.delete(it):boxPick.add(it);renderBox()};
    g.append(d);
  });
  const n=all.filter(i=>boxPick.has(i)).length,bar=$('boxBar');
  bar.hidden=!n||view!=='fotobox';if(n)$('boxUse').textContent=`Video machen (${n})`;
}
$('boxSel').addEventListener('click',e=>{const c=e.target.closest('[data-b]');if(!c)return;boxSel=c.dataset.b;boxPick.clear();boxFolder=null;renderBox()});
$('boxKind').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;boxKind=b.dataset.k;boxFolder=null;renderBox()});
$('folderBack').onclick=()=>{boxFolder=null;renderBox()};
$('boxAll').onclick=()=>{const list=boxItems.filter(i=>i.box===boxSel&&i.type===boxKind&&dayKey(i.date||i.at||Date.now())===boxFolder),all=list.every(i=>boxPick.has(i));list.forEach(i=>all?boxPick.delete(i):boxPick.add(i));renderBox()};
$('boxDel').onclick=()=>{boxItems=boxItems.filter(i=>!boxPick.has(i));boxPick.clear();renderBox()};
$('boxUse').onclick=()=>{
  const pick=boxItems.filter(i=>boxPick.has(i)&&i.box===boxSel).slice(0,20-S.media.length);
  pick.forEach(i=>{if(!S.media.includes(i))S.media.push(i)});boxPick.clear();$('boxBar').hidden=true;
  const b=curBox(),ev=myEvents.find(e=>'e-'+e.date+'-'+slug(e.title)===b.id);
  if(!S.started)S.started=Date.now();
  if(ev&&!S.tpl){S.tpl=daysTo(ev.date)<0?'rueck':'foto';delete S.fields[S.tpl];ensureFields(S.tpl);Object.assign(S.fields[S.tpl],S.tpl==='rueck'?{sub:ev.title,title:'Danke an alle Helfer und Gäste!'}:{sub:ev.title});S.edited[S.tpl]=true;S.preset=true}
  renderGrid();show('media');toast(`${pick.length} ${pick.length===1?'Datei':'Dateien'} aus der Fotobox übernommen.`);
};
$('linkCopy').onclick=async()=>{try{await navigator.clipboard.writeText(boxUrl(curBox()));$('linkCopy').textContent='Kopiert ✓'}catch(e){$('linkCopy').textContent='Bitte selbst kopieren'}setTimeout(()=>{$('linkCopy').textContent='Link kopieren'},1800)};
$('qrBig').onclick=()=>{const b=curBox();$('qrBigT').textContent=b.id==='allg'?'Fotos für '+S.club.name:'Fotos vom '+b.name;$('qrBigL').textContent=boxUrl(b);qrSvg(boxUrl(b),$('qrBigBox'));$('qrSheet').hidden=false};
$('qrClose').onclick=()=>{$('qrSheet').hidden=true};
/* Gäste-Seite (Vorschau) */
let gFiles=[];
function openGuest(standalone){
  document.body.classList.toggle('guestmode',!!standalone);$('gCancel').hidden=!!standalone;$('gClose').textContent=standalone?'Zur App':'Fertig';
  const b=curBox(),av=$('gAv');av.innerHTML='';
  if(S.club.logo){const im=document.createElement('img');im.src=S.club.logo;im.alt='';av.append(im)}else{av.textContent=initials(S.club.name);av.style.background=S.club.color;av.style.color=ink(S.club.color)}
  $('gClub').textContent=S.club.name;$('gTitle').textContent=b.id==='allg'?'Teil deine Fotos mit uns':'Fotos vom '+b.name;
  gFiles=[];$('gSel').textContent='';$('gOk').checked=false;$('gForm').hidden=false;$('gDone').hidden=true;updG();$('guestSheet').hidden=false;
}
function updG(){$('gUp').disabled=!(gFiles.length&&$('gOk').checked);$('gUp').textContent=gFiles.length?`${gFiles.length} ${gFiles.length===1?'Datei':'Dateien'} hochladen`:'Hochladen'}
$('guestPrev').onclick=()=>openGuest(false);
$('gFile').onchange=e=>{gFiles=[...e.target.files];e.target.value='';$('gSel').textContent=gFiles.length?`${gFiles.length} ausgewählt`:'';updG()};
$('gOk').onchange=updG;
$('gCancel').onclick=$('gClose').onclick=()=>{const sa=document.body.classList.contains('guestmode');document.body.classList.remove('guestmode');$('guestSheet').hidden=true;if(sa){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){location.hash=''}show('fotobox')}else renderBox()};
$('gMore').onclick=()=>openGuest(document.body.classList.contains('guestmode'));
$('gUp').onclick=async()=>{
  const by=$('gName').value.trim(),b=curBox();$('gUp').disabled=true;$('gUp').textContent='Wird hochgeladen …';
  let n=0;for(const f of gFiles){const it=await loadItem(f);if(it.bad)continue;it.by=by;it.box=b.id;it.at=Date.now();boxItems.push(it);n++}
  $('gForm').hidden=true;$('gDone').hidden=false;
  $('gDoneT').textContent=n?`${n} ${n===1?'Datei ist':'Dateien sind'} geladen. In der Testversion bleiben sie auf diesem Handy.`:'Die Dateien konnten leider nicht geöffnet werden.';
};
$('boxSample').onclick=async()=>{
  const names=['Sepp','Anna','Toni','Lena','Gast','Maxi'];
  for(let i=0;i<6;i++){const im=sample(i);try{await im.decode()}catch(e){}boxItems.push({type:'img',el:im,url:im.src,len:null,sm:small(im),by:names[i],box:boxSel,at:Date.now(),date:Date.now()-[0,0,1,1,1,6][i]*864e5-i*6e5})}
  renderBox();
};
function guestFromHash(){const h=decodeURIComponent(location.hash||'');if(!h.startsWith('#gast'))return false;const id=h.slice(6);boxSel=boxes().some(b=>b.id===id)?id:'allg';openGuest(true);return true}
window.addEventListener('hashchange',guestFromHash);
document.addEventListener('DOMContentLoaded',()=>{if(view==='fotobox')renderBox()});
window.addEventListener('load',()=>{if(view==='fotobox')renderBox()});

