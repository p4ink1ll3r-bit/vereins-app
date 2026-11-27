/* ---------- Untere Leiste: die rote Kapsel gleitet zum gewählten Reiter ---------- */
/* Die Breiten werden berechnet, damit Knöpfe und Kapsel im selben Moment am selben Ziel ankommen. */
const leisteBox=document.querySelector('.tabs .in'),kapsel=leisteBox.querySelector('.kapsel');
const reiter=[...leisteBox.querySelectorAll('button')];
let kapselBei=-1;
function setzeLeiste(sofort){
  const stil=getComputedStyle(leisteBox),rand=parseFloat(stil.paddingLeft),breit=leisteBox.clientWidth-2*rand;
  if(breit<=0)return; /* Leiste gerade ausgeblendet, z. B. beim Bearbeiten */
  const an=reiter.findIndex(b=>b.classList.contains('on'));
  const gross=an<0?0:Math.min(136,Math.round(breit*.38));
  const klein=(breit-gross)/(an<0?reiter.length:reiter.length-1);
  const ohneWeg=sofort||kapselBei<0||an<0;
  leisteBox.classList.toggle('sofort',ohneWeg);
  /* nach rechts läuft die rechte Kante voraus, nach links die linke: so zieht sich die Kapsel beim Wischen */
  if(!ohneWeg&&an!==kapselBei)leisteBox.dataset.richtung=an>kapselBei?'rechts':'links';
  reiter.forEach((b,i)=>{b.style.width=(i===an?gross:klein)+'px'});
  kapsel.style.opacity=an<0?'0':'1';
  if(an>=0){
    const links=rand+an*klein;
    kapsel.style.left=links+'px';
    kapsel.style.right=(leisteBox.clientWidth-links-gross)+'px';
  }
  kapselBei=an;
  if(ohneWeg){void leisteBox.offsetWidth;requestAnimationFrame(()=>leisteBox.classList.remove('sofort'))}
}
/* nach Drehen, Größenänderung oder Wiedereinblenden ohne Bewegung neu ausmessen */
if(window.ResizeObserver)new ResizeObserver(()=>setzeLeiste(true)).observe(leisteBox);
else addEventListener('resize',()=>setzeLeiste(true));
