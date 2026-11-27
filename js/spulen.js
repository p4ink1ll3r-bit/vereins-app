/* ---------- Leiste unter der Vorschau: antippen oder ziehen = vor- und zurückspulen ---------- */
const mmss=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let spulZug=null,zeitText='';
function zeigeStand(t){
  const p=total?Math.max(0,Math.min(1,t/total))*100:0;
  $('pg').style.width=p+'%';$('pgKnopf').style.left=p+'%';
  const x=mmss(t)+' / '+mmss(total);
  if(x!==zeitText){zeitText=x;$('zeit').textContent=x;$('prog').setAttribute('aria-valuenow',Math.round(p));$('prog').setAttribute('aria-valuetext',x)}
}
function spuleZu(t){
  /* Läuft im Clip-Editor nur ein Clip in Schleife: Wer aus ihm hinausspult, verlässt den Editor */
  if(view==='cut'&&S.sel>=0){
    const s=segs.find(x=>x.k==='m'&&x.i===S.sel);
    if(!s||t<s.t||t>=s.t+s.d){S.sel=-1;blurMode=false;selBlur=null;renderCut()}
  }
  seek(t);
}
const stelle=e=>{const r=$('prog').querySelector('.spur').getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*total};
$('prog').addEventListener('pointerdown',e=>{
  if(recorder||vrec||!segs.length)return;
  e.preventDefault();
  spulZug={lief:!paused};pausePlay();
  try{$('prog').setPointerCapture(e.pointerId)}catch(err){}
  spuleZu(stelle(e));
});
$('prog').addEventListener('pointermove',e=>{if(spulZug)spuleZu(stelle(e))});
function spulEnde(){
  if(!spulZug)return;
  const lief=spulZug.lief;spulZug=null;
  if(lief){paused=false;updPlay();sofortAbspielen()} /* Loslassen zählt als Antippen, so kommt der Ton mit */
}
$('prog').addEventListener('pointerup',spulEnde);
$('prog').addEventListener('pointercancel',spulEnde);
$('prog').addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();spuleZu(pt+(e.key==='ArrowLeft'?-1:1));
});
