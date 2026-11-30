/* ---------- Bewegung: Einblendungen für Texte, Grafiken im Bild, Übergänge ----------
   Alles wird in die Vorschau gezeichnet und landet so auch im fertigen Video. */
const TANIM=[['auto','Passend zum Look'],['wisch','Farbbalken-Wisch'],['gleiten','Aus Kante gleiten'],['wort','Wort für Wort'],['tipp','Schreibmaschine'],
  ['rollen','Rollt ein'],['schreiben','Wird geschrieben'],['flackern','Flackert an'],['glitch','Glitch']];
const GFX=[['','Ohne'],['kreis','Markierungskreis'],['pfeil','Pfeil'],['pin','Ort-Pin'],['blaulicht','Blaulicht am Rand'],['funken','Funken'],['split','Drei Bilder untereinander']];
const GFX_POS=['kreis','pfeil','pin'];
const TRANS_WAHL=[['vorlage','Passend zur Vorlage'],['cut','Harter Schnitt'],['fade','Überblenden'],['slide','Wischen'],['zoom','Zoom'],['flash','Weißer Blitz'],
  ['farbwisch','Farbwisch'],['blaulicht','Blaulicht-Blitz'],['licht','Lichtstreifen']];
const zufall=n=>{const s=Math.sin(n*127.1+.5)*43758.5453;return s-Math.floor(s)};

/* Wort für Wort und Schreibmaschine: Texte werden nur teilweise gezeichnet (siehe say() und tlSchrift()) */
let TL_ZEIG=null;
function zeigTeil(L){
  if(!TL_ZEIG)return L;const p=TL_ZEIG.p;if(p>=1)return L;
  if(TL_ZEIG.modus==='tipp'){let n=Math.floor(p*L.join('').length);return L.map(z=>{const s=z.slice(0,Math.max(0,n));n-=z.length;return s})}
  const alle=L.map(z=>z.split(' '));let n=Math.floor(p*alle.flat().length+1e-6);
  return alle.map(ws=>{const s=ws.slice(0,Math.max(0,n)).join(' ');n-=ws.length;return s});
}
/* Einblendung eines Textkastens. b = Kasten {x,y,w,h}, mal(alpha) zeichnet den fertigen Text */
function einblenden(lt,b,cx,cy,text,m,mal){
  const art=(m&&m.tanim)||'auto';
  if(art==='auto'){auftritt(lt,.1,cx,cy,mal);return}
  const t0=lt-.1;if(t0<0)return;
  ctx.save();
  if(art==='wisch'){
    const p=eo(cl(t0/.45)),q=eo(cl((t0-.35)/.45)),x0=b.x-24,w0=b.w+48;
    ctx.save();ctx.beginPath();ctx.rect(x0,b.y-40,w0*q,b.h+80);ctx.clip();mal(1);ctx.restore();
    if(p>q){ctx.fillStyle=farbe2()||farbe();ctx.fillRect(x0+w0*q,b.y-8,w0*(p-q),b.h+16)}
  }else if(art==='gleiten'){
    const e=eo(cl(t0/.5));ctx.beginPath();ctx.rect(b.x-60,b.y-60,b.w+120,b.h+70);ctx.clip();ctx.translate(0,(1-e)*(b.h+50));mal(1);
  }else if(art==='rollen'){
    const e=eo(cl(t0/.55));ctx.translate((1-e)*-(b.x+b.w+80),0);mal(1);
  }else if(art==='schreiben'){
    const p=cl(t0/.8);ctx.beginPath();ctx.rect(b.x-40,b.y-60,(b.w+80)*p,b.h+120);ctx.clip();mal(1);
  }else if(art==='flackern'){
    const folge=[0,1,0,.35,0,1,.6,1];mal(t0<.64?folge[Math.floor(t0/.08)%folge.length]:1);
  }else if(art==='glitch'){
    const k=Math.floor(t0*25);
    if(t0<.75&&zufall(k)>.3){const off=(zufall(k+3)-.5)*40;
      ctx.save();ctx.translate(off,0);mal(.5);ctx.restore();ctx.save();ctx.translate(-off*.6,3);mal(.5);ctx.restore();
      ctx.save();const y=b.y+zufall(k+7)*b.h;ctx.beginPath();ctx.rect(b.x-60,y,b.w+120,14);ctx.clip();ctx.translate(off*1.5,0);mal(1);ctx.restore()}
    else mal(1);
  }else if(art==='wort'||art==='tipp'){
    const s=String(text||''),dauer=art==='wort'?Math.max(.4,s.split(/\s+/).length*.14):Math.max(.5,s.length/22);
    TL_ZEIG={modus:art,p:cl(t0/dauer)};try{mal(cl(t0/.15))}finally{TL_ZEIG=null}
  }
  ctx.restore();
}

/* ---------- Grafiken im Bild ---------- */
function grafikNachVorne(s,lt){
  const m=s.m,g=m&&m.gfx;if(!g||g==='split')return;
  const x=(m.gx!=null?m.gx:.5)*W,y=(m.gy!=null?m.gy:.42)*H;
  ctx.save();
  if(g==='kreis'){
    const p=eo(cl(lt/.8));ctx.strokeStyle='#fff';ctx.lineWidth=11;ctx.lineCap='round';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=10;ctx.beginPath();
    for(let i=0;i<=Math.floor(64*p);i++){const a=-1.8+i/64*Math.PI*2.15,r=120+Math.sin(i*.4)*6,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.86;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
    ctx.stroke();
  }else if(g==='pfeil'){
    const p=eo(cl(lt/.5)),wack=lt>.7?Math.sin((lt-.7)*8)*8:0,x1=x+wack,y1=y+wack,x0=x-230,y0=y+280;
    ctx.strokeStyle='#ffd400';ctx.fillStyle='#ffd400';ctx.lineWidth=14;ctx.lineCap='round';ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=8;
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+(x1-x0)*p,y0+(y1-y0)*p);ctx.stroke();
    if(p>.95){const a=Math.atan2(y1-y0,x1-x0);ctx.beginPath();ctx.moveTo(x1+Math.cos(a)*30,y1+Math.sin(a)*30);ctx.lineTo(x1+Math.cos(a+2.4)*46,y1+Math.sin(a+2.4)*46);ctx.lineTo(x1+Math.cos(a-2.4)*46,y1+Math.sin(a-2.4)*46);ctx.fill()}
    const q=eo(cl((lt-.6)/.4)),txt=String(m.gtext||'').trim();
    if(q>0&&txt){ctx.shadowBlur=0;ctx.globalAlpha=q;ctx.font='800 42px Manrope,sans-serif';const w=ctx.measureText(txt).width+40,bx=Math.max(20,Math.min(W-w-20,x0-w/2)),by=Math.min(H-120,y0+30);
      ctx.fillStyle='#fff';rr(bx,by,w,74,14);ctx.fill();ctx.fillStyle='#111';ctx.textAlign='center';ctx.fillText(txt,bx+w/2,by+51)}
  }else if(g==='pin'){
    const p=cl(lt/.5),hops=p>=1?Math.max(0,Math.sin((lt-.5)*14))*-18*Math.exp(-(lt-.5)*5):0,py=-140+(y+140)*eo(p)+hops;
    ctx.translate(x,py);ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=12;ctx.fillStyle=farbe();ctx.beginPath();ctx.arc(0,-40,40,Math.PI,0);ctx.lineTo(0,40);ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-42,15,0,7);ctx.fill();
    const txt=String(m.gtext||'').trim(),q=eo(cl((lt-.7)/.4));
    if(q>0&&txt){ctx.font='800 42px Manrope,sans-serif';const w=ctx.measureText(txt).width+40;ctx.save();ctx.beginPath();ctx.rect(50,-75,(w+10)*q,74);ctx.clip();
      ctx.fillStyle='#fff';rr(50,-75,w,70,14);ctx.fill();ctx.fillStyle='#111';ctx.textAlign='left';ctx.fillText(txt,70,-26);ctx.restore()}
  }else if(g==='blaulicht'){
    /* sanftes Pulsieren, kein schnelles Blinken */
    const a=.5+.5*Math.sin(lt*2*Math.PI*1.1);
    for(const [gx,st] of [[0,a],[W,1-a]]){const r=ctx.createRadialGradient(gx,H*.4,10,gx,H*.4,560);r.addColorStop(0,`rgba(40,120,255,${.7*st})`);r.addColorStop(1,'rgba(40,120,255,0)');ctx.fillStyle=r;ctx.fillRect(0,0,W,H)}
  }else if(g==='funken'){
    for(let i=0;i<46;i++){const sp=180+zufall(i)*240,weg=H*.9,py=1180-((lt*sp+zufall(i+9)*weg)%weg),px=60+zufall(i+3)*600+Math.sin(lt*3+i)*24,al=cl(1-(1180-py)/weg);
      ctx.fillStyle=`rgba(255,${140+Math.floor(zufall(i+5)*80)},40,${al})`;ctx.beginPath();ctx.arc(px,py,3+zufall(i+1)*4,0,7);ctx.fill()}
  }
  ctx.restore();
}
/* Drei Bilder untereinander: dieses und die beiden folgenden (als Standbild), mit Verpixelungen */
function dreiBilder(s,lt){
  const t=T(),n=Math.min(S.media.length,t?t.slots.length:S.media.length);if(n<1)return;
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  for(let k=0;k<3;k++){const m=S.media[(s.i+k)%n],src=k===0&&!mini?vidSrc(m):(m.sm||m.el),p=eo(cl((lt-k*.25)/.5)),dir=k%2?1:-1,x=(1-p)*W*dir,y=k*H/3;
    ctx.save();ctx.beginPath();ctx.rect(x,y+4,W,H/3-8);ctx.clip();ctx.translate(x,y+H/6-H/2);
    const r=cover(src,.5,s.i+k,0);if(r)drawBlurs(m,src,r,null);ctx.restore()}
}

/* ---------- Übergänge: gibt eine Zeichnung zurück, die über das fertige Bild kommt ---------- */
function uebergang(tr,s,lt,base){
  if(tr==='farbwisch'&&s.prev&&lt<.5){const p=lt/.5;p<.5?base(s.prev,s.prev.d):base(s,lt);return ()=>{ctx.fillStyle=farbe();ctx.fillRect(-W+2*W*eo(p),0,W,H)}}
  if(tr==='blaulicht'&&lt<.3){base(s,lt);const a=1-lt/.3;return ()=>{ctx.fillStyle=`rgba(70,140,255,${.8*a})`;ctx.fillRect(0,0,W,H);ctx.fillStyle=`rgba(255,255,255,${a*a*.6})`;ctx.fillRect(0,0,W,H)}}
  if(tr==='licht'&&s.prev&&lt<.6){const p=lt/.6;p<.4?base(s.prev,s.prev.d):base(s,lt);
    return ()=>{ctx.save();ctx.globalCompositeOperation='lighter';const x=-500+1700*p,g=ctx.createLinearGradient(x-260,0,x+260,0);
      g.addColorStop(0,'rgba(255,170,60,0)');g.addColorStop(.5,'rgba(255,190,90,.8)');g.addColorStop(1,'rgba(255,170,60,0)');ctx.fillStyle=g;
      ctx.translate(x,H/2);ctx.rotate(.35);ctx.translate(-x,-H/2);ctx.fillRect(x-260,-400,520,H+800);ctx.restore()}}
  return null;
}
