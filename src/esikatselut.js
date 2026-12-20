function previewRow(title,detail,tag="",tone="") {
  return '<div class="case-preview-row" data-tone="'+tone+'"><span><strong>'+escapeHtml(title)+'</strong><small>'+
    escapeHtml(detail)+'</small></span>'+(tag ? '<span class="mini-tag">'+escapeHtml(tag)+'</span>' : "")+'</div>';
}

function previewSeatGrid(seats,participants) {
  return '<div class="seat-counters"><strong>'+Math.min(seats,participants)+' / '+participants+'</strong><span>konepaikkaa osallistujille</span></div>'+
    '<div class="seats" aria-hidden="true">'+Array.from({length:Math.max(seats,participants)},(_,index)=>
      '<span class="'+(index>=seats ? "missing" : index<participants ? "occupied" : "")+'">'+
      (index>=seats ? "×" : index<participants ? "•" : "")+'</span>').join("")+'</div>';
}

const caseViews = {
  1({labels,matches,draft}) {
    const found = matches[0] && draft[1]!==1;
    return '<div class="case-search">'+icon("search")+'<span>'+labels.map(escapeHtml).join(" · ")+'</span></div>'+
      (found ? previewRow("Digitaalinen palvelumuotoilu","Verkkototeutus · hakuaikaa 8 päivää","Hakutulos") :
        previewRow("0 osumaa etsitylle koulutukselle","Hakuaika on edelleen avoinna"))+
      (draft[1]===2 ? previewRow("Opiskelutapa","Tuloksiin voi tulla myös lähiopetusta") : "");
  },
  2({labels,matches,draft}) {
    const seats = [18,24,28][draft[0]];
    const availability = !matches[1] ? "Ryhmä toisella tunnilla" : draft[0]===1 ? "Tila varattu" : "Aika sopii ryhmälle";
    return previewRow(labels[0],labels[1]+(draft[0]===0 ? " · 30 istumapaikkaa" : ""),availability,availability==="Aika sopii ryhmälle" ? "good" : "bad")+
      previewSeatGrid(seats,24);
  },
  3({labels,matches,works}) {
    return previewRow(labels[0],labels[1],works ? "Pyyntö vastaanotettu" : matches[1] ? "Väärän ryhmän pyyntö" : "Vain suunnitelmassa",
      works ? "good" : "bad");
  },
  4({labels,works,draft,tested}) {
    const calendar = previewRow("Opiskelijan julkaistu lähtöaika","14.00–15.30 · A24","1 harjoitus","good");
    const locked = previewRow("Toisen ryhmän varaus","12.00–13.30 · A24","Säilyy");
    const proposal = previewRow(tested ? "Testissä julkaistu harjoitus" : "Suunnittelijan ehdotus","12.00–13.30 · "+labels[0],works ? tested ? "1 harjoitus testissä" : "Valmis testiin" :
      draft[0]===0 ? "Tila varattu" : draft[0]===2 ? "Liian vähän koneita" : "Luonnos",works ? "good" : "bad");
    return '<div class="case-calendar">'+calendar+locked+proposal+'</div>';
  },
  5({labels,draft}) {
    const sessions = [
      {group:"I2",time:"12.00–13.30",room:"B28"},
      {group:"P1",time:"14.00–15.30",room:"A24"}
    ].filter(session=>draft[1]===0 || session.group===labels[0]);
    return '<div class="case-phone-head">'+icon("phone")+'<span><strong>Torstai</strong><small>'+escapeHtml(labels[1])+'</small></span></div>'+
      sessions.map(session=>previewRow(session.time+" · "+session.room,"Harjoitus 3",session.group)).join("")+
      '<p class="case-preview-caption">Kalenterissa '+sessions.length+(sessions.length===1 ? " harjoitus näkyvissä." : " harjoitusta näkyvissä.")+'</p>';
  },
  6({labels,works,matches}) {
    return '<div class="case-preview-comparison">'+
      previewRow("Opettajan näkymä",labels[0],labels[1])+
      previewRow("I2-opiskelijan näkymä",works ? "Kirjaamisen perusteet · Tehtävä 1 avautuu" : "Kirjaamisen perusteet · kurssi puuttuu",
        works ? "Näkyy" : "Puuttuu",works ? "good" : "bad")+'</div>'+
      previewRow("Ensi kuun I3",!matches[0] && matches[1] ? "Keskeneräinen kurssi näkyisi liian aikaisin." : "Keskeneräinen kurssi säilyy piilossa.");
  },
  7({labels,matches,works}) {
    return previewRow("Kenttäraportti.docx","Kenelle: "+labels[0],labels[1])+
      previewRow("Ryhmän jäsenen näkymä",matches[1] ? "Tiedostoa voi muokata." : "Muokkaus on estetty.",
        works ? "Sopiva oikeus" : "Tarkista oikeus",works ? "good" : "bad")+
      previewRow("Muun ryhmän testikäyttäjä",matches[0] ? "Ei pääsyä tiedostoon." : "Tiedosto on jaettu myös oman ryhmän ulkopuolelle.",
        matches[0] ? "Rajattu" : "Liian laaja jako",matches[0] ? "good" : "bad");
  },
  8({labels,matches,works}) {
    return '<div class="sound-preview"><div class="sound-meter '+(matches[0] ? "speaking" : "")+'" aria-hidden="true">'+
      '<span></span><span></span><span></span><span></span><span></span></div><div><strong>'+
      (matches[0] ? "Äänitulo 4 / 5" : "Äänitulo 0 / 5")+
      '</strong><small>'+escapeHtml(labels[0])+'</small></div></div>'+
      previewRow("Kokouksen kuuntelija",works ? "Kuulee testilauseen kerran, ilman kaikua." :
        matches[0] ? "Äänitulo toimii, mutta puhe jää mykistykseen." : "Puhesignaalin tulo puuttuu.",labels[1],works ? "good" : "bad");
  },
  9({labels,matches,draft}) {
    const subtitle = ["Palauta essee perjantaina.","Tekstitys pois käytöstä","Palauta kaavio torstaina."][draft[1]];
    return '<div class="case-caption-preview">'+icon("play")+'<strong>'+escapeHtml(labels[0])+' · 04.20</strong>'+
      '<div>Ruudulla: '+(matches[0] ? "kaavio" : "esseepohja")+'</div><div>'+escapeHtml(subtitle)+'</div></div>';
  },
  10({labels,matches,draft,tested}) {
    const time = examTime(draft);
    return '<div class="case-preview-comparison">'+
      previewRow("Laite "+labels[0],matches[0] ? "Taulukkolaskenta käytössä" : "Ei taulukkolaskentaa")+
      previewRow("Tenttiaika",labels[1],time.label,time.tone)+'</div>'+
      previewRow("Voimassa oleva lähtövaraus","Laite 04 · 12.00–13.30","1 varaus","good")+
      (tested ? previewRow("Testivaraus","Laite 07 · 13.30–15.00","1 varaus testissä","good") : "");
  },
  11({labels,matches,tested}) {
    return previewRow(labels[0],matches[0] ? "4 sivua · aikataulu sivulla 4" : "3 sivua · aikataulu puuttuu",labels[1])+
      previewRow("Ohjaajan lähtönäkymä","Versio 2 · kommentti: Lisää aikataulu","Viimeisin pyyntö")+
      (tested ? previewRow("Ohjaajalle testissä","Versio 3 · yksi uusi palautepyyntö","Aiempi kommentti säilyy","good") : "");
  },
  12({labels,matches}) {
    const left = previewRow("DEMO-A · 2025","Kampusravintoloiden jonot");
    const right = previewRow("DEMO-B · 2026","Esteettömät reitit kampuksella");
    return '<div class="case-search">'+icon("arrow")+'<span>'+escapeHtml(labels[1])+' · Uusi selainikkuna</span></div>'+
      (matches[1] ? matches[0] ? right : left : left+right);
  }
};

function renderCasePreview(spec,progress) {
  const labels = spec.controls.map((control,index)=>control.options[progress.draft[index]]);
  const matches = spec.controls.map((control,index)=>control.target===progress.draft[index]);
  const works = matches.every(Boolean);
  return '<div class="case-preview" id="case-preview"><h3>Käyttäjän esikatselu</h3>'+
    caseViews[spec.id]({labels,matches,works,draft:progress.draft,tested:progress.test?.ok===true})+'</div>';
}
