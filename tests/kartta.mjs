import assert from "node:assert/strict";
import {setTimeout as delay} from "node:timers/promises";

async function until(check,description) {
  for (let tries=0;tries<90;tries++) {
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
    await until(()=>js("typeof selectedId==='number' && Boolean(document.getElementById('case-workspace'))"),"Simulaattori ei auennut");
    await js("ready.then(()=>true)");
  };
  const caseReady = id=>until(()=>js("activeView==='case' && selectedId==="+id),"Tapaus "+id+" ei auennut");
  const stage = (id,number)=>until(()=>js("!working && caseStage(caseIndex.get("+id+"),demoStorage.state.cases["+id+"] || newCase(caseIndex.get("+id+")))==="+number),
    "Tapauksen "+id+" vaihe "+number+" ei auennut");
  const has = id=>js("Boolean(document.getElementById("+JSON.stringify(id)+"))");
  const change = async (id,index,value)=>{
    await js(`(() => {
      const field = document.getElementById("case-control-${index}");
      if (field.value!==String(${value})) {
        field.value=String(${value});
        field.dispatchEvent(new Event("change",{bubbles:true}));
      }
    })()`);
    await until(()=>js("!working && demoStorage.state.cases["+id+"].draft["+index+"]==="+value),"Työkalun säädin ei muuttanut esikatselua.");
  };
  const tested = (id,ok)=>until(()=>js("!working && demoStorage.state.cases["+id+"].test?.ok==="+ok),"Testin tulos puuttuu tapaukselta "+id);
  const back = async ()=>{
    await press("back-map");
    await until(()=>js("activeView==='map'"),"Paluu karttaan ei onnistunut");
  };

  await open();
  await shot("20-simulaattorin-kartta",...desktop);
  assert.equal(await js("document.querySelectorAll('#stops button').length===12 && caseIndex.size===12"),true);
  assert.equal(await js("catalogue.items.some(item=>'options' in item || 'field' in item || 'tags' in item)"),false);
  await press("open-guide");
  assert.equal(await js("document.activeElement.id"),"close-guide");
  await key("Escape","Escape",27);
  assert.equal(await js("document.getElementById('guide').hidden"),true);
  await js("document.getElementById('system-search').value='kurssi puuttuu'; renderSearch()");
  assert.equal(await js("document.querySelector('#search-results button').dataset.stop"),"6");
  await js("document.querySelector('#search-results button').click()");
  await caseReady(6);
  await back();
  await js("document.getElementById('system-search').value='tiedostoversio'; renderSearch()");
  await contains("search-results","ei löytynyt");
  await js("document.getElementById('system-search').value=''; renderSearch()");
  await js("document.getElementById('stop-1').focus()");
  await key("Enter","Enter",13);
  await caseReady(1);
  assert.equal(await js("document.activeElement.id"),"case-title");

  const cases = await js("simulator.cases");
  const proof = {
    1:"Verkkototeutus · hakuaikaa 8 päivää",
    2:"24 / 24",
    3:"Pyyntö vastaanotettu",
    4:"12.00–13.30 · B28",
    5:"I2",
    6:"Tehtävä 1 avautuu",
    7:"Kenttäraportti.docx",
    8:"Äänitulo 4 / 5",
    9:"Palauta kaavio torstaina.",
    10:"Laite 07 · 13.30–15.00",
    11:"Versio 3 · yksi uusi palautepyyntö",
    12:"DEMO-B · 2026"
  };
  const specialFailures = {
    1:[0,2],
    2:[1,1],
    3:[1,0],
    4:[0,1],
    5:[1,0],
    6:[0,1],
    7:[1,1],
    8:[1,0],
    9:[1,1],
    10:[1,1],
    11:[1,0],
    12:[1,0]
  };
  const specialPreview = {
    1:"0 osumaa",
    2:"Tila varattu",
    3:"Vain suunnitelmassa",
    4:"Tila varattu",
    5:"2 harjoitusta",
    6:"Keskeneräinen kurssi näkyisi liian aikaisin.",
    7:"Liian laaja jako",
    8:"puhe jää mykistykseen",
    9:"Tekstitys pois käytöstä",
    10:"Varattu toiselle",
    11:"Versio 2 · kommentti",
    12:"DEMO-A · 2025"
  };
  for (const spec of cases) {
    if (spec.id!==1) {
      await press("stop-"+spec.id);
      await caseReady(spec.id);
    }
    await contains("case-title",spec.title);
    assert.equal(await js("document.querySelector('.case-diagnosis, #case-confirm, #case-control-0, #cause-0')===null"),true);
    if (spec.id===1) await shot("30-tukipyynto",...desktop);
    await press("case-ask");
    await stage(spec.id,1);
    await press("inspect-1");
    await until(()=>has("case-observation-detail"),"Havaintolähteen tiedot eivät auenneet");
    assert.equal(await has("cause-0"),false,"Yksi havainto ei saa riittää");
    await press("inspect-0");
    if (spec.id===6) {
      await until(()=>js("!working && demoStorage.state.cases[6].observed.length===2"),"Moodle-tapauksessa kaksi havaintoa ei tallentunut");
      await contains("case-workspace","2 / 3 tarvittavaa havaintoa");
      await contains("case-workspace","Kurssin avaamiseen tarvitaan myös opettajan viesti");
      assert.equal(await has("cause-0"),false,"Moodle-tapaus eteni ilman kolmatta havaintolähdettä");
      await press("inspect-2");
      await until(()=>js("!working && demoStorage.state.cases[6].observed.length===3"),"Opettajan viesti ei avautunut");
      await contains("case-observation-detail","Saa avata tänään klo 9");
    }
    await stage(spec.id,2);
    const wrongCause = spec.cause===0 ? 1 : 0;
    await press("cause-"+wrongCause);
    await until(()=>js("!working && Boolean(document.querySelector('.cause-rejected'))"),"Väärän syyn palaute puuttuu");
    assert.equal(await has("case-control-0"),false,"Väärä syy avasi korjaustyökalun");
    if (spec.id===1) {
      await back();
      await press("stop-1");
      await caseReady(1);
      assert.equal(await js("demoStorage.state.cases[1].observed.length===2"),true);
      await shot("31-havainnot",...desktop);
    }
    await press("cause-"+spec.cause);
    await stage(spec.id,3);
    if (spec.id===10) {
      await contains("case-preview","Oma alkuperäinen varaus");
      assert.equal(await js("!document.getElementById('case-preview').textContent.includes('Varattu toiselle')"),true);
      await press("case-test");
      await tested(10,false);
      await contains("case-test-feedback","Laitteella 04 ei ole taulukkolaskentaa");
      assert.equal(await js("!document.getElementById('case-test-feedback').textContent.includes('07')"),true);
      await change(10,0,2);
      await contains("case-preview","Saatavuutta ei tarkistettu");
      assert.equal(await js("!document.getElementById('case-preview').textContent.includes('Varattu toiselle')"),true);
      await press("case-test");
      await tested(10,false);
      await contains("case-test-feedback","Laitteella 08 ei ole taulukkolaskentaa");
      assert.equal(await js("!document.getElementById('case-test-feedback').textContent.includes('07')"),true);
    }
    const failed = specialFailures[spec.id];
    for (const [index,value] of failed.entries()) await change(spec.id,index,value);
    await contains("case-preview",specialPreview[spec.id]);
    await press("case-test");
    await tested(spec.id,false);
    if (spec.id===10) await contains("case-test-feedback","Laite 07 on klo 12 varattu toiselle");
    assert.equal(await has("case-confirm"),false,"Virheellinen korjaus sulki tapauksen");
    if (spec.id===2) {
      await shot("32-tila-ei-riita",...compact);
      assert.equal(await js("document.getElementById('case-test').getBoundingClientRect().bottom<=innerHeight"),true);
    }
    for (const [index,control] of spec.controls.entries()) await change(spec.id,index,control.target);
    await press("case-test");
    await tested(spec.id,true);
    await contains("case-preview",proof[spec.id]);
    if (spec.id===4) {
      await shot("33-lukkari-testi",...desktop);
      assert.equal(await js("document.getElementById('case-confirm').getBoundingClientRect().bottom<=innerHeight"),true);
    }
    if (spec.id===6) await shot("42-moodle-avaus",...desktop);
    if (spec.id===8) await shot("34-aanitesti",...desktop);
    if (spec.id===9) await shot("35-tekstitys",...desktop);
    const changeBack = spec.controls[0].target===0 ? 1 : 0;
    await change(spec.id,0,changeBack);
    assert.equal(await js("document.getElementById('case-confirm')===null"),true,"Asetusmuutos säilytti aiemman hyväksynnän");
    await contains("case-test-feedback","Tee testi uudelleen");
    const temporary = {
      4:["Testissä julkaistu harjoitus","14.00–15.30 · A24"],
      10:["Testivaraus","Laite 04 · 12.00–13.30"],
      11:["Ohjaajalle testissä","Versio 2 · kommentti: Lisää aikataulu"]
    }[spec.id];
    if (temporary) {
      const currentPreviewIsClean = ()=>js("!document.getElementById('case-preview').textContent.includes("+JSON.stringify(temporary[0])+")");
      assert.ok(await currentPreviewIsClean(),"Aiempi testitulos jäi näkyviin valinnan jälkeen");
      await contains("case-preview",temporary[1]);
      await press("case-test");
      await tested(spec.id,false);
      assert.ok(await currentPreviewIsClean(),"Epäonnistunut uusintatesti näytti aiemman tuloksen");
      assert.equal(await has("case-confirm"),false);
      await contains("case-preview",temporary[1]);
    }
    await press("case-undo");
    await until(()=>js("!working && demoStorage.state.cases["+spec.id+"].draft[0]==="+spec.controls[0].target),"Peruminen ei palauttanut edellistä valintaa");
    assert.equal(await has("case-confirm"),false,"Perumisen jälkeen testin täytyy olla uusi");
    await press("case-test");
    await tested(spec.id,true);
    await press("case-confirm");
    await stage(spec.id,5);
    await contains("case-summary","Tapaus ratkaistu");
    await contains("case-workspace",spec.confirmation);
    await contains("case-workspace",spec.before);
    await contains("case-workspace",spec.after);
    assert.equal(await js("solvedCases()"),spec.id);
    if (spec.id===4) await shot("36-ennen-ja-jalkeen",...desktop);
    await back();
  }

  await shot("37-kaikki-ratkaistu",...desktop);
  assert.equal(await js("document.querySelectorAll('.stop-solved').length"),12);
  await contains("activity","12 / 12");
  await press("open-log");
  await contains("log","Tapaus ratkaistu");
  await press("close-log");
  assert.equal(await js("demoStorage.mode"),"IndexedDB");
  await send("Page.reload");
  await until(()=>js("typeof solvedCases==='function' && solvedCases()===12"),"Ratkaisut eivät säilyneet uudelleenlatauksessa");

  await shot("38-kartta-mobiili",...mobile);
  await press("stop-5");
  await caseReady(5);
  await shot("39-tapaus-mobiili",...mobile);
  await press("reset-case");
  await stage(5,0);
  assert.equal(await js("solvedCases()===11 && !demoStorage.state.cases[5]"),true);
  const tuudo = cases.find(spec=>spec.id===5);
  await press("case-ask");
  await stage(5,1);
  await press("inspect-0");
  await until(()=>js("!working && demoStorage.state.cases[5].observed.length===1"),"Ensimmäinen mobiilihavainto ei auennut");
  await press("inspect-2");
  await stage(5,2);
  await press("cause-"+tuudo.cause);
  await stage(5,3);
  for (const [index,control] of tuudo.controls.entries()) await change(5,index,control.target);
  await press("case-test");
  await tested(5,true);
  await shot("41-tuudo-korjaus-mobiili",...mobile);
  await press("case-confirm");
  await stage(5,5);
  await back();
  await press("open-timetable");
  await until(()=>js("Boolean(document.getElementById('timetable-frame').contentDocument?.getElementById('propose'))"),"Pitkä lukujärjestysdemo ei auennut");
  await shot("40-lukkari-polulta",...compact);
  const inFrame = id=>js("document.getElementById('timetable-frame').contentDocument.getElementById("+JSON.stringify(id)+").click()");
  for (const id of ["propose","conflict","result","replan","approve","check","publish","published-roles"]) await inFrame(id);
  assert.equal(await js("document.getElementById('timetable-frame').contentDocument.getElementById('student-view').textContent.includes('12.00–13.30 · B28')"),true);
  await back();

  await press("reset-demo");
  await until(()=>js("!working && selectedId===1 && solvedCases()===0 && Object.keys(demoStorage.state.cases).length===0"),"Alkuun ei palauttanut kaikkia tapauksia");
  await open("#tapaus-10");
  await caseReady(10);
  const fallback = await send("Page.addScriptToEvaluateOnNewDocument",{
    source:"Object.defineProperty(window,'indexedDB',{get(){throw new Error('testi: tallennus estetty')}});"
  });
  await send("Page.navigate",{url:"about:blank"});
  await until(()=>js("location.href==='about:blank'"),"Testiselain ei siirtynyt uuteen dokumenttiin");
  await open("#tapaus-6");
  await caseReady(6);
  assert.equal(await js("demoStorage.mode"),"Muisti");
  await press("case-ask");
  await stage(6,1);
  await send("Page.removeScriptToEvaluateOnNewDocument",{identifier:fallback.identifier});
}
