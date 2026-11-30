/* ---------- Text fürs Gemeindeblatt ---------- */
function pressText(){
  const f=S.fields[S.tpl],c=S.club.name,A=/^(freiwillige )?feuerwehr|kapelle|jugend|gemeinschaft|gilde|gesellschaft/i.test(c)?'Die':'Der',dot=x=>String(x||'').trim().replace(/[.!?]*$/,'.');
  const T2={
    fest:`Einladung: ${f.title}\n\n${A} ${c} lädt alle Bürgerinnen und Bürger herzlich ein.${f.date?' Termin: '+dot(f.date):''}${f.place?' Ort: '+dot(f.place):''} Für Essen, Getränke und gute Unterhaltung ist gesorgt. Der Verein freut sich auf viele Besucherinnen und Besucher.`,
    countdown:`In ${f.days} Tagen ist es so weit: ${f.title}\n\n${A} ${c} lädt herzlich ein.${f.date?' Termin: '+dot(f.date):''} Alle Bürgerinnen und Bürger sind willkommen.`,
    rueck:`Rückblick: ${f.sub}\n\nViele Gäste kamen zur Veranstaltung „${f.sub}“. ${A} ${c} bedankt sich herzlich bei allen Helferinnen und Helfern, Spendern und Besuchern, die zum Gelingen beigetragen haben.`,
    highlights:`Jahresrückblick: ${f.title}\n\n${A} ${c} blickt auf ein ereignisreiches Jahr zurück. Neben Übungen standen zahlreiche Termine und Veranstaltungen im Kalender. Der Verein bedankt sich bei allen Mitgliedern für ihr ehrenamtliches Engagement.`,
    uebung:`${f.title}${f.place?' · '+f.place:''}\n\n${A} ${c} hat die Übung „${f.title}“${f.place?' ('+f.place+')':''} abgehalten. Ziel war es, die Abläufe zu trainieren, damit im Ernstfall jeder Handgriff sitzt. Der Verein bedankt sich bei allen Teilnehmenden.`,
    mitglieder:`Verstärkung gesucht\n\n${A} ${c} sucht neue Mitglieder. ${f.reasons}: Das alles erwartet dich im Verein. ${dot(f.contact)} Interessierte sind jederzeit herzlich willkommen.`,
    vorstellung:`${A} ${c} stellt vor: ${f.what}\n\n${f.info?dot(f.info)+' ':''}Weitere Bilder gibt es auf den Kanälen des Vereins.`,
    ausruestung:`Ausrüstung erklärt: ${f.title}\n\n${A} ${c} gibt einen Einblick in die Ausrüstung: ${dot(f.items)} Bei Fragen stehen die Mitglieder gerne zur Verfügung.`,
    mythos:`Brandschutz-Tipp: ${f.claim}\n\n${f.verdict}! ${dot(f.explain)} Im Notfall gilt immer: 112 wählen. Ein Tipp von ${A==='Die'?'der':'dem'} ${c}.`,
    zahlen:`${f.title}\n\n${[f.s1,f.s2,f.s3].filter(Boolean).join(', ')}: Diese Zahlen zeigen, was ${A.toLowerCase()} ${c} ehrenamtlich leistet. Ein herzliches Dankeschön an alle Mitglieder.`,
    ehrung:`Ehrung: ${f.name}\n\n${A} ${c} gratuliert ${f.name}: ${dot(f.what)} ${f.thanks}`,
    einsatz:`Einsatz: ${f.what}\n\n${A} ${c} wurde am ${String(f.when).replace(' · ',', ')} alarmiert. Einsatzgrund: ${f.what}${f.where?' ('+f.where+')':''}. ${f.forces?'Im Einsatz waren '+dot(f.forces)+' ':''}Der Verein bedankt sich bei allen Einsatzkräften.`,
    neu:`Neu im Team: ${f.name}\n\n${A} ${c} begrüßt ${f.name}. ${dot(f.role)} Der Verein freut sich über die Verstärkung.`,
    termine:`${f.title}\n\n${A} ${c} lädt ein: ${termRows(f).map(r=>(r[0]?r[0]+': ':'')+r[1]).join('; ')}. Alle Interessierten sind herzlich willkommen.`,
    foto:`Impressionen: ${f.sub}\n\n${A} ${c} bedankt sich bei allen, die dabei waren.`
  };
  if(S.tpl==='uebung'&&uebungMitAngaben(f))return uebungPresse(f,A,c);
  return T2[S.tpl]||'';
}
$('pressCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('press').value);$('pressCopy').textContent='Kopiert ✓'}catch(e){$('pressCopy').textContent='Bitte selbst markieren und kopieren'}setTimeout(()=>{$('pressCopy').textContent='Kopieren'},1800)};

