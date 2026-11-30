/* ---------- Text-Looks für Clip-Texte (nach dem Vorbild erfolgreicher Feuerwehr-Accounts) ----------
   Jeder Look hat seine eigene Schrift, damit er seinen Charakter behält. Farben kommen aus Haupt- und Zweitfarbe. */
const TEXTLOOK={
  outline:   {name:'Spruch',        fam:'Manrope',           wt:800,size:58, breit:600,zeilen:4,y:.66},
  schlagzeile:{name:'Schlagzeile',  fam:'Plus Jakarta Sans', wt:800,size:50, breit:520,zeilen:3,y:.45},
  warnband:  {name:'Warnband',      fam:'Barlow Condensed',  wt:800,size:56, breit:560,zeilen:3,y:.6,gross:true},
  titellinks:{name:'Titel links',   fam:'Barlow Condensed',  wt:800,size:60, breit:520,zeilen:2,y:.6,gross:true},
  block:     {name:'Großer Block',  fam:'Anton',             wt:400,size:150,breit:660,zeilen:3,y:.28,gross:true},
  pille:     {name:'Einsatz-Nummer',fam:'Barlow Condensed',  wt:800,size:46, breit:520,zeilen:1,y:.15,gross:true},
  hand:      {name:'Handschrift',   fam:'Permanent Marker',  wt:400,size:62, breit:560,zeilen:3,y:.3},
  neon:      {name:'Leuchtschrift', fam:'Manrope',           wt:800,size:66, breit:600,zeilen:3,y:.5},
  bauchbinde:{name:'Bauchbinde',    fam:'Manrope',           wt:800,size:40, breit:560,zeilen:2,y:.72},
  zitat:     {name:'Zitat',         fam:'DM Serif Display',  wt:400,size:56, breit:560,zeilen:4,y:.5}
};
const TL_GROSS=Object.keys(TEXTLOOK).filter(k=>TEXTLOOK[k].gross);
const tlFont=(o,size,wt)=>`${wt||o.wt} ${Math.round(size)}px "${o.fam}",${o.fam==='DM Serif Display'?'Georgia,serif':'"Arial Narrow",Arial,sans-serif'}`;
/* Umbrechen und so lange verkleinern, bis es passt */
function tlZeilen(text,font,breit){
  ctx.font=font;const out=[];let cur='';
  /* „·“ bleibt beim Wort davor, Datum und Uhrzeit bleiben zusammen */
  const t0=String(text).replace(/ +· +/g,' · ').replace(/(\d\.?) +(?=(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|uhr|jahre)(?![a-zäöü]))/gi,'$1 ');
  for(const w of t0.split(/[ \t\r\n]+/).filter(Boolean)){const t=cur?cur+' '+w:w;if(cur&&ctx.measureText(t).width>breit){out.push(cur);cur=w}else cur=t}
  if(cur)out.push(cur);return out;
}
function tlPassen(text,o,k,breit,zeilen,wt){
  let s=o.size*k,L;
  for(;;){L=tlZeilen(text,tlFont(o,s,wt),breit);ctx.font=tlFont(o,s,wt);if((L.length<=zeilen&&L.every(z=>ctx.measureText(z).width<=breit))||s<=26)break;s-=4}
  /* kein einzelnes Wort allein in der letzten Zeile */
  if(L.length>1)for(let b=breit-20;b>breit*.55;b-=20){const n=tlZeilen(text,tlFont(o,s,wt),b);ctx.font=tlFont(o,s,wt);if(n.length>L.length||n.some(z=>ctx.measureText(z).width>b))break;L=n}
  ctx.font=tlFont(o,s,wt);return {L,s,w:Math.max(...L.map(z=>ctx.measureText(z).width))};
}
/* Text in Überschrift und Zusatz trennen: „Einsatz 12/2026 · Ortsmitte“, „Einsatz: Brand“ */
function tlTeilen(t){const m=String(t).match(/^(.+?)\s*(?:·|\||–|—|:|\s-\s)\s*(.+)$/);return m?[m[1].trim(),m[2].trim()]:[String(t).trim(),''];}
function tlSchrift(L,size,o,x,y,lh,farbe,align,wt){L=zeigTeil(L);ctx.font=tlFont(o,size,wt);ctx.textAlign=align||'center';ctx.textBaseline='alphabetic';ctx.fillStyle=farbe;L.forEach((z,i)=>ctx.fillText(z,x,y+i*lh))}
function streifen(x,y,w,h){
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle='#ffd400';ctx.fillRect(x,y,w,h);ctx.fillStyle='#111';
  for(let i=-h;i<w+h;i+=h*1.4){ctx.beginPath();ctx.moveTo(x+i,y+h);ctx.lineTo(x+i+h*.7,y+h);ctx.lineTo(x+i+h*1.4,y);ctx.lineTo(x+i+h*.7,y);ctx.fill()}
  ctx.restore();
}
function textLook(t,lt,s,st){
  const m=(s&&s.m)||{},o=TEXTLOOK[st],k=m.tsz||1,c=farbe(),z2=farbe2();
  let text=String(t).trim();if(!text)return;
  const box={};let mal;
  if(st==='outline'||st==='neon'||st==='zitat'||st==='hand'){
    const p=tlPassen(st==='zitat'?'„'+text.replace(/^[„"]|[“"]$/g,'')+'“':text,o,k,o.breit*Math.min(1.15,k),o.zeilen),lh=p.s*(st==='hand'?1.12:1.16),h=p.s*.95+(p.L.length-1)*lh+p.s*.25;
    box.w=p.w+40;box.h=h+30+(st==='hand'?26:0);
    mal=(x,y)=>{
      const cx=x+box.w/2,ty=y+15+p.s*.92;
      ctx.save();
      if(st==='hand'){ctx.translate(cx,y+box.h/2);ctx.rotate(-.04);ctx.translate(-cx,-(y+box.h/2))}
      ctx.lineJoin='round';
      if(st==='outline'){ctx.font=tlFont(o,p.s);ctx.textAlign='center';ctx.lineWidth=p.s*.17;ctx.strokeStyle='#000';zeigTeil(p.L).forEach((zl,i)=>ctx.strokeText(zl,cx,ty+i*lh));
        ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=10;ctx.shadowOffsetY=4;tlSchrift(p.L,p.s,o,cx,ty,lh,'#fff')}
      else if(st==='neon'){const g=z2||'#3d8bff';ctx.shadowColor=g;ctx.shadowBlur=34;tlSchrift(p.L,p.s,o,cx,ty,lh,g);ctx.shadowBlur=14;tlSchrift(p.L,p.s,o,cx,ty,lh,'#fff');ctx.shadowBlur=0;tlSchrift(p.L,p.s,o,cx,ty,lh,'#fff')}
      else if(st==='zitat'){ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=22;tlSchrift(p.L,p.s,o,cx,ty,lh,'#fff');ctx.shadowBlur=0;ctx.fillStyle=z2||c;ctx.fillRect(cx-40,y+box.h-6,80,5)}
      else{ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=14;tlSchrift(p.L,p.s,o,cx,ty,lh,'#fff');ctx.shadowBlur=0;
        const ly=ty+(p.L.length-1)*lh+18,lw=Math.min(p.w,340);ctx.strokeStyle=z2||c;ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-lw/2,ly+6);ctx.quadraticCurveTo(cx,ly-6,cx+lw/2,ly+2);ctx.stroke()}
      ctx.restore();
    };
  }else if(st==='schlagzeile'){
    const p=tlPassen(text,o,k,o.breit*Math.min(1.15,k),o.zeilen),lh=p.s*1.18,px=32,py=24;
    box.w=p.w+px*2;box.h=p.s*.95+(p.L.length-1)*lh+p.s*.25+py*2;
    mal=(x,y)=>{ctx.save();ctx.shadowColor='rgba(0,0,0,.28)';ctx.shadowBlur=26;ctx.shadowOffsetY=8;ctx.fillStyle='#fff';rr(x,y,box.w,box.h,26);ctx.fill();ctx.restore();
      ctx.save();tlSchrift(p.L,p.s,o,x+box.w/2,y+py+p.s*.92,lh,'#111');ctx.restore()};
  }else if(st==='warnband'){
    /* Jeder Teil („Einsatzübung THL · Massenkarambolage“) bekommt sein eigenes Band */
    const [t1,t2]=tlTeilen(text),teile=t2?[t1,t2]:[text],pp=teile.map(x=>tlPassen(x.toUpperCase(),o,k,o.breit*Math.min(1.15,k),t2?2:o.zeilen)),sz=Math.min(...pp.map(x=>x.s));
    const p={s:sz,L:teile.flatMap(x=>tlZeilen(x.toUpperCase(),tlFont(o,sz),o.breit*Math.min(1.15,k)))},bh=p.s*1.18+30,gap=12;ctx.font=tlFont(o,p.s);
    const ws=p.L.map(zl=>ctx.measureText(zl).width+56);box.w=Math.max(...ws)+20;box.h=p.L.length*bh+(p.L.length-1)*gap;
    mal=(x,y)=>{p.L.forEach((zl,i)=>{const w=ws[i],bx=x+(box.w-w)/2+(i%2?10:-10),by=y+i*(bh+gap);
      ctx.save();ctx.translate(bx+w/2,by+bh/2);ctx.rotate(-.025);ctx.translate(-(bx+w/2),-(by+bh/2));
      ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=14;ctx.fillStyle='#ffd400';ctx.fillRect(bx,by,w,bh);ctx.shadowBlur=0;
      streifen(bx,by,w,11);streifen(bx,by+bh-11,w,11);tlSchrift([zl],p.s,o,bx+w/2,by+bh/2+p.s*.35,0,'#111');ctx.restore()})};
  }else if(st==='titellinks'){
    const [kopf,zusatz]=tlTeilen(text),p=tlPassen(kopf.toUpperCase(),o,k,o.breit*Math.min(1.15,k),o.zeilen),bh=p.s*1.12+18,gap=8;
    const zs=zusatz?tlPassen(zusatz.toUpperCase(),{...o,size:36,wt:700},k,560,2,700):null;ctx.font=tlFont(o,p.s);
    const ws=p.L.map(zl=>ctx.measureText(zl).width+36);box.w=Math.max(...ws,zs?zs.w+20:0);box.h=p.L.length*bh+(p.L.length-1)*gap+(zs?zs.L.length*zs.s*1.15+14:0);
    mal=(x,y)=>{p.L.forEach((zl,i)=>{const by=y+i*(bh+gap);ctx.save();ctx.fillStyle=c;ctx.fillRect(x,by,ws[i],bh);if(z2){ctx.fillStyle=z2;ctx.fillRect(x,by,8,bh)}
        tlSchrift([zl],p.s,o,x+18,by+bh/2+p.s*.36,0,ink(c),'left');ctx.restore()});
      if(zs){const zy=y+p.L.length*(bh+gap)+zs.s*.9;ctx.save();ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=10;tlSchrift(zs.L,zs.s,{...o,wt:700},x+4,zy,zs.s*1.15,'#fff','left',700);ctx.restore()}};
  }else if(st==='block'){
    const p=tlPassen(text.toUpperCase(),o,k,o.breit,o.zeilen),lh=p.s*.98,bg=z2||'#ffd400';
    box.w=W;box.h=p.s*.86+(p.L.length-1)*lh+p.s*.14+36;
    mal=(x,y)=>{ctx.save();ctx.fillStyle=bg;ctx.fillRect(0,y,W,box.h);tlSchrift(p.L,p.s,o,W/2,y+18+p.s*.84,lh,ink(bg));ctx.restore()};
  }else if(st==='pille'){
    const [kopf,ort]=tlTeilen(text),p=tlPassen(kopf.toUpperCase(),o,k,o.breit,1),ph=p.s+26;
    const os=ort?tlPassen(ort,{...o,fam:'Manrope',size:32,wt:700},k,480,1,700):null;
    box.w=Math.max(p.w+52,os?os.w+44:0);box.h=ph+(os?os.s+18:0);
    mal=(x,y)=>{const pw=p.w+52,px=x+(box.w-pw)/2;ctx.save();ctx.fillStyle='rgba(12,12,12,.92)';rr(px,y,pw,ph,ph/2);ctx.fill();
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(px+22,y+ph/2,6,0,7);ctx.fill();
      tlSchrift([p.L[0]],p.s,o,px+pw/2+8,y+ph/2+p.s*.36,0,'#fff');
      if(os){const oy=y+ph+12+os.s*.8,ox=x+box.w/2;ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=10;ctx.fillStyle='#fff';
        ctx.font=tlFont({fam:'Manrope'},os.s,700);const ow=ctx.measureText(os.L[0]).width;
        ctx.beginPath();ctx.arc(ox-ow/2-14,oy-os.s*.35,5,0,7);ctx.fill();tlSchrift([os.L[0]],os.s,{fam:'Manrope'},ox+6,oy,0,'#fff','center',700)}
      ctx.restore()};
  }else if(st==='bauchbinde'){
    const [kopf,rest]=tlTeilen(text),label=rest?kopf.toUpperCase():'',haupt=rest||kopf;
    const p=tlPassen(haupt,o,k,o.breit,o.zeilen),lh=p.s*1.15,py=18,px=24,lab=label?tlPassen(label,{...o,fam:'Barlow Condensed',size:30},1,400,1):null;
    box.w=Math.max(p.w+px*2,lab?lab.w+30:0);box.h=(lab?lab.s+16:0)+p.s*.95+(p.L.length-1)*lh+p.s*.2+py*2;
    mal=(x,y)=>{ctx.save();let by=y;
      if(lab){const lw=lab.w+28,lhh=lab.s+16;ctx.fillStyle=c;ctx.fillRect(x,y,lw,lhh);tlSchrift([lab.L[0]],lab.s,{fam:'Barlow Condensed',wt:800},x+14,y+lhh/2+lab.s*.36,0,ink(c),'left');by+=lhh}
      ctx.shadowColor='rgba(0,0,0,.25)';ctx.shadowBlur=16;ctx.fillStyle='rgba(255,255,255,.96)';ctx.fillRect(x,by,box.w,y+box.h-by);ctx.shadowBlur=0;
      ctx.fillStyle=z2||c;ctx.fillRect(x,by,7,y+box.h-by);tlSchrift(p.L,p.s,o,x+px+4,by+py+p.s*.92,lh,'#111','left');ctx.restore()};
  }
  if(!mal)return;
  /* Standardplatz: Titel links und Bauchbinde beginnen am linken Rand, alles andere mittig */
  const links=st==='titellinks'||st==='bauchbinde';
  const cx=m.tx!=null?m.tx*W:links?48+box.w/2:W/2,cy=(m.ty!=null?m.ty:o.y)*H;
  const x=st==='block'?0:cx-box.w/2,y=cy-box.h/2;
  einblenden(lt,{x,y,w:box.w,h:box.h},cx,cy,text,m,a=>{ctx.globalAlpha=a;mal(x,y)});
  if(!mini&&ctx===mainCtx&&s&&s.i!=null)capBox={x:x-10,y:y-10,w:box.w+20,h:box.h+20,i:s.i};
  return {x,y,w:box.w,h:box.h};
}
