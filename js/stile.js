/* ---------- Stile: Schrift, Hintergrund, Aufbau, Clip-Texte, Infokarte und Bewegung ----------
   Jeder Verein hat einen Hauptstil (S.club.design). Pro Video kann ein anderer gewählt werden (S.design). */
const DESIGNS={
  kraeftig:{name:'Kräftig',desc:'Große Blockschrift auf eurer Vereinsfarbe',head:['Barlow Condensed',800],body:['Barlow Condensed',600,700],upper:true,left:false,lh:1.04,mitte:610,oben:170,unten:1090,breit:620,ban:'schraeg',anim:'schwung'},
  modern:{name:'Modern',desc:'Hell, viel Platz, linksbündig',head:['Plus Jakarta Sans',800],body:['Plus Jakarta Sans',500,700],upper:false,left:true,lh:1.1,mitte:660,oben:330,unten:1090,breit:576,ban:'karte',anim:'gleiten'},
  klassisch:{name:'Klassisch',desc:'Feine Schrift auf Papier, mit Rahmen',head:['DM Serif Display',400],body:['Source Serif 4',500,600],upper:false,left:false,lh:1.12,mitte:630,oben:180,unten:1100,breit:560,ban:'serif',anim:'ruhig'},
  plakativ:{name:'Plakativ',desc:'Laut und schräg wie ein Festplakat',head:['Anton',400],body:['Barlow Condensed',700,800],upper:true,left:false,lh:1.16,mitte:505,oben:110,unten:880,breit:600,ban:'poster',anim:'stempel'},
  schlicht:{name:'Schlicht',desc:'Euer Foto groß, der Text unten',head:['Manrope',800],body:['Manrope',500,700],upper:false,left:true,lh:1.1,mitte:0,oben:300,unten:1060,breit:576,ban:'unten',anim:'leise'}
};
const DS_ORDER=['kraeftig','modern','klassisch','plakativ','schlicht'];
const LINKS=72;
let dsOv=null; /* nur für die kleinen Vorschaubilder */
const dsKey=()=>{const k=dsOv||S.design||(S.club&&S.club.design);return DESIGNS[k]?k:'kraeftig'};
const D=()=>DESIGNS[dsKey()];
const ERSATZ={'DM Serif Display':'Georgia,serif','Source Serif 4':'Georgia,serif','Barlow Condensed':'"Arial Narrow",sans-serif','Anton':'"Arial Narrow",sans-serif'};
/* Schreibweise F(Stärke, Größe): ab 800 die Überschriftenschrift, darunter die Textschrift des Stils */
const F=(w,s)=>{const d=D(),fam=w>=800?d.head[0]:d.body[0],wt=w>=800?d.head[1]:w>=700?d.body[2]:d.body[1];return `${wt} ${Math.round(s)}px "${fam}",${ERSATZ[fam]||'"Helvetica Neue",Arial,sans-serif'}`};
const zeile=(w,size)=>size*(w>=800?D().lh:1.14);
const FONT_PROBEN=['800 40px "Barlow Condensed"','700 40px "Barlow Condensed"','600 40px "Barlow Condensed"','800 40px "Plus Jakarta Sans"','700 40px "Plus Jakarta Sans"','500 40px "Plus Jakarta Sans"','400 40px "DM Serif Display"','600 40px "Source Serif 4"','500 40px "Source Serif 4"','400 40px Anton','800 40px Manrope','700 40px Manrope','500 40px Manrope'];

/* Farben: ohne eigene Wahl gilt die Vereinsfarbe. nurVerein = Vorschau in den Einstellungen. */
let nurVerein=false;
const farbe=()=>(!nurVerein&&S.farbe)||S.club.color;
const farbe2=()=>(!nurVerein&&S.farbe2)||null;
const heller=c=>ink(c)!=='#fff';
/* Zweitfarbe nur für Details. Ist sie auf dem Untergrund kaum zu sehen, nimmt die App Weiß oder Dunkel.
   Ohne Zweitfarbe bleibt es beim üblichen Aussehen des Stils (ersatz). */
function zweit(grund,ersatz){const z=farbe2();return !z?ersatz:kontrast(z,grund)>=1.5?z:ink(grund)}
const PAPIER='#f0e9dc',HELL='#f4f3ef',DUNKEL='#1c1e21';
function textFarbe(){const d=dsKey();return d==='modern'?'#16181b':d==='klassisch'?'#241d15':d==='schlicht'?'#fff':ink(farbe())}

/* ---------- Hintergründe ---------- */
function bgD(t){
  const d=dsKey(),c=farbe();
  if(d==='kraeftig'){
    bgClub(t);
    ctx.fillStyle=zweit(c,'rgba(0,0,0,.2)');ctx.beginPath();ctx.moveTo(0,H*.9);ctx.lineTo(W,H*.83);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
  }else if(d==='modern'){
    ctx.fillStyle='#f4f3ef';ctx.fillRect(0,0,W,H);
    const dx=Math.sin(t*.6)*12;ctx.fillStyle=c;ctx.beginPath();ctx.arc(W-20+dx,90,215,0,7);ctx.fill();
    ctx.save();ctx.globalAlpha=farbe2()?1:.22;ctx.strokeStyle=zweit(HELL,c);ctx.lineWidth=farbe2()?16:3;ctx.beginPath();ctx.arc(W-20+dx,90,285,0,7);ctx.stroke();ctx.restore();
  }else if(d==='klassisch'){
    ctx.fillStyle='#f0e9dc';ctx.fillRect(0,0,W,H);
    const g=ctx.createRadialGradient(W/2,H/2,220,W/2,H/2,900);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(70,48,12,.16)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    rahmen(36,36,W-72,H-72,c,zweit(PAPIER,c));
  }else if(d==='plakativ'){
    const hell=heller(c);ctx.fillStyle=c;ctx.fillRect(0,0,W,H);
    ctx.save();ctx.fillStyle=hell?'rgba(0,0,0,.18)':'rgba(255,255,255,.17)';const o=(t*8)%36;
    for(let y=-36;y<430;y+=36)for(let x=W-340;x<W+36;x+=36){const r=Math.max(0,(x-(W-340))/340)*11*(1-Math.max(0,y)/470);if(r>.5){ctx.beginPath();ctx.arc(x+o,y+o,r,0,7);ctx.fill()}}
    ctx.restore();
    ctx.fillStyle=hell?'#fff':'#121212';ctx.beginPath();ctx.moveTo(0,H*.76);ctx.lineTo(W,H*.69);ctx.lineTo(W,H*.9);ctx.lineTo(0,H*.97);ctx.fill();
    const dick=farbe2()?.012:0;ctx.fillStyle=zweit(c,hell?'#121212':'#fff');ctx.beginPath();ctx.moveTo(0,H*.975);ctx.lineTo(W,H*.905);ctx.lineTo(W,H*(.918+dick));ctx.lineTo(0,H*(.988+dick));ctx.fill();
  }else{
    const m0=S.media.find(m=>m.type==='img')||S.media[0];
    ctx.fillStyle='#16181b';ctx.fillRect(0,0,W,H);
    if(m0)cover(m0.sm||m0.el,cl(t/4),0,.07);
    else{const r=ctx.createRadialGradient(W*.75,H*.28,30,W*.75,H*.28,760);r.addColorStop(0,c);r.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalAlpha=.6;ctx.fillStyle=r;ctx.fillRect(0,0,W,H);ctx.restore()}
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.28,'rgba(0,0,0,.08)');g.addColorStop(.55,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,.86)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  }
}
function rahmen(x,y,w,h,c,c2=c){
  ctx.save();ctx.strokeStyle=c;ctx.lineWidth=4;ctx.strokeRect(x,y,w,h);ctx.strokeStyle=c2;ctx.lineWidth=c2===c?1.5:4;ctx.strokeRect(x+13,y+13,w-26,h-26);ctx.fillStyle=c2;
  for(const [px,py] of [[x+w/2,y+13],[x+w/2,y+h-13]]){ctx.save();ctx.translate(px,py);ctx.rotate(Math.PI/4);ctx.fillRect(-8,-8,16,16);ctx.restore()}
  ctx.restore();
}

/* ---------- Logo ---------- */
function badge(x,y,r,s){
  if(s<=0)return;const d=dsKey(),eckig=d==='modern';
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  const form=k=>{ctx.beginPath();if(eckig)rr(-r*k,-r*k,r*k*2,r*k*2,r*k*.52);else ctx.arc(0,0,r*k,0,7)};
  if(d==='kraeftig'){ctx.strokeStyle=zweit(farbe(),'rgba(255,255,255,.5)');ctx.lineWidth=Math.max(2,r*(farbe2()?.07:.035));ctx.beginPath();ctx.arc(0,0,r*1.14,0,7);ctx.stroke()}
  if(d==='klassisch'){ctx.strokeStyle=zweit(PAPIER,farbe());ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,r+13,0,7);ctx.stroke()}
  if(d==='plakativ'){ctx.fillStyle='#121212';ctx.beginPath();ctx.arc(r*.13,r*.13,r,0,7);ctx.fill()}
  ctx.save();if(eckig){ctx.shadowColor='rgba(0,0,0,.18)';ctx.shadowBlur=24;ctx.shadowOffsetY=8}ctx.fillStyle='#fff';form(1);ctx.fill();ctx.restore();
  if(logoImg){ctx.save();form(.9);ctx.clip();const q=r*(eckig?1.6:1.5);try{ctx.drawImage(logoImg,-q/2,-q/2,q,q)}catch(e){}ctx.restore();ctx.restore();return}
  ctx.fillStyle=farbe();form(.84);ctx.fill();
  const ini=initials(S.club.name);ctx.fillStyle=ink(farbe());ctx.font=F(800,r*(ini.length>2?.6:.8));
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ini,0,r*.05);ctx.restore();
}

/* ---------- Bewegung: jeder Stil lässt Dinge anders auftreten ---------- */
const DAUER={schwung:.42,gleiten:.55,ruhig:.8,stempel:.26,leise:.7};
function auftritt(lt,ab,mx,my,mal){
  const a=D().anim,p=cl((lt-ab)/DAUER[a]);if(p<=0)return;
  const e=eo(p);ctx.save();
  if(a==='schwung')ctx.translate((pop(p)-1)*190,0);
  else if(a==='gleiten')ctx.translate(0,(1-e)*52);
  else if(a==='stempel'){const k=1+(1-e)*.38;ctx.translate(mx,my);ctx.scale(k,k);ctx.translate(-mx,-my)}
  else if(a==='leise')ctx.translate(0,(1-e)*16);
  mal(a==='stempel'?cl(p*3):e);ctx.restore();
}

/* ---------- Bausteine untereinander: erst messen, dann setzen. So überlappt auch bei langen Texten nichts. ---------- */
const achse=()=>D().left?LINKS:W/2;
const aus=()=>D().left?'left':'center';
/* Nur an bekannten Wortteilen trennen, damit nie mitten in einer Silbe getrennt wird */
const FUGEN=['versammlung','feuerwehr','übung','prüfung','abzeichen','fahrzeug','mannschaft','dienst','feier','sammlung','traubenbach','kommandant','nachwuchs','jubiläum','wettbewerb','weihe','markt','turnier','abend','haus'];
function trenne(text){
  return String(text).split(' ').map(wort=>{
    if(wort.length<14)return wort;
    const klein=wort.toLowerCase();let ort=-1;
    for(const f of FUGEN){const i=klein.indexOf(f,4);if(i>=4&&wort.length-i>=4&&wort[i-1]!=='-'&&(ort<0||Math.abs(i-wort.length/2)<Math.abs(ort-wort.length/2)))ort=i}
    return ort<0?wort:wort.slice(0,ort)+'- '+wort.slice(ort);
  }).join(' ');
}
/* Kein einzelnes Wort allein in der letzten Zeile: so schmal umbrechen, wie es ohne zusätzliche Zeile geht */
function ausgewogen(text,sz,w,breit,L){
  if(L.length<2)return L;
  let gut=L;
  for(let b=breit-20;b>breit*.5;b-=20){const n=lines(text,sz,w,b);ctx.font=F(w,sz);if(n.length>L.length||n.some(z=>ctx.measureText(z).width>b))break;gut=n}
  return gut;
}
function bText(text,size,w,maxL,op={}){
  const d=D(),breit=op.breit||d.breit;
  let t=text,[zuerst,sz]=fit(t,size,w,breit,maxL);
  /* Wird eine Überschrift wegen eines langen Wortes winzig, trennen wir es an einer Wortfuge */
  if(w>=800&&maxL>1&&sz<size*.74){const g=trenne(t);if(g!==t){const [L2,s2]=fit(g,size,w,breit,maxL);if(s2>sz*1.15&&!L2.some(z=>/-\s/.test(z))){t=g;zuerst=L2;sz=s2}}}
  const L=ausgewogen(t,sz,w,breit,zuerst),lh=zeile(w,sz),oben=sz*(w>=800?.96:.86);
  const kipp=dsKey()==='plakativ'&&w>=800&&!op.gerade;
  const h=oben+(L.length-1)*lh+sz*.22+(kipp?30:0);
  return {h,gap:op.gap!=null?op.gap:16,ab:op.ab||0,mal(y,a){
    const x=achse(),ty=y+oben+(kipp?15:0),col=op.col||textFarbe();
    ctx.save();
    if(kipp){const my=y+h/2;ctx.translate(W/2,my);ctx.rotate(-.045);ctx.translate(-W/2,-my);
      if(col==='#fff')say(L,sz,w,x+sz*.055,ty+sz*.065,'#121212',a,aus())}
    if(dsKey()==='schlicht'){ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=16}
    say(L,sz,w,x,ty,col,a*(op.deck||1),aus());ctx.restore();
  }};
}
function bLogo(r,ab=0,dreh=false){const aussen=dsKey()==='klassisch'?r+15:dsKey()==='kraeftig'?r*1.16:r*1.04;
  return {h:aussen*2,gap:26,ab,logo:true,mal(y,a){const x=D().left?LINKS+r:W/2,cy=y+aussen;
    if(!dreh){badge(x,cy,r,pop(cl(a)));return}
    /* Logo-Abschluss: Logo dreht sich hinein, ein Ring läuft nach außen */
    ctx.save();ctx.globalAlpha=(1-a)*.9;ctx.strokeStyle=textFarbe();ctx.lineWidth=6;ctx.beginPath();ctx.arc(x,cy,r*(1+a*1.5),0,7);ctx.stroke();ctx.restore();
    ctx.save();ctx.translate(x,cy);ctx.rotate((1-cl(a))*-1.2);ctx.translate(-x,-cy);badge(x,cy,r,pop(cl(a)));ctx.restore()}}}
function bZeichen(ab){
  const d=dsKey();if(d==='plakativ')return null;
  const h=d==='klassisch'?30:12;
  return {h,gap:24,ab,mal(y,a){const c=farbe(),x=achse();ctx.save();ctx.globalAlpha=a;
    if(d==='kraeftig'){ctx.fillStyle=zweit(c,ink(c));ctx.beginPath();ctx.moveTo(x-82,y);ctx.lineTo(x+98,y);ctx.lineTo(x+82,y+12);ctx.lineTo(x-98,y+12);ctx.fill()}
    else if(d==='klassisch'){ctx.fillStyle=zweit(PAPIER,c);ctx.fillRect(x-140,y+14,118,1.6);ctx.fillRect(x+22,y+14,118,1.6);ctx.translate(x,y+15);ctx.rotate(Math.PI/4);ctx.fillRect(-7,-7,14,14)}
    else{ctx.fillStyle=zweit(d==='schlicht'?DUNKEL:HELL,c);rr(x,y,d==='schlicht'?72:96,d==='schlicht'?7:12,6);ctx.fill()}
    ctx.restore()}};
}
function bMarke(text,ab){
  const d=dsKey(),c=farbe(),hell=heller(c);
  ctx.font=F(700,44);const w=Math.min(D().breit,ctx.measureText(text).width+60);
  return {h:84,gap:14,ab,mal(y,a){
    const x=D().left?LINKS:(W-w)/2,mx=x+w/2,ty=y+54;
    ctx.save();ctx.globalAlpha=a;
    if(d==='schlicht'){ctx.fillStyle=zweit(DUNKEL,c);ctx.fillRect(x,y+70,w-40,6);ctx.restore();say([text],44,700,x,ty,'#fff',a,'left');return}
    if(d==='plakativ'){const z=farbe2();ctx.fillStyle=z&&kontrast(z,'#ffffff')>=1.5?zweit(c,'#121212'):'#121212';ctx.fillRect(x+9,y+13,w,76);ctx.fillStyle='#fff';ctx.fillRect(x,y+4,w,76)}
    else{ctx.fillStyle=d==='kraeftig'?'#fff':c;rr(x,y+4,w,76,d==='klassisch'?3:38);ctx.fill()}
    ctx.restore();
    say([text],44,700,mx,ty,d==='kraeftig'||d==='plakativ'?(hell?'#14171a':c):ink(c),a,'center');
  }};
}
function stapel(blocks,lt){
  const d=D(),liste=blocks.filter(Boolean),hoch=liste.reduce((s,b,i)=>s+b.h+(i<liste.length-1?b.gap:0),0);
  const platz=d.unten-d.oben,k=hoch>platz?platz/hoch:1;
  let y=dsKey()==='schlicht'?d.unten-hoch*k:Math.max(d.oben,Math.min(d.unten-hoch*k,d.mitte-hoch*k/2));
  ctx.save();if(k<1){const x=achse();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y)}
  for(const b of liste){
    if(b.logo){const p=cl((lt-b.ab)/.5);if(p>0)b.mal(y,D().anim==='ruhig'||D().anim==='leise'?eo(p)*.55+.45:p)}
    else auftritt(lt,b.ab,achse(),y+b.h/2,a=>b.mal(y,a));
    y+=b.h+b.gap;
  }
  ctx.restore();
}
/* Schlicht: Logo und Vereinsname als kleine Kopfzeile oben links, damit das Foto Platz hat */
function kopfzeile(lt){
  const a=eo(cl(lt/.6));if(a<=0)return;badge(LINKS+44,176,44,1);
  if(farbe2()){ctx.save();ctx.globalAlpha=a;ctx.fillStyle=zweit(DUNKEL,farbe());rr(LINKS+108,222,72,6,3);ctx.fill();ctx.restore()}
  const [L,sz]=fit(S.club.name,32,700,470,2);ctx.save();ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=14;
  say(L,sz,700,LINKS+108,176-(L.length-1)*zeile(700,sz)/2+sz*.34,'#fff',a,'left');ctx.restore();
}

/* ---------- Textkarten: Intro, Countdown, Behauptung, Abschluss ---------- */
function karteIntro(s,lt){
  const d=dsKey();bgD(lt);if(d==='schlicht')kopfzeile(lt);
  const logo={kraeftig:104,modern:62,klassisch:78,plakativ:96}[d];
  stapel([
    d==='schlicht'?null:bLogo(logo,0),
    d==='schlicht'?null:bText(S.club.name,d==='modern'?34:40,600,2,{ab:.15,gap:d==='modern'?64:54}),
    s.kick?bText(s.kick,44,700,2,{ab:.28,gap:14,deck:.9}):null,
    bText(s.head||'',d==='klassisch'?108:d==='modern'?100:d==='schlicht'?96:124,800,3,{ab:.42,gap:26}),
    bZeichen(.55)
  ],lt);
}
function karteCountdown(s,lt){
  const d=dsKey();bgD(lt);if(d==='schlicht')kopfzeile(lt);
  const n=String(s.num||'').trim()||'?';
  stapel([
    bText('Noch',58,700,1,{ab:0,gap:0}),
    bText(n,d==='schlicht'?250:330,800,1,{ab:.12,gap:6}),
    bText(n==='1'?'Tag bis zum':'Tage bis zum',54,700,1,{ab:.3,gap:18}),
    bText(s.title||'',d==='plakativ'?96:88,800,2,{ab:.45,gap:22}),
    bZeichen(.55)
  ],lt);
}
function karteBehauptung(s,lt){
  const d=dsKey();bgD(lt);if(d==='schlicht')kopfzeile(lt);
  stapel([
    bText('Mythos oder Fakt?',52,700,2,{ab:0,gap:34}),
    bText(s.text||'',d==='modern'||d==='schlicht'?88:100,800,4,{ab:.25,gap:30}),
    bZeichen(.5),
    bText('Was meint ihr?',44,600,1,{ab:.55,deck:.85})
  ],lt);
}
function karteAbschluss(s,lt){
  const d=dsKey();bgD(lt);if(d==='schlicht')kopfzeile(lt);
  const logo={kraeftig:88,modern:58,klassisch:72,plakativ:86}[d];
  stapel([
    d==='schlicht'?null:bLogo(logo,0,!!S.logoAnim),
    bText(s.big||'',d==='modern'||d==='schlicht'?88:104,800,3,{ab:.2,gap:22}),
    s.sub?bText(s.sub,42,600,2,{ab:.35,gap:20,deck:.92}):null,
    S.club.insta?bMarke(S.club.insta,.45):bZeichen(.45)
  ],lt);
}

/* ---------- Infokarte: Titel und Zeilen wie „Wann“ und „Wo“ ---------- */
function karteInfo(s,lt){
  const d=dsKey(),c=farbe();
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const m0=S.media.find(m=>m.type==='img')||S.media[0];if(m0)cover(m0.sm||m0.el,.5,0,0);
  if(d==='schlicht'){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(.35,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,.88)');ctx.fillStyle=g}
  else ctx.fillStyle=d==='klassisch'?'rgba(24,16,4,.55)':'rgba(0,0,0,.58)';
  ctx.fillRect(0,0,W,H);
  const roh=s.rows.filter(r=>String(r[1]).trim()),eng=roh.length>2;
  const rand=d==='modern'||d==='klassisch'?40:32,breit=d==='klassisch'?500:d==='schlicht'?560:520;
  /* Größe so lange verkleinern, bis alles zwischen oben und unten passt */
  let k=1,zeilen,titel,th,hoch;
  for(;;){
    const vs=(eng?46:58)*k,ls=(eng?28:32)*k,gp=(eng?20:28)*k;
    zeilen=roh.map(([l,v])=>{
      const teile=eng?[fit(v,vs,700,breit,2)]:String(v).split(/\s+·\s+/).map(p=>fit(p,vs,700,breit,2));
      const sz=Math.min(...teile.map(p=>p[1])),L=teile.flatMap(p=>lines(p[0].join(' '),sz,700,breit));
      const lo=l?ls+14:0;return {l,L,sz,ls,gp,lo,h:lo+L.length*zeile(700,sz)}});
    titel=fit(s.title||'',(eng?76:92)*k,800,d==='klassisch'?520:560,2);
    th=titel[1]*.96+(titel[0].length-1)*zeile(800,titel[1])+titel[1]*.22;
    const extra={kraeftig:56+zeilen.reduce((a,r)=>a+r.h+r.gp,0)+28,modern:34+zeilen.reduce((a,r)=>a+r.h+44+16,0),klassisch:130+zeilen.reduce((a,r)=>a+r.h+r.gp+18,0),plakativ:62+zeilen.reduce((a,r)=>a+r.h+r.gp,0)+44,schlicht:40+zeilen.reduce((a,r)=>a+r.h+r.gp+22,0)}[d];
    hoch=th+(zeilen.length?extra:60);
    if(hoch<=900||k<=.6)break;k-=.06;
  }
  const top=d==='schlicht'?1060-hoch:Math.max(170,Math.min(1080-hoch,600-hoch/2));
  const tz=top+titel[1]*.96; /* Grundlinie der ersten Titelzeile */
  const TL=titel[0],ts=titel[1];
  const teil=(ab,mal)=>auftritt(lt,ab,W/2,top+hoch/2,mal);
  const text=(r,x,y,a,al,lf,vf)=>{if(r.l)say([r.l],r.ls,600,x,y+r.ls*.82,lf,a,al);say(r.L,r.sz,700,x,y+r.lo+r.sz*.86,vf,a,al)};
  if(d==='kraeftig'){
    const kopf=th+56;
    teil(0,a=>{ctx.globalAlpha=a;ctx.fillStyle=c;rr(60,top,600,kopf,zeilen.length?[22,22,0,0]:22);ctx.fill();if(farbe2()){ctx.fillStyle=zweit(c,c);ctx.fillRect(60,top+kopf-11,600,11)}say(TL,ts,800,W/2,top+28+ts*.96,ink(c),a)});
    if(!zeilen.length)return;
    teil(.2,a=>{ctx.globalAlpha=a;ctx.fillStyle='#fff';rr(60,top+kopf-1,600,hoch-kopf+1,[0,0,22,22]);ctx.fill();
      let y=top+kopf+30;for(const r of zeilen){text(r,100,y,a,'left','#626a74','#14171a');y+=r.h+r.gp}});
  }else if(d==='modern'){
    teil(0,a=>say(TL,ts,800,LINKS,tz,'#fff',a,'left'));
    let y=top+th+34;
    zeilen.forEach((r,i)=>{const yy=y,h=r.h+44;teil(.18+i*.12,a=>{ctx.globalAlpha=a;ctx.fillStyle='#fff';rr(56,yy,608,h,30);ctx.fill();ctx.fillStyle=zweit('#ffffff',c);rr(78,yy+22,10,h-44,5);ctx.fill();text(r,112,yy+22,a,'left','#626a74','#14171a')});y+=h+16});
  }else if(d==='klassisch'){
    teil(0,a=>{ctx.globalAlpha=a;ctx.fillStyle='#f4eee2';ctx.fillRect(56,top,608,hoch);rahmen(70,top+14,580,hoch-28,c,zweit(PAPIER,c));
      say(TL,ts,800,W/2,top+46+ts*.96,'#241d15',a);
      let y=top+th+80;
      for(const r of zeilen){ctx.globalAlpha=a*.55;ctx.fillStyle=c;ctx.fillRect(W/2-70,y-8,140,1.5);ctx.globalAlpha=a;y+=14;text(r,W/2,y,a,'center','#7a6a55','#241d15');y+=r.h+r.gp+4}});
  }else if(d==='plakativ'){
    const kasten=top+th+62;
    teil(0,a=>{ctx.globalAlpha=a;ctx.translate(W/2,top+th/2+14);ctx.rotate(-.04);ctx.translate(-W/2,-(top+th/2+14));ctx.fillStyle=farbe2()||'#121212';ctx.fillRect(58,top+10,624,th+30);ctx.fillStyle=c;ctx.fillRect(44,top-4,624,th+30);say(TL,ts,800,W/2-4,tz+8,ink(c),a)});
    if(!zeilen.length)return;
    const h=hoch-th-62;
    teil(.18,a=>{ctx.globalAlpha=a;ctx.fillStyle='#121212';ctx.fillRect(74,kasten+14,590,h);ctx.fillStyle='#fff';ctx.fillRect(56,kasten,590,h);ctx.strokeStyle='#121212';ctx.lineWidth=6;ctx.strokeRect(59,kasten+3,584,h-6);
      let y=kasten+30;
      for(const r of zeilen){if(r.l){ctx.font=F(600,r.ls);const w=ctx.measureText(r.l).width+22;ctx.globalAlpha=a;ctx.fillStyle=c;ctx.fillRect(92,y-3,w,r.ls+8);say([r.l],r.ls,600,103,y+r.ls*.82,ink(c),a,'left')}
        say(r.L,r.sz,700,94,y+r.lo+r.sz*.86,'#14171a',a,'left');y+=r.h+r.gp}});
  }else{
    teil(0,a=>{ctx.globalAlpha=a;ctx.fillStyle=zweit(DUNKEL,c);rr(LINKS,top-30,72,7,3);ctx.fill();say(TL,ts,800,LINKS,tz,'#fff',a,'left')});
    let y=top+th+40;
    zeilen.forEach((r,i)=>{const yy=y;teil(.2+i*.12,a=>{ctx.globalAlpha=a*.35;ctx.fillStyle='#fff';ctx.fillRect(LINKS,yy,576,1.5);text(r,LINKS,yy+18,a,'left','rgba(255,255,255,.72)','#fff')});y+=r.h+r.gp+22});
  }
}

/* ---------- Clip-Texte passend zum Stil ---------- */
const STIL_BAN={
  schraeg:{y:.62,size:68,breit:540},
  karte:{y:.64,size:50,breit:500},
  serif:{y:.64,size:56,breit:500},
  poster:{y:.6,size:70,breit:540},
  unten:{y:.76,size:50,breit:520,links:true}
};
function stilBanner(t,lt,s,st){
  const m=(s&&s.m)||{},o=STIL_BAN[st],k=m.tsz||1,c=farbe(),ic=ink(c);
  const bb=o.breit*Math.min(1.15,k),[zuerst,sz]=fit(t,o.size*k,800,bb,3),L=ausgewogen(t,sz,800,bb,zuerst),lh=zeile(800,sz);ctx.font=F(800,sz);
  const tw=Math.max(...L.map(l=>ctx.measureText(l).width)),px=st==='karte'?30:st==='unten'?30:34,py=st==='serif'?26:20;
  const w=Math.min(W-40,tw+px*2+(st==='karte'?36:0)),h=sz*.96+(L.length-1)*lh+sz*.24+py*2;
  const cx=m.tx!=null?m.tx*W:o.links?52+w/2:W/2,cy=(m.ty!=null?m.ty:o.y)*H,x=cx-w/2,y=cy-h/2,ty=y+py+sz*.94;
  einblenden(lt,{x,y,w,h},cx,cy,t,m,a=>{
    ctx.globalAlpha=a;
    if(st==='schraeg'){
      ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x+14,y);ctx.lineTo(x+w+14,y);ctx.lineTo(x+w-14,y+h);ctx.lineTo(x-14,y+h);ctx.fill();
      ctx.fillStyle=farbe2()||'#fff';ctx.beginPath();ctx.moveTo(x-16,y+h+8);ctx.lineTo(x+w*.62-16,y+h+8);ctx.lineTo(x+w*.62-22,y+h+18);ctx.lineTo(x-22,y+h+18);ctx.fill();
      say(L,sz,800,cx,ty,ic,a);
    }else if(st==='karte'){
      ctx.save();ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=30;ctx.shadowOffsetY=10;ctx.fillStyle='rgba(255,255,255,.97)';rr(x,y,w,h,28);ctx.fill();ctx.restore();
      ctx.fillStyle=zweit('#ffffff',c);rr(x+22,y+24,9,h-48,5);ctx.fill();say(L,sz,800,x+px+30,ty,'#16181b',a,'left');
    }else if(st==='serif'){
      ctx.fillStyle='rgba(244,238,226,.95)';ctx.fillRect(x,y,w,h);ctx.strokeStyle=zweit(PAPIER,c);ctx.lineWidth=farbe2()?4:2;ctx.strokeRect(x+8,y+8,w-16,h-16);
      say(L,sz,800,cx,ty,'#241d15',a);
    }else if(st==='poster'){
      ctx.translate(cx,cy);ctx.rotate(-.045);ctx.translate(-cx,-cy);
      ctx.fillStyle='#121212';ctx.fillRect(x+14,y+14,w,h);ctx.fillStyle=c;ctx.fillRect(x,y,w,h);ctx.strokeStyle=zweit(c,'#fff');ctx.lineWidth=farbe2()?6:4;ctx.strokeRect(x+7,y+7,w-14,h-14);
      say(L,sz,800,cx,ty,ic,a);
    }else{
      ctx.fillStyle=farbe2()||c;rr(x,y+py*.6,8,h-py*1.2,4);ctx.fill();
      ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=16;say(L,sz,800,x+px,ty,'#fff',a,'left');
    }
  });
  if(!mini&&ctx===mainCtx&&s)capBox={x:x-10,y:y-10,w:w+20,h:h+20,i:s.i};
}

/* ---------- Auswahl: kleine Vorschau je Stil ---------- */
function stilBeispiel(){
  if(tab==='create'&&S.tpl){const seq=build(),k=seq.find(q=>q.k==='intro'||q.k==='claim'||q.k==='alarm'||q.k==='count'||q.k==='honor')||seq.find(q=>q.k!=='m');if(k)return k}
  const t=TPL.find(x=>x.id===(shown[act]&&shown[act].id));
  if(view==='tpl'&&t){const seq=build(t.id),k=seq.find(q=>q.k!=='m');if(k)return k}
  return {k:'intro',kick:'Wir laden ein',head:'Sommerfest',d:3};
}
function renderStile(boxId,gewaehlt){
  const box=$(boxId);if(!box)return;const seg=stilBeispiel();box.innerHTML='';
  const alt=ctx,altMini=mini;mini=true;
  for(const k of DS_ORDER){
    const dd=DESIGNS[k],b=document.createElement('button');b.type='button';b.className='lk'+(gewaehlt===k?' on':'');b.dataset.ds=k;
    b.setAttribute('aria-label','Stil '+dd.name);b.setAttribute('aria-pressed',gewaehlt===k);
    const cc=document.createElement('canvas');cc.width=180;cc.height=320;
    dsOv=k;ctx=cc.getContext('2d');ctx.setTransform(180/W,0,0,180/W,0,0);try{draw(seg,1.5)}catch(e){console.error(e)}
    const t=document.createElement('small');t.textContent=dd.name;b.append(cc,t);box.append(b);
  }
  dsOv=null;ctx=alt;mini=altMini;
}
const hauptStil=()=>DESIGNS[S.club.design]?S.club.design:'kraeftig';
const videoStil=()=>DESIGNS[S.design]?S.design:hauptStil();
/* Einstellungen: der Hauptstil des Vereins */
function renderHauptStil(){nurVerein=true;try{renderStile('dsSet',hauptStil())}finally{nurVerein=false}$('dsSetD').textContent=D_text(hauptStil())}
const D_text=k=>DESIGNS[k].desc+'.';
/* Beim Video: Wahl nur für dieses eine Video */
function renderVideoStil(){
  const k=videoStil(),anders=k!==hauptStil();
  for(const [box,info,knopf] of [['dsSel','dsSelD','dsImmer'],['dsTpl','dsTplD','dsTplImmer']]){
    if(!$(box)||$(box).closest('[hidden]'))continue;
    renderStile(box,k);
    $(info).textContent=D_text(k)+(anders?' Gilt nur für dieses Video.':' Euer Hauptstil.');
    $(knopf).hidden=!anders;
  }
  for(const [a,b] of [['fa1','fa2'],['fb1','fb2']])if($(a)&&!$(a).closest('[hidden]'))renderFarben(a,b);
  $('stilSum').textContent=DESIGNS[k].name+(S.farbe||S.farbe2?' · eigene Farben':'');$('tplStilName').textContent=DESIGNS[k].name;
}
/* Farbpunkte: Vereinsfarbe zuerst, dann die gängigen Farben. Zweitfarbe zusätzlich mit Weiß und Gold. */
const ZUSATZ=[['Weiß','#ffffff'],['Gold','#c9a227']];
function farbPunkt(n,c,an){return `<button type="button" aria-label="${n}" title="${n}" aria-pressed="${an}" data-f="${c}" class="${an?'on':''}" style="background:${c}"></button>`}
function renderFarben(box1,box2){
  const v=S.club.color,haupt=farbe();
  const liste=[['Vereinsfarbe',v],...COLORS.filter(x=>x[1]!==v)];
  $(box1).innerHTML=liste.map(([n,c])=>farbPunkt(n,c,c===haupt)).join('');
  const zwei=[...ZUSATZ,...COLORS,...(COLORS.some(x=>x[1]===v)?[]:[['Vereinsfarbe',v]])].filter(x=>x[1]!==haupt);
  $(box2).innerHTML=`<button type="button" class="ohne ${S.farbe2?'':'on'}" aria-pressed="${!S.farbe2}" data-f="">Ohne</button>`+zwei.map(([n,c])=>farbPunkt(n,c,c===S.farbe2)).join('');
}
function waehleVideoStil(k){
  S.design=k===hauptStil()?null:k;neuZeichnen();
}
function waehleFarbe(welche,c){
  if(welche===1){S.farbe=c===S.club.color?null:c;if(S.farbe2===farbe())S.farbe2=null}else S.farbe2=c||null;
  neuZeichnen();
}
function neuZeichnen(){
  if(view==='tpl'){const id=shown[act]&&shown[act].id;renderTiles(true);const i=shown.findIndex(t=>t.id===id);if(i>=0){act=i;updAct();requestAnimationFrame(()=>scrollToCard(i,false))}}
  renderVideoStil();
  if(view==='adj'){cur=-1;refresh();if(segs.length)seek(Math.min(1.3,segs[0].d*.8))}
}
function stilImmer(){S.club.design=videoStil();S.design=null;saveClub();renderVideoStil()}
$('dsSet').addEventListener('click',e=>{const b=e.target.closest('[data-ds]');if(!b)return;S.club.design=b.dataset.ds;saveClub();renderHauptStil()});
for(const id of ['dsSel','dsTpl'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-ds]');if(b)waehleVideoStil(b.dataset.ds)});
for(const [id,nr] of [['fa1',1],['fa2',2],['fb1',1],['fb2',2]])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b)waehleFarbe(nr,b.dataset.f)});
$('dsImmer').onclick=stilImmer;$('dsTplImmer').onclick=stilImmer;
$('tplStil').onclick=()=>{const p=$('tplStilBox');p.hidden=!p.hidden;$('tplStil').setAttribute('aria-expanded',!p.hidden);if(!p.hidden)renderVideoStil()};
$('secStil').addEventListener('toggle',()=>{if($('secStil').open)renderVideoStil()});
/* Sobald die Schriften geladen sind, alle sichtbaren Vorschauen neu zeichnen */
function schriftenLaden(){
  if(!document.fonts||!document.fonts.load)return;
  Promise.all(FONT_PROBEN.map(f=>document.fonts.load(f).catch(()=>{}))).then(()=>{
    if(view==='setup')renderHauptStil();else if(view==='adj'){renderVideoStil();cur=-1}else if(view==='tpl'){renderTiles(true);renderVideoStil()}
  });
}
