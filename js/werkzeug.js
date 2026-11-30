/* ---------- Bearbeiten: Video oben, Werkzeuge unten ----------
   Wie bei Schnitt-Apps am Handy: Das Video wird nie verdeckt. Unten liegen sechs Werkzeuge.
   Man öffnet immer nur eines, mit „Fertig“ geht es zurück zu den Werkzeugen.
   Am PC ist immer ein Werkzeug offen, die Werkzeuge stehen dort als Reiter. */
const WZ={
  clips:['cut','Clips'],
  texte:['adj','Texte','secTexte'],
  stil:['adj','Stil und Farbe','secStil'],
  fx:['adj','Effekte','secLook'],
  ton:['adj','Ton','secTon'],
  sub:['sub','Untertitel']
};
const ADJ_TEILE=['secTexte','secStil','secLook','secTon','secMehr'];
let wz=null;
const amHandy=()=>window.innerWidth<900;
const wzFuer=v=>v==='cut'?'clips':v==='sub'?'sub':'texte';
function werkzeug(w){
  if(w&&!WZ[w])w=null;
  if(!w&&!amHandy())w='clips';
  wz=w;
  const v=w?WZ[w][0]:'cut';
  if(!w){S.sel=-1;blurMode=false;selBlur=null}
  if(v!==view)show(v);else{if(v==='cut')renderCut();zeigeWerkzeug()}
  if(w==='texte'){const s=segs.find(x=>x.k==='m');if(s&&paused)seek(s.t+.6)}
  $('edPanels').scrollTop=0;
}
/* wird von show() aufgerufen: zeigt nur das gewählte Werkzeug */
function zeigeWerkzeug(){
  if(!EDIT.includes(view)){document.body.classList.remove('wz-offen');return}
  if(wz&&WZ[wz][0]!==view)wz=wzFuer(view);
  if(!wz&&!amHandy())wz=wzFuer(view);
  document.body.classList.toggle('wz-offen',!!wz);
  for(const b of $('wzLeiste').children){const an=b.dataset.wz===wz;b.classList.toggle('on',an);b.setAttribute('aria-selected',an)}
  $('wzKopf').hidden=!wz;$('wzTitel').textContent=wz?WZ[wz][1]:'';
  for(const p of EDIT)$('p-'+p).hidden=!wz||p!==view;
  if(view==='adj')for(const id of ADJ_TEILE){const d=$(id),an=!!wz&&WZ[wz][2]===id;d.hidden=!an;if(an)d.open=true}
  if(view==='cut'&&S.sel>=0&&S.media[S.sel])zeichneTonspur(S.media[S.sel]);
}
$('wzLeiste').addEventListener('click',e=>{const b=e.target.closest('[data-wz]');if(b)werkzeug(b.dataset.wz)});
$('wzZu').onclick=()=>werkzeug(null);
$('edZurueck').onclick=()=>$('back').click();
$('edWeiter').onclick=()=>{S.sel=-1;if(view==='cut')renderCut();openDone()};
let wzBreit=amHandy();
window.addEventListener('resize',()=>{const h=amHandy();if(h!==wzBreit){wzBreit=h;if(EDIT.includes(view))zeigeWerkzeug()}});
