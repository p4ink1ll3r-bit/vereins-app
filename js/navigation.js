/* ---------- Navigation ---------- */
for(const b of document.querySelectorAll('.tabs button'))b.onclick=()=>{
  const t=b.dataset.tab;
  if(t==='create')show(lastCreate==='setup'&&localStore()?'media':lastCreate);
  else show(t);
};
$('reset').onclick=()=>{try{localStorage.removeItem('vr-club');localStorage.removeItem('vr-saved');localStorage.removeItem('vr-my');localStorage.removeItem('vr-style');localStorage.removeItem('vr-hist');localStorage.removeItem('vr-words');localStorage.removeItem('vr-loc')}catch(e){}loc=null;myEvents=[];histV=[];learned={};
  assiLeeren();S.club={...DEFAULT_CLUB};S.design=null;S.farbe=null;S.farbe2=null;logoImg=null;S.media=[];S.tpl=null;S.subs.words=null;S.subs.on=false;selW=-1;hist=[];fut=[];S.started=0;savedEv.clear();
  applyColor();renderGrid();setupCtx='create';lastCreate='setup';show('setup')};
$('next').onclick=()=>{
  if(view==='setup'){
    const erstesMal=!localStore();
    S.club.name=$('cName').value.trim()||'Unser Verein';
    let ig=$('cInsta').value.trim();if(ig&&!ig.startsWith('@'))ig='@'+ig;S.club.insta=ig;
    if(setupCtx==='settings'){S.club.web=$('cWeb').value.trim();S.club.kontakt=$('cKontakt').value.trim();S.club.telefon=$('cTel').value.trim()}
    try{localStorage.setItem('vr-club',JSON.stringify(S.club))}catch(e){}
    if(setupCtx==='settings'){const nx=$('next');nx.textContent='Gespeichert ✓';setTimeout(()=>{if(view==='setup')nx.textContent='Speichern'},1500)}
    else show(erstesMal?'start':'media');
  }else if(view==='media'){if(assiAktiv()&&!assiStand.fremd){assiErstellen();return}if(S.preset&&S.tpl){S.preset=false;startCut()}else show('tpl')}
  else if(view==='tpl'){S.tpl=shown[act].id;S.express=false;startCut()}
  else if(view==='cut')show('adj');
  else if(view==='adj')show('sub');
  else if(view==='sub'){if(S.subs.words)openDone();else makeSubs()}
};
$('quick').onclick=()=>{S.sel=-1;if(view==='cut')renderCut();openDone()};
$('back').onclick=()=>{show({setup:'media',tpl:'media',cut:'tpl',adj:'cut',sub:'adj'}[view]||'media')};
$('doneBack').onclick=()=>{doneTok++;if(recorder){const r=recorder;recorder=null;r.stop()}S.fmt='reel';refresh();paused=false;updPlay();$('done').hidden=true};
$('doneNew').onclick=()=>{doneTok++;if(recorder){const r=recorder;recorder=null;r.stop()}$('done').hidden=true;lastBlob=null;if(S.voice){S.voice.el.pause();S.voice=null}S.fmt='reel';S.design=null;S.farbe=null;S.farbe2=null;S.media=[];S.tpl=null;S.edited={};S.express=false;S.preset=false;$('xIn').value='';assiLeeren();S.subs.words=null;S.subs.on=false;selW=-1;hist=[];fut=[];S.started=0;S.sel=0;renderGrid();show('media')};

