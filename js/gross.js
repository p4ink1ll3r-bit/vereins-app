/* ---------- Vorschau groß ansehen: füllt den Bildschirm, damit auch kleiner Text gut lesbar ist ---------- */
function setzeGross(an){
  document.body.classList.toggle('gross',an);if(typeof passeBuehne==='function')passeBuehne();
  $('grossBtn').setAttribute('aria-pressed',an);$('grossText').textContent=an?'Kleiner':'Groß';
  $('grossBtn').setAttribute('aria-label',an?'Vorschau wieder kleiner':'Vorschau groß ansehen');
  $('grossPfad').setAttribute('d',an?'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5':'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
}
function grossAus(){if(document.body.classList.contains('gross'))setzeGross(false)}
$('grossBtn').addEventListener('pointerdown',e=>e.stopPropagation());
$('grossBtn').onclick=e=>{e.stopPropagation();setzeGross(!document.body.classList.contains('gross'))};
document.addEventListener('keydown',e=>{if(e.key==='Escape')grossAus()});
