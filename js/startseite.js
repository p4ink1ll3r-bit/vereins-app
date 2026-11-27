/* ---------- Startseite: das Wichtigste vom Verein auf einen Blick ---------- */
/* Beispieltermine, bis der Verein eigene einträgt. Sobald es eigene gibt, verschwinden sie, damit sich nichts mischt. */
const BEISPIEL_TERMINE=[
  {d:'2026-12-05',time:'19 Uhr',title:'Christbaumfeier',place:'Gasthaus Huber',art:'fest'},
  {d:'2026-12-11',time:'19 Uhr',title:'Übung Atemschutz',place:'Gerätehaus',art:'uebung'},
  {d:'2027-01-08',time:'20 Uhr',title:'Jahreshauptversammlung',place:'Gasthaus Huber',art:'treffen'}
];
const strich=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ART_BILD={
  fest:strich('<path d="M4 20 9 7l8 8z"/><path d="M14 4v2M20 10h-2M18.5 5.5 17 7M10.5 3.5 11 5M20.5 13.500 19 13"/>'),
  uebung:strich('<path d="M3 17V8h11v9"/><path d="M14 11h4l3 3.500V17h-2M3 17h2M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 5h9"/>'),
  treffen:strich('<circle cx="9" cy="8" r="3.500"/><path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500a5 5 0 0 1 3 4.500v1"/>'),
  termin:strich('<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>')
};
let alleTermine=false;
function vereinsTermine(){
  const eigene=myEvents.filter(e=>daysTo(e.date)>=0);
  const liste=eigene.length
    ?eigene.map(e=>({own:true,ref:e,d:e.date,time:e.time||'',title:e.title,place:e.place||'Ort folgt',art:'termin',desc:'Euer eigener Termin. Nur ihr könnt ihn ändern.'}))
    :BEISPIEL_TERMINE.filter(e=>daysTo(e.d)>=0).map(e=>({...e,intern:true,desc:'Das ist ein Beispieltermin.'}));
  return {beispiel:!eigene.length,liste:liste.sort((a,b)=>a.d.localeCompare(b.d)).map(e=>({...e,km:0,club:S.club.name}))};
}
const inTagen=d=>{const n=daysTo(d);return n===0?'heute':n===1?'morgen':`in ${n} Tagen`};
const wannKurz=e=>dfmt(e.d,{weekday:'short',day:'numeric',month:'short'})+(e.time?' · '+e.time:'');
function renderStart(){
  const av=$('stLogo');av.innerHTML='';
  if(S.club.logo){const im=document.createElement('img');im.src=S.club.logo;im.alt='';av.append(im)}else av.textContent=initials(S.club.name);
  $('stName').textContent=S.club.name;
  const {liste,beispiel}=vereinsTermine(),erster=liste[0],rest=liste.slice(1);
  const hero=$('stNext');hero.hidden=!erster;
  if(erster){
    $('stTage').textContent=inTagen(erster.d);$('stTitel').textContent=erster.title;
    $('stWann').textContent=wannKurz(erster);$('stWo').textContent=erster.place;
    hero.onclick=()=>openEv(erster);
  }
  const box=$('stListe');box.innerHTML='';
  (alleTermine?rest:rest.slice(0,2)).forEach(e=>{
    const b=document.createElement('button');b.className='st-zeile';
    b.innerHTML=`<span class="st-datum"><b></b><small></small></span><span class="st-text"><b></b><small></small></span>${ART_BILD[e.art]||ART_BILD.termin}`;
    const t=b.querySelectorAll('b'),s=b.querySelectorAll('small');
    t[0].textContent=dfmt(e.d,{day:'numeric'});s[0].textContent=dfmt(e.d,{month:'short'});
    t[1].textContent=e.title;s[1].textContent=[e.time,e.place].filter(Boolean).join(' · ');
    b.onclick=()=>openEv(e);box.append(b);
  });
  box.hidden=!rest.length;
  $('stAlle').hidden=rest.length<=2;$('stAlle').textContent=alleTermine?'Weniger':'Alle';
  $('stLeer').hidden=!!erster;
  $('stMitteilung').hidden=!beispiel;
  $('stBeispiel').hidden=!beispiel;
}
$('stAlle').onclick=()=>{alleTermine=!alleTermine;renderStart()};
$('stNeu').onclick=()=>openAdd();
$('stZahnrad').onclick=$('zahnrad').onclick=()=>{setupCtx='settings';show('setup')};

/* Schnellzugriffe */
const oeffne=url=>window.open(url,'_blank','noopener');
$('qTermine').onclick=()=>{alleTermine=true;renderStart();$('stKopf').scrollIntoView({behavior:'smooth',block:'start'})};
$('qWeb').onclick=()=>{
  const w=(S.club.web||'').trim();
  if(!w){toast('Noch keine Website eingetragen. Das geht oben über das Zahnrad.');return}
  oeffne(/^https?:\/\//i.test(w)?w:'https://'+w);
};
$('qInsta').onclick=()=>{
  const n=(S.club.insta||'').replace(/^@/,'').trim();
  /* der Beispielname könnte einem fremden Konto gehören, deshalb nicht öffnen */
  if(!n||S.club.insta===DEFAULT_CLUB.insta){toast('Tragt euren Instagram-Namen über das Zahnrad ein.');return}
  oeffne('https://www.instagram.com/'+encodeURIComponent(n)+'/');
};
$('qKontakt').onclick=()=>{
  const name=(S.club.kontakt||'').trim(),tel=(S.club.telefon||'').trim();
  if(!name&&!tel){toast('Noch kein Ansprechpartner eingetragen. Das geht oben über das Zahnrad.');return}
  $('koName').textContent=name||'Ansprechpartner';
  const a=$('koTel');a.hidden=!tel;a.textContent=tel+' anrufen';a.href='tel:'+tel.replace(/[^\d+]/g,'');
  $('kontaktSheet').hidden=false;
};
$('koZu').onclick=()=>{$('kontaktSheet').hidden=true};
