const activityButtons = [
  "", "Rajaa koulutushakua", "Tarkista riittävyys", "Kokeile ilmoittautumista",
  "Tarkista tilavalinta", "Näytä puhelimessa", "Kokeile palautusta",
  "Kokeile raportin päivittämistä", "Kokeile vastausvuoroa", "Siirry kohtaan",
  "Kokeile varausta", "Lähetä tarkistukseen", "Etsi julkaisu"
];

const iconNames = ["","search","teacher","list","calendar","phone","book","people","camera","play","exam","pencil","cap"];
const stopTones = ["","mint","blue","pink","mint","blue","pink","mint","blue","pink","mint","blue","pink"];
const recordedOnce = new Set([3,6,10,11]);
const texts = {
  1:"Hakuehto rajaa listan uudelleen. Tässä esimerkissä koulutusten nimet ja saatavuus ovat keksittyjä.",
  2:"Vertaa 24 osallistujaa tilan konepaikkojen määrään. Jokainen osallistuja tarvitsee oman paikan.",
  3:"Suunnitelma kertoo, mitä opiskelija aikoo tehdä. Ilmoittautuminen jättää odottavan merkinnän.",
  4:"Vertaa varausta ja osallistujamäärää ennen kuin valitset tilan. Pidemmässä demossa voit tarkistaa myös julkaisun.",
  5:"Vertaa kahta ajankohtaa samassa puhelinkortissa. Päivitys vaihtaa näkyvän version.",
  6:"Erota keskeneräinen tiedosto ja valmis palautus. Kuittaus näyttää, onko valmis työ vastaanotettu.",
  7:"Lukuoikeudella näet ohjeen. Muokkausoikeudella voit vaihtaa näkyvän version.",
  8:"Päällä oleva mikrofoni antaa vastausvuoron esimerkissä. Koe havainnollistaa asetusta ilman laitteen mikrofonia.",
  9:"Kappaleen valinta siirtää kohdan suoraan aikajanalla. Lyhyt kuvaus kertoo, mitä kohdassa käsitellään.",
  10:"Tarkista sekä vapaa paikka että oma kalenteri. Varauksen jälkeen näet yhden valitun ajan.",
  11:"Vertaa ensimmäistä luonnosta ohjaajan kommenttiin. Rajattu versio voidaan ottaa tarkistukseen.",
  12:"Kun tekijää ei tiedetä, hae työn otsikolla. Hakutulos avaa työn perustiedot."
};

function runActivity(state,item,value) {
  const choice = item.options.find(option=>option.value===value);
  if (!choice) return null;
  const previous = state.activities[item.id] || {};
  const already = choice.ok && (recordedOnce.has(item.id) ? previous.applied===value : previous.value===value);
  const message = item.id===3 && previous.applied && !choice.ok ?
    "Pelkkä suunnitelmaan lisääminen ei jätä uutta ilmoittautumista. Aiempi pyyntö on yhä käsittelyssä." :
    choice.result;
  const next = {
    value,
    applied:choice.ok ? value : previous.applied,
    accepted:choice.ok,
    message,
    repeated:already
  };
  state.activities[item.id] = next;
  if (!already) logEvent(state,item.name,message);
  return next;
}

const exampleRow = (title,detail,marker="") =>
  '<li><span><strong>'+escapeHtml(title)+'</strong><small>'+escapeHtml(detail)+'</small></span>'+
  (marker ? '<span class="mini-tag">'+escapeHtml(marker)+'</span>' : "")+'</li>';
const exampleList = rows=>'<ul class="example-list">'+rows.join("")+'</ul>';

const previews = {
  1(run) {
    const studies = [
      ["Tietojohtaminen","Päivätoteutus","paiva"],
      ["Digitaalinen palvelumuotoilu","Verkkototeutus","verkko"],
      ["Projektityön perusteet","Iltatoteutus","ilta"]
    ].filter(entry=>!run.value || entry[2]===run.value);
    return exampleList(studies.map(([name,mode])=>exampleRow(name,mode)))+
      '<p class="example-caption">'+studies.length+(studies.length===1 ? " koulutus" : " koulutusta")+'</p>';
  },
  2(run) {
    const seats = Number(run.value || 18);
    const taken = Math.min(seats,24);
    const count = Math.max(seats,24);
    return '<div class="seat-counters"><strong>'+taken+' / 24</strong><span>opiskelijalla on paikka</span></div>'+
      '<div class="seats" aria-hidden="true">'+Array.from({length:count},(_,index)=>
        '<span class="'+(index>=seats ? "missing" : index<24 ? "occupied" : "")+'">'+(index>=seats ? "×" : index<24 ? "•" : "")+'</span>'
      ).join("")+'</div><p class="example-caption">'+
      (seats<24 ? (24-seats)+" paikkaa puuttuu" : seats===24 ? "Kaikki paikat käytössä" : (seats-24)+" vapaata paikkaa")+'</p>';
  },
  3(run) {
    return exampleList([exampleRow("Kirjaamisen perusteet",run.applied ? "Jätetty ilmoittautumispyyntö" : "Opintojakso · 5 op",run.applied ? "Käsittelyssä" : "Suunnitelmassa")]);
  },
  4(run) {
    const status = { A24:"Varattu muuhun opetukseen", B28:"Vapaa · 28 paikkaa", C18:"18 paikkaa · kuusi puuttuu" };
    const rows = [exampleRow("14.00–15.30 · A24","Opiskelijan lukujärjestys","Julkaistu")];
    if (run.value) rows.push(exampleRow("Klo 12.00 · "+run.value,status[run.value],run.accepted ? "Ehdotus" : "Estetty ehdotus"));
    return exampleList(rows)+
      '<a class="example-link" href="#lukkari">Avaa koko lukujärjestysdemo '+icon("arrow")+'</a>';
  },
  5(run) {
    return '<div class="phone-preview">'+icon("phone")+'<div><small>Maanantai · oma lukujärjestys</small><strong>Kirjaamisen harjoitus</strong><span>'+
      (run.value==="uusi" ? "12.00–13.30 · B28" : "14.00–15.30 · A24")+'</span></div><span class="mini-tag">'+
      (run.value==="uusi" ? "Päivitetty näkymä" : "Aiempi näkymä")+'</span></div>';
  },
  6(run) {
    const rows = [];
    if (run.value==="luonnos") rows.push(exampleRow("Luonnos.pdf","Kokeiltu tiedosto · lähdeluettelo puuttuu","Palautus estyi"));
    if (run.applied) rows.push(exampleRow("Valmis.pdf","Palautettu tiedosto · lähdeluettelo mukana","Palautettu"));
    if (!rows.length) rows.push(exampleRow("Kirjaamisharjoitus","Valitse palautettava tiedosto","Odottaa palautusta"));
    return exampleList(rows);
  },
  7(run) {
    const access = run.value==="muokkaus" ? "Muokkausoikeus" : "Lukuoikeus";
    return exampleList([exampleRow("Ryhmän raportti",run.applied ? "Tallennettu lisäys: Ryhmän vertailu" : "Ensimmäinen luonnos",access)]);
  },
  8(run) {
    const speaking = run.value==="auki";
    return '<div class="sound-preview"><div class="sound-meter '+(speaking ? "speaking" : "")+'" aria-hidden="true">'+
      '<span></span><span></span><span></span><span></span><span></span></div><div><strong>'+
      (speaking ? "Vastaus kuuluu esimerkissä" : "Mikrofoni on mykistetty")+'</strong><small>Harjoitus käyttää kuvitteellista äänisignaalia</small></div></div>';
  },
  9(run) {
    const chapters = { "0":["00:00","Johdanto"],"180":["03:00","Kirjaamisesimerkki"],"420":["07:00","Yhteenveto"] };
    const [stamp,chapter] = chapters[run.value || "0"];
    return '<div class="video-preview">'+icon("play")+'<strong>'+chapter+'</strong><span>'+stamp+' / 08:00</span>'+
      '<progress max="480" value="'+Number(run.value || 0)+'" aria-label="Tallenteen kohta"></progress></div>';
  },
  10(run) {
    return exampleList([
      exampleRow("Klo 09.00","Kaikki paikat varattu",run.value==="09" ? "Valittu" : ""),
      exampleRow("Klo 11.00",run.applied ? "Yksi varaus sinulle" : "Vapaa paikka",run.applied ? "Voimassa" : ""),
      exampleRow("Klo 14.00","Oma opetus samaan aikaan",run.value==="14" ? "Valittu" : "")
    ]);
  },
  11(run) {
    const rows = [exampleRow("Ohjaajan palaute","Rajaa tarkastelu yhden opiskelijaryhmän kokemuksiin.")];
    if (run.value==="v1" || !run.applied) rows.push(exampleRow("Luonnos 1","Koko koulu",run.value==="v1" ? "Palautus estyi" : "Luonnos"));
    if (run.applied) rows.push(exampleRow("Luonnos 2","Yhden ryhmän kokemukset","Tarkistuksessa"));
    return exampleList(rows);
  },
  12(run) {
    if (run.value==="tekija") return '<p class="empty-note">Haku tarvitsisi tekijän nimen.</p>';
    if (!run.value) return '<p class="empty-note">Etsi esimerkkityö ”Sujuva opiskelupäivä”.</p>';
    return '<details class="publication"><summary>Sujuva opiskelupäivä</summary><p>Kuvitteellinen opinnäyte · 2027</p>'+
      '<p>Työssä kuvataan, miten opiskelijat käyttävät viikon suunnitelmaa opetukseen ja tehtäviin valmistautumiseen.</p></details>';
  }
};
