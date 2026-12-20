import assert from "node:assert/strict";
import {setTimeout as delay} from "node:timers/promises";

async function until(check,description) {
  for (let tries=0;tries<80;tries++) {
    if (await check()) return;
    await delay(50);
  }
  assert.fail(description);
}

export async function verifyMap({send,js,press,key,shot,file,contains}) {
  const desktop = [1366,768];
  const compact = [1280,620];
  const mobile = [390,844];
  const open = async hash=>{
    await send("Page.navigate",{url:file+(hash || "")});
    await until(()=>js("typeof selectedId==='number' && Boolean(document.getElementById('activity-title'))"),"Kartta ei auennut");
    await js("ready.then(()=>true)");
    if (hash?.startsWith("#kohde-")) {
      await until(()=>js("selectedId==="+Number(hash.slice(7))),"Pysäkki ei auennut suorasta osoitteesta");
    }
  };
  await open();
  await shot("20-polku",...desktop);
  const mapGeometry = ()=>js(`[".campus",".landscape-top","#stop-12 .bubble"].map(selector=>{
    const {x,y,width,height} = document.querySelector(selector).getBoundingClientRect();
    return [x,y,width,height];
  })`);
  const initialGeometry = await mapGeometry();
  const items = await js("catalogue.items.map(({id,name,options})=>({id,name,options}))");
  assert.equal(items.length,12);
  assert.equal(await js("document.querySelectorAll('#stops button').length===12 && document.getElementById('stop-1').getAttribute('aria-pressed')==='true'"),true);
  assert.equal(await js("catalogue.items.some(item=>'page' in item || 'field' in item || 'to' in item || 'format' in item)"),false);
  await press("open-guide");
  assert.equal(await js("document.activeElement.id"),"close-guide");
  await key("Escape","Escape",27);
  assert.equal(await js("document.getElementById('guide').hidden && document.activeElement.id==='open-guide'"),true);
  await js("document.getElementById('stop-2').focus()");
  await key("Enter","Enter",13);
  await contains("activity-title","Peppi");
  await press("try-activity");
  await until(()=>js("!working && demoStorage.state.activities[2]?.accepted===false"),"Tilavalinta ei tuottanut estoa");
  await js("document.getElementById('system-search').value='hakusuodatin'; renderSearch()");
  assert.equal(await js("document.querySelector('#search-results button').dataset.stop"),"1");
  await js("document.getElementById('system-search').value='ilmoittautuminen'; renderSearch(); document.querySelector('#search-results button').click()");
  await contains("activity-title","Pakki");
  await js("document.getElementById('system-search').value='zz-olematon'; renderSearch()");
  await contains("search-results","ei löytynyt");
  await press("reset-demo");
  await until(()=>js("!working && selectedId===1"),"Nollaus ei palauttanut alkua");
  const signals = [
    "", "Digitaalinen palvelumuotoilu", "24 / 24", "Käsittelyssä", "Vapaa",
    "12.00–13.30", "Palautettu", "Tallennettu lisäys", "Vastaus kuuluu", "Kirjaamisesimerkki",
    "Yksi varaus sinulle", "Yhden ryhmän kokemukset", "Sujuva opiskelupäivä"
  ];
  let tested=0;
  for (const item of items) {
    await js("document.getElementById('stop-"+item.id+"').click()");
    await contains("activity-title",item.name);
    for (const option of item.options) {
      await choose(item.id,option);
      tested++;
    }
    const pass = item.options.find(option=>option.ok);
    await choose(item.id,pass);
    await contains("example",signals[item.id]);
    const count = await js("demoStorage.state.log.length");
    await choose(item.id,pass);
    assert.equal(await js("demoStorage.state.log.length"),count,"Sama onnistunut kokeilu kirjautui kahdesti");
    await contains("trial-feedback",pass.result);
  }
  assert.equal(tested,items.reduce((count,item)=>count+item.options.length,0));
  assert.deepEqual(await mapGeometry(),initialGeometry,"Pysäkit siirtyivät työpöydällä tuloksen mukana");
  await press("open-log");
  await contains("log","Kokeiluloki");
  await contains("log","Theseus");
  await press("close-log");
  const persistent = await js("demoStorage.mode");
  assert.equal(persistent,"IndexedDB");
  await send("Page.reload");
  await until(()=>js("typeof demoStorage!=='undefined' && demoStorage.state.activities[12]?.accepted===true"),"Paikallinen tila ei säilynyt sivun uudelleenlatauksessa");
  await contains("example","Sujuva opiskelupäivä");
  await js("document.getElementById('stop-2').click()");
  const peppi = items.find(item=>item.id===2);
  await choose(2,peppi.options.find(option=>!option.ok));
  await shot("22-polku-matala",...compact);
  assert.equal(await js("document.getElementById('try-activity').getBoundingClientRect().bottom<=innerHeight"),true);
  await choose(2,peppi.options.find(option=>option.ok));
  await shot("21-paikat",...desktop);
  assert.deepEqual(await mapGeometry(),initialGeometry,"Pysäkit siirtyivät työpöydällä toiseen kokeeseen vaihdettaessa");
  await js("document.getElementById('stop-4').click()");
  await contains("example","14.00–15.30 · A24");
  await contains("example","Klo 12.00 · B28");
  await contains("example","Julkaistu");
  await shot("27-lukkarikone-ehdotus",...desktop);
  await js("document.getElementById('stop-6').click()");
  const moodle = items.find(item=>item.id===6);
  const draft = moodle.options.find(option=>!option.ok);
  const finished = moodle.options.find(option=>option.ok);
  await choose(6,draft);
  await contains("example","Luonnos.pdf");
  await contains("example","Valmis.pdf");
  await contains("example","Palautettu tiedosto");
  assert.equal(await js("document.querySelectorAll('#example .example-list li').length"),2);
  await shot("28-moodle-versiot",...desktop);
  const beforeRetry = await js("demoStorage.state.log.length");
  await choose(6,finished);
  assert.equal(await js("demoStorage.state.log.length"),beforeRetry);
  await contains("trial-feedback",finished.result);
  await js("document.getElementById('stop-8').click()");
  await shot("23-polku-mobiili",...mobile);
  assert.ok(await js(`(() => {
    const number = document.querySelector("#stop-8 .number").getBoundingClientRect();
    const bubble = document.querySelector("#stop-8 .bubble").getBoundingClientRect();
    return bubble.top-number.bottom > 6;
  })()`),"Valintarengas peittää pysäkin numeron");
  await press("stop-8");
  await shot("24-mikrofoni-mobiili",...mobile,await js("window.scrollY"));
  await press("open-timetable");
  await until(()=>js("Boolean(document.getElementById('timetable-frame').contentDocument?.getElementById('propose'))"),"Upotettu lukujärjestys ei auennut");
  await shot("25-lukkari-polulta",...compact);
  assert.equal(await js("document.getElementById('timetable-frame').contentDocument.getElementById('propose').getBoundingClientRect().bottom <= document.getElementById('timetable-frame').clientHeight"),true);
  const inFrame = id=>js("document.getElementById('timetable-frame').contentDocument.getElementById("+JSON.stringify(id)+").click()");
  for (const id of ["propose","conflict","result","replan"]) await inFrame(id);
  await js("document.getElementById('timetable-frame').contentWindow.scrollTo(0,0)");
  await shot("26-lukkari-vertailu-polulta",...compact);
  assert.equal(await js("document.getElementById('timetable-frame').contentDocument.getElementById('approve').getBoundingClientRect().bottom <= document.getElementById('timetable-frame').clientHeight"),true);
  for (const id of ["approve","check","publish","published-roles"]) await inFrame(id);
  assert.equal(await js("document.getElementById('timetable-frame').contentDocument.getElementById('student-view').textContent.includes('12.00–13.30 · B28')"),true);
  await press("back-map");
  await until(()=>js("!document.getElementById('map-page').hidden && selectedId===8"),"Paluu karttaan ei palauttanut edellistä pysäkkiä");
  await press("reset-demo");
  await until(()=>js("!working && selectedId===1 && Object.keys(demoStorage.state.activities).length===0"),"Nollaus ei poistanut paikallista kokeilutilaa");
  await press("open-timetable");
  await until(()=>js("Boolean(document.getElementById('timetable-frame').contentDocument?.getElementById('propose'))"),"Nollaus ei palauttanut upotettua lukujärjestystä");
  await open("#kohde-10");
  await contains("activity-title","EXAM");
  const fallback = await send("Page.addScriptToEvaluateOnNewDocument",{
    source:"Object.defineProperty(window,'indexedDB',{get(){throw new Error('testi: tallennus estetty')}});"
  });
  await send("Page.navigate",{url:"about:blank"});
  await until(()=>js("location.href==='about:blank'"),"Testiselain ei siirtynyt uuteen dokumenttiin");
  await open("#kohde-6");
  assert.equal(await js("demoStorage.mode"),"Muisti");
  await choose(6,items.find(item=>item.id===6).options.find(option=>option.ok));
  await contains("example","Palautettu");
  await send("Page.removeScriptToEvaluateOnNewDocument",{identifier:fallback.identifier});

  async function choose(id,option) {
    const value = JSON.stringify(option.value);
    await js("document.querySelectorAll('#activity-form input').forEach(input=>input.checked=input.value==="+value+"); document.getElementById('activity-form').requestSubmit()");
    await until(()=>js("!working && demoStorage.state.activities["+id+"]?.value==="+value),"Kokeilun tulos puuttuu pysäkiltä "+id);
    assert.equal(await js("demoStorage.state.activities["+id+"].accepted"),option.ok);
    assert.equal(await js("Boolean(document.getElementById('trial-feedback'))"),true);
  }
}
