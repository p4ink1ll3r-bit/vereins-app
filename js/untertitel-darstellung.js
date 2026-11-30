/* ---------- Untertitel: Darstellung ---------- */
const FONTS=[['Barlow Condensed',800,'Vereinsschrift'],['Anton',400,'Anton'],['Bebas Neue',400,'Bebas'],['Montserrat',800,'Montserrat'],['Poppins',700,'Poppins'],['Bangers',400,'Comic'],['Luckiest Guy',400,'Cartoon'],['Permanent Marker',400,'Handschrift']];
const FS=(i,s)=>`${FONTS[i][1]} ${Math.round(s)}px "${FONTS[i][0]}","Arial Narrow",sans-serif`;
/* 6 komplette Looks (ändern Schrift, Farben, Größe, Animation – nicht die Position) */
const LOOKS={
  verein:{name:'Vereinsfarbe',font:0,upper:true,color:'#ffffff',hl:'club',box:true,anim:'pop',glow:null,size:1},
  neon:{name:'Neon Nacht',font:2,upper:true,color:'#ffffff',hl:'#39ff14',box:false,anim:'fade',glow:'#00e5ff',size:1.1},
  magazin:{name:'Magazin',font:3,upper:false,color:'#ffffff',hl:'#ffd400',box:false,anim:'slide',glow:null,size:.9},
  comic:{name:'Comic Boom',font:5,upper:true,color:'#ffd400',hl:'#ff3b30',box:false,anim:'bounce',glow:null,size:1.1},
  hand:{name:'Handnotiz',font:7,upper:false,color:'#ffffff',hl:'#ff7ab6',box:false,anim:'slide',glow:null,size:.95},
  power:{name:'Power-Wort',font:1,upper:true,color:'#ffffff',hl:'club',box:true,anim:'zoom',glow:null,size:1.35}
};
/* 5 Erscheinungsweisen (ändern nur Wörter pro Zeile, Hervorhebung, ggf. Animation) */
const STYLES={
  spoken:{name:'Gesprochenes Wort',wpl:3,hlMode:'word'},
  one:{name:'Ein Wort pro Bild',wpl:1,hlMode:'word'},
  karaoke:{name:'Karaoke-Füllung',wpl:4,hlMode:'karaoke'},
  keys:{name:'Schlüsselwörter',wpl:3,hlMode:'keys'},
  calm:{name:'Ruhig und klar',wpl:4,hlMode:'off',anim:'fade'}
};
const SWC=['club','#ffd400','#ffffff','#39ff14','#ff3b30','#00e5ff'];
let chunks=[],subBox=null,lastBox=null,selSub=false;
const colOf=c=>c==='club'?farbe():c;
const hlCol=()=>colOf(S.subs.hl);
function makeWords(){let n=0;const out=T().say.split(/\s+/).map(w=>{let text=w.replace(/\*/g,''),unsure=w.includes('*');const k=bare(text),p=(text.match(/[.,!?;:]+$/)||[''])[0];
  if(learned[k]){text=learned[k]+p;unsure=false;n++}return {text,unsure,key:false,del:false,color:null}});S.subs.autoN=n;return out}
const liveW=()=>(S.subs.words||[]).filter(w=>w.text&&!w.del);
const endS=w=>/[.!?]$/.test(w.text);
function disp(w){let x=w.text;const p=S.subs.punct;if(p==='qe')x=x.replace(/[.;:]+$/,'');else if(p==='none')x=x.replace(/[.,!?;:]+$/,'');return S.subs.upper?x.toUpperCase():x}
function timeSubs(){
  chunks=[];if(S.subs.real&&S.subs.words)echteZeiten();
  const L=liveW();if(!L.length)return;
  if(S.subs.real){echteZeilen(L.filter(w=>w.on).sort((x,y)=>x.s-y.s));return}
  const ms=segs.filter(s=>s.k==='m');if(!ms.length)return;
  const a=ms[0].t+.3,b=ms[ms.length-1].t+ms[ms.length-1].d-.2;
  const gaps=L.filter(endS).length,slot=Math.max(.2,Math.min(.42,(b-a-gaps*.35)/L.length));
  let t=a;for(const w of L){w.s=t;w.e=t+slot;t+=slot+(endS(w)?.35:0)}
  let c=[];for(const w of L){c.push(w);if(c.length>=S.subs.wpl||endS(w)){chunks.push(c);c=[]}}
  if(c.length)chunks.push(c);
  chunks=chunks.map(ws=>({ws,s:ws[0].s,e:ws[ws.length-1].e+.2}));
  for(let i=0;i<chunks.length-1;i++)chunks[i].e=Math.min(chunks[i].e,chunks[i+1].s);
}
function layoutSub(ch){
  const st=S.subs,maxW=634;let base=64*st.size*(st.wpl===1?1.3:1);
  const meas=b=>ch.ws.map(w=>{const sz=b*(w.key?st.keySize:1);ctx.font=FS(st.font,sz);const t=disp(w);return {w,t,sz,wd:ctx.measureText(t).width}});
  let items=meas(base);const mx=Math.max(...items.map(i=>i.wd));if(mx>maxW){base*=maxW/mx;items=meas(base)}
  const sp=base*.28,lines=[];let line=[],lw=0;
  for(const it of items){const add=(line.length?sp:0)+it.wd;if(line.length&&lw+add>maxW){lines.push({items:line,w:lw});line=[];lw=0}lw+=(line.length?sp:0)+it.wd;line.push(it)}
  if(line.length)lines.push({items:line,w:lw});
  const lh=base*1.22;return {lines,lh,h:lines.length*lh,w:Math.max(...lines.map(l=>l.w)),sp};
}
function drawSubs(t){
  subBox=null;const st=S.subs;if(!st.on||!chunks.length)return;
  const tt=t-st.off,ch=chunks.find(c=>tt>=c.s&&tt<c.e);if(!ch)return;
  /* Im Standbild immer fertig aufgebaut zeigen, sonst bleibt er am Anfang der Bewegung winzig oder unsichtbar hängen */
  const Lo=layoutSub(ch),cx=st.x*W,cy=st.y*H,a=paused&&!recorder&&!vrec?1:cl((tt-ch.s)/.22),hc=hlCol();
  let sc=1,al=1,dy=0;
  if(st.anim==='pop')sc=pop(a);
  else if(st.anim==='bounce')sc=a<1?Math.max(.2,a*1.4)-(a>.7?(a-.7)*1.3:0):1;
  else if(st.anim==='fade')al=a;
  else if(st.anim==='slide'){dy=(1-eo(a))*40;al=a}
  else if(st.anim==='zoom'){sc=1.6-.6*eo(a);al=a}
  ctx.save();ctx.globalAlpha=cl(al);ctx.translate(cx,cy+dy);ctx.scale(sc,sc);ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round';
  let y=-Lo.h/2+Lo.lh/2;
  for(const ln of Lo.lines){
    let x=-ln.w/2;
    for(const it of ln.items){
      const w=it.w,active=tt>=w.s&&tt<w.e+.05,spoken=tt>=w.s,m=st.hlMode;
      const hit=(m==='word'&&active)||(m==='karaoke'&&spoken)||(m==='keys'&&w.key);
      const boxed=hit&&st.box&&(m!=='karaoke'||active);
      ctx.font=FS(st.font,it.sz);let col=w.color?colOf(w.color):st.color;
      if(boxed){ctx.fillStyle=hc;rr(x-it.sz*.15,y-it.sz*.62,it.wd+it.sz*.3,it.sz*1.2,it.sz*.18);ctx.fill();col=ink(hc)}
      else if(hit)col=hc;
      ctx.save();
      if(st.glow){ctx.shadowColor=st.glow;ctx.shadowBlur=it.sz*.45}
      else if(st.shadow&&!boxed){ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowOffsetX=-it.sz*.05;ctx.shadowOffsetY=it.sz*.06;ctx.shadowBlur=it.sz*.08}
      if(!boxed){ctx.lineWidth=it.sz*.12;ctx.strokeStyle='rgba(0,0,0,.9)';ctx.strokeText(it.t,x,y+it.sz*.04);if(!st.glow)ctx.shadowColor='transparent'}
      ctx.fillStyle=col;ctx.fillText(it.t,x,y+it.sz*.04);ctx.restore();
      x+=it.wd+Lo.sp;
    }
    y+=Lo.lh;
  }
  ctx.restore();
  subBox={x:cx-Lo.w/2-22,y:cy-Lo.h/2-16,w:Lo.w+44,h:Lo.h+32};lastBox=subBox;
}
function placeSel(){
  const o=$('subSel');
  const b=view==='sub'?(S.subs.on?subBox||lastBox:null):view==='cut'&&capBox&&capBox.i===S.sel?capBox:null;
  if(!selSub||!b){o.hidden=true;return}
  const k=$('stage').clientWidth/W;o.hidden=false;
  o.style.left=b.x*k+'px';o.style.top=b.y*k+'px';o.style.width=b.w*k+'px';o.style.height=b.h*k+'px';
}

