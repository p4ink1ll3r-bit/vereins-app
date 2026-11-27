/* ---------- Video erzeugen (Aufnahme der Vorschau) ---------- */
let actx=null,recDest=null;
const soundOn=m=>m.sound!=null?m.sound:S.sound;
function wireAudio(m,clean){
  if(m.an!==undefined)return m.an;
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!actx){actx=new AC();recDest=actx.createMediaStreamDestination()}
    let src=actx.createMediaElementSource(m.el);const live=actx.createGain(),rec=actx.createGain();
    if(clean){const hp=actx.createBiquadFilter();hp.type='highpass';hp.frequency.value=110;const lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=8000;const cp=actx.createDynamicsCompressor();cp.threshold.value=-26;cp.ratio.value=3;src.connect(hp);hp.connect(lp);lp.connect(cp);src=cp}
    src.connect(live);live.connect(actx.destination);src.connect(rec);rec.connect(recDest);rec.gain.value=0;m.an={live,rec}}
  catch(e){m.an=null}
  return m.an;
}
function renderVideo(onProg){
  return new Promise(res=>{
    if(!window.MediaRecorder||!cv.captureStream){res({err:'Dieser Browser kann kein Video aus der Vorschau erzeugen.'});return}
    refresh();
    let stream=cv.captureStream(30),audio=false;const wired=[];
    try{
      const vids=[...new Set(segs.filter(s=>s.k==='m'&&s.m.type==='vid'&&soundOn(s.m)).map(s=>s.m))];
      const duck=S.voice&&S.duck?.3:1;
      vids.forEach(m=>{const an=wireAudio(m);if(an){an.lvl=duck;wired.push(an)}});
      if(S.voice){const an=wireAudio(S.voice,true);if(an){an.lvl=1.15;wired.push(an)}}
      if(wired.length&&recDest){if(actx.state==='suspended')actx.resume().catch(()=>{});
        wired.forEach(an=>{an.rec.gain.value=an.lvl||1;an.live.gain.value=0});
        stream=new MediaStream([...stream.getVideoTracks(),...recDest.stream.getAudioTracks()]);audio=true}
    }catch(e){audio=false}
    const types=audio?['video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4']:['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm','video/mp4'];
    const mt=types.find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
    const unwire=()=>wired.forEach(an=>{an.rec.gain.value=0;an.live.gain.value=1});
    let rec;try{rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:6e6}:undefined)}catch(e){unwire();res({err:'Video konnte nicht erzeugt werden: '+e.message});return}
    const parts=[],start=performance.now();
    rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
    const iv=setInterval(()=>onProg&&onProg(Math.min(1,pt/total)),200);
    rec.onstop=()=>{clearInterval(iv);unwire();onProg&&onProg(1);const type=(rec.mimeType||mt||'video/webm').split(';')[0];res({blob:new Blob(parts,{type}),type,audio,voice:!!S.voice,took:(performance.now()-start)/1000})};
    selSub=false;pt=0;cur=-1;paused=false;updPlay();recorder=rec;rec.start(250);
  });
}

