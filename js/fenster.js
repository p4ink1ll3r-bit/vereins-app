/* ---------- Fenster von unten: nach unten ziehen oder daneben tippen schließt sie ---------- */
/* Geschlossen wird immer über den vorhandenen Knopf, damit dabei dasselbe passiert wie beim Antippen. */
const FENSTER={
  locSheet:()=>$('locCancel'),
  evSheet:()=>$('evClose'),
  addSheet:()=>$('addDone').hidden?$('aCancel'):$('aLater'),
  kontaktSheet:()=>$('koZu'),
  mtSheet:()=>$('mtZu'),
  qrSheet:()=>$('qrClose')
};
for(const [id,knopf] of Object.entries(FENSTER)){
  const hinten=$(id),kasten=hinten.querySelector('.in');
  hinten.classList.add('ziehbar');
  let zug=null;
  const start=(x,y,ziel)=>{
    /* nur ziehen, wenn der Inhalt ganz oben ist, sonst wird normal gescrollt; Eingabefelder bleiben bedienbar */
    zug=kasten.scrollTop<=0&&!ziel.closest('input,textarea,select')?{x,y,dy:0,aktiv:false,t:performance.now()}:null;
    kasten.style.transition='';
  };
  const weiter=(x,y,e)=>{
    if(!zug)return;
    const dx=x-zug.x,dy=y-zug.y;
    if(!zug.aktiv){
      if(dy>6&&dy>Math.abs(dx))zug.aktiv=true;
      else{if(dy<-6||Math.abs(dx)>12)zug=null;return}
    }
    if(e.cancelable)e.preventDefault();
    zug.dy=Math.max(0,dy);kasten.style.transform=`translateY(${zug.dy}px)`;
  };
  const ende=abgebrochen=>{
    if(!zug)return;
    const {dy,aktiv,t}=zug;zug=null;
    if(!aktiv)return;
    const schnell=dy>40&&dy/(performance.now()-t)>.5;
    const zu=!abgebrochen&&(schnell||dy>Math.min(120,kasten.offsetHeight*.3));
    kasten.style.transition='transform .18s ease';
    kasten.style.transform=zu?'translateY(100%)':'';
    if(zu)setTimeout(()=>{knopf().click();kasten.style.transition='';kasten.style.transform=''},180);
  };
  kasten.addEventListener('touchstart',e=>{if(e.touches.length===1)start(e.touches[0].clientX,e.touches[0].clientY,e.target);else zug=null},{passive:true});
  kasten.addEventListener('touchmove',e=>weiter(e.touches[0].clientX,e.touches[0].clientY,e),{passive:false});
  kasten.addEventListener('touchend',()=>ende(false));
  kasten.addEventListener('touchcancel',()=>ende(true));
  /* mit der Maus nur am Griff oben, damit man Text weiter markieren kann */
  kasten.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||e.clientY-kasten.getBoundingClientRect().top>44)return;
    start(e.clientX,e.clientY,e.target);
    const bewege=m=>weiter(m.clientX,m.clientY,m),los=()=>{removeEventListener('pointermove',bewege);removeEventListener('pointerup',los);ende(false)};
    addEventListener('pointermove',bewege);addEventListener('pointerup',los);
  });
  /* daneben tippen: nur wenn der Tipp auch draußen begonnen hat */
  let draussen=false;
  hinten.addEventListener('pointerdown',e=>{draussen=e.target===hinten});
  hinten.addEventListener('click',e=>{if(draussen&&e.target===hinten)knopf().click()});
}
