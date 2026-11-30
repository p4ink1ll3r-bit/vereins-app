/* ---------- Abspielen ---------- */
let segs=[],total=0,raf=0,pt=0,last=0,cur=-1,paused=false,recorder=null;
const pauseVids=()=>{S.media.forEach(m=>m.type==='vid'&&m.el.pause());if(S.voice)S.voice.el.pause()};
function refresh(){segs=build();total=segs.reduce((a,s)=>a+s.d,0);timeSubs();if(pt>=total)pt=0;cur=-1}
function play(){stop();refresh();pt=0;paused=false;last=performance.now();raf=requestAnimationFrame(frame);updPlay()}
function stop(){cancelAnimationFrame(raf);raf=0;pauseVids()}
function seek(t){pt=Math.max(0,Math.min(total-.01,t));cur=-1}
function updPlay(){$('playBtn').textContent=paused?'▶ Abspielen':'❚❚ Pause';$('bigPlay').hidden=!paused;$('ppIcon').setAttribute('d',paused?'M8 5v14l11-7z':'M7 5h4v14H7zM13 5h4v14h-4z');$('ppBtn').setAttribute('aria-label',paused?'Abspielen':'Pause')}
$('ppBtn').onclick=e=>{e.stopPropagation();togglePlay();if(!paused)unlockSound()};
$('sndBtn').onclick=e=>{e.stopPropagation();tonKnopf()};
$('sndBtn').addEventListener('pointerdown',e=>e.stopPropagation());
document.addEventListener('keydown',e=>{if(e.code==='Space'&&EDIT.includes(view)&&$('done').hidden&&!/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();togglePlay()}});
function togglePlay(){paused=!paused;if(paused)pauseVids();cur=-1;updPlay();updSnd();if(!paused)sofortAbspielen()}
/* Handys (vor allem das iPhone) erlauben Ton nur, wenn das Video direkt im Antippen startet,
   nicht erst beim nächsten Bild. Deshalb wird hier sofort gezeichnet und abgespielt. */
function sofortAbspielen(){if(raf&&!recorder&&segs.length){cur=-1;render(pt)}}
/* Ton: Browser erlauben Ton oft nur nach einem Antippen. Dann nicht still stumm schalten, sondern „Ton an“ anbieten. */
let soundBlocked=false,vorschauStumm=false,tonStand='',letzterStart=0;
function curSeg(){return segs.find(s=>pt>=s.t&&pt<s.t+s.d)}
/* Nur ein echtes Verbot zählt. Ein „abgebrochen“ entsteht ganz normal, wenn schnell neu gestartet oder
   angehalten wird. Früher hat die App das als Verbot gedeutet und das laufende Video stumm geschaltet. */
const istVerbot=e=>!!e&&e.name==='NotAllowedError';
/* Lautsprecher in der Vorschau: schaltet nur das, was man beim Bearbeiten hört, nicht das fertige Video */
function updSnd(){
  const aus=vorschauStumm||soundBlocked,gesperrt=soundBlocked&&!vorschauStumm,stand=(EDIT.includes(view)?1:0)+''+aus+gesperrt;
  if(stand===tonStand)return;tonStand=stand;
  const k=$('sndBtn');k.hidden=!EDIT.includes(view);k.classList.toggle('aus',aus);k.classList.toggle('gesperrt',gesperrt);
  k.setAttribute('aria-pressed',!aus);k.setAttribute('aria-label',aus?'Ton einschalten':'Ton ausschalten');
  $('sndPfad').setAttribute('d',aus?'M16 9.5l5 5M21 9.5l-5 5':'M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11');
  $('sndText').hidden=!gesperrt;
}
function tonKnopf(){
  const s=curSeg(),m=s&&s.k==='m'&&s.m.type==='vid'?s.m:null;
  if(vorschauStumm||soundBlocked){
    const warGesperrt=soundBlocked;vorschauStumm=false;
    if(warGesperrt){soundBlocked=false;unlockSound()}
    else if(m&&!paused&&!m.el.paused)m.el.muted=!soundOn(m);else sofortAbspielen();
    if(m&&!soundOn(m))toast('Bei diesem Video ist der Originalton ausgeschaltet. Einschalten kannst du ihn beim Clip oder unter „Ton“.');
  }else{
    vorschauStumm=true;
    S.media.forEach(x=>{if(x.type==='vid')x.el.muted=true});if(S.voice)S.voice.el.muted=true;
    toast('Vorschau ist stumm. Am fertigen Video ändert das nichts.');
  }
  updSnd();
}
function tryPlay(v,want){
  if(vrec||(vorschauStumm&&!recorder))want=false;v.volume=S.voice&&S.duck?.3:1;
  v.muted=!want;if(want&&actx&&actx.state!=='running')actx.resume().catch(()=>{});
  letzterStart=performance.now();
  const p=v.play();if(!p||!p.then)return;
  p.then(()=>{if(want&&soundBlocked){soundBlocked=false;updSnd()}})
   .catch(e=>{v.dataset.fehler=e.name;if(!istVerbot(e))return;if(want){soundBlocked=true;updSnd()}v.muted=true;v.play().catch(()=>{})});
}
/* Absicherung: Bleibt das gezeigte Video trotzdem stehen oder stumm, wird das von selbst berichtigt */
function tonWaechter(){
  if(paused||recorder||vrec)return;
  const s=curSeg();if(!s||s.k!=='m'||s.m.type!=='vid')return;
  const v=s.m.el;
  if(v.seeking||v.ended||performance.now()-letzterStart<700)return;
  if(v.paused)tryPlay(v,soundOn(s.m));
  else if(v.muted&&soundOn(s.m)&&!vorschauStumm&&!soundBlocked){v.muted=false;letzterStart=performance.now()}
}
function unlockSound(){
  if(vorschauStumm)return;
  if(actx&&actx.state!=='running')actx.resume().catch(()=>{});
  const s=curSeg(),cur0=s&&s.k==='m'?s.m:null;
  if(S.voice){const a=S.voice.el;const p=a.play();if(p&&p.then)p.then(()=>{soundBlocked=false;updSnd();syncVoice()}).catch(()=>{})}
  const vids=[...new Set(segs.filter(x=>x.k==='m'&&x.m.type==='vid'&&soundOn(x.m)).map(x=>x.m))];if(!vids.length)return;
  if(paused){paused=false;updPlay()}
  let ok=false;
  vids.forEach(m=>{const v=m.el;v.muted=false;const p=v.play();
    if(p&&p.then)p.then(()=>{ok=true;soundBlocked=false;updSnd();if(m!==cur0)v.pause()}).catch(e=>{if(!istVerbot(e))return;if(!ok){soundBlocked=true;updSnd()}if(m===cur0){v.muted=true;v.play().catch(()=>{})}})});
}
document.addEventListener('pointerdown',()=>{if(actx&&actx.state!=='running')actx.resume().catch(()=>{})},true);
document.addEventListener('pointerdown',e=>{if(soundBlocked&&EDIT.includes(view)&&!e.target.closest('#sndBtn,#prog'))unlockSound()},true);
function render(t){
  let i=segs.findIndex(s=>t>=s.t&&t<s.t+s.d);if(i<0)i=segs.length-1;const s=segs[i];if(!s)return;
  if(i!==cur){
    pauseVids();
    if(s.k==='m'&&s.m.type==='vid'){const v=s.m.el,mm=s.m,rt=mm.rate||1;try{v.playbackRate=rt*(recorder||typeof vorschauTempo==='undefined'?1:vorschauTempo);v.currentTime=Math.max(0,Math.min((mm.in||0)+(t-s.t)*rt,(v.duration||99)-.05))}catch(e){}
      if(!paused)tryPlay(v,soundOn(mm)&&!(recorder&&!mm.an));else v.muted=true}
    cur=i;
  }
  const st=S.subs,zm=st.zoomStart&&t<.3;
  if(zm){const z=1+.12*(1-eo(t/.3));ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2)}
  capBox=null;draw(s,t-s.t);if(zm)ctx.restore();
  if(st.loop&&total>1.4&&t>total-.6&&segs[0]){ctx.save();ctx.globalAlpha=cl((t-(total-.6))/.6);draw(segs[0],.01);ctx.restore()}
  if(typeof malEinblendungen==='function')malEinblendungen(t);
  drawSubs(t);
  if(st.bar){const bh=H*.009;ctx.fillStyle=hlCol();ctx.fillRect(0,st.barPos==='top'?0:H-bh,W*t/total,bh)}
  zeigeStand(t);placeSel();updSnd();
}
function frame(now){
  if(!paused)pt+=(now-last)/1000*(recorder||typeof vorschauTempo==='undefined'?1:vorschauTempo);last=now;
  if(vrec&&pt>=total-.04){stopVoiceRec()}
  syncVoice();
  if(pt>=total){if(recorder){render(total-.001);const r=recorder;recorder=null;r.stop()}pt=0;cur=-1}
  if(view==='cut'&&S.sel>=0&&!recorder&&!tdrag){const fs=segs.find(x=>x.k==='m'&&x.i===S.sel);if(fs&&(pt<fs.t||pt>=fs.t+fs.d)){pt=fs.t+.01;cur=-1}}
  render(pt);tonWaechter();raf=requestAnimationFrame(frame);
}
$('playBtn').onclick=togglePlay;
$('safeBtn').onclick=()=>{const s=$('safe');s.hidden=!s.hidden;$('safeBtn').classList.toggle('on',!s.hidden)};

