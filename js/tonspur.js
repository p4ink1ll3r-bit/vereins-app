/* ---------- Ton am Handy absichern, Ton-Check und Tonspur ---------- */

/* Das iPhone gibt Ton für jedes Video einzeln frei, und nur direkt beim Antippen.
   Darum werden beim ersten Antippen alle Clip-Videos einmal kurz mit Ton gestartet und gleich wieder angehalten. */
function videosFreigeben(){
  if(recorder||vrec||vorschauStumm)return;
  const s=curSeg(),jetzt=s&&s.k==='m'?s.m:null;
  S.media.forEach(m=>{
    if(m.type!=='vid'||m.el.dataset.frei)return;
    const v=m.el,warStumm=v.muted;
    if(m===jetzt&&!paused){v.dataset.frei='1';return}
    v.muted=false;const p=v.play();
    if(p&&p.then)p.then(()=>{v.dataset.frei='1';if(!(m===curSeg()?.m&&!paused)){v.pause();v.muted=true}}).catch(e=>{v.muted=warStumm;v.dataset.fehler=e.name});
  });
}
document.addEventListener('pointerdown',()=>{if(EDIT.includes(view))videosFreigeben()},true);

/* Ton-Check: Lautsprecher in der Vorschau lange drücken. Zeigt, woran es liegt (bleibt auf dem Gerät). */
function tonCheck(){
  const s=curSeg(),m=s&&s.k==='m'&&s.m.type==='vid'?s.m:S.media.find(x=>x.type==='vid');
  const ua=navigator.userAgent,geraet=/iPhone|iPad/.test(ua)?'iPhone/iPad':/Android/.test(ua)?'Android':'PC',browser=/CriOS|Chrome/.test(ua)?'Chrome':/Firefox|FxiOS/.test(ua)?'Firefox':/Safari/.test(ua)?'Safari':'anderer Browser';
  if(!m){toast('Ton-Check: In diesem Video ist kein Videoclip, nur Fotos. Fotos haben keinen Ton.');return}
  const v=m.el,teile=[
    `Gerät: ${geraet}, ${browser}`,
    `Clip spielt: ${v.paused?'nein':'ja'}`,
    `Stumm geschaltet: ${v.muted?'ja':'nein'}`,
    `Originalton für diesen Clip: ${soundOn(m)?'an':'aus'}`,
    `Lautsprecher in der Vorschau: ${vorschauStumm?'aus':soundBlocked?'vom Browser gesperrt':'an'}`,
    `Tonspur im Video: ${m.peaks===null?'keine gefunden':m.peaks?'vorhanden':'wird noch geprüft'}`,
    `Freigabe zum Abspielen: ${v.dataset.frei?'ja':'nein'}${v.dataset.fehler?' (Meldung: '+v.dataset.fehler+')':''}`,
    `Tonweg über Audio-Verarbeitung: ${m.an?'ja, Zustand '+(actx?actx.state:'?'):'nein'}`
  ];
  if(m.an&&geraet==='iPhone/iPad')teile.push('Tipp: Ist der Stumm-Schalter am iPhone an? Er kann den Ton in der Vorschau abschalten.');
  const k=$('tonCheck');k.querySelector('pre').textContent=teile.join('\n');k.hidden=false;
}
(()=>{const b=$('sndBtn');let t=0,lang=false;
  b.addEventListener('pointerdown',()=>{lang=false;clearTimeout(t);t=setTimeout(()=>{lang=true;tonCheck()},650)});
  const weg=()=>clearTimeout(t);b.addEventListener('pointerup',weg);b.addEventListener('pointercancel',weg);b.addEventListener('pointerleave',weg);
  b.addEventListener('click',e=>{if(lang){e.stopImmediatePropagation();e.preventDefault();lang=false}},true);
  b.addEventListener('contextmenu',e=>e.preventDefault());
})();
$('tonCheckZu').onclick=()=>{$('tonCheck').hidden=true};

/* ---------- Tonspur: zeigt im Schnitt, wo im Video Ton ist und wo gesprochen wird ---------- */
async function tonspurLaden(m){
  if(m.type!=='vid'||m.peaks!==undefined||m.peaksLaedt)return;
  if(!m.file||m.file.size>150*1048576){m.peaks=false;return}
  m.peaksLaedt=true;
  try{
    const buf=await m.file.arrayBuffer(),OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext,ac=new OAC(1,1,44100);
    const a=await new Promise((ok,nein)=>{const p=ac.decodeAudioData(buf,ok,nein);if(p&&p.then)p.then(ok,nein)});
    const n=360,d0=a.getChannelData(0),d1=a.numberOfChannels>1?a.getChannelData(1):null,step=Math.max(1,Math.floor(d0.length/n)),out=new Float32Array(n);let max=0;
    for(let i=0;i<n;i++){let q=0,c=0;for(let j=i*step;j<Math.min(d0.length,(i+1)*step);j+=4){const x=d1?(d0[j]+d1[j])/2:d0[j];q+=x*x;c++}out[i]=c?Math.sqrt(q/c):0;if(out[i]>max)max=out[i]}
    m.peaks=max<.003?null:Array.from(out,x=>x/max);m.tonDauer=a.duration;
  }catch(e){m.peaks=null}
  finally{m.peaksLaedt=false;if(view==='cut'&&S.media[S.sel]===m)zeichneTonspur(m);if(typeof spurZeichnen==='function')spurZeichnen();if(typeof zoomZeichnen==='function')zoomZeichnen()}
}
function zeichneTonspur(m){
  const c=$('wave'),info=$('waveInfo');if(!c||!info)return;
  if(!m||m.type!=='vid'){c.hidden=true;info.hidden=true;return}
  if(m.peaks===undefined||m.peaksLaedt){c.hidden=true;info.hidden=false;info.textContent='Tonspur wird gelesen …';tonspurLaden(m);return}
  if(m.peaks===false){c.hidden=true;info.hidden=true;return}
  if(m.peaks===null){c.hidden=true;info.hidden=false;info.textContent='In diesem Video ist kein Ton zu finden.';return}
  c.hidden=false;info.hidden=false;info.textContent='Balken = Ton. Gelb = laut, meist Sprache. So siehst du, wo du kürzen kannst.';
  const r=c.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
  c.width=w;c.height=h;const g=c.getContext('2d');g.clearRect(0,0,w,h);
  const n=m.peaks.length,bw=w/n;
  for(let i=0;i<n;i++){const v=m.peaks[i],bh=Math.max(1.5*dpr,v*h);g.fillStyle=v>.45?'#ffd400':'rgba(255,255,255,.85)';g.fillRect(i*bw,h-bh,Math.max(1,bw-.6*dpr),bh)}
}
