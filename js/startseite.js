/* ---------- Startseite: das Wichtigste vom Verein auf einen Blick ---------- */
/* Beispieltermine, bis der Verein eigene einträgt. Sobald es eigene gibt, verschwinden sie, damit sich nichts mischt. */
const BEISPIEL_TERMINE=[
  {d:'2026-12-05',time:'19 Uhr',title:'Christbaumfeier',place:'Gasthaus Huber',art:'fest'},
  {d:'2026-12-11',time:'19 Uhr',title:'Übung Atemschutz',place:'Gerätehaus',art:'uebung'},
  {d:'2027-01-08',time:'20 Uhr',title:'Jahresversammlung',place:'Gasthaus Huber',art:'treffen'},
  {d:'2027-01-17',time:'10 Uhr',title:'Winterübung',place:'Gerätehaus',art:'uebung'}
];
const strich=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ART_BILD={
  fest:strich('M4 5h2M5 4v2M11.5 4 11 6M18 5h2M19 4v2M15 9l-1 1M18 13l2-.5M18 19h2M19 18v2M14 16.518 7.482 10l-4.39 9.58a1 1 0 0 0 1.329 1.329L14 16.518z'),
  uebung:strich('M5 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0M5 18H3v-7h10v7H9M13 18h2M19 18h2v-5l-3-4h-5v9M13 13h8M3 8l14-5M6 11V7M10 11V5.5'),
  treffen:strich('M5 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.85'),
  termin:strich('M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM16 3v4M8 3v4M4 11h16M7 14h.013M10.01 14h.005M13.01 14h.005M16.015 14h.005M13.015 17h.005M7.01 17h.005M10.01 17h.005')
};
const FLAMME=strich('M12 10.941c2.333-3.308.167-7.823-1-8.941 0 3.395-2.235 5.299-3.667 6.706C5.903 10.114 5 12.327 5 14.294 5 17.998 8.134 21 12 21s7-3.002 7-6.706c0-1.712-1.232-4.403-2.333-5.588-2.084 3.353-3.257 3.353-4.667 2.235');
let alleTermine=false;
function vereinsTermine(){
  const eigene=myEvents.filter(e=>daysTo(e.date)>=0);
  const liste=eigene.length
    ?eigene.map(e=>({own:true,ref:e,d:e.date,time:e.time||'',title:e.title,place:e.place||'Ort folgt',art:e.art||'fest',desc:'Euer eigener Termin. Nur ihr könnt ihn ändern.'}))
    :BEISPIEL_TERMINE.filter(e=>daysTo(e.d)>=0).map(e=>({...e,intern:true,desc:'Das ist ein Beispieltermin.'}));
  return {beispiel:!eigene.length,liste:liste.sort((a,b)=>a.d.localeCompare(b.d)).map(e=>({...e,km:0,club:S.club.name}))};
}
const inTagen=d=>{const n=daysTo(d);return n===0?'heute':n===1?'morgen':`in ${n} Tagen`};
const wannKurz=e=>dfmt(e.d,{weekday:'short',day:'numeric',month:'short'})+(e.time?' · '+e.time:'');
function renderStart(){
  const av=$('stLogo');av.innerHTML='';
  /* ohne Logo: Feuerwehren bekommen die Flamme, andere Vereine ihre Anfangsbuchstaben */
  if(S.club.logo){const im=document.createElement('img');im.src=S.club.logo;im.alt='';av.append(im)}
  else if(/feuerwehr|^ff\b/i.test(S.club.name))av.innerHTML=FLAMME;else av.textContent=initials(S.club.name);
  $('stName').textContent=S.club.name.replace(/^Freiwillige Feuerwehr /i,'FF ');
  $('stMotto').textContent=S.club.name===DEFAULT_CLUB.name?'Seit 1874 für euch da':'Alles Wichtige auf einen Blick';
  const {liste,beispiel}=vereinsTermine(),erster=liste[0],rest=liste.slice(1);
  const blatt=erster?erster.d:new Date().toLocaleDateString('sv-SE');
  $('kalMonat').textContent=dfmt(blatt,{month:'short'}).replace('.','');$('kalTag').textContent=dfmt(blatt,{day:'numeric'}).replace('.','');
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
  $('stAlle').textContent=alleTermine?'Weniger':'Alle';
  $('stLeer').hidden=!!erster;
  $('stMitteilung').hidden=!beispiel;
  $('stBeispiel').hidden=!(beispiel&&alleTermine);
}
$('stAlle').onclick=()=>{alleTermine=!alleTermine;renderStart()};
$('stNeu').onclick=()=>openAdd();
$('stZahnrad').onclick=$('zahnrad').onclick=()=>{setupCtx='settings';show('setup')};

$('stMitteilung').onclick=()=>{$('mtSheet').hidden=false};
$('mtZu').onclick=()=>{$('mtSheet').hidden=true};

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
