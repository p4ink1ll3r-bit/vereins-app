/* ---------- Zoom auf wichtige Stellen ----------
   Video laufen lassen, Finger auf das Wichtige halten: Das Bild zoomt mittelschnell heran
   und bleibt nah, solange gehalten wird. Loslassen zoomt wieder heraus.
   Gezoomt wird nur das Foto oder Video, nicht die Texte darauf. */
const ZOOM_ST={leicht:[1.25,'Leicht'],mittel:[1.5,'Mittel'],stark:[1.85,'Stark']};
const ZOOM_EIN=.4,ZOOM_AUS=.4; /* Sekunden: mittelschnell */
const zoomListe=()=>S.zooms||(S.zooms=[]);
let zoomSel=null,zoomNr=0,vorschauTempo=1;
const zoomAkt=()=>zoomListe().find(z=>z.id===zoomSel)||null;
const zoomEnde=z=>z.lauf?Math.max(z.t0,pt):z.t1;

/* wird beim Zeichnen jedes Clip-Bilds aufgerufen (t = Zeit im ganzen Video) */
function zoomAnwenden(t){
  const L=S.zooms;if(!L||!L.length)return;
  let best=null,be=0;
  for(const z of L){
    const t1=zoomEnde(z);if(t<z.t0||t>=t1+ZOOM_AUS)continue;
    const rein=eo(cl((t-z.t0)/ZOOM_EIN)),raus=t>t1?1-eo(cl((t-t1)/ZOOM_AUS)):1,e=Math.min(rein,raus);
    if(e>be){be=e;best=z}
  }
  if(!best||be<=0)return;
  const s=1+((ZOOM_ST[best.st]||ZOOM_ST.mittel)[0]-1)*be,px=best.x*W,py=best.y*H;
  ctx.translate(px,py);ctx.scale(s,s);ctx.translate(-px,-py);
}

/* ---------- Werkzeug „Zoom“: Leiste mit den Zoom-Stellen ---------- */
function zoomZeichnen(){
  if(wz!=='zoom')return;
  spurClips($('zClips'));
  zoomMarken();zoomKopf(pt);
  const sel=zoomAkt(),st=sel?sel.st:(S.zoomSt||'mittel');
  $('zStaerke').innerHTML=Object.entries(ZOOM_ST).map(([k,[,l]])=>`<button class="chip${st===k?' on':''}" data-zst="${k}">${l}</button>`).join('');
  $('zStaerkeH').textContent=sel?'Stärke von diesem Zoom':'Stärke';
  $('zWahl').innerHTML=sel?`<div class="ekopf"><b>Zoom</b><small>ab ${sec(sel.t0)} · ${sec(Math.max(0,sel.t1-sel.t0)+ZOOM_EIN)} nah</small><button class="eweg" type="button" data-zdel="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>Löschen</button></div>`:'';
  $('zLangsam').checked=vorschauTempo<1;
}
function zoomMarken(){
  const Tt=total||1,L=zoomListe();
  $('zMarken').innerHTML=L.map(z=>{const t1=zoomEnde(z),a=z.t0/Tt*100,b=Math.min(100,(t1+ZOOM_AUS)/Tt*100);
    return `<div class="zmarke${z.id===zoomSel?' on':''}" data-zid="${z.id}" style="left:${a}%;width:${Math.max(1.5,b-a)}%"></div>`}).join('');
  $('zLeer').hidden=L.length>0;
}
function zoomKopf(t){const k=$('zKopf');if(k)k.style.left=(Math.min(t,total)/(total||1)*100)+'%';if(zoomListe().some(z=>z.lauf))zoomMarken()}
function setzeTempo(){
  const neu=wz==='zoom'&&$('zLangsam').checked?.5:1;if(neu===vorschauTempo)return;vorschauTempo=neu;
  const s=curSeg();if(s&&s.k==='m'&&s.m.type==='vid')try{s.m.el.playbackRate=(s.m.rate||1)*vorschauTempo}catch(e){}
  cur=-1;
}
$('zLangsam').onchange=()=>{setzeTempo();zoomZeichnen()};
$('zStaerke').addEventListener('click',ev=>{const b=ev.target.closest('[data-zst]');if(!b)return;const sel=zoomAkt();
  if(sel){sel.st=b.dataset.zst;pausePlay();seek(sel.t0+ZOOM_EIN+.1)}else S.zoomSt=b.dataset.zst;
  zoomZeichnen()});
$('zWahl').addEventListener('click',ev=>{if(!ev.target.closest('[data-zdel]'))return;S.zooms=zoomListe().filter(z=>z.id!==zoomSel);zoomSel=null;zoomZeichnen()});
(()=>{const lei=$('zLeiste');let spult=false;
  const zeitBei=x=>{const r=$('zClips').getBoundingClientRect();return cl((x-r.left)/r.width)*(total||1)};
  lei.addEventListener('pointerdown',ev=>{
    const m=ev.target.closest('.zmarke');pausePlay();
    if(m){zoomSel=m.dataset.zid;const z=zoomAkt();if(z)seek(z.t0+ZOOM_EIN+.1);zoomZeichnen();return}
    zoomSel=null;spult=true;seek(zeitBei(ev.clientX));zoomZeichnen();try{lei.setPointerCapture(ev.pointerId)}catch(e){}
  });
  lei.addEventListener('pointermove',ev=>{if(spult)seek(zeitBei(ev.clientX))});
  const ende=()=>{spult=false};lei.addEventListener('pointerup',ende);lei.addEventListener('pointercancel',ende);
})();

/* ---------- Im Video: Finger halten = zoomen ---------- */
(()=>{const st=$('stage');let z=null;
  st.addEventListener('pointerdown',ev=>{
    if(wz!=='zoom'||ev.target.closest('#ppBtn,#sndBtn,#grossBtn'))return;
    ev.stopImmediatePropagation();ev.preventDefault();
    const p=cpos(ev);
    if(paused){togglePlay();unlockSound()}
    z={id:'z'+(++zoomNr),t0:Math.round(pt*10)/10,t1:pt,x:cl(p.x/W),y:cl(p.y/H),st:S.zoomSt||'mittel',lauf:true};
    zoomListe().push(z);zoomSel=z.id;
    try{st.setPointerCapture(ev.pointerId)}catch(err){}
    zoomZeichnen();
  },true);
  st.addEventListener('pointermove',ev=>{if(z)ev.stopImmediatePropagation()},true);
  const los=ev=>{
    if(!z)return;ev.stopImmediatePropagation();
    /* lief das Video während des Haltens ans Ende und von vorne, endet der Zoom am Schluss */
    const jetzt=pt<z.t0?total:pt;z.t1=Math.round(Math.max(z.t0+.5,jetzt)*10)/10;z.lauf=false;z=null;zoomZeichnen();
  };
  st.addEventListener('pointerup',los,true);st.addEventListener('pointercancel',los,true);
})();
