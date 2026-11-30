/* ---------- Text und Stichwörter für Instagram ---------- */
const htag=s=>'#'+String(s||'').toLowerCase().replace(/[^\p{L}\p{N}_]/gu,'');
function captions(){
  const f=S.fields[S.tpl],c=S.club.name;
  return ({
    fest:[`🎉 ${f.title}!\n📅 ${f.date}\n📍 ${f.place}\nDie ${c} lädt ein. Kommt vorbei, wir freuen uns auf euch!`,
          `Save the date: ${f.title} 🔥\n${f.date} · ${f.place}\nFür Essen, Getränke und gute Stimmung ist gesorgt. Bringt Freunde und Familie mit!`,
          `Es ist wieder so weit: Unser ${f.title} steht vor der Tür!\n📅 ${f.date}\n📍 ${f.place}\nWir sehen uns!`],
    countdown:[`Noch ${f.days} ${f.days==='1'?'Tag':'Tage'} bis zum ${f.title}! ⏳\n📅 ${f.date}\nWer ist dabei?`,
               `Der Countdown läuft: In ${f.days} ${f.days==='1'?'Tag':'Tagen'} ist ${f.title}! Markiert, mit wem ihr kommt 👇`],
    rueck:[`${f.title} ❤️\nDanke an alle Helferinnen, Helfer und Gäste beim ${f.sub}. Ohne euch wäre das nicht möglich!`,
           `Das war unser ${f.sub}! Danke, dass ihr da wart. Wir freuen uns schon aufs nächste Mal.`],
    highlights:[`${f.title} in ${Math.round(total)} Sekunden 💪\nDanke an alle, die dabei waren!`,
                `Ein Jahr voller Termine, Feste und Zusammenhalt: ${f.title}. Auf das nächste!`],
    uebung:S.tpl==='uebung'&&uebungMitAngaben(f)?uebungCaptions(f):[`${f.title}${f.place?' · '+f.place:''} 💪\nÜbung macht den Meister. Danke an alle, die dabei waren!`,
            `Heute stand ${f.title} auf dem Plan, damit im Ernstfall jeder Handgriff sitzt.`],
    mitglieder:[`${f.q}\nWir suchen Verstärkung! ${f.reasons}: Das alles erwartet dich bei uns.\n👉 ${f.contact}`,
                `Werde Teil von uns! 🙌\n${f.contact}\nFragen? Schreib uns einfach eine Nachricht.`],
    vorstellung:[`Darf vorstellen: ${f.what}! ✨\n${f.info}`,`Das ist ${f.what}. ${f.info}\nFolgt uns, um mehr zu sehen!`],
    ausruestung:[`${f.title} 🚒\n${String(f.items).split(',').map(x=>x.trim()).filter(Boolean).join(', ')} und noch viel mehr.\n${f.close}`,
                 `Ausrüstung erklärt: ${f.title} Heute zeigen wir euch, was bei uns immer mit an Bord ist.\n${f.close}`],
    mythos:[`Mythos oder Fakt? 🤔\n„${f.claim}“\n👉 ${f.verdict}! ${f.explain}`,`Hättet ihr's gewusst? „${f.claim}“ ${f.verdict}! ${f.explain}\nTeilt das mit euren Freunden!`],
    zahlen:[`Wusstest du? 💪\n${[f.s1,f.s2,f.s3].filter(Boolean).join('\n')}\nDanke an alle Ehrenamtlichen!`,`${f.title} 📊\n${[f.s1,f.s2,f.s3].filter(Boolean).join(' · ')}\nUnd das alles ehrenamtlich.`],
    ehrung:[`Herzlichen Glückwunsch, ${f.name}! 🎖️\n${f.what}.\n${f.thanks}`,`${f.what}: Wir gratulieren ${f.name} von Herzen. Danke für deine Treue!`],
    einsatz:[`Einsatz: ${f.what} 🚒\n📅 ${f.when}\n📍 ${f.where}\n👥 ${f.forces}\nDanke an alle Einsatzkräfte!`,`${f.when}: Wir wurden alarmiert. ${f.what}${f.where?', '+f.where:''}. ${f.forces?'Im Einsatz: '+f.forces+'.':''}\nDanke an alle, die dabei waren.`],
    neu:[`Herzlich willkommen, ${f.name}! 👋\n${f.role}.${String(f.quote||'').trim()?'\n„'+String(f.quote).trim()+'“':''}`,`Verstärkung für unsere Mannschaft: ${f.name}. Schön, dass du da bist!`],
    termine:[`${f.title} 📅\n${termRows(f).map(r=>(r[0]?r[0]+': ':'')+r[1]).join('\n')}\nWir freuen uns auf euch!`,`Merkt euch vor:\n${termRows(f).map(r=>'👉 '+(r[0]?r[0]+': ':'')+r[1]).join('\n')}`],
    foto:[`${f.title}: ${f.sub} 📸\nDanke an alle, die dabei waren!`,`Ein paar Eindrücke vom ${f.sub}. Welches Bild gefällt euch am besten?`]
  })[S.tpl]||[''];
}
function tagIdeas(){
  const f=S.fields[S.tpl],n=S.club.name.toLowerCase(),out=[];
  const add=x=>{const t=htag(x);if(t.length>2&&!out.includes(t))out.push(t)};
  if(S.club.insta)add(S.club.insta.replace(/[@_.]/g,''));
  const place=S.club.name.split(/\s+/).filter(w=>/^[A-ZÄÖÜ]/.test(w)).pop();
  const ev={fest:f.title,countdown:f.title,rueck:String(f.sub||'').replace(/\s*\d{4}$/,''),highlights:'jahresrückblick',uebung:f.title,mitglieder:'mitgliedergesucht',vorstellung:'vorstellung',ausruestung:'ausrüstung',mythos:'brandschutz',zahlen:'wusstestdu',ehrung:'ehrung',einsatz:'einsatz',neu:'willkommen',termine:'termine',foto:String(f.sub||'').replace(/\s*\d{4}$/,'')}[S.tpl];
  add(ev);
  const type=/feuerwehr/.test(n)?['feuerwehr','freiwilligefeuerwehr','ehrenamt','112']:/tracht/.test(n)?['trachtenverein','brauchtum','tradition']:/schützen/.test(n)?['schützenverein','tradition']:/musik|kapelle/.test(n)?['blasmusik','musikverein']:/sport|tsv|\bsv\b|\bfc\b|turn/.test(n)?['sportverein','ehrenamt']:['verein','ehrenamt'];
  type.slice(0,2).forEach(add);if(place)add(place);type.slice(2).forEach(add);
  if(S.tpl==='mitglieder')add('mitmachen');
  add('bayern');
  return out.slice(0,9);
}
let capIdx=0,tagSel=[],lastBlob=null;
function shareText(){return $('cap').value.trim()+(tagSel.length?'\n\n'+tagSel.join(' '):'')}
function renderTags(){
  const ideas=tagIdeas();
  $('tags').innerHTML=ideas.map(t=>`<button class="chip ${tagSel.includes(t)?'on':''}" data-t="${t}" ${!tagSel.includes(t)&&tagSel.length>=5?'disabled':''}>${t}</button>`).join('');
  $('tagCnt').textContent=`${tagSel.length} von 5`;
}
$('tags').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b||b.disabled)return;const t=b.dataset.t;tagSel=tagSel.includes(t)?tagSel.filter(x=>x!==t):[...tagSel,t];renderTags()});
$('capNext').onclick=()=>{const c=captions();capIdx=(capIdx+1)%c.length;$('cap').value=c[capIdx]};
function msg(t){const m=$('shareMsg');m.textContent=t;m.hidden=false}
async function shareFile(withText){
  if(!lastBlob)return 'none';
  const file=new File([lastBlob],'reel.'+(lastBlob.type.includes('mp4')?'mp4':'webm'),{type:lastBlob.type});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share(withText?{files:[file],text:shareText()}:{files:[file]});return 'ok'}}
  catch(e){return e&&e.name==='AbortError'?'abort':'no'}
  return 'no';
}
async function copyText(){try{await navigator.clipboard.writeText(shareText());return true}catch(e){return false}}
$('saveG').onclick=async()=>{
  const r=doneFmt==='serie'?await shareSerie(false):await shareFile(false);
  if(r==='ok')msg('Gespeichert. Das Video liegt jetzt dort, wo du es im Teilen-Menü abgelegt hast.');
  else if(r!=='abort')msg('Im Prototyp darf diese Seite keine Dateien speichern. In der echten App landet das Video mit diesem Knopf direkt in der Galerie.');
};
$('postIG').onclick=async()=>{
  const copied=await copyText(),r=doneFmt==='serie'?await shareSerie(true):await shareFile(true);
  if(r==='ok')msg(copied?'Text und Stichwörter sind kopiert. Wähl im Teilen-Menü Instagram und füg den Text dort ein.':'Wähl im Teilen-Menü Instagram aus.');
  else if(r!=='abort')msg((copied?'Text und Stichwörter sind schon kopiert. ':'')+'Im Prototyp kann diese Seite Instagram nicht öffnen. In der echten App öffnet sich jetzt Instagram mit dem fertigen Video, und du musst den Text nur noch einfügen.');
};
$('copyT').onclick=async()=>{msg(await copyText()?'Text und Stichwörter sind kopiert.':'Kopieren hat nicht geklappt. Du kannst den Text markieren und selbst kopieren.')};
function updShare(){const ok=(doneFmt==='serie'?serieC.length>0:!!lastBlob)&&(!T().check||($('chkOk')&&$('chkOk').checked));$('saveG').disabled=$('postIG').disabled=!ok}
function otherText(){return $('cap').value.trim()+(S.club.insta?'\n\nMehr von uns auf Instagram: '+S.club.insta:'')}
$('dOther').addEventListener('toggle',()=>{if($('dOther').open)$('otherT').value=otherText()});
$('otherCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('otherT').value);$('otherCopy').textContent='Kopiert ✓'}catch(e){$('otherCopy').textContent='Bitte selbst markieren und kopieren'}setTimeout(()=>{$('otherCopy').textContent='Kopieren'},1800)};
let doneTok=0,doneFmt='reel',fmtCache={},serieC=[];
const FMT_HINT={reel:'Fürs Profil und den Reels-Bereich',story:'Kurzversion, höchstens 15 Sekunden. Sticker setzt du danach in Instagram.',serie:'Bis zu 10 Fotos zum Durchwischen, Format 4:5'};
async function openDone(){
  grossAus();refresh();spurWarnung();
  const s=Math.max(1,Math.round((Date.now()-(S.started||Date.now()))/1000)),m=Math.floor(s/60);
  $('doneTxt').textContent=`In ${m?m+' Min. ':''}${s%60} Sek. von der Auswahl zum fertigen Video.`;
  capIdx=0;$('cap').value=captions()[0];tagSel=tagIdeas().slice(0,5);renderTags();
  $('autoBox').hidden=!S.express;if(S.express)$('autoT').textContent=`Automatisch gewählt: Vorlage „${T().name}“.`;
  coverIdx=Math.max(0,S.media.findIndex(m=>m.type==='img'));coverSty=0;$('coverT').value=coverDefault();drawCover();
  $('press').value=pressText();$('otherT').value=otherText();
  $('dText').open=true;$('dCover').open=$('dOther').open=$('pressBox').open=false;
  $('chkBox').innerHTML=T().check
    ?'<label class="toggle chkT"><span><b>Bitte bestätigen:</b> Es sind keine Betroffenen, keine Kennzeichen und keine Hausnummern zu sehen, und der Kommandant ist einverstanden.</span><input type="checkbox" id="chkOk"></label>'
    :'<details class="chk"><summary>Vor dem Posten kurz prüfen</summary><ul><li>Alle, die zu sehen sind, sind einverstanden.</li><li>Kinder und Jugendliche nur mit Einverständnis der Eltern.</li><li>Keine Kennzeichen, keine Betroffenen, keine Einsatzstelle von Nahem. Tipp: In Schritt 3 unter „Unkenntlich“ verpixeln.</li></ul></details>';
  if($('chkOk'))$('chkOk').onchange=updShare;
  fmtCache={};serieC=[];
  $('done').hidden=false;$('done').querySelector('.in').scrollTop=0;
  showFmt('reel');
}
async function showFmt(f){
  const tok=++doneTok;if(recorder){const r=recorder;recorder=null;r.stop()}
  doneFmt=f;[...$('fmtSel').children].forEach(b=>b.classList.toggle('on',b.dataset.f===f));$('fmtHint').textContent=FMT_HINT[f];
  $('shareMsg').hidden=true;lastBlob=null;
  $('saveG').textContent=f==='serie'?'Fotos speichern':'In Galerie speichern';
  const ov=$('outV');
  if(f==='serie'){
    S.fmt='reel';refresh();paused=true;pauseVids();updPlay();
    $('pvBox').hidden=true;$('serieBox').hidden=false;serieC=makeSerie();
    const sb=$('serieBox');sb.innerHTML='';serieC.forEach(c=>sb.append(c));
    $('techLine').textContent=`${serieC.length} ${serieC.length===1?'Foto':'Fotos'} · 4:5 · 1080 × 1350`;updShare();return;
  }
  $('pvBox').hidden=false;$('serieBox').hidden=true;
  if(fmtCache[f]){const r=fmtCache[f];lastBlob=r.blob;ov.src=r.url;ov.hidden=false;$('mk').hidden=true;ov.play().catch(()=>{});$('techLine').textContent=r.line;updShare();return}
  ov.hidden=true;ov.removeAttribute('src');$('mk').hidden=false;$('mkBar').style.width='0';$('techLine').textContent='';updShare();
  S.fmt=f;
  const r=await renderVideo(p=>{if(tok===doneTok)$('mkBar').style.width=(p*100)+'%'});
  const len=total;S.fmt='reel';refresh();
  if(tok!==doneTok)return;
  paused=true;pauseVids();updPlay();
  $('mk').hidden=true;
  if(r.err){msg(r.err+' Text und Stichwörter kannst du trotzdem kopieren.');return}
  const url=URL.createObjectURL(r.blob),line=`${r.type.replace('video/','').toUpperCase()} · ${(r.blob.size/1048576).toFixed(1).replace('.',',')} MB · ${sec(len)} · ${r.audio?(r.voice?'mit Sprachaufnahme':'mit Originalton'):'ohne Ton'}`;
  fmtCache[f]={blob:r.blob,url,line};lastBlob=r.blob;ov.src=url;ov.hidden=false;ov.play().catch(()=>{});
  $('techLine').textContent=line;updShare();if(f==='reel'){saveStyle();pushHist()}
}
$('fmtSel').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b||b.dataset.f===doneFmt)return;showFmt(b.dataset.f)});
function makeSerie(){
  const items=S.media.slice(0,10),out=[],kW=W,kH=H,kc=ctx;
  W=720;H=900;
  items.forEach((m,k)=>{
    const c=document.createElement('canvas');c.width=1080;c.height=1350;c.className='slide';c.setAttribute('aria-label','Foto '+(k+1));
    ctx=c.getContext('2d');ctx.setTransform(1.5,0,0,1.5,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    const src=m.type==='img'?m.el:(m.sm||m.el),r=cover(src,.5,0,0);if(r)drawBlurs(m,src,r,null);lookApply(m,99,1);
    if(k===0){const g=ctx.createLinearGradient(0,H*.45,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.78)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      const t=$('coverT').value.trim()||coverDefault();if(t){const [L,sz]=fit(t,96,800,600,3);say(L,sz,800,W/2,H-90-(L.length-1)*zeile(800,sz),'#fff')}
      ctx.fillStyle=farbe2()||farbe();ctx.fillRect(W/2-60,H-60,120,8);badge(W/2,110,56,1)}
    out.push(c);
  });
  W=kW;H=kH;ctx=kc;return out;
}
async function shareSerie(withText){
  if(!serieC.length)return 'none';
  const files=await Promise.all(serieC.map((c,i)=>new Promise(r=>c.toBlob(b=>r(new File([b],`foto-${i+1}.jpg`,{type:'image/jpeg'})),'image/jpeg',.9))));
  try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share(withText?{files,text:shareText()}:{files});return 'ok'}}catch(e){return e&&e.name==='AbortError'?'abort':'no'}
  return 'no';
}

