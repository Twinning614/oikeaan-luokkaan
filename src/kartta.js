const $ = id=>document.getElementById(id);
const escapeHtml = value=>String(value ?? "").replace(/[&<>"']/g,char=>
  ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
const icon = name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const normalize = value=>value.toLocaleLowerCase("fi").normalize("NFD").replace(/\p{Diacritic}/gu,"").trim();
const padded = id=>String(id).padStart(2,"0");

let selectedId = 1;
let working = false;
let previouslyTimetable = false;

function renderStops() {
  $("stops").innerHTML = catalogue.routes.map((route,index)=>{
    const item = systems.get(route.steps[0]);
    const desktopCol = index<6 ? index+1 : 12-index;
    const mobileRow = Math.floor(index/4)+1;
    const mobileCol = mobileRow===2 ? 4-index%4 : index%4+1;
    return '<li class="stop" style="--desktop-col:'+desktopCol+';--desktop-row:'+(index<6 ? 1 : 2)+
      ';--mobile-col:'+mobileCol+';--mobile-row:'+mobileRow+';--tone:var(--'+stopTones[item.id]+')">'+
      '<button id="stop-'+item.id+'" data-stop="'+item.id+'" type="button" aria-controls="activity" aria-pressed="false">'+
      '<span class="number" aria-hidden="true">'+padded(index+1)+'</span><span class="bubble">'+icon(iconNames[item.id])+'</span>'+
      '<span class="stop-title">'+escapeHtml(route.title)+'</span><span class="name">'+escapeHtml(item.name)+'</span></button></li>';
  }).join("");
}

function renderActivity({keepExplanation=false}={}) {
  const route = routes.get(selectedId);
  const item = systems.get(selectedId);
  const run = demoStorage.state.activities[item.id] || {};
  const intro = item.id===4 ?
    "Opiskelija katsoo julkaistun ajan Lukkarikoneesta. Kokeile alla kuvitteellisena suunnittelijana, mihin 24 opiskelijaa mahtuu klo 12." : route.intro;
  const choiceLabel = item.id===4 ? "Suunnittelijan ehdottama luokka klo 12" : item.label;
  const open = keepExplanation && $("activity").querySelector("details.explain")?.open;
  for (const stop of $("stops").querySelectorAll("button")) {
    stop.setAttribute("aria-pressed",Number(stop.dataset.stop)===selectedId);
  }
  $("activity").style.setProperty("--tone","var(--"+stopTones[item.id]+")");
  $("activity").innerHTML =
    '<div class="activity-head"><span class="mark">'+icon(iconNames[item.id])+'</span><div><p>'+escapeHtml(route.title)+'</p>'+
    '<h2 id="activity-title">'+escapeHtml(item.name)+'</h2></div></div>'+
    '<p class="question">'+escapeHtml(route.question)+'</p><p class="activity-intro">'+escapeHtml(intro)+'</p>'+
    '<form id="activity-form"><fieldset><legend>'+escapeHtml(choiceLabel)+'</legend><div class="choices">'+item.options.map((option,index)=>
      '<label class="choice"><input type="radio" name="choice" value="'+escapeHtml(option.value)+'" '+
      ((run.value===option.value || !run.value && index===0) ? "checked" : "")+'><span>'+escapeHtml(option.label)+'</span></label>'
    ).join("")+'</div></fieldset><button id="try-activity" class="primary" type="submit">'+activityButtons[item.id]+icon("arrow")+'</button></form>'+
    '<div class="example" id="example">'+previews[item.id](run)+'</div>'+
    (run.message ? '<p class="feedback '+(run.accepted ? "" : "blocked")+'" id="trial-feedback">'+escapeHtml(run.message)+'</p>' : "")+
    '<details class="explain" '+(open ? "open" : "")+'><summary>Miten kokeilu toimii?</summary><p>Tässä työnäytteessä käytetään kuvitteellisia tilanteita ja sääntöjä. Julkinen ohje kuvaa palvelun käyttöä.</p>'+
    '<p>'+escapeHtml(texts[item.id])+'</p>'+
    '<p>'+escapeHtml(item.tech)+'</p>'+(run.accepted ? '<p>'+escapeHtml(item.proof)+'</p>' : "")+
    (item.source ? '<p><a href="'+escapeHtml(item.source)+'" target="_blank" rel="noreferrer noopener">Julkinen ohje ↗</a></p>' : '')+'</details>';
}

function renderSearch() {
  const query = normalize($("system-search").value);
  const panel = $("search-results");
  panel.hidden = !query;
  if (!query) {
    panel.replaceChildren();
    return;
  }
  const matches = catalogue.items.filter(item=>{
    const route = routes.get(item.id);
    return normalize([item.name,item.purpose,route.title,...item.tags].join(" ")).includes(query);
  });
  panel.innerHTML = matches.length ? matches.map(item=>
    '<button data-stop="'+item.id+'" type="button"><strong>'+escapeHtml(item.name)+'</strong><small>'+
    escapeHtml(routes.get(item.id).title)+'</small></button>').join("") :
    '<p>Haulla ei löytynyt pysäkkejä.</p>';
}

function renderLog() {
  if ($("log").hidden) return;
  const log = demoStorage.state.log;
  $("log").innerHTML = '<div class="section-head"><h2 id="log-title">Kokeiluloki</h2><button class="quiet" id="close-log" type="button">Sulje</button></div>'+
    '<p class="example-caption">Tämän demon paikallinen tallennus · '+demoStorage.mode+'</p>'+
    (log.length ? '<ol reversed start="'+log[0].ordinal+'">'+log.map(row=>'<li><strong>'+escapeHtml(row.where)+'</strong> · '+escapeHtml(row.event)+'</li>').join("")+
      '</ol>' : '<p>Kokeile pysäkkiä avataksesi ensimmäisen tapahtuman.</p>');
}

function selectStop(id,focusCard) {
  if (!systems.has(id)) return;
  selectedId = id;
  $("system-search").value = "";
  renderSearch();
  history.replaceState(null,"","#kohde-"+id);
  renderActivity();
  if (focusCard) $("activity").focus({preventScroll:true});
  if (focusCard && matchMedia("(max-width: 850px)").matches) $("activity").scrollIntoView({block:"start"});
}

function showPage({focus=false}={}) {
  const timetable = location.hash==="#lukkari";
  $("map-page").hidden = timetable;
  $("timetable-page").hidden = !timetable;
  $("open-timetable").hidden = timetable;
  $("back-map").hidden = !timetable;
  $("open-guide").hidden = timetable;
  $("reset-demo").hidden = timetable;
  if (timetable) {
    if (!$("timetable-frame").hasAttribute("srcdoc")) $("timetable-frame").srcdoc = timetableMarkup;
    if (focus) $("back-map").focus({preventScroll:true});
  } else {
    const target = location.hash.match(/^#kohde-(\d{1,2})$/);
    if (target && systems.has(Number(target[1]))) selectedId=Number(target[1]);
    renderActivity();
    if (focus && previouslyTimetable) $("open-timetable").focus({preventScroll:true});
  }
  if (focus) window.scrollTo(0,0);
  previouslyTimetable = timetable;
}

function setGuide(open,focus=true) {
  $("guide").hidden=!open;
  $("open-guide").setAttribute("aria-expanded",open);
  if (focus) $(open ? "close-guide" : "open-guide").focus();
}

function setLog(open) {
  $("log").hidden=!open;
  $("open-log").setAttribute("aria-expanded",open);
  renderLog();
  $(open ? "close-log" : "open-log").focus();
}

const ready = demoStorage.open().then(()=>{
  renderActivity({keepExplanation:true});
  renderLog();
});

document.addEventListener("submit",async event=>{
  if (event.target.id!=="activity-form") return;
  event.preventDefault();
  if (working) return;
  const id = selectedId;
  const value = new FormData(event.target).get("choice");
  working = true;
  $("try-activity").disabled = true;
  try {
    await ready;
    const item = systems.get(id);
    const result = await demoStorage.transact(state=>runActivity(state,item,value));
    if (selectedId===id && !$("map-page").hidden) {
      renderActivity({keepExplanation:true});
      $("try-activity").focus({preventScroll:true});
    }
    if (result) $("announcement").textContent=result.message;
    renderLog();
  } finally {
    working = false;
    if ($("try-activity")) $("try-activity").disabled=false;
  }
});

async function resetDemo() {
  if (working) return;
  working=true;
  try {
    await ready;
    await demoStorage.transact(state=>Object.assign(state,freshState()));
    $("timetable-frame").removeAttribute("srcdoc");
    selectedId=1;
    $("system-search").value="";
    $("log").hidden=true;
    $("open-log").setAttribute("aria-expanded","false");
    setGuide(false,false);
    history.replaceState(null,"","#polku");
    renderSearch();
    showPage();
    $("heading").focus({preventScroll:true});
    window.scrollTo(0,0);
    $("announcement").textContent="Kokeilut palautettiin lähtötilanteeseen.";
  } finally {
    working=false;
  }
}

document.addEventListener("click",event=>{
  const stop = event.target.closest("[data-stop]");
  if (stop) {
    selectStop(Number(stop.dataset.stop),!stop.closest(".stop") || matchMedia("(max-width:850px)").matches);
    return;
  }
  switch (event.target.closest("button")?.id) {
    case "open-guide": setGuide($("guide").hidden); break;
    case "close-guide": setGuide(false); break;
    case "open-log": setLog($("log").hidden); break;
    case "close-log": setLog(false); break;
    case "reset-demo": resetDemo(); break;
  }
  if (!event.target.closest(".search")) $("search-results").hidden=true;
});

$("system-search").addEventListener("input",renderSearch);
$("system-search").addEventListener("focus",renderSearch);
$("system-search").addEventListener("keydown",event=>{
  if (event.key!=="Enter" || $("search-results").hidden) return;
  const first = $("search-results").querySelector("button");
  if (first) {
    event.preventDefault();
    selectStop(Number(first.dataset.stop),true);
  }
});
document.addEventListener("keydown",event=>{
  if (event.key!=="Escape") return;
  if (!$("guide").hidden && $("guide").contains(event.target)) setGuide(false);
  if (!$("search-results").hidden && event.target.closest(".search")) {
    $("search-results").hidden=true;
    $("system-search").focus();
  }
});
window.addEventListener("hashchange",()=>showPage({focus:true}));
renderStops();
showPage();
