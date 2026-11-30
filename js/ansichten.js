/* ---------- Ansichten ---------- */
const STEPS0=0;const STEPS=['media','tpl','cut','adj','sub'],EDIT=['cut','adj','sub'];
let view=hadClub?'start':'setup',tab='start',lastCreate=hadClub?'media':'setup',setupCtx='create';
const hasVid=()=>S.media.some(m=>m.type==='vid');
function updSteps(){const k=STEPS.indexOf(view),n=5;if(tab==='create'&&k>=0)$('stepl').textContent=`Schritt ${k+1} von ${n}`}
function show(v){
  if(!EDIT.includes(v))grossAus();
  if(v!=='tpl')stopMinis();
  if(EDIT.includes(view)&&!EDIT.includes(v))stop();
  if(v!=='cut'){blurMode=false;selBlur=null}
  view=v;
  tab=v==='start'||v==='feste'||v==='fotobox'?v:(v==='setup'&&setupCtx==='settings')?'settings':'create';
  document.body.classList.toggle('onstart',v==='start');
  $('zahnrad').hidden=!(v==='media'||v==='feste'||v==='fotobox');
  if(tab==='create')lastCreate=v;
  for(const b of document.querySelectorAll('.tabs button')){b.classList.toggle('on',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')}
  setTimeout(setzeLeiste,0); /* erst messen, wenn die Ansicht umgeschaltet ist */
  if(typeof setzeStudio==='function')setzeStudio();
  const sid=EDIT.includes(v)?'edit':v;
  for(const s of document.querySelectorAll('.view'))s.hidden=s.id!=='v-'+sid;
  for(const p of EDIT)$('p-'+p).hidden=p!==v;
  document.body.classList.toggle('editing',EDIT.includes(v));if(!EDIT.includes(v)){$('pvwrap').classList.remove('compact');$('pvwrap').style.marginBottom=''}
  const k=STEPS.indexOf(v),inFlow=tab==='create';
  [...$('dots').children].forEach((d,i)=>d.classList.toggle('on',i<=k));
  $('dots').style.visibility=k<0?'hidden':'visible';
  $('stepl').textContent=!inFlow?'':k<0?'Einrichtung':'';updSteps();
  $('back').hidden=!inFlow||v==='media'||(v==='setup'&&!localStore());
  $('bar').hidden=v==='start'||v==='feste'||v==='fotobox'||(v==='media'&&!S.media.length);
  const nx=$('next');
  nx.textContent={setup:'Speichern',media:S.preset&&S.tpl?'Weiter: Schnitt':'Weiter: Vorlage wählen',cut:'Weiter: Anpassen',adj:'Weiter: Untertitel',sub:S.subs.words?'Speichern & teilen':'Untertitel erstellen'}[v]||'Weiter';
  $('quick').hidden=!(v==='cut'||v==='adj'||(v==='sub'&&!S.subs.words));$('quick').textContent=v==='sub'?'Ohne Untertitel':'Passt so';
  nx.disabled=v==='media'&&!S.media.length;
  if(v==='media'){renderClubLine();renderIdeasAll();renderXcard()}
  if(v==='start')renderStart();
  if(v==='tpl'){renderTiles();$('tplStilBox').hidden=true;$('tplStil').setAttribute('aria-expanded','false');renderVideoStil()}
  if(v==='feste')renderFeste();
  if(v==='fotobox')renderBox();
  if(v!=='fotobox')$('boxBar').hidden=true;
  if(v==='setup'){loadLogo();
    const st=setupCtx==='settings';
    $('setupH').textContent=st?'Einstellungen':'Einmal einrichten';
    $('setupL').textContent=st?'Gilt für alle Videos eures Vereins.':'Das macht eine Person im Verein. Danach sehen alle Videos automatisch nach euch aus.';
    $('startFelder').hidden=!st;$('resetBox').hidden=!st;$('setExtra').hidden=!st;if(st){renderLearned();$('consT').value=consentText()}renderSetup();
  }
  if(EDIT.includes(v)){
    $('editH').textContent={cut:'Der Schnitt',adj:'Anpassen',sub:'Untertitel'}[v];
    if(!raf)play();
    if(v==='cut')renderCut();
    if(v==='adj')renderAdj();
    if(v==='sub'){renderSub();if(chunks.length)seek(chunks[0].s+.01)}
    else selSub=false;
    $('stageHint').hidden=!(v==='sub'&&S.subs.words);
  }
  window.scrollTo(0,0);
}
function renderSetup(){$('cName').value=S.club.name;$('cInsta').value=S.club.insta;$('cWeb').value=S.club.web||'';$('cKontakt').value=S.club.kontakt||'';$('cTel').value=S.club.telefon||'';renderSwatches();renderHauptStil()}
function renderSwatches(){$('sw').innerHTML=COLORS.map(([n,c])=>`<button type="button" aria-label="${n}" data-c="${c}" class="${c===S.club.color?'on':''}" style="background:${c}"></button>`).join('');zeigeEigen()}
/* Eigene Vereinsfarbe: einmal einstellen, danach ist sie überall die Vereinsfarbe */
function zeigeEigen(){
  const c=S.club.color,eigen=!COLORS.some(x=>x[1]===c);
  $('cEigen').value=c;$('eigenKnopf').classList.toggle('on',eigen);$('eigenPunkt').style.background=eigen?c:'';
  $('eigenHinweis').hidden=!(eigen&&kontrast(c,'#f4f3ef')<1.5);
}
$('cEigen').addEventListener('input',e=>{S.club.color=e.target.value.toLowerCase();applyColor();renderSwatches();renderHauptStil()});
$('sw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.club.color=b.dataset.c;applyColor();renderSwatches();renderHauptStil()});
function renderClubLine(){
  const p=$('clubLine');p.innerHTML='';
  const b=document.createElement('button');b.className='clubpill';b.setAttribute('aria-label','Verein ändern');
  const av=document.createElement('span');av.className='av';
  if(S.club.logo){const im=document.createElement('img');im.src=S.club.logo;im.alt='';av.append(im)}else{av.textContent=initials(S.club.name);av.style.background=S.club.color;av.style.color=ink(S.club.color)}
  const nm=document.createElement('span');nm.className='nm';nm.textContent=S.club.name;
  b.append(av,nm);b.onclick=()=>{setupCtx='create';show('setup')};p.append(b);
}
let act=0,catSel='alle',shown=TPL;
const CATS=[['alle','Alle'],['fest','Feste & Termine'],['dienst','Einsatz & Übung'],['leute','Menschen'],['wissen','Wissen']];
function freshDyn(){TPL.forEach(t=>{if(t.dyn&&!S.edited[t.id]){delete S.fields[t.id];ensureFields(t.id)}})}
function renderTiles(keep){
  freshDyn();
  if(keep!==true&&S.tpl&&catSel!=='alle'&&CAT[S.tpl]!==catSel)catSel='alle';
  shown=TPL.filter(t=>catSel==='alle'||CAT[t.id]===catSel);
  $('cats').innerHTML=CATS.map(([v,l])=>`<button class="chip ${v===catSel?'on':''}" data-c="${v}">${l}</button>`).join('');
  $('tiles').innerHTML=shown.map((t,k)=>`<button class="lay" data-id="${t.id}" data-k="${k}" aria-label="Vorlage ${t.name}">
    <div class="mv"><canvas width="270" height="480"></canvas><span class="cnt">${Math.round(buildLen(t.id))} s</span><b>${t.name}</b></div></button>`).join('');
  minis=[...$('tiles').querySelectorAll('.lay')].map((b,k)=>{const sg=build(b.dataset.id);return {k,c:b.querySelector('canvas').getContext('2d'),segs:sg,total:sg.reduce((a,x)=>a+x.d,0),off:k*1.3}});
  mini=true;for(const m of minis){const tt=Math.min(1.2,m.total/2),sg=m.segs.find(x=>tt>=x.t&&tt<x.t+x.d)||m.segs[0];ctx=m.c;ctx.setTransform(m.c.canvas.width/W,0,0,m.c.canvas.width/W,0,0);draw(sg,tt-sg.t)}ctx=mainCtx;mini=false;
  $('cardots').innerHTML=shown.map((t,k)=>`<i data-k="${k}"></i>`).join('');
  act=Math.max(0,shown.findIndex(t=>t.id===S.tpl));updAct();
  requestAnimationFrame(()=>scrollToCard(act,false));
  stopMinis();miniLast=0;miniRaf=requestAnimationFrame(miniLoop);
}
$('cats').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;catSel=b.dataset.c;renderTiles(true)});
function scrollToCard(i,smooth=true){const box=$('tiles'),c=box.children[i];if(!c)return;box.scrollTo({left:c.offsetLeft-(box.clientWidth-c.clientWidth)/2,behavior:smooth?'smooth':'auto'})}
function updAct(){
  const t=shown[act],n=S.media.length;if(!t)return;
  [...$('tiles').children].forEach((c,k)=>c.classList.toggle('act',k===act));
  [...$('cardots').children].forEach((d,k)=>d.classList.toggle('on',k===act));
  $('carInfo').textContent=`${t.slots.length} Medien · ca. ${Math.round(buildLen(t.id))} s · ${[...t.tags,TRANS[t.trans]].join(' · ')}`+(n>t.slots.length?` · nutzt ${t.slots.length} von deinen ${n}`:'');
  $('carPrev').disabled=act===0;$('carNext').disabled=act===shown.length-1;
  if(view==='tpl')$('next').textContent=`„${t.name}“ nehmen`;
}
let carT=0;
$('tiles').addEventListener('scroll',()=>{cancelAnimationFrame(carT);carT=requestAnimationFrame(()=>{
  const box=$('tiles'),cx=box.scrollLeft+box.clientWidth/2;let best=0,bd=1e9;
  [...box.children].forEach((c,k)=>{const d=Math.abs(c.offsetLeft+c.clientWidth/2-cx);if(d<bd){bd=d;best=k}});
  if(best!==act){act=best;updAct()}})},{passive:true});
$('tiles').addEventListener('click',e=>{const b=e.target.closest('.lay');if(!b)return;const k=+b.dataset.k;if(k===act){S.tpl=shown[k].id;S.express=false;startCut()}else scrollToCard(k)});
$('cardots').addEventListener('click',e=>{const d=e.target.closest('[data-k]');if(d)scrollToCard(+d.dataset.k)});
$('carPrev').onclick=()=>scrollToCard(Math.max(0,act-1));
$('carNext').onclick=()=>scrollToCard(Math.min(shown.length-1,act+1));
document.addEventListener('keydown',e=>{if(view!=='tpl'||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
  if(e.key==='ArrowLeft'){e.preventDefault();$('carPrev').click()}if(e.key==='ArrowRight'){e.preventDefault();$('carNext').click()}});
let minis=[],miniRaf=0,miniLast=0;
function stopMinis(){cancelAnimationFrame(miniRaf);miniRaf=0}
function miniLoop(now){
  miniRaf=requestAnimationFrame(miniLoop);
  if(now-miniLast<40)return;miniLast=now;
  mini=true;
  for(const m of minis){
    if(Math.abs(m.k-act)>1)continue;
    const t=(now/1000+m.off)%m.total,s=m.segs.find(x=>t>=x.t&&t<x.t+x.d)||m.segs[0];
    ctx=m.c;ctx.setTransform(m.c.canvas.width/W,0,0,m.c.canvas.width/W,0,0);draw(s,t-s.t);
  }
  ctx=mainCtx;mini=false;
}
function buildLen(id){return build(id).reduce((a,x)=>a+x.d,0)}
function startCut(){
  S.media.forEach(m=>m.len=null);S.sel=-1;$('busyT').textContent='Dein Video wird geschnitten …';$('busy').hidden=false;
  setTimeout(()=>{$('busy').hidden=true;stop();show('cut')},900);
}

