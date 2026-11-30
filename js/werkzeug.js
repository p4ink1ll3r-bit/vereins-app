/* ---------- Bearbeiten: Video oben, Werkzeuge unten ----------
   Wie bei Schnitt-Apps am Handy: Das Video wird nie verdeckt. Unten liegen sechs Werkzeuge.
   Man öffnet immer nur eines, mit „Fertig“ geht es zurück zu den Werkzeugen.
   Am PC ist immer ein Werkzeug offen, die Werkzeuge stehen dort als Reiter. */
const WZ={
  clips:['cut','Clips'],
  zoom:['adj','Zoom','secZoom'],
  ein:['adj','Einblendungen','secEin'],
  ton:['sub','Ton und Untertitel'],
  stil:['adj','Stil und Farbe','secStil']
};
/* „Look und Effekte“ (Farbfilter, Effekte, Übergänge) ist vorerst ausgeblendet: das entscheidet die Vorlage */
const ADJ_TEILE=['secZoom','secEin','secStil','secLook','secMehr'];
let wz=null;
const amHandy=()=>window.innerWidth<900;
const wzFuer=v=>v==='cut'?'clips':v==='sub'?'ton':'ein';
function werkzeug(w){
  if(w&&!WZ[w])w=null;
  if(!w&&!amHandy())w='clips';
  wz=w;
  const v=w?WZ[w][0]:'cut';
  if(!w){S.sel=-1;blurMode=false;selBlur=null}
  if(v!==view)show(v);else{if(v==='cut')renderCut();zeigeWerkzeug()}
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
  if(wz==='ein'&&typeof spurZeichnen==='function'){spurZeichnen();einEditor()}
  if(typeof setzeTempo==='function')setzeTempo();
  if(wz==='zoom'&&typeof zoomZeichnen==='function')zoomZeichnen();
  if(wz==='ton'){$('optSound').checked=S.sound;$('soundRow').hidden=!S.media.some(m=>m.type==='vid');renderVoice()}
  if(typeof passeBuehne==='function')passeBuehne();
}
$('wzLeiste').addEventListener('click',e=>{const b=e.target.closest('[data-wz]');if(b)werkzeug(b.dataset.wz)});
$('wzZu').onclick=()=>werkzeug(null);
$('edZurueck').onclick=()=>$('back').click();
$('edWeiter').onclick=()=>{S.sel=-1;if(view==='cut')renderCut();openDone()};
let wzBreit=amHandy();
window.addEventListener('resize',()=>{const h=amHandy();if(h!==wzBreit){wzBreit=h;if(EDIT.includes(view))zeigeWerkzeug()}});

/* ---------- Am Handy: Höhe und Videogröße selbst ausmessen ----------
   Echte Handys haben Browserleisten, die die sichtbare Höhe ändern. Darum wird die
   wirklich sichtbare Höhe gemessen und das Video passend in den freien Platz gesetzt. */
function setzeHoehe(){
  const h=window.visualViewport?window.visualViewport.height:window.innerHeight;
  document.documentElement.style.setProperty('--app-h',Math.round(h)+'px');
  passeBuehne();
}
function passeBuehne(){
  const st=$('stage'),pv=$('pvwrap');
  if(!(EDIT.includes(view)&&amHandy())||document.body.classList.contains('gross')){st.style.height='';st.style.width='';st.style.flex='';return}
  requestAnimationFrame(()=>{
    const frei=pv.clientHeight-$('edTop').offsetHeight-$('prog').offsetHeight-$('zeit').offsetHeight-10,breit=window.innerWidth-24;
    if(frei<=0)return;
    let h=frei,w=h*9/16;if(w>breit){w=breit;h=w*16/9}
    st.style.flex='none';st.style.height=Math.floor(h)+'px';st.style.width=Math.floor(w)+'px';
  });
}
window.addEventListener('resize',setzeHoehe);
if(window.visualViewport)window.visualViewport.addEventListener('resize',setzeHoehe);
if(window.ResizeObserver)new ResizeObserver(()=>passeBuehne()).observe($('pvwrap'));
setzeHoehe();
