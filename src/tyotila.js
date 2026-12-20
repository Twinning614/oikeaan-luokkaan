const caseSteps = ["Tarkennus","Havainnot","Syy","Korjaus","Vahvistus"];

function caseButton(action,label,{id="",value="",primary=false,css=""}={}) {
  return '<button class="'+(primary ? "primary" : "quiet")+' '+css+'" id="'+id+'" data-case-action="'+action+'"'+
    (value==="" ? "" : ' data-value="'+value+'"')+' type="button">'+escapeHtml(label)+(primary ? icon("arrow") : "")+'</button>';
}

function caseReport(spec,progress,item) {
  const active = spec.checks[progress.activeCheck];
  return '<div class="case-section-heading"><span class="case-kicker">Tukipyyntö</span><h2>Käyttäjän tilanne</h2></div>'+
    '<blockquote class="case-ticket"><cite>'+escapeHtml(spec.role)+'</cite><p>'+escapeHtml(spec.ticket)+'</p></blockquote>'+
    (progress.asked ?
      '<div class="case-dialogue"><p><strong>Tarkentava kysymys</strong>'+escapeHtml(spec.ask)+'</p>'+
      '<p><strong>'+escapeHtml(spec.role)+'</strong>'+escapeHtml(spec.reply)+'</p></div>'+
      '<div class="case-section-heading observations-heading"><h3>Havaintolähteet</h3><span>'+progress.observed.length+' / '+spec.checks.length+' avattu</span></div>'+
      '<div class="case-observations">'+spec.checks.map((check,index)=>
        '<button class="case-observation" data-case-action="observe" data-value="'+index+'" id="inspect-'+index+
        '" aria-pressed="'+(progress.activeCheck===index)+'" type="button"><span>'+escapeHtml(check.name)+'</span>'+
        icon(progress.observed.includes(index) ? "check" : "arrow")+'</button>').join("")+'</div>'+
      (active ? '<dl id="case-observation-detail" class="case-observed">'+active.rows.map(([label,value])=>
        '<div><dt>'+escapeHtml(label)+'</dt><dd>'+escapeHtml(value)+'</dd></div>').join("")+'</dl>' : "")
      : "")+
    '<details class="case-help"><summary>Palvelun julkinen käyttötarkoitus</summary><p>'+escapeHtml(item.purpose)+'</p>'+
    (item.source ? '<p><a href="'+escapeHtml(item.source)+'" target="_blank" rel="noreferrer noopener">Julkinen ohje ↗</a></p>' : "")+'</details>';
}

function caseTask(spec,progress,stage) {
  if (stage===0) {
    return '<div class="case-section-heading"><span class="case-kicker">Seuraava askel</span><h2>Rajaa ongelma</h2></div>'+
      '<p>Selvitä ensin, mitä käyttäjä yritti tehdä ja mitä hän odotti näkevänsä.</p>'+
      '<p class="case-question">'+escapeHtml(spec.ask)+'</p>'+
      caseButton("ask","Kysy käyttäjältä",{id:"case-ask",primary:true});
  }
  if (stage===1) {
    const minimum = requiredObservations(spec);
    return '<div class="case-section-heading"><span class="case-kicker">Seuraava askel</span><h2>Kerää havainnot</h2></div>'+
      (spec.id===6 ? '<p>Avaa kaikki kolme havaintolähdettä. Kurssin avaamiseen tarvitaan myös opettajan viesti.</p>' :
        '<p>Avaa vähintään kaksi eri havaintolähdettä. Vertaa tietoja käyttäjän kuvaukseen.</p>')+
      '<div class="case-observation-progress"><progress value="'+progress.observed.length+'" max="'+minimum+'" aria-label="Avatut havaintolähteet"></progress>'+
      '<span>'+progress.observed.length+' / '+minimum+' tarvittavaa havaintoa</span></div>';
  }
  if (stage===2) {
    return '<div class="case-section-heading"><span class="case-kicker">Seuraava askel</span><h2>Mikä selittää havainnot?</h2></div>'+
      '<div class="case-causes">'+spec.causes.map((cause,index)=>
        caseButton("diagnose",cause,{id:"cause-"+index,value:index,css:progress.diagnosis===index ? "cause-rejected" : ""})).join("")+'</div>'+
      (progress.diagnosis!==null ? '<p class="case-result blocked">Tämä ei selitä havaintoja. Tarkista lähteet ja arvioi syy uudelleen.</p>' : "");
  }
  if (stage===5) {
    return '<div class="case-section-heading"><span class="case-kicker">Käyttäjän vahvistus</span><h2 id="case-summary" tabindex="-1">Tapaus ratkaistu</h2></div>'+
      '<blockquote class="case-ticket confirmed"><cite>'+escapeHtml(spec.role)+'</cite><p>'+escapeHtml(spec.confirmation)+'</p></blockquote>'+
      '<div class="case-comparison"><article><h3>Ennen</h3><p>'+escapeHtml(spec.before)+'</p></article>'+
      '<article><h3>Korjauksen jälkeen</h3><p>'+escapeHtml(spec.after)+'</p></article></div>'+
      '<h3>Ehkäise toistuminen</h3><p>'+escapeHtml(spec.next)+'</p>'+
      '<a class="primary" href="#polku">Palaa opiskelijan polulle '+icon("arrow")+'</a>';
  }
  return '<div class="case-section-heading"><span class="case-kicker">Korjaustyökalu</span><h2 id="case-tool-title" tabindex="-1">'+escapeHtml(spec.tool)+'</h2></div>'+
    '<p class="case-diagnosis">'+icon("check")+'<span><strong>Havaittu syy</strong> '+escapeHtml(spec.causes[spec.cause])+'</span></p>'+
    '<div class="case-controls">'+spec.controls.map((control,index)=>
      '<label for="case-control-'+index+'"><span>'+escapeHtml(control.label)+'</span><select id="case-control-'+index+
      '" data-case-control="'+index+'">'+control.options.map((option,optionIndex)=>
        '<option value="'+optionIndex+'" '+(progress.draft[index]===optionIndex ? "selected" : "")+'>'+escapeHtml(option)+'</option>').join("")+'</select></label>'
    ).join("")+'</div>'+renderCasePreview(spec,progress)+
    '<section class="case-test" aria-label="Korjauksen testi"><h3>Korjauksen testi</h3><p>'+escapeHtml(spec.test)+'</p>'+
    '<div class="case-actions">'+
    (progress.test?.ok ?
      caseButton("confirm","Pyydä käyttäjän vahvistus",{id:"case-confirm",primary:true}) :
      caseButton("test","Testaa korjaus",{id:"case-test",primary:true}))+
    (progress.previous.length ? caseButton("undo","Peru viimeisin muutos",{id:"case-undo"}) : "")+
    '</div>'+
    (progress.retest ? '<p class="case-result blocked" id="case-test-feedback">Asetuksia muutettiin. Tee testi uudelleen ennen vahvistusta.</p>' : "")+
    (progress.test?.ok ? '<div class="case-result confirmed" id="case-test-feedback" tabindex="-1"><strong>Testi onnistui.</strong> '+escapeHtml(spec.after)+'</div>' :
      progress.test ? '<div class="case-result blocked" id="case-test-feedback" tabindex="-1"><strong>Ongelma näkyy vielä testissä.</strong><ul>'+
        progress.test.fails.map(failure=>'<li>'+escapeHtml(failure)+'</li>').join("")+'</ul></div>' : "")+
    '</section>';
}

function renderCasePage({keepHint=false}={}) {
  const spec = caseIndex.get(selectedId);
  const item = systems.get(selectedId);
  const progress = demoStorage.state.cases[spec.id] || newCase(spec);
  const stage = caseStage(spec,progress);
  const hintOpen = keepHint && $("case-workspace").querySelector(".case-hint")?.open;
  const report = '<section class="panel case-report" aria-label="Tukipyyntö ja havainnot">'+caseReport(spec,progress,item)+'</section>';
  const work = '<section class="panel case-work" aria-label="Ratkaisemisen työtila">'+caseTask(spec,progress,stage)+
    '<details class="case-hint" '+(hintOpen ? "open" : "")+'><summary>Esitysvihje</summary><p>'+escapeHtml(spec.hint)+'</p></details>'+
    (spec.id===4 ? '<p class="case-extra"><a href="#lukkari">Avaa myös pitkä lukujärjestysdemo '+icon("arrow")+'</a></p>' : "")+'</section>';
  $("case-workspace").innerHTML =
    '<header class="case-header"><div><p class="case-breadcrumb">'+icon(iconNames[item.id])+'<span>'+padded(item.id)+' / 12 · '+escapeHtml(item.name)+'</span></p>'+
    '<h1 id="case-title" tabindex="-1">'+escapeHtml(spec.title)+'</h1></div><div class="case-header-actions">'+
    '<span class="case-status '+(stage===5 ? "solved" : "")+'">'+(stage===5 ? "Ratkaistu" : progress.asked ? "Selvitettävänä" : "Avoin tukipyyntö")+'</span>'+
    (progress.asked ? caseButton("reset","Aloita tapaus alusta",{id:"reset-case"}) : "")+'</div></header>'+
    '<ol class="case-steps" aria-label="Tapauksen eteneminen">'+caseSteps.map((label,index)=>
      '<li class="'+(stage>index ? "done" : stage===index ? "current" : "")+'" '+(stage===index ? 'aria-current="step"' : "")+
      '><span class="case-step-number">'+(stage>index ? icon("check") : index+1)+'</span><span>'+label+'</span></li>').join("")+'</ol>'+
    '<div class="case-grid">'+(stage>=3 ? work+report : report+work)+'</div>';
}
