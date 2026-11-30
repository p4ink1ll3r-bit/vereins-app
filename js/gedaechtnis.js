/* ---------- Gedächtnis: Vereinsstil, Verlauf, gelernte Wörter ---------- */
const STYLE_KEYS=['look','style','font','upper','color','hl','box','anim','glow','size','wpl','hlMode','punct','shadow','keySize','x','y','bar','barPos'];
function saveStyle(){try{localStorage.setItem('vr-style',JSON.stringify({subs:Object.fromEntries(STYLE_KEYS.map(k=>[k,S.subs[k]])),intro:S.intro,outro:S.outro,ton:S.sound,look:S.look,auto:S.auto,fx:S.fx,duck:S.duck,trans:S.trans,logoAnim:S.logoAnim}))}catch(e){}}
function loadStyle(){try{const o=JSON.parse(localStorage.getItem('vr-style'));if(!o)return;Object.assign(S.subs,o.subs||{});['intro','outro','look','auto','fx','duck','trans','logoAnim'].forEach(k=>{if(o[k]!=null)S[k]=o[k]});if(o.ton!=null)S.sound=o.ton}catch(e){}}
let histV=[];try{histV=JSON.parse(localStorage.getItem('vr-hist')||'[]')||[]}catch(e){}
function pushHist(){
  try{const it={vid:S.started,tpl:S.tpl,design:videoStil(),farbe:S.farbe,farbe2:S.farbe2,fields:{...S.fields[S.tpl]},title:coverDefault(),cover:$('coverCv').toDataURL('image/jpeg',.6)};
    if(histV[0]&&histV[0].vid===it.vid)histV[0]=it;else histV.unshift(it);
    histV=histV.slice(0,6);localStorage.setItem('vr-hist',JSON.stringify(histV))}catch(e){}
}
function renderHist(){
  const box=$('histBox');box.innerHTML='';
  const list=histV.filter(h=>TPL.some(t=>t.id===h.tpl));
  if(S.media.length||(S.preset&&S.tpl)||!list.length){box.hidden=true;return}
  box.hidden=false;const h=document.createElement('h3');h.textContent='Zuletzt gemacht';box.append(h);
  const st=document.createElement('div');st.className='hist';
  list.forEach(it=>{const b=document.createElement('button');b.className='hcard';const im=document.createElement('img');im.src=it.cover;im.alt='';
    const t=document.createElement('span');t.textContent=it.title||TPL.find(x=>x.id===it.tpl).name;const s=document.createElement('small');s.textContent='Nochmal so';
    b.append(im,t,s);b.onclick=()=>{S.design=DESIGNS[it.design]&&it.design!==hauptStil()?it.design:null;S.farbe=it.farbe&&it.farbe!==S.club.color?it.farbe:null;S.farbe2=it.farbe2||null;presetTpl(it.tpl,it.fields)};st.append(b)});
  box.append(st);
}
let learned={};try{learned=JSON.parse(localStorage.getItem('vr-words')||'{}')||{}}catch(e){}
const bare=x=>String(x).toLowerCase().replace(/[.,!?;:]+$/,'');
const saveLearned=()=>{try{localStorage.setItem('vr-words',JSON.stringify(learned))}catch(e){}};
function learn(from,to){const a=bare(from),b=String(to).replace(/[.,!?;:]+$/,'');if(!a||!b||a===b.toLowerCase())return;learned[a]=b;saveLearned()}
function renderLearned(){
  const keys=Object.keys(learned),box=$('lwList');$('lwCnt').textContent=keys.length?`(${keys.length})`:'';box.innerHTML='';
  if(!keys.length){const p=document.createElement('p');p.className='demo';p.textContent='Noch nichts gelernt.';box.append(p);return}
  keys.forEach(k=>{const b=document.createElement('button');b.className='chip';b.textContent=`${k} → ${learned[k]}  ×`;b.setAttribute('aria-label',`Gelerntes Wort ${k} löschen`);b.onclick=()=>{delete learned[k];saveLearned();renderLearned()};box.append(b)});
}
const consentText=()=>`Einverständnis für Fotos und Videos\n\nIch bin damit einverstanden, dass ${S.club.name} Fotos und Videos, auf denen ich zu sehen bin, für die Öffentlichkeitsarbeit verwendet (zum Beispiel Instagram, Facebook, Internetseite, Gemeindeblatt).\n\nDie Einwilligung ist freiwillig. Ich kann sie jederzeit für die Zukunft widerrufen.\n\nName: ______________________________\n\nBei Minderjährigen zusätzlich Name der Erziehungsberechtigten: ______________________________\n\nOrt, Datum: ______________________________\n\nUnterschrift: ______________________________`;
$('consCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('consT').value);$('consCopy').textContent='Kopiert ✓'}catch(e){$('consCopy').textContent='Bitte selbst markieren und kopieren'}setTimeout(()=>{$('consCopy').textContent='Kopieren'},1800)};

