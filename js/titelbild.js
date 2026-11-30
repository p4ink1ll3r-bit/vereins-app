/* ---------- Titelbild ---------- */
let coverIdx=0,coverSty=0;
function coverDefault(){const f=S.fields[S.tpl]||{};return cut60(f.title||f.what||f.name||f.claim||(T()&&T().name)||'')}
function drawCover(){
  const cvs=$('coverCv');if(!cvs||!S.media.length)return;const c2=cvs.getContext('2d');
  ctx=c2;ctx.setTransform(cvs.width/W,0,0,cvs.width/W,0,0);
  const m=S.media[coverIdx%S.media.length],t=$('coverT').value.trim(),col=farbe(),ic=ink(col);
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);{const src=m.type==='img'?m.el:(m.sm||m.el),rc=cover(src,.5,0,.04);if(rc)drawBlurs(m,src,rc,null);lookApply(m,99,1)}
  if(coverSty===0){
    const g=ctx.createLinearGradient(0,H*.35,0,H*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.75)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    if(t){const [L,sz]=fit(t,120,800,600,3);say(L,sz,800,W/2,880-L.length*zeile(800,sz)+sz*.85,'#fff');ctx.fillStyle=farbe2()||col;ctx.fillRect(W/2-70,905,140,10)}
  }else if(coverSty===1){
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(0,0,W,H);
    if(t){const [L,sz]=fit(t,104,800,560,3);const h=L.length*zeile(800,sz)+70;ctx.fillStyle=col;rr(60,640-h/2,600,h,26);ctx.fill();say(L,sz,800,W/2,640-h/2+35+sz*.85,ic)}
  }else{
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,W,H);
    if(t){const [L,sz]=fit(t.toUpperCase(),150,800,620,3);say(L,sz,800,W/2,640-L.length*zeile(800,sz)/2+sz*.8,'#fff')}
  }
  badge(W/2,250,70,1);
  ctx.setTransform(1,0,0,1,0,0);ctx=mainCtx;
}
$('coverT').oninput=drawCover;
$('coverNext').onclick=()=>{coverIdx=(coverIdx+1)%Math.max(1,S.media.length);drawCover()};
$('coverStyle').onclick=()=>{coverSty=(coverSty+1)%3;drawCover()};
