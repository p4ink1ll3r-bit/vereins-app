function setCompact(){
  const pv=$('pvwrap'),was=pv.classList.contains('compact');
  const ae=document.activeElement,typing=ae&&ae.closest&&ae.closest('.panels')&&/INPUT|TEXTAREA/.test(ae.tagName);
  const on=window.innerWidth<900&&EDIT.includes(view)&&(window.scrollY>(was?8:50)||!!typing);
  if(on===was)return;
  if(on){const h0=pv.offsetHeight;pv.classList.add('compact');pv.style.marginBottom=Math.max(0,h0-pv.offsetHeight)+'px'}
  else{pv.classList.remove('compact');pv.style.marginBottom=''}
}
window.addEventListener('scroll',setCompact,{passive:true});document.addEventListener('focusin',setCompact);document.addEventListener('focusout',()=>setTimeout(setCompact,50));
TPL.forEach(t=>ensureFields(t.id));loadStyle();
applyColor();loadLogo();show(view);guestFromHash();
if(document.fonts&&document.fonts.load)document.fonts.load(F(800,80)).catch(()=>{});
