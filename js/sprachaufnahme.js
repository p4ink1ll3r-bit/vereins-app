/* ---------- Drübersprechen ---------- */
let vrec=null,vrecT=0,vrecIv=0,vMsgT='';
function syncVoice(){
  if(S.voice)S.voice.el.muted=vorschauStumm&&!recorder;
  const v=S.voice;if(!v)return;const a=v.el;
  const want=!vrec&&!paused&&(EDIT.includes(view)||recorder)&&pt<v.dur;
  if(want){if(a.paused){try{a.currentTime=pt}catch(e){}const p=a.play();if(p&&p.catch)p.catch(e=>{if(istVerbot(e)){soundBlocked=true;updSnd()}})}else if(Math.abs(a.currentTime-pt)>.3){try{a.currentTime=pt}catch(e){}}}
  else if(!a.paused)a.pause();
}
async function setVoice(blob,durHint){
  const url=URL.createObjectURL(blob),a=new Audio();a.preload='auto';a.src=url;
  await once(a,'loadedmetadata',4000);
  const dur=isFinite(a.duration)&&a.duration>0?a.duration:(durHint||total);
  if(S.voice)try{URL.revokeObjectURL(S.voice.url)}catch(e){}
  S.voice={el:a,url,dur};renderVoice();renderLook();
}
async function startVoiceRec(){
  vMsgT='';let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
  catch(e){vMsgT='Das Mikrofon ist hier gesperrt. In der Vorschau ist das oft so. Nimm stattdessen mit der Sprachmemo-App auf und lade die Datei unten hoch. In der echten App klappt die Aufnahme direkt.';renderVoice();return}
  const mt=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';
  let mr;try{mr=new MediaRecorder(stream,mt?{mimeType:mt}:undefined)}catch(e){stream.getTracks().forEach(t=>t.stop());vMsgT='Aufnahme nicht möglich: '+e.message;renderVoice();return}
  const parts=[];mr.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(vrecIv);$('recBadge').hidden=true;const d=(performance.now()-vrecT)/1000;vrec=null;
    if(parts.length)setVoice(new Blob(parts,{type:(mr.mimeType||mt||'audio/webm').split(';')[0]}),d);else renderVoice()};
  if(S.voice){S.voice.el.pause()}
  selSub=false;pauseVids();vrec=mr;pt=0;cur=-1;paused=false;updPlay();vrecT=performance.now();mr.start(250);
  $('recBadge').hidden=false;const up=()=>{$('recBadge').textContent='● Aufnahme '+Math.floor(pt)+' s von '+Math.round(total)+' s'};up();vrecIv=setInterval(up,250);
  renderVoice();window.scrollTo({top:0,behavior:'smooth'});
}
function stopVoiceRec(){if(vrec&&vrec.state!=='inactive'){vrec.stop();paused=true;pauseVids();updPlay()}}
function renderVoice(){
  const box=$('voiceBox');if(!box)return;const v=S.voice;
  let h='<h4>Selbst drübersprechen</h4>';
  if(vrec)h+=`<p class="hint">Sprich jetzt. Das Video läuft von vorne, die Aufnahme stoppt am Ende von selbst.</p><button class="btn rec" id="vStop">■ Aufnahme beenden</button>`;
  else if(v)h+=`<div class="vrow"><span class="vic">🎙</span><div><b>Deine Sprachaufnahme</b><small>${Math.round(v.dur)} Sekunden</small></div></div>
    <div class="row left"><button class="chip" id="vPlay">Anhören</button><button class="chip" id="vRec">Neu aufnehmen</button><button class="chip" id="vDel">Löschen</button></div>
    <label class="toggle">Originalton leiser, solange du sprichst<input type="checkbox" id="vDuck" ${S.duck?'checked':''}></label>
    <p class="demo">Deine Stimme wird automatisch klarer gemacht (Wind und Brummen gedämpft). Die Untertitel unter „Untertitel“ entstehen dann aus deiner Aufnahme.</p>`;
  else h+=`<p class="demo" style="margin-top:0">Erzähl in ein, zwei Sätzen, was passiert ist. Das Video läuft dabei mit, du siehst also, wozu du sprichst.</p><button class="btn" id="vRec">🎙 Aufnahme starten</button>`;
  if(!vrec)h+=`<label class="link vup">${v?'Andere Datei hochladen':'Oder Sprachaufnahme hochladen'}<input type="file" id="vFile" accept="audio/*"></label>`;
  if(vMsgT)h+=`<p class="warn" id="vMsg"></p>`;
  box.innerHTML=h;if(vMsgT)$('vMsg').textContent=vMsgT;
  const b=id=>$(id);
  if(b('vRec'))b('vRec').onclick=startVoiceRec;
  if(b('vStop'))b('vStop').onclick=stopVoiceRec;
  if(b('vPlay'))b('vPlay').onclick=()=>{pt=0;cur=-1;paused=false;updPlay();unlockSound();window.scrollTo({top:0,behavior:'smooth'})};
  if(b('vDel'))b('vDel').onclick=()=>{S.voice.el.pause();S.voice=null;renderVoice();renderLook();cur=-1};
  if(b('vDuck'))b('vDuck').onchange=e=>{S.duck=e.target.checked;cur=-1};
  if(b('vFile'))b('vFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f){vMsgT='';setVoice(f)}};
}

