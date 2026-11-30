/* ---------- „Was war los?“: erzählen, Häkchen prüfen, Video erstellen (Testversion, nur Übungen) ---------- */
let assiEigen={},assiOffen=null,assiStand={leer:true,werte:{}},assiTimer=0;
const assiText=()=>$('assiIn').value.trim();
const assiAktiv=()=>view==='media'&&!$('assi').hidden&&!!(assiText()||Object.keys(assiEigen).length);
/* Eigene Antworten gehen immer vor dem, was die App aus dem Text liest. '' = bewusst übersprungen */
function assiWert(k){if(k in assiEigen)return assiEigen[k]?{wert:assiEigen[k],eigen:true}:null;return assiStand.werte[k]||null}
const assiHat=k=>{const w=assiWert(k);return !!(w&&w.wert)};
/* „Wer?“ ist beantwortet, wenn jemand dazu genannt ist oder die Rede von „wir“ mit Anzahl ist */
const assiWer=()=>assiHat('mit')||(!(assiWert('mit')||{}).frage&&(assiHat('anzahl')||assiStand.wir));
const assiReicht=()=>assiHat('was')&&assiWer();
const assiKinder=()=>assiStand.kinder||/jugend|kinder/i.test((assiWert('mit')||{}).wert||'');
/* Datum aus den Bildern ist nur ein Vorschlag, weil Handys es nicht verlässlich mitgeben */
function assiBildTag(){const d=S.media.map(m=>m.date).filter(x=>x&&x<=Date.now()+864e5);return d.length?tagText(new Date(Math.min(...d))):null}
function assiKnoepfe(k){
  if(k==='was')return UEBUNG.knoepfe.was.map(x=>[x,x]);
  if(k==='anzahl')return UEBUNG.knoepfe.anzahl.map(x=>[x+' Leute',x]);
  if(k==='mit')return [['nur wir','Nur wir'],...UEBUNG.partner.slice(0,4).map(([t,knopf])=>[t,knopf])];
  if(k==='ende')return UEBUNG.knoepfe.ende.map(x=>[x,x]);
  if(k==='wann'){const b=assiBildTag(),h=tagText(new Date()),g=tagText(new Date(Date.now()-864e5));return [[h,'Heute'],[g,'Gestern'],...(b&&b!==h&&b!==g?[[b,'Laut Bildern: '+b]]:[])]}
  return [['Gerätehaus','Gerätehaus'],['Ortsmitte','Ortsmitte']];
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function assiZeile(f){
  const w=assiWert(f.k),offen=assiOffen===f.k;
  const art=w&&w.wert?'ok':w&&w.frage?'frage':f.k==='mit'&&assiWer()?'ok':'offen';
  const zeig=w&&w.wert?w.wert:art==='ok'?'ihr selbst':'';
  const pflicht=f.pflicht&&art!=='ok'&&!(f.k==='mit'&&assiWer());
  const kopf=`<button type="button" class="bauk" data-auf="${f.k}" aria-expanded="${offen||art!=='ok'}"><i aria-hidden="true">${art==='ok'?'✓':art==='frage'?'?':'○'}</i>`
    +`<span><b>${art==='ok'?f.kurz:f.frage}</b>${zeig?` <em>${esc(zeig)}</em>`:art==='offen'?` <small>${pflicht?'brauche ich noch':'freiwillig'}</small>`:''}</span>${art==='ok'?'<u>ändern</u>':''}</button>`;
  let innen='';
  /* Offen ist: was unsicher ist, was Pflicht ist, und was man gerade antippt */
  if(art==='frage'||offen||pflicht){
    const fest=art==='frage'?w.frage.map(x=>[f.k==='anzahl'&&/^\d+$/.test(x)?x+' Leute':x,f.k==='mit'&&x==='nur wir'?'Nur wir':x]):assiKnoepfe(f.k);
    innen=`<div class="bauw">${art==='frage'?`<p>${w.warum}</p>`:''}<div class="row left">`
      +fest.map(([wert,label])=>`<button type="button" class="chip" data-setz="${f.k}" data-wert="${esc(wert)}">${esc(label)}</button>`).join('')
      +`</div><div class="baue"><input data-eigen="${f.k}" maxlength="50" placeholder="${esc(f.beispiel)}" aria-label="${f.frage}"><button type="button" class="chip" data-ok="${f.k}">Übernehmen</button></div>`
      +(art==='ok'&&f.k!=='was'?`<button type="button" class="link" data-weg="${f.k}">Weglassen</button>`:art==='frage'&&!f.pflicht?`<button type="button" class="link" data-weg="${f.k}">Weglassen</button>`:'')+'</div>';
  }
  return `<div class="bau ${art}">${kopf}${innen}</div>`;
}
function renderAssiListe(){
  const box=$('assiListe'),da=!!(assiText()||Object.keys(assiEigen).length);
  $('assiEnde').hidden=!da;
  if(!da){box.innerHTML='';assiKnopf();return}
  if(assiStand.fremd){
    box.innerHTML=`<p class="warn">Das klingt nach ${assiStand.fremd}. Der Assistent kann in dieser Testversion nur Übungen. Nimm dafür „oder Vorlage selbst wählen“.</p>`;
    $('assiReicht').hidden=true;$('assiOk').hidden=true;assiKnopf();return;
  }
  box.innerHTML='<p class="demo">Das habe ich verstanden. Stimmt etwas nicht, tipp es an.</p>'+UEBUNG.fragen.map(assiZeile).join('');
  $('assiReicht').hidden=!assiReicht();
  $('assiOk').hidden=!assiKinder();
  assiKnopf();
}
/* Der große Knopf unten: mit Erzähltext heißt er „Video erstellen“ */
function assiKnopf(){
  const an=assiAktiv()&&!assiStand.fremd;
  if(view!=='media')return;
  if(an){$('next').textContent='Video erstellen';$('next').disabled=!!laedt||!S.media.length}
  else $('next').textContent=S.preset&&S.tpl?'Weiter: Schnitt':'Weiter: Vorlage wählen';
}
/* Vorerst ausgeblendet (30.11.2026): erst müssen die Videos selbst gut werden. Zum Einblenden auf true setzen. */
const ASSI_AN=false;
function renderAssi(){
  const zeigen=ASSI_AN&&!!S.media.length&&!(S.preset&&S.tpl);
  $('assi').hidden=!zeigen;
  if(zeigen)renderAssiListe();
}
function assiNeuLesen(){clearTimeout(assiTimer);assiStand=verstehe(assiText());if(!assiText())assiStand={leer:true,werte:{}};renderAssiListe()}
function assiLeeren(){clearTimeout(assiTimer);assiEigen={};assiOffen=null;assiStand={leer:true,werte:{}};$('assiIn').value='';$('assiOkBox').checked=false;$('assiMeldung').hidden=true;$('assiListe').innerHTML='';$('assi').hidden=true}
$('assiIn').addEventListener('input',()=>{clearTimeout(assiTimer);$('assiMeldung').hidden=true;assiTimer=setTimeout(assiNeuLesen,350)});
function assiSetz(k,v){assiEigen[k]=v;assiOffen=null;$('assiMeldung').hidden=true;renderAssiListe()}
function assiEigenOk(k){const i=$('assiListe').querySelector(`[data-eigen="${k}"]`);let v=i&&i.value.trim();if(!v)return;if(k==='anzahl'&&/^\d{1,3}$/.test(v))v+=' Leute';assiSetz(k,v)}
$('assiListe').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.setz)assiSetz(d.setz,d.wert);
  else if(d.ok)assiEigenOk(d.ok);
  else if(d.weg)assiSetz(d.weg,'');
  else if(d.auf){assiOffen=assiOffen===d.auf?null:d.auf;renderAssiListe()}
});
$('assiListe').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.eigen){e.preventDefault();assiEigenOk(e.target.dataset.eigen)}});
$('assiSelbst').onclick=()=>show('tpl');
function assiMelde(t,ziel){const m=$('assiMeldung');m.textContent=t;m.hidden=false;(ziel||m).scrollIntoView({block:'center',behavior:'smooth'})}
function assiErstellen(){
  assiNeuLesen();
  if(assiStand.fremd)return assiMelde('Dafür kann ich noch nichts bauen. Nimm „oder Vorlage selbst wählen“.');
  const fehlt=!assiHat('was')?'was':!assiWer()?'mit':null;
  if(fehlt){assiOffen=fehlt;renderAssiListe();return assiMelde(fehlt==='was'?'Mir fehlt noch, was ihr geübt habt.':'Mir fehlt noch, wer dabei war.',$('assiListe').querySelector(`[data-auf="${fehlt}"]`))}
  /* Unsichere Angaben müssen entschieden werden, sonst fehlen sie unbemerkt */
  const unklar=UEBUNG.fragen.find(f=>(assiWert(f.k)||{}).frage);
  if(unklar)return assiMelde('Bei „'+unklar.frage+'“ bin ich noch unsicher. Tipp die richtige Antwort an oder „Weglassen“.',$('assiListe').querySelector(`[data-auf="${unklar.k}"]`));
  if(assiKinder()&&!$('assiOkBox').checked)return assiMelde('Bitte noch das Häkchen setzen, dass die Eltern einverstanden sind.',$('assiOk'));
  const w=k=>(assiWert(k)||{}).wert||'';
  S.tpl='uebung';delete S.fields.uebung;ensureFields('uebung');S.edited.uebung=true;
  Object.assign(S.fields.uebung,{title:w('was'),place:w('ort'),wann:w('wann'),anzahl:w('anzahl'),mit:w('mit')==='nur wir'?'':w('mit'),ende:w('ende')});
  S.textStart=Math.floor(Math.random()*100); /* jedes Mal mit einer anderen Formulierung anfangen */
  if(!S.started)S.started=Date.now();S.preset=false;S.express=true;
  /* Mehr Bilder als Plätze: gleichmäßig über alle verteilt auswählen, der Rest bleibt hinten dran */
  const nS=T().slots.length,nM=S.media.length;
  if(nM>nS){const keep=new Set(Array.from({length:nS},(_,i)=>Math.round(i*(nM-1)/(nS-1||1))));S.media=[...S.media.filter((_,i)=>keep.has(i)),...S.media.filter((_,i)=>!keep.has(i))];renderGrid()}
  S.media.forEach(m=>m.len=null);S.sel=-1;
  $('busyT').textContent='Wir machen dein Video …';$('busy').hidden=false;
  setTimeout(()=>{$('busy').hidden=true;stop();show('sub');openDone()},900);
}

/* ---------- Texte aus den Angaben, mit mehreren Formulierungen ---------- */
const uebungMitAngaben=f=>!!(f.wann||f.anzahl||f.mit||f.ende);
const satzEnde=x=>String(x||'').trim().replace(/[.!?]*$/,'.');
const dreh=(liste,n)=>liste.map((_,i)=>liste[(i+(n||0))%liste.length]);
const viele=f=>String(f.anzahl||'').trim();
function uebungCaptions(f){
  const wo=[f.wann?'📅 '+f.wann:'',f.place?'📍 '+f.place:''].filter(Boolean).join('\n');
  const dabei=viele(f)||f.mit?`${viele(f)?viele(f)+' dabei':'Mit dabei'}${f.mit?(viele(f)?', ':': ')+(viele(f)?f.mit:f.mit.replace(/^mit (der |dem |den )?/,'')):''}.`:'';
  const ende=f.ende?f.ende.trim():'';
  const z=(...a)=>a.filter(Boolean).join('\n');
  return dreh([
    z(`${f.title} 💪`,dabei,ende,wo),
    z(ende||'Wieder eine Übung geschafft! 🚒',`Thema: ${f.title}.`,dabei,wo),
    z(`Heute im Blick: ${f.title} 🚒`,dabei,'Damit im Ernstfall jeder Handgriff sitzt.',ende,wo),
    z(`Übungszeit bei uns: ${f.title}.`,dabei,ende,wo),
    z(`${f.title} ✅`,dabei,ende,'Ehrenamtlich, damit ihr euch auf uns verlassen könnt.',wo)
  ],S.textStart);
}
function uebungPresse(f,artikel,verein){
  const z=viele(f),teil=[
    `${artikel} ${verein} hat ${f.wann?'am '+f.wann+' ':''}eine Übung abgehalten. Thema: ${satzEnde(f.title)}`,
    f.place?'Übungsort: '+satzEnde(f.place):'',
    z?`Teilgenommen haben ${z}.`:'',
    f.mit?`Geübt wurde gemeinsam ${satzEnde(f.mit)}`:'',
    'Ziel war es, die Abläufe zu trainieren, damit im Ernstfall jeder Handgriff sitzt.',
    'Der Verein bedankt sich bei allen Teilnehmenden.'
  ];
  return `${f.title}${f.place?' · '+f.place:''}\n\n${teil.filter(Boolean).join(' ')}`;
}
