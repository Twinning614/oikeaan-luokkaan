const $ = id=>document.getElementById(id);
const escapeHtml = value=>String(value ?? "").replace(/[&<>"']/g,char=>
  ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
const icon = name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const normalize = value=>value.toLocaleLowerCase("fi").normalize("NFD").replace(/\p{Diacritic}/gu,"").trim();
const padded = id=>String(id).padStart(2,"0");
const iconNames = ["","search","teacher","list","calendar","phone","book","people","camera","play","exam","pencil","cap"];
const stopTones = ["","mint","blue","pink","mint","blue","pink","mint","blue","pink","mint","blue","pink"];
const stopLabels = { Ilmoittautuminen:"Ilmoittautu\u00adminen", Lukujärjestys:"Luku\u00adjärjestys", Valmistuminen:"Valmistu\u00adminen" };

let selectedId = 1;
let working = false;
let activeView = "map";

function renderMapSelection() {
  for (const stop of $("stops").querySelectorAll("button")) {
    const id = Number(stop.dataset.stop);
    const done = Boolean(demoStorage.state.cases[id]?.confirmed);
    const item = systems.get(id);
    stop.setAttribute("aria-pressed",id===selectedId);
    stop.setAttribute("aria-label",routes.get(id).title+" · "+item.name+(done ? " · tapaus ratkaistu" : ""));
    stop.classList.toggle("stop-solved",done);
  }
}

function renderStops() {
  $("stops").innerHTML = catalogue.routes.map((route,index)=>{
    const item = systems.get(route.steps[0]);
    return '<li class="stop" style="--tone:var(--'+stopTones[item.id]+')">'+
      '<button id="stop-'+item.id+'" data-stop="'+item.id+'" type="button" aria-controls="case-page" aria-pressed="false">'+
      '<span class="number" aria-hidden="true">'+padded(index+1)+'</span><span class="bubble">'+icon(iconNames[item.id])+'</span>'+
      '<span class="stop-title">'+escapeHtml(stopLabels[route.title] || route.title)+'</span><span class="name">'+escapeHtml(item.name)+'</span></button></li>';
  }).join("");
}

function drawMapRoute() {
  const stops = $("stops");
  if (!stops.offsetWidth) return;
  const columns = Number(getComputedStyle(stops).getPropertyValue("--columns"));
  const nodes = [...stops.children];
  if (stops.dataset.columns!==String(columns)) {
    stops.dataset.columns=columns;
    nodes.forEach((node,index)=>{
      const row = Math.floor(index/columns);
      const column = index%columns;
      node.style.gridArea = (row+1)+" / "+(row%2 ? columns-column : column+1);
    });
  }
  const track = stops.getBoundingClientRect();
  const points = nodes.map(node=>{
    const bubble = node.querySelector(".bubble").getBoundingClientRect();
    return {x:bubble.left+bubble.width/2-track.left,y:bubble.top+bubble.height/2-track.top};
  });
  const path = points.map(({x,y},index)=>{
    if (!index) return `M${x} ${y}`;
    if (index%columns) return `L${x} ${y}`;
    const previous = points[index-1];
    const right = (index/columns)%2===1;
    const edge = right ? track.width-8 : 8;
    const radius = Math.min(20,Math.abs(edge-x)/2);
    const turn = edge+(right ? -radius : radius);
    return `H${turn}Q${edge} ${previous.y} ${edge} ${previous.y+radius}V${y-radius}Q${edge} ${y} ${turn} ${y}H${x}`;
  }).join(" ");
  const route = $("map-route");
  route.ownerSVGElement.setAttribute("viewBox",`0 0 ${track.width} ${track.height}`);
  route.setAttribute("d",path);
}

function renderMapCard() {
  const route = routes.get(selectedId);
  const item = systems.get(selectedId);
  const spec = caseIndex.get(selectedId);
  const progress = demoStorage.state.cases[item.id];
  const solved = solvedCases();
  renderMapSelection();
  drawMapRoute();
  $("activity").style.setProperty("--tone","var(--"+stopTones[item.id]+")");
  $("activity").innerHTML =
    '<div class="activity-head"><span class="mark">'+icon(iconNames[item.id])+'</span><div><p>'+escapeHtml(route.title)+'</p>'+
    '<h2 id="activity-title">'+escapeHtml(item.name)+'</h2></div></div>'+
    '<div class="map-ticket"><p class="case-kicker">'+escapeHtml(spec.role)+' · Tukipyyntö</p><h3>'+escapeHtml(spec.title)+'</h3>'+
    '<p>'+escapeHtml(spec.ticket)+'</p></div>'+
    '<button id="map-open-case" class="primary" data-stop="'+item.id+'" type="button">'+
    (progress?.confirmed ? "Näytä ratkaistu tapaus" : progress?.asked ? "Jatka tapausta" : "Avaa tapaus")+icon("arrow")+'</button>'+
    '<div class="map-progress"><span>Ratkaisut</span><strong>'+solved+' / '+caseIndex.size+'</strong><progress value="'+solved+
    '" max="'+caseIndex.size+'" aria-label="Ratkaistut tapaukset"></progress></div>';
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
    const spec = caseIndex.get(item.id);
    return normalize([item.name,route.title,spec.title,spec.tool,...spec.controls.map(control=>control.label)].join(" ")).includes(query);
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
    '</ol>' : '<p>Ratkaistut tapaukset näkyvät tässä.</p>');
}

function selectStop(id) {
  if (!systems.has(id)) return;
  selectedId = id;
  $("system-search").value = "";
  renderSearch();
  setGuide(false,false);
  location.hash = "#tapaus-"+id;
}

function showPage({focus=false}={}) {
  const timetable = location.hash==="#lukkari";
  const caseLink = location.hash.match(/^#(?:tapaus|kohde)-(\d{1,2})$/);
  const caseId = caseLink && Number(caseLink[1]);
  const showCase = caseIndex.has(caseId);
  const oldView = activeView;
  activeView = timetable ? "timetable" : showCase ? "case" : "map";
  $("map-page").hidden = timetable || showCase;
  $("case-page").hidden = !showCase;
  $("timetable-page").hidden = !timetable;
  $("open-timetable").hidden = timetable;
  $("back-map").hidden = !timetable && !showCase;
  $("open-guide").hidden = timetable || showCase;
  $("reset-demo").hidden = timetable;
  if (timetable) {
    if (!$("timetable-frame").hasAttribute("srcdoc")) $("timetable-frame").srcdoc = timetableMarkup;
    if (focus) $("back-map").focus({preventScroll:true});
  } else if (showCase) {
    selectedId = caseId;
    renderCasePage();
    if (focus) $("case-title").focus({preventScroll:true});
  } else {
    renderMapCard();
    if (focus && oldView!=="map") $("stop-"+selectedId).focus({preventScroll:true});
  }
  if (focus) window.scrollTo(0,0);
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
  if (activeView==="case") renderCasePage({keepHint:true});
  if (activeView==="map") renderMapCard();
  renderLog();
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
    selectStop(Number(stop.dataset.stop));
    return;
  }
  const caseAction = event.target.closest("[data-case-action]");
  if (caseAction) {
    const value = caseAction.dataset.value===undefined ? null : Number(caseAction.dataset.value);
    applyCaseAction(caseAction.dataset.caseAction,value,caseAction.id);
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
    selectStop(Number(first.dataset.stop));
  }
});

$("case-page").addEventListener("change",event=>{
  const control = event.target;
  if (control.matches("[data-case-control]")) {
    applyCaseAction("change",{index:Number(control.dataset.caseControl),option:Number(control.value)},control.id);
  }
});

async function applyCaseAction(action,value,elementId) {
  if (working || activeView!=="case") return;
  working=true;
  const id = selectedId;
  try {
    await ready;
    const spec = caseIndex.get(id);
    const result = await demoStorage.transact(state=>attemptCase(state,spec,action,value));
    if (activeView==="case" && selectedId===id) {
      renderCasePage({keepHint:true});
      const progress = demoStorage.state.cases[id];
      let focusId = elementId;
      if (action==="ask") focusId="inspect-0";
      if (action==="diagnose" && progress.diagnosis===spec.cause) focusId="case-tool-title";
      if (action==="test") focusId="case-test-feedback";
      if (action==="confirm") focusId="case-summary";
      if (action==="reset") focusId="case-title";
      if (action==="undo" && !$(focusId)) focusId="case-control-0";
      $(focusId)?.focus({preventScroll:action==="observe" || action==="change"});
    }
    if (result) $("announcement").textContent=result;
    renderLog();
  } finally {
    working=false;
  }
}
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
new ResizeObserver(drawMapRoute).observe($("stops"));
