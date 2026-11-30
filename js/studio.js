/* ---------- Bearbeiten im Vollbild (Handy) ----------
   Das Video füllt den Bildschirm. Oben: Schnitt · Anpassen · Untertitel · Fertig.
   Unten liegt die Bedienung als dunkles Feld über dem Bereich, den bei Instagram Text und Knöpfe verdecken. */
const studioMoeglich=()=>window.innerWidth<900;
let studioHoehe=null; /* vom Nutzer gezogene Höhe des Bedienfelds in Pixeln */
function studioAn(){return document.body.classList.contains('studio')}
function setzeStudio(){
  const an=EDIT.includes(view)&&studioMoeglich();
  document.body.classList.toggle('studio',an);
  if(!an)return;
  $('pvwrap').classList.remove('compact');$('pvwrap').style.marginBottom='';
  for(const b of $('studioTabs').children)b.classList.toggle('on',b.dataset.v===view);
  $('studioTabs').querySelector('[data-v="sub"]').textContent='Untertitel';
  studioFeld();
}
/* Höhe des Bedienfelds: Standard etwa der untere Teil, der bei Instagram verdeckt ist */
function studioFeld(){
  const h=window.innerHeight,std=Math.round(h*.42),min=64,max=Math.round(h*.78);
  const ziel=document.body.classList.contains('studio-zu')?min:Math.max(140,Math.min(max,studioHoehe||std));
  document.body.style.setProperty('--feld',ziel+'px');
}
$('studioTabs').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b||b.dataset.v===view)return;
  if(b.dataset.v==='sub'&&!S.subs.words){show('sub');return}show(b.dataset.v)});
$('studioZurueck').onclick=()=>$('back').click();
$('studioFertig').onclick=()=>{S.sel=-1;if(view==='cut')renderCut();openDone()};
/* Griff: antippen = ein- und ausklappen, ziehen = Höhe ändern */
(()=>{const g=$('studioGriff');let zug=null;
  g.addEventListener('pointerdown',e=>{zug={y0:e.clientY,h0:$('studioPanels').getBoundingClientRect().height,bewegt:false};try{g.setPointerCapture(e.pointerId)}catch(err){}});
  g.addEventListener('pointermove',e=>{if(!zug)return;const d=zug.y0-e.clientY;if(Math.abs(d)>6)zug.bewegt=true;if(!zug.bewegt)return;
    document.body.classList.remove('studio-zu');studioHoehe=Math.round(zug.h0+d);studioFeld()});
  const ende=()=>{if(!zug)return;if(!zug.bewegt)document.body.classList.toggle('studio-zu');
    else if(studioHoehe<110){document.body.classList.add('studio-zu');studioHoehe=null}
    zug=null;studioFeld()};
  g.addEventListener('pointerup',ende);g.addEventListener('pointercancel',ende);
})();
window.addEventListener('resize',()=>{if(EDIT.includes(view))setzeStudio()});
