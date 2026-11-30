/* ---------- Vereinslogo ---------- */
let logoImg=null;
function loadLogo(){logoImg=null;const p=$('lprev');if(p)p.innerHTML='';if(!S.club.logo){if($('logoDel'))$('logoDel').hidden=true;return}
  const i=new Image();i.onload=()=>{logoImg=i;if(view==='setup')renderHauptStil()};i.src=S.club.logo;
  if(p){const im=document.createElement('img');im.src=S.club.logo;im.alt='Vereinslogo';p.append(im)}if($('logoDel'))$('logoDel').hidden=false}
function saveClub(){try{if(localStore())localStorage.setItem('vr-club',JSON.stringify(S.club))}catch(e){}}
$('logoIn').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  const im=new Image();im.src=URL.createObjectURL(f);try{await im.decode()}catch(err){return}
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),k=Math.min(256/im.naturalWidth,256/im.naturalHeight);
  g.drawImage(im,(256-im.naturalWidth*k)/2,(256-im.naturalHeight*k)/2,im.naturalWidth*k,im.naturalHeight*k);
  S.club.logo=c.toDataURL('image/png');loadLogo();saveClub();
};
$('logoDel').onclick=()=>{delete S.club.logo;loadLogo();saveClub();renderHauptStil()};

