/* ---------- Video bauen ---------- */
function clipLen(m,i,t=T()){
  const base=(t.slots[Math.min(i,t.slots.length-1)]||2)*S.tempo;
  if(m.type==='vid'){const r=m.rate||1,a=m.in||0;if(m.out!=null)return Math.max(.3,(m.out-a)/r);return Math.max(.3,Math.min(base,(m.dur-a)/r))}
  return m.len!=null?m.len:base;
}
function storyFit(seq){
  const LIM=15;seq.forEach(s=>{if(s.k==='intro'||s.k==='alarm'||s.k==='claim'||s.k==='honor'||s.k==='count')s.d=Math.min(s.d,1.6);else if(s.k==='verdict')s.d=Math.min(s.d,1.2);else if(s.k==='info')s.d=Math.min(s.d,2.6);else if(s.k==='outro')s.d=1.8});
  const fixed=()=>seq.filter(s=>s.k!=='m').reduce((a,s)=>a+s.d,0);
  let ms=seq.filter(s=>s.k==='m');
  while(ms.length&&LIM-fixed()<ms.length*.8){const i=seq.lastIndexOf(ms[ms.length-1]);seq.splice(i,1);ms.pop()}
  const sum=ms.reduce((a,s)=>a+s.d,0),f=Math.min(1,(LIM-fixed())/(sum||1));ms.forEach(s=>s.d=Math.max(.8,s.d*f));
}
function build(id=S.tpl){
  const t=TPL.find(x=>x.id===id),f=S.fields[id];
  const used=S.media.slice(0,t.slots.length);
  const M=cap=>used.map((m,i)=>({k:'m',m,i,d:clipLen(m,i,t),cap:m.text&&m.text.trim()?m.text:(cap?cap(i):null),tr:t.trans}));
  let x=0;
  /* Info-Karte ohne jeden Text (alle Felder gelöscht) fällt ganz weg, statt leere Balken zu zeigen */
  const leer=s=>s.k==='info'&&!String(s.title||'').trim()&&!(s.rows||[]).some(r=>String(r[1]||'').trim());
  const seq=t.seq(f,M).filter(s=>!(s.k==='intro'&&!S.intro)&&!(s.k==='outro'&&!S.outro)&&!leer(s));
  if(S.fmt==='story')storyFit(seq);
  seq.forEach((s,k)=>{s.prev=undefined;if(s.k==='m'&&seq[k-1]&&seq[k-1].k==='m')s.prev=seq[k-1]});
  return seq.map(s=>(s.t=x,x+=s.d,s));
}
function lines(t,size,w,maxW){
  t=String(t);if(w>=800&&D().upper)t=t.toUpperCase();
  ctx.font=F(w,size);const out=[];let cur='';
  /* Datum und Uhrzeit bleiben zusammen: „19. Juni“, „14 Uhr“ */
  t=t.replace(/(\d\.?) +(?=(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|uhr|jahre)(?![a-zäöü]))/gi,'$1 ');
  /* Der Trennpunkt bleibt beim Wort davor, damit keine Zeile mit „·“ beginnt */
  for(const word of t.replace(/ +· +/g,'\u00a0· ').split(/[ \t\r\n]+/).filter(Boolean)){const test=cur?cur+' '+word:word;if(ctx.measureText(test).width>maxW&&cur){out.push(cur);cur=word}else cur=test}
  if(cur)out.push(cur);return out;
}
function fit(t,size,w,maxW,maxL){let s=size,L=lines(t,s,w,maxW);while((L.length>maxL||L.some(l=>ctx.measureText(l).width>maxW))&&s>30){s-=6;L=lines(t,s,w,maxW)}return [L,s]}
function say(L,size,w,x,y,col,a=1,align='center'){L=zeigTeil(L);ctx.save();ctx.globalAlpha=cl(a);ctx.font=F(w,size);ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='alphabetic';L.forEach((l,i)=>ctx.fillText(l,x,y+i*zeile(w,size)));ctx.restore()}
function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
function vidSrc(m){
  if(m.type!=='vid')return m.el;const v=m.el;
  if(v.readyState>=2&&!v.seeking&&v.videoWidth){
    if(!m.lc){m.lc=document.createElement('canvas');const k=Math.min(1,540/Math.max(v.videoWidth,v.videoHeight));m.lc.width=Math.round(v.videoWidth*k);m.lc.height=Math.round(v.videoHeight*k)}
    try{m.lc.getContext('2d').drawImage(v,0,0,m.lc.width,m.lc.height);m.lcOk=true;m.lcT=v.currentTime}catch(e){}
    return v}
  return m.lcOk?m.lc:(m.sm||v);
}
function cover(el,p,i,zoom){
  const iw=el.videoWidth||el.naturalWidth||el.width||W,ih=el.videoHeight||el.naturalHeight||el.height||H;
  const s=Math.max(W/iw,H/ih)*(1+zoom*p),w=iw*s,h=ih*s,dx=(i%2?1:-1)*26*(p-.5);
  const r={x:(W-w)/2+dx,y:(H-h)/2,w,h};try{ctx.drawImage(el,r.x,r.y,w,h)}catch(e){}
  return r;
}
