/* ---------- Look, Effekte, Unkenntlich machen ---------- */
const LOOKS2=[['natur','Natürlich'],['warm','Warm'],['kraeftig','Kräftig'],['sw','Schwarz-Weiß']];
const FX=[['none','Ohne'],['zoom','Zoom'],['punch','Ruck-Zoom'],['pulse','Puls'],['shake','Wackeln'],['flash','Blitz'],['color','Farbe kommt']];
const fxOf=m=>(m&&m.fx)||S.fx||'none';
function lumOf(m){
  if(m.lum!=null)return m.lum;
  try{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d');g.drawImage(m.sm||m.el,0,0,24,24);const d=g.getImageData(0,0,24,24).data;let s=0;for(let i=0;i<d.length;i+=4)s+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];m.lum=s/(d.length/4)/255}catch(e){m.lum=.5}
  return m.lum;
}
function comp(op,col,a){if(a<=0)return;ctx.save();ctx.globalCompositeOperation=op;ctx.globalAlpha=Math.min(1,a);ctx.fillStyle=col;ctx.fillRect(0,0,W,H);ctx.restore()}
function lookApply(m,lt,d,look=S.look){
  if(S.auto&&m){const l=lumOf(m);if(l<.42)comp('soft-light','#fff',(.42-l)*2.2);else if(l>.66)comp('soft-light','#000',(l-.66)*2);comp('soft-light','#808080',0)}
  if(look==='warm'){comp('soft-light','#ff9a3c',.42);comp('multiply','#fff4e6',.5)}
  else if(look==='kraeftig'){comp('saturation','#ff0000',.28);comp('soft-light','#000',.12)}
  else if(look==='sw'){comp('saturation','#808080',1);comp('soft-light','#000',.15)}
  if(m&&fxOf(m)==='color'&&look!=='sw')comp('saturation','#808080',1-cl(lt/(d*.6)));
  if(m&&fxOf(m)==='flash'&&lt<.18)comp('source-over','#fff',.9*(1-lt/.18));
}
function fxApply(m,l,d){
  const f=fxOf(m);let z=1,dx=0,dy=0;
  if(f==='zoom')z=1+.2*eo(cl(l/d));
  else if(f==='punch')z=l<d*.45?1:1.16+.02*cl((l-d*.45)/(d*.55));
  else if(f==='pulse')z=1+.05*Math.abs(Math.sin(l*Math.PI*1.7));
  else if(f==='shake'&&l<.55){const a=18*(1-l/.55);dx=Math.sin(l*71)*a;dy=Math.cos(l*53)*a*.6}
  if(z!==1||dx||dy){ctx.translate(W/2+dx,H/2+dy);ctx.scale(z,z);ctx.translate(-W/2,-H/2)}
}
let blurMode=false,selBlur=null,blurSz=.1;const pixC=document.createElement('canvas');pixC.width=pixC.height=7; /* wenige grobe Bloecke, damit ein Gesicht nicht erkennbar bleibt */
function drawBlurs(m,src,r,q){
  if(!m.blurs||!m.blurs.length)return;
  const iw=src.videoWidth||src.naturalWidth||src.width,ih=src.videoHeight||src.naturalHeight||src.height,g=pixC.getContext('2d');
  /* Zeitpunkt des Bildes, das wirklich gezeichnet wird (Video, letztes gutes Bild oder Standbild) */
  const bt=m.type!=='vid'?0:src===m.el?m.el.currentTime:src===m.lc?(m.lcT||0):.15;
  for(const b of m.blurs){
    const p=m.type==='vid'?spurStelle(b,bt):{u:b.u,v:b.v,f:1},br=b.r*p.f;
    const cx=r.x+p.u*r.w,cy=r.y+p.v*r.h,rad=br*Math.min(r.w,r.h),sr=br*Math.min(iw,ih);
    try{g.clearRect(0,0,7,7);g.drawImage(src,p.u*iw-sr,p.v*ih-sr,sr*2,sr*2,0,0,7,7)}catch(e){}
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.clip();ctx.imageSmoothingEnabled=false;ctx.drawImage(pixC,cx-rad,cy-rad,rad*2,rad*2);ctx.restore();
    if(q&&view==='cut'&&blurMode&&S.sel===q.i&&!mini&&!recorder&&ctx===mainCtx){ctx.save();ctx.setLineDash([12,8]);ctx.lineWidth=b===selBlur?7:4;ctx.strokeStyle=b===selBlur?S.club.color:'#fff';ctx.beginPath();ctx.arc(cx,cy,rad,0,7);ctx.stroke();ctx.restore()}
  }
}
function bgClub(t){
  const c=S.club.color;ctx.fillStyle=c;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=.07;ctx.fillStyle=ink(c);const o=(t*30)%90;
  for(let x=-H;x<W+H;x+=90){ctx.beginPath();ctx.moveTo(x+o,0);ctx.lineTo(x+o+42,0);ctx.lineTo(x+o+42-H*.6,H);ctx.lineTo(x+o-H*.6,H);ctx.fill()}
  ctx.restore();
}
function badge(x,y,r,s){
  if(s<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
  if(logoImg){ctx.save();ctx.beginPath();ctx.arc(0,0,r*.9,0,7);ctx.clip();const q=r*1.5;try{ctx.drawImage(logoImg,-q/2,-q/2,q,q)}catch(e){}ctx.restore();ctx.restore();return}
  ctx.fillStyle=S.club.color;ctx.beginPath();ctx.arc(0,0,r*.84,0,7);ctx.fill();
  const ini=initials(S.club.name);ctx.fillStyle=ink(S.club.color);ctx.font=F(800,r*(ini.length>2?.6:.8));
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ini,0,r*.05);ctx.restore();
}
/* Textstile für Clip-Texte: band, outline, pill, line, big, tag */
const TSTY=[['band','Farbband'],['outline','Kontur'],['pill','Weiß'],['line','Unterstrich'],['big','Groß'],['tag','Etikett']];
const TDEF={band:.6,outline:.6,pill:.6,line:.6,big:.5,tag:.22};
let capBox=null;
function banner(t,lt,s){
  const m=(s&&s.m)||{},st=m.ts||'band',k=m.tsz||1,col=S.club.color,ic=ink(col);
  const big=st==='big',tag=st==='tag',txt=big||tag?String(t).toUpperCase():t;
  const [L,sz]=fit(txt,(big?112:tag?42:64)*k,800,(big?620:560)*Math.min(1.15,k),big?3:2),pad=tag?18:26;ctx.font=F(800,sz);
  const tw=Math.max(...L.map(l=>ctx.measureText(l).width)),w=tw+pad*2,h=L.length*sz*1.02+pad*1.3;
  const cx=(m.tx!=null?m.tx:.5)*W,cy=(m.ty!=null?m.ty:TDEF[st])*H,e=eo(cl((lt-.1)/.35)),x=cx-w/2,y=cy-h/2+(1-e)*40,ty=y+pad*.65+sz*.82;
  ctx.save();ctx.globalAlpha=e;
  if(st==='band'){ctx.fillStyle=col;rr(x,y,w,h,18);ctx.fill();ctx.restore();say(L,sz,800,cx,ty,ic,e)}
  else if(st==='pill'){ctx.fillStyle='#fff';rr(x,y,w,h,h/2);ctx.fill();ctx.restore();say(L,sz,800,cx,ty,'#14171a',e)}
  else if(st==='tag'){ctx.fillStyle=col;rr(x,y,w,h,12);ctx.fill();ctx.restore();say(L,sz,800,cx,ty,ic,e)}
  else{
    ctx.font=F(800,sz);ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=sz*(big?.16:.14);ctx.strokeStyle='rgba(0,0,0,.85)';
    L.forEach((l,i)=>ctx.strokeText(l,cx,ty+i*sz*1.02));ctx.restore();say(L,sz,800,cx,ty,'#fff',e);
    if(st==='line'){ctx.save();ctx.globalAlpha=e;ctx.fillStyle=col;rr(cx-tw*.35,y+h-pad*.35,tw*.7,10,5);ctx.fill();ctx.restore()}
  }
  if(!mini&&ctx===mainCtx&&s)capBox={x:x-10,y:cy-h/2-10,w:w+20,h:h+20,i:s.i};
}
function draw(s,lt){
  const c=S.club.color,ic=ink(c);
  if(s.k==='intro'){
    bgClub(lt);badge(W/2,330,105,pop(cl(lt/.5)));
    const nm=fit(S.club.name,40,600,580,2);say(nm[0],nm[1],600,W/2,482,ic,eo(cl((lt-.2)/.4)));
    if(s.kick)say([s.kick],44,700,W/2,592,ic,.85*eo(cl((lt-.35)/.4)));
    const [L,sz]=fit(s.head||'',118,800,630,2),e=eo(cl((lt-.5)/.45));
    ctx.save();ctx.translate(0,(1-e)*50);say(L,sz,800,W/2,600+sz,ic,e);ctx.restore();
  }else if(s.k==='count'){
    bgClub(lt);const n=String(s.num||'').trim()||'?',e=pop(cl(lt/.45));
    say(['Noch'],64,700,W/2,300,ic,eo(cl(lt/.3)));
    ctx.save();ctx.translate(W/2,520);ctx.scale(e,e);const [NL,ns]=fit(n,360,800,600,1);say(NL,ns,800,0,ns*.35,ic,1);ctx.restore();
    say([n==='1'?'Tag bis zum':'Tage bis zum'],56,700,W/2,720,ic,eo(cl((lt-.35)/.4)));
    const [TL,ts]=fit(s.title||'',96,800,620,1);say(TL,ts,800,W/2,810,ic,eo(cl((lt-.5)/.4)));
  }else if(s.k==='alarm'){
    ctx.fillStyle='#101317';ctx.fillRect(0,0,W,H);ctx.fillStyle=c;ctx.fillRect(0,0,W,14);
    badge(W/2,250,56,pop(cl(lt/.45)));
    const a=eo(cl((lt-.1)/.4)),bl=.5+.5*Math.sin(lt*6);ctx.font=F(800,54);const lw=ctx.measureText('EINSATZ').width,px=W/2-(lw+44)/2;
    ctx.save();ctx.globalAlpha=a;ctx.fillStyle=`rgba(255,59,48,${.35+.65*bl})`;ctx.beginPath();ctx.arc(px+14,373,14,0,7);ctx.fill();ctx.restore();
    say(['EINSATZ'],54,800,px+44,392,'#fff',a,'left');
    const [L,sz]=fit(s.what||'',104,800,620,3),e=eo(cl((lt-.3)/.45));
    ctx.save();ctx.translate(0,(1-e)*40);say(L,sz,800,W/2,440+sz*.85,'#fff',e);ctx.restore();
    if(s.when){const [WL,ws]=fit(s.when,46,600,600,2);say(WL,ws,600,W/2,440+L.length*sz*1.02+40+ws*.85,'#aab1ba',eo(cl((lt-.6)/.4)))}
  }else if(s.k==='claim'){
    bgClub(lt);
    say(['Mythos oder Fakt?'],64,700,W/2,330,ic,eo(cl(lt/.35)));
    const [L,sz]=fit(s.text||'',100,800,630,3),e=eo(cl((lt-.25)/.45));
    ctx.save();ctx.translate(0,(1-e)*40);say(L,sz,800,W/2,420+sz*.85,ic,e);ctx.restore();
    say(['Was meint ihr?'],48,600,W/2,Math.min(810,420+L.length*sz*1.02+80),ic,.8*eo(cl((lt-1.2)/.4)));
  }else if(s.k==='verdict'){
    const v=String(s.v||'').trim(),bad=/^(f|n)/i.test(v),bg=bad?'#d6252e':'#1e9e5a';
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);const e=pop(cl(lt/.35));
    ctx.save();ctx.translate(W/2,400);ctx.scale(e,e);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,110,0,7);ctx.fill();
    ctx.strokeStyle=bg;ctx.lineWidth=26;ctx.lineCap='round';ctx.beginPath();
    if(bad){ctx.moveTo(-45,-45);ctx.lineTo(45,45);ctx.moveTo(45,-45);ctx.lineTo(-45,45)}else{ctx.moveTo(-50,0);ctx.lineTo(-12,40);ctx.lineTo(52,-38)}
    ctx.stroke();ctx.restore();
    ctx.save();ctx.translate(W/2,660);ctx.scale(e,e);const [L,sz]=fit((v||'?').toUpperCase(),190,800,640,1);say(L,sz,800,0,sz*.35,'#fff',1);ctx.restore();
  }else if(s.k==='honor'){
    ctx.fillStyle='#14171a';ctx.fillRect(0,0,W,H);const gold='#d4af37',a=eo(cl(lt/.6));
    ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.strokeRect(50,190,W-100,660);ctx.strokeRect(62,202,W-124,636);ctx.restore();
    badge(W/2,290,58,a);
    say(['Wir gratulieren'],50,600,W/2,420,gold,eo(cl((lt-.3)/.5)));
    const [L,sz]=fit(s.name||'',110,800,560,2);say(L,sz,800,W/2,440+sz,'#fff',eo(cl((lt-.6)/.6)));
    const [WL,ws]=fit(s.what||'',54,600,560,2);say(WL,ws,600,W/2,470+L.length*sz*1.02+ws+30,gold,eo(cl((lt-1)/.6)));
  }else if(s.k==='m'){
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    const base=(q,l)=>{const m=q.m,mv=m.move||'in',p=l/q.d,src=mini?(m.sm||m.el):vidSrc(m),edit=view==='cut'&&blurMode&&S.sel===q.i;
      ctx.save();if(!edit)fxApply(m,l,q.d);
      const r=cover(src,m.type==='img'&&mv==='out'?1-p:p,q.i,edit?0:m.type==='img'?(mv==='none'?0:.09):.03);
      if(r){if(!mini&&ctx===mainCtx)m.rect=r;drawBlurs(m,src,r,q)}ctx.restore()},D=.3,tr=s.tr;
    if(tr==='fade'&&s.prev&&lt<D){base(s.prev,s.prev.d);ctx.save();ctx.globalAlpha=lt/D;base(s,lt);ctx.restore()}
    else if(tr==='slide'&&s.prev&&lt<D){const e=eo(lt/D);ctx.save();ctx.translate(-W*e,0);base(s.prev,s.prev.d);ctx.restore();ctx.save();ctx.translate(W*(1-e),0);base(s,lt);ctx.restore()}
    else if(tr==='zoom'&&lt<D){const z=1+.22*(1-eo(lt/D));ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2);base(s,lt);ctx.restore()}
    else base(s,lt);
    lookApply(s.m,lt,s.d);
    if(tr==='flash'&&lt<.12){ctx.fillStyle=`rgba(255,255,255,${.85*(1-lt/.12)})`;ctx.fillRect(0,0,W,H)}
    const g=ctx.createLinearGradient(0,0,0,260);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,260);
    if(s.stat){
      ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,W,H);
      const e=eo(cl((lt-.1)/.9)),m=s.stat.num.match(/^([\d.,]+)(.*)$/);let txt=s.stat.num;
      if(m){const val=parseFloat(m[1].replace(/\./g,'').replace(',','.'));if(isFinite(val))txt=Math.round(val*e).toLocaleString('de-DE')+m[2]}
      const [NL,ns]=fit(txt,200,800,640,1);say(NL,ns,800,W/2,600,'#fff',eo(cl(lt/.3)));
      const [LL,ls]=fit(s.stat.label,56,700,600,2);say(LL,ls,700,W/2,690,'#fff',eo(cl((lt-.4)/.4)));
      ctx.fillStyle=S.club.color;ctx.fillRect(W/2-60,630,120,7);
    }
    if(s.count){ctx.font=F(700,40);const w=ctx.measureText(s.count).width+40,a=eo(cl(lt/.3));ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(0,0,0,.6)';rr(50,200,w,64,32);ctx.fill();ctx.restore();say([s.count],40,700,50+w/2,246,'#fff',a)}
    if(s.cap&&String(s.cap).trim())banner(s.cap,lt,s);
  }else if(s.k==='info'){
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    const m0=S.media.find(m=>m.type==='img')||S.media[0];if(m0)cover(m0.sm||m0.el,.5,0,0);
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);
    const rws=s.rows.filter(r=>String(r[1]).trim()),cmp=rws.length>2,vs=cmp?46:58,ls=cmp?28:34,gp=cmp?18:28;
    const rows=rws.map(([l,v])=>{
      if(cmp){const [L,sz]=fit(v,vs,700,520,2);return [l,L,sz]}
      const parts=String(v).split(/\s+·\s+/).map(p=>fit(p,vs,700,520,2)),sz=Math.min(...parts.map(p=>p[1]));
      return [l,parts.flatMap(p=>lines(p[0].join(' '),sz,700,520)),sz]});
    const rh=r=>(r[0]?ls+12:0)+r[1].length*r[2]*1.02+gp,h=rows.reduce((a,r)=>a+rh(r),0)+36,top=Math.max(250,Math.min(370,826-h));
    const [TL,ts]=fit(s.title||'',cmp?80:96,800,600,1);say(TL,ts,800,W/2,top-60,'#fff',eo(cl(lt/.4)));
    if(!rows.length)return;
    const e=eo(cl((lt-.25)/.45));
    ctx.save();ctx.translate(0,(1-e)*60);ctx.globalAlpha=e;ctx.fillStyle='#fff';rr(60,top,600,h,28);ctx.fill();ctx.restore();
    let y=top+36;
    rows.forEach((r,k)=>{const [l,L,sz]=r,a=eo(cl((lt-.45-k*.18)/.4)),dy=(1-e)*60,lo=l?ls+12:0;
      if(l)say([l],ls,600,100,y+ls*.8+dy,'#6b7280',a,'left');say(L,sz,700,100,y+lo+sz*.85+dy,'#14171a',a,'left');
      y+=rh(r)});
  }else{
    bgClub(lt);badge(W/2,320,90,pop(cl(lt/.45)));
    let y=470;const [L,sz]=fit(s.big||'',104,800,630,2),e=eo(cl((lt-.25)/.4));
    say(L,sz,800,W/2,y+sz*.85+(1-e)*40,ic,e);y+=L.length*sz*1.02+18;
    if(s.sub){const [SL,ss]=fit(s.sub,44,600,600,2);say(SL,ss,600,W/2,y+ss*.85,ic,eo(cl((lt-.45)/.4)));y+=SL.length*ss*1.02+18}
    const tag=S.club.insta||'';if(tag){ctx.font=F(700,46);const w=ctx.measureText(tag).width+64,a=eo(cl((lt-.6)/.4));
      ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff';rr((W-w)/2,y+12,w,80,40);ctx.fill();ctx.restore();
      say([tag],46,700,W/2,y+12+56,lum(c)>.55?'#14171a':c,a)}
  }
}

