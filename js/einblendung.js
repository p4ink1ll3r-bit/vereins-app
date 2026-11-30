/* ---------- Einblendungen: Texte und Bilder über dem Video ----------
   Jede Einblendung hat: was (Text mit Text-Vorlage oder Bild), wo (in der Vorschau ziehen)
   und wann (ab Sekunde x, wie lange). Sie liegt über der Rohfassung und landet so auch im fertigen Video. */
/* Text-Vorlagen: [Schlüssel, Name, Look, Animation beim Erscheinen, Beispieltext] */
const EIN_VORL=[
  ['titel','Großer Titel','block','wisch','SOMMERFEST'],
  ['schlag','Schlagzeile','schlagzeile','gleiten','Neues Fahrzeug ist da'],
  ['links','Titel links','titellinks','rollen','Übung · Gerätehaus'],
  ['name','Name','bauchbinde','gleiten','Kommandant · Max Muster'],
  ['datum','Datum oder Nummer','pille','auto','19. Juni · 14 Uhr'],
  ['warn','Warnband','warnband','rollen','Achtung · Rauchmelder testen'],
  ['spruch','Spruch','outline','wort','Wir sind für euch da'],
  ['zitat','Zitat','zitat','tipp','Kameradschaft zählt'],
  ['pfeil','Pfeil mit Text','gfx:pfeil','','Wärmebildkamera'],
  ['pin','Ort','gfx:pin','','Ortsmitte']
];
const einVorl=k=>EIN_VORL.find(x=>x[0]===k)||EIN_VORL[1];
const einListe=()=>S.ein||(S.ein=[]);
let einSel=null,einNr=0;
const einAkt=()=>einListe().find(e=>e.id===einSel)||null;

/* Unsichtbare Zeichenfläche, damit eine Einblendung als Ganzes ausblenden kann */
const einFl=document.createElement('canvas');einFl.width=W;einFl.height=H;const einFx=einFl.getContext('2d');
function aufEbene(alpha,fn){
  if(alpha>=.999){fn();return}
  const keep=ctx;einFx.setTransform(1,0,0,1,0,0);einFx.clearRect(0,0,W,H);ctx=einFx;
  try{fn()}finally{ctx=keep}
  ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(einFl,0,0);ctx.restore();
}
/* Größe: um die Mitte herum skalieren, damit Text und Grafik wirklich größer werden (nicht nur umbrechen) */
function skaliert(cx,cy,s,mal){
  if(Math.abs(s-1)<.001){return mal()}
  ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);ctx.translate(-cx,-cy);
  try{return mal()}finally{ctx.restore()}
}
const boxSkal=(b,cx,cy,s)=>b&&{x:cx-(cx-b.x)*s,y:cy-(cy-b.y)*s,w:b.w*s,h:b.h*s};
function malEinText(e,lt){
  const v=einVorl(e.v),look=v[2],s=e.sz||1;
  if(look.startsWith('gfx:')){
    const g=look.slice(4),gx=(e.x!=null?e.x:.5)*W,gy=(e.y!=null?e.y:.42)*H;
    skaliert(gx,gy,s,()=>grafikNachVorne({m:{gfx:g,gx:gx/W,gy:gy/H,gtext:e.text}},lt));
    e._box=boxSkal({x:gx-90,y:gy-(g==='pin'?110:90),w:180,h:180},gx,gy,s);return;
  }
  /* ohne festen Platz wird erst normal gezeichnet; beim ersten Größer-Ziehen bekommt der Text seinen Platz */
  if(e.x==null||e.y==null){const b=textLook(e.text,lt,{m:{tanim:v[3]}},look);if(b)e._box=b;return}
  const cx=e.x*W,cy=e.y*H;
  const b=skaliert(cx,cy,s,()=>textLook(e.text,lt,{m:{tx:e.x,ty:e.y,tsz:1,tanim:v[3]}},look));
  if(b)e._box=boxSkal(b,cx,cy,s);
}
function malEinBild(e,lt){
  const im=e.el;if(!im||!im.naturalWidth)return;
  const iw=im.naturalWidth,ih=im.naturalHeight,p=eo(cl(lt/.35));
  ctx.save();ctx.globalAlpha=cl(lt/.25);
  if(e.gross){
    const k=Math.max(W/iw,H/ih)*(1.06-.06*p),w=iw*k,h=ih*k;
    ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);e._box={x:0,y:0,w:W,h:H};
  }else{
    const bw=W*.5*(e.sz||1),bh=bw*ih/iw,cx=(e.x!=null?e.x:.68)*W,cy=(e.y!=null?e.y:.3)*H,s=.7+.3*p;
    ctx.translate(cx,cy);ctx.scale(s,s);ctx.rotate(-.03*(1-p));
    ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=24;ctx.shadowOffsetY=8;ctx.fillStyle='#fff';rr(-bw/2-10,-bh/2-10,bw+20,bh+20,22);ctx.fill();ctx.shadowBlur=0;
    ctx.save();rr(-bw/2,-bh/2,bw,bh,14);ctx.clip();ctx.drawImage(im,-bw/2,-bh/2,bw,bh);ctx.restore();
    e._box={x:cx-bw/2-10,y:cy-bh/2-10,w:bw+20,h:bh+20};
  }
  ctx.restore();
}
/* wird aus render() aufgerufen, nach dem Bild und vor den Untertiteln */
function malEinblendungen(t){
  const L=S.ein;
  if(L&&L.length)for(const e of L){
    if(t<e.t0||t>=e.t0+e.d){e._box=null;continue}
    const lt=t-e.t0,aus=cl((e.d-lt)/.3);
    aufEbene(aus,()=>{ctx.save();e.art==='bild'?malEinBild(e,lt):malEinText(e,lt);ctx.restore()});
  }
  /* Auswahl-Rahmen mit Eckpunkten und ✕: nur in der Vorschau, nie im fertigen Video */
  if(!recorder&&wz==='ein'){
    const e=einAkt(),gr=e&&einGriffe(e);
    if(gr){const r=gr.r;ctx.save();
      ctx.setLineDash([16,12]);ctx.lineWidth=5;ctx.strokeStyle='#ffd400';ctx.strokeRect(r.x,r.y,r.w,r.h);ctx.setLineDash([]);
      const m=gr.m;
      for(const [x,y] of gr.ecken){ctx.beginPath();ctx.arc(x,y,9*m,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=3*m;ctx.strokeStyle='#ffd400';ctx.stroke()}
      const [wx,wy]=gr.weg,xr=5*m;ctx.beginPath();ctx.arc(wx,wy,14*m,0,7);ctx.fillStyle='#d6252e';ctx.fill();ctx.lineWidth=2.5*m;ctx.strokeStyle='#fff';ctx.stroke();
      ctx.lineWidth=3*m;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(wx-xr,wy-xr);ctx.lineTo(wx+xr,wy+xr);ctx.moveTo(wx+xr,wy-xr);ctx.lineTo(wx-xr,wy+xr);ctx.stroke();
      ctx.restore()}
    spurKopf(t);
  }
  if(!recorder&&wz==='zoom'&&typeof zoomKopf==='function')zoomKopf(t);
}
/* Wo Rahmen, Eckpunkte und ✕ der gewählten Einblendung liegen (in Bildpunkten des Videos) */
/* Bildpunkte des Videos pro Bildschirmpunkt: damit Punkte und ✕ am Handy immer gleich groß aussehen */
const einMass=()=>W/Math.max(80,$('stage').clientWidth||W);
function einGriffe(e){
  const b=e._box;if(!b)return null;const m=einMass();
  const r={x:Math.max(8,b.x-8),y:Math.max(8,b.y-8)};r.w=Math.min(W-8,b.x+b.w+8)-r.x;r.h=Math.min(H-8,b.y+b.h+8)-r.y;
  const voll=e.art==='bild'&&e.gross,ecken=voll?[]:[[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]];
  const ab=24*m,cx=r.x+r.w/2,obenFrei=r.y>ab+16*m,weg=voll?[W/2,ab+10*m]:[cx,obenFrei?r.y-ab:Math.min(H-16*m,r.y+r.h+ab)];
  return {r,ecken,weg,m,mitte:[b.x+b.w/2,b.y+b.h/2]};
}

/* ---------- Spur: oben die Einblendungen als Balken, unten die Rohfassung mit Tonbalken ----------
   Antippen = an diese Stelle springen. Balken ziehen = früher oder später. Ende ziehen = länger oder kürzer. */
const EIN_REIHE=36;
function spurZeichnen(){
  if(wz!=='ein')return;
  const L=einListe(),Tt=total||1,reihen=[];
  for(const e of [...L].sort((a,b)=>a.t0-b.t0)){let r=reihen.findIndex(end=>end<=e.t0+.01);if(r<0){r=reihen.length;reihen.push(0)}reihen[r]=e.t0+e.d;e._reihe=r}
  const bal=$('einBalken');bal.style.height=Math.max(1,reihen.length)*EIN_REIHE+'px';
  bal.innerHTML=L.length?L.map(e=>{const name=e.art==='bild'?'Bild':(String(e.text).trim()||einVorl(e.v)[1]);
    return `<div class="ebar${e.art==='bild'?' bild':''}${e.id===einSel?' on':''}" data-id="${e.id}" style="left:${e.t0/Tt*100}%;width:${e.d/Tt*100}%;top:${e._reihe*EIN_REIHE}px"><i class="eg l" data-g="l"></i><span>${esc(name)}</span><i class="eg r" data-g="r"></i></div>`}).join('')
    :'<p class="eleer">Noch keine Einblendung. Spul an die Stelle und tipp auf „+ Text“ oder „+ Bild“.</p>';
  const schritt=Tt>40?10:Tt>16?5:2,marken=[];for(let s=0;s<=Tt+.01;s+=schritt)marken.push(`<span style="left:${s/Tt*100}%">${s} s</span>`);
  $('einZeit').innerHTML=marken.join('');
  spurClips();spurKopf(pt);
}
function spurKopf(t){const k=$('einKopf');if(k)k.style.left=(Math.min(t,total)/(total||1)*100)+'%'}
function spurClips(c=$('einClips')){
  const r=c.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(!w||!h)return;
  c.width=w;c.height=h;const g=c.getContext('2d'),Tt=total||1;g.clearRect(0,0,w,h);
  for(const s of segs){
    const x=s.t/Tt*w,sw=s.d/Tt*w;g.save();g.beginPath();g.rect(x+dpr,0,Math.max(1,sw-2*dpr),h);g.clip();
    if(s.k==='m'){
      const src=s.m.sm;if(src&&src.width){const k=Math.max(sw/src.width,h/src.height);g.drawImage(src,x+(sw-src.width*k)/2,(h-src.height*k)/2,src.width*k,src.height*k)}else{g.fillStyle='#333';g.fillRect(x,0,sw,h)}
      const m=s.m;
      if(m.type==='vid'&&soundOn(m)){
        if(m.peaks===undefined&&!m.peaksLaedt)tonspurLaden(m);
        if(m.peaks){const dauer=m.tonDauer||m.dur||1,a=m.in||0,b=a+s.d*(m.rate||1),n=Math.max(1,Math.floor(sw/(3*dpr)));
          g.fillStyle='rgba(10,12,16,.82)';g.fillRect(x,h*.45,sw,h*.55);
          for(let i=0;i<n;i++){const tt=a+(b-a)*i/n,v=m.peaks[Math.min(m.peaks.length-1,Math.floor(tt/dauer*m.peaks.length))]||0,bh=Math.max(2*dpr,v*h*.5);
            g.fillStyle=v>.45?'#ffd400':'rgba(255,255,255,.9)';g.fillRect(x+i*sw/n,h-bh-dpr,Math.max(1,sw/n-dpr),bh)}}
      }
    }else{g.fillStyle=farbe();g.fillRect(x,0,sw,h);g.fillStyle=ink(farbe());g.font=`700 ${11*dpr}px sans-serif`;g.textBaseline='middle';g.fillText({intro:'Intro',outro:'Schluss'}[s.k]||'Karte',x+4*dpr,h/2)}
    g.restore();
  }
}
(()=>{const sp=$('einSpur');let zug=null;
  const zeitBei=x=>{const r=$('einClips').getBoundingClientRect();return cl((x-r.left)/r.width)*(total||1)};
  const rund=e=>{e.t0=Math.round(e.t0*10)/10;e.d=Math.round(e.d*10)/10};
  sp.addEventListener('pointerdown',e=>{
    const bar=e.target.closest('.ebar');pausePlay();
    if(bar){const ev=einListe().find(x=>x.id===bar.dataset.id);if(!ev)return;einSel=ev.id;const gr=e.target.closest('.eg');
      zug={art:gr?gr.dataset.g:'mitte',ev,x0:e.clientX,t00:ev.t0,d0:ev.d,bewegt:false,w:$('einClips').getBoundingClientRect().width};
      spurZeichnen();einEditor();}
    else{zug={art:'spulen'};seek(zeitBei(e.clientX))}
    try{sp.setPointerCapture(e.pointerId)}catch(err){}
  });
  sp.addEventListener('pointermove',e=>{
    if(!zug)return;if(zug.art==='spulen'){seek(zeitBei(e.clientX));return}
    const dx=e.clientX-zug.x0;if(Math.abs(dx)>5)zug.bewegt=true;if(!zug.bewegt)return;
    const dt=dx/zug.w*(total||1),ev=zug.ev,T0=total||1,min=.5;
    if(zug.art==='mitte'){ev.t0=Math.max(0,Math.min(T0-ev.d,zug.t00+dt));rund(ev);seek(ev.t0+.05)}
    else if(zug.art==='l'){const ende=zug.t00+zug.d0;ev.t0=Math.max(0,Math.min(ende-min,zug.t00+dt));ev.d=ende-ev.t0;rund(ev);seek(ev.t0+.05)}
    else{ev.d=Math.max(min,Math.min(T0-ev.t0,zug.d0+dt));rund(ev);seek(ev.t0+ev.d-.05)}
    spurZeichnen();
  });
  const ende=()=>{if(!zug)return;const z=zug;zug=null;if(z.art!=='spulen'){if(!z.bewegt)seek(z.ev.t0+Math.min(1.2,z.ev.d*.6));spurZeichnen();einEditor()}};
  sp.addEventListener('pointerup',ende);sp.addEventListener('pointercancel',ende);
})();

/* ---------- Bearbeiten der gewählten Einblendung ---------- */
function einEditor(){
  const box=$('einEdit');if(!box)return;const e=einAkt();
  if(!e){box.innerHTML='';return}
  const zeit=`ab ${sec(e.t0)} · ${sec(e.d)} lang`;
  if(e.art==='bild'){
    box.innerHTML=`<div class="ekopf"><b>Bild</b><small>${zeit}</small><button class="eweg" type="button" data-edel="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>Löschen</button></div>
      <h4>Art</h4><div class="row left"><button class="chip${e.gross?'':' on'}" data-eg="klein">Im Bild</button><button class="chip${e.gross?' on':''}" data-eg="gross">Ganzes Bild</button></div>
      <p class="demo">${e.gross?'Füllt das ganze Video. ✕ im Video = löschen.':'Im Video: ziehen = verschieben · Punkte an den Ecken ziehen = größer oder kleiner · ✕ = löschen'}</p>`;
  }else{
    box.innerHTML=`<div class="ekopf"><b>Text</b><small>${zeit}</small><button class="eweg" type="button" data-edel="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>Löschen</button></div>
      <label class="f">Text<input id="einTxt" maxlength="60"></label>
      <h4>Vorlage</h4><div class="evorl">${EIN_VORL.map(v=>`<button class="chip${e.v===v[0]?' on':''}" data-ev="${v[0]}">${v[1]}</button>`).join('')}</div>
      <p class="demo">Im Video: ziehen = verschieben · Punkte an den Ecken ziehen = größer oder kleiner · ✕ = löschen</p>`;
    const i=$('einTxt');i.value=e.text;i.oninput=()=>{e.text=i.value;spurZeichnen()};
  }
}
$('einEdit').addEventListener('click',ev=>{
  const b=ev.target.closest('[data-ev],[data-eg],[data-edel]'),e=einAkt();if(!b||!e)return;
  if(b.dataset.edel){S.ein=einListe().filter(x=>x!==e);einSel=null;spurZeichnen();einEditor();return}
  if(b.dataset.ev){const alt=einVorl(e.v),neu=einVorl(b.dataset.ev);if(!String(e.text).trim()||e.text===alt[4]||e.text==='Dein Text')e.text=neu[4];
    if(alt[2].startsWith('gfx:')!==neu[2].startsWith('gfx:')){e.x=null;e.y=null}e.v=neu[0];
    /* die Animation einmal zeigen */
    seek(e.t0);if(paused)togglePlay();}
  if(b.dataset.eg){e.gross=b.dataset.eg==='gross';seek(e.t0+Math.min(1,e.d*.5))}
  spurZeichnen();einEditor();
});
function einNeu(art,mehr){
  const T0=total||1,d=Math.min(3,T0),t0=Math.max(0,Math.min(pt,T0-d));
  const e={id:'e'+(++einNr),art,t0:Math.round(t0*10)/10,d,x:null,y:null,sz:1,...mehr};
  einListe().push(e);einSel=e.id;pausePlay();seek(e.t0+Math.min(1.2,d*.6));spurZeichnen();einEditor();return e;
}
$('einText').onclick=()=>{einNeu('text',{v:'schlag',text:'Dein Text'});setTimeout(()=>{const i=$('einTxt');if(i){i.focus();i.select()}},60)};
$('einBild').onclick=()=>$('einDatei').click();
$('einDatei').onchange=async ev=>{
  const f=ev.target.files[0];ev.target.value='';if(!f)return;
  const im=new Image();im.src=URL.createObjectURL(f);
  try{await im.decode()}catch(err){toast('Dieses Bild konnte nicht geöffnet werden. Am besten ein normales Foto (JPG) nehmen.');return}
  einNeu('bild',{el:im,gross:false});
};

/* ---------- Im Video: antippen, ziehen, an den Eckpunkten größer machen, ✕ löscht ----------
   Am Handy geht die Größe auch mit zwei Fingern (auseinander = größer). */
(()=>{const st=$('stage');let zug=null;const finger=new Map();
  const istGfx=e=>e.art==='text'&&einVorl(e.v)[2].startsWith('gfx:');
  /* Mittelpunkt festlegen, um den sich alles dreht und wächst */
  function festPlatz(e){
    if(e.x==null||e.y==null){
      if(istGfx(e)){e.x=.5;e.y=.42}else if(e.art==='bild'){e.x=.68;e.y=.3}
      else{const b=e._box;e.x=cl((b.x+b.w/2)/W);e.y=cl((b.y+b.h/2)/H)}
    }
    return [e.x*W,e.y*H];
  }
  const nah=(p,q,r)=>Math.hypot(p.x-q[0],p.y-q[1])<=r;
  const grenze=s=>Math.round(Math.max(.4,Math.min(3,s))*100)/100;
  const loeschen=e=>{S.ein=einListe().filter(x=>x!==e);einSel=null;zug=null;finger.clear();spurZeichnen();einEditor();cur=-1};
  st.addEventListener('pointerdown',ev=>{
    if(wz!=='ein'||ev.target.closest('#ppBtn,#sndBtn,#grossBtn'))return;
    const p=cpos(ev);
    /* zweiter Finger dazu: Größe mit zwei Fingern */
    if(zug&&zug.tr&&finger.size===1&&!(zug.tr.art==='bild'&&zug.tr.gross)){
      finger.set(ev.pointerId,p);const [a,b]=[...finger.values()];festPlatz(zug.tr);
      zug={art:'zwei',tr:zug.tr,d0:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),s0:zug.tr.sz||1};
      ev.stopImmediatePropagation();ev.preventDefault();try{st.setPointerCapture(ev.pointerId)}catch(err){}return;
    }
    const sel=einAkt(),gr=sel&&einGriffe(sel);let tr=null,art='ziehen';
    if(gr){
      if(nah(p,gr.weg,22*gr.m)){ev.stopImmediatePropagation();ev.preventDefault();loeschen(sel);return}
      if(gr.ecken.some(c=>nah(p,c,24*gr.m))){tr=sel;art='ecke'}
    }
    if(!tr)tr=[...einListe()].reverse().find(x=>{const b=x._box;return b&&p.x>=b.x-24&&p.x<=b.x+b.w+24&&p.y>=b.y-24&&p.y<=b.y+b.h+24});
    if(!tr)return;
    ev.stopImmediatePropagation();ev.preventDefault();pausePlay();
    if(einSel!==tr.id){einSel=tr.id;spurZeichnen();einEditor()}
    finger.clear();finger.set(ev.pointerId,p);try{st.setPointerCapture(ev.pointerId)}catch(err){}
    if(tr.art==='bild'&&tr.gross){zug={art:'nichts',tr};return}
    const [cx,cy]=festPlatz(tr);
    zug=art==='ecke'?{art,tr,cx,cy,d0:Math.max(20,Math.hypot(p.x-cx,p.y-cy)),s0:tr.sz||1}:{art,tr,p0:p,x0:tr.x,y0:tr.y};
  },true);
  st.addEventListener('pointermove',ev=>{
    if(!zug)return;ev.stopImmediatePropagation();const p=cpos(ev);if(finger.has(ev.pointerId))finger.set(ev.pointerId,p);
    const e=zug.tr;
    if(zug.art==='zwei'){if(finger.size<2)return;const [a,b]=[...finger.values()];e.sz=grenze(zug.s0*Math.hypot(a.x-b.x,a.y-b.y)/zug.d0);cur=-1}
    else if(zug.art==='ecke'){e.sz=grenze(zug.s0*Math.hypot(p.x-zug.cx,p.y-zug.cy)/zug.d0);cur=-1}
    else if(zug.art==='ziehen'){let x=zug.x0+(p.x-zug.p0.x)/W,y=zug.y0+(p.y-zug.p0.y)/H;x=Math.max(.04,Math.min(.96,x));y=Math.max(.04,Math.min(.96,y));
      const mitte=Math.abs(x-.5)<.03;if(mitte)x=.5;$('guide').hidden=!mitte;e.x=x;e.y=y;cur=-1}
  },true);
  const ende=ev=>{
    if(!zug)return;ev.stopImmediatePropagation();finger.delete(ev.pointerId);
    if(zug.art==='zwei'&&finger.size===1){zug={art:'nichts',tr:zug.tr};return}
    if(!finger.size){zug=null;$('guide').hidden=true}
  };
  st.addEventListener('pointerup',ende,true);st.addEventListener('pointercancel',ende,true);
})();

/* nach Drehen oder Größenänderung die Spur neu ausmessen */
window.addEventListener('resize',()=>{if(wz==='ein')requestAnimationFrame(spurZeichnen)});
document.addEventListener('keydown',ev=>{
  if(wz!=='ein'||!einSel||!/^(Delete|Backspace)$/.test(ev.key)||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
  ev.preventDefault();S.ein=einListe().filter(x=>x.id!==einSel);einSel=null;spurZeichnen();einEditor()});
