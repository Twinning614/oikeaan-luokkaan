import {execFileSync, spawn} from "node:child_process";
import {existsSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync} from "node:fs";
import {once} from "node:events";
import {createServer} from "node:http";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";
import {setTimeout as delay} from "node:timers/promises";
import {verifyMap} from "./tests/kartta.mjs";
import {verifyMapGeometry} from "./tests/karttageometria.mjs";

const folder = fileURLToPath(new URL(".",import.meta.url));
const file = new URL("Oikeaan_luokkaan.html",import.meta.url).href;
const timetableFile = new URL("src/lukkari.html",import.meta.url).href;
const pagesFile = new URL("docs/index.html",import.meta.url);
const pagesBytes = readFileSync(pagesFile);
assert.ok(pagesBytes.equals(readFileSync(new URL(file))),"Verkko- ja offline-koonnit eroavat. Aja node rakenna.mjs.");
assert.ok(existsSync(new URL("docs/.nojekyll",import.meta.url)),"Pagesin .nojekyll puuttuu");
function onPath(name) {
  try {
    return execFileSync(process.platform==="win32" ? "where.exe" : "which",[name],{
      encoding:"utf8",stdio:["ignore","pipe","ignore"],windowsHide:true
    }).trim().split(/\r?\n/)[0];
  } catch {
    return null;
  }
}
const installed = process.platform==="win32" ?
  [process.env.ProgramFiles,process.env["ProgramFiles(x86)"],process.env.LOCALAPPDATA].filter(Boolean)
    .flatMap(base=>[join(base,"Google","Chrome","Application","chrome.exe"),join(base,"Microsoft","Edge","Application","msedge.exe")]) :
  process.platform==="darwin" ?
    ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome","/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge","/Applications/Chromium.app/Contents/MacOS/Chromium"] : [];
const browserPath = [
  process.argv[2], ...installed,
  ...["google-chrome","chromium","chromium-browser","microsoft-edge","chrome","msedge"].map(onPath)
].find(path=>path && existsSync(path));
assert.ok(browserPath,"Anna Chromium-selaimen polku ensimmäisenä parametrina");
const profile = mkdtempSync(join(tmpdir(),"oikeaan-luokkaan-"));
const output = join(folder,"qa");
const downloadDir = join(profile,"testilataukset");
mkdirSync(output,{recursive:true});
mkdirSync(downloadDir,{recursive:true});
const browser = spawn(browserPath,["--headless=new","--disable-background-networking","--no-first-run",
  "--disable-sync","--disable-component-update","--disable-extensions","--disable-default-apps",
  "--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],
  {windowsHide:true,stdio:"ignore"});
const errors = [], external = [], downloads = new Map(), pending = new Map();
let socket;
let pagesServer;
const localHttp = new Set();
let request = 0;
const desktop = [1366,768];
const shortDesktop = [1280,620];
try {
  const marker = join(profile,"DevToolsActivePort");
  for(let n=0;!existsSync(marker) && n<100;n++) await delay(50);
  const port = readFileSync(marker,"utf8").split("\n")[0];
  const [page] = await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  socket = new WebSocket(page.webSocketDebuggerUrl);
  socket.onmessage = ({data})=>{
    const packet=JSON.parse(data);
    if(packet.id && pending.has(packet.id)) {
      const {resolve,reject}=pending.get(packet.id);
      if(packet.error) reject(new Error(packet.error.message)); else resolve(packet.result);
      pending.delete(packet.id);
    }
    if(packet.method==="Runtime.exceptionThrown") errors.push(packet.params.exceptionDetails.text);
    if(packet.method==="Network.requestWillBeSent") {
      const url = packet.params.request.url.split("#",1)[0];
      if (/^https?:/.test(url) && !localHttp.has(url)) external.push(url);
    }
    if(packet.method==="Browser.downloadProgress" && packet.params.state==="completed") downloads.set(packet.params.guid,packet.params);
  };
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  function send(method,params={}) {
    const id=++request;
    return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
  }
  async function js(expression) {
    const response=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
    assert.ok(!response.exceptionDetails,response.exceptionDetails?.exception?.description);
    return response.result.value;
  }
  const click = id=>js('document.getElementById('+JSON.stringify(id)+').click()');
  async function key(key,code,windowsVirtualKeyCode) {
    const event = {key,code,windowsVirtualKeyCode};
    await send("Input.dispatchKeyEvent",key==="Enter" ? {type:"keyDown",text:"\r",...event} : {type:"rawKeyDown",...event});
    await send("Input.dispatchKeyEvent",{type:"keyUp",...event});
  }
  async function press(id) {
    const point = await js(`(() => {
      const element = document.getElementById(${JSON.stringify(id)});
      if (!element?.getClientRects().length || element.disabled) return null;
      element.scrollIntoView({block:"nearest"});
      const {x,y,width,height} = element.getBoundingClientRect();
      const point = {x:x+width/2,y:y+height/2};
      return element.contains(document.elementFromPoint(point.x,point.y)) ? point : null;
    })()`);
    assert.ok(point,"Painike ei ole käytettävissä: "+id);
    await send("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",clickCount:1,...point});
    await send("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",clickCount:1,...point});
  }
  const content = id=>js('document.getElementById('+JSON.stringify(id)+').textContent');
  const contains = async (id,text)=>assert.ok((await content(id)).includes(text),id+" ei sisällä "+text);
  async function shot(name,width,height,scroll=0) {
    await send("Emulation.setDeviceMetricsOverride",{ width,height,deviceScaleFactor:1,mobile:false });
    await js('window.scrollTo(0,'+scroll+')');
    await delay(485);
    assert.ok(await js("document.documentElement.scrollWidth <= innerWidth"),"Sivulla on vaakavieritys");
    const result=await send("Page.captureScreenshot",{format:"png"});
    writeFileSync(join(output,name+".png"),Buffer.from(result.data,"base64"));
  }
  await Promise.all([send("Page.enable"),send("Runtime.enable"),send("Network.enable")]);
  await send("Network.emulateNetworkConditions",{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  await send("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:downloadDir,eventsEnabled:true});
  await send("Page.navigate",{url:timetableFile});
  for(let n=0;n<100;n++) {
    if(await js("Boolean(document.getElementById('propose'))")) break;
    await delay(50);
  }
  const firstView = async (selector,height) => assert.ok(await js(`(() => {
    const bounds = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return bounds.height > 0 && bounds.top >= 0 && bounds.bottom <= ${height};
  })()`), selector+" näkyy kokonaan ilman vieritystä");
  await shot("01-aloitus",...desktop);
  await firstView("#propose",desktop[1]);
  assert.equal(await js("document.getElementById('guide-panel').hidden"),true);
  await js("document.getElementById('audit').focus()");
  await key("Tab","Tab",9);
  assert.equal(await js("document.activeElement.id"),"guide");
  await key("Enter","Enter",13);
  await contains("guide-panel","Aloita käyttäjän tarpeesta");
  assert.equal(await js("!document.getElementById('guide-panel').hidden && document.activeElement.id==='guide-close'"),true);
  await key("Escape","Escape",27);
  assert.equal(await js("document.getElementById('guide-panel').hidden && document.activeElement.id==='guide'"),true);
  await key("Enter","Enter",13);
  await key("Enter","Enter",13);
  assert.equal(await js("document.getElementById('guide-panel').hidden && document.activeElement.id==='guide'"),true);
  await js("document.getElementById('propose').focus()");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",text:" ",windowsVirtualKeyCode:32});
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32});
  await contains("status","laskenta käynnissä");
  await press("conflict");
  await press("result");
  await contains("status","90 minuuttia");
  assert.equal(await js("document.getElementById('approve')===null"),true);
  assert.equal(await js("s.run.revision===1 && s.revision===2 && s.locks.length===1 && s.locks[0].id==='V9'"),true);
  await contains("edition","J1");
  await shot("02-pysaytetty",...desktop);
  await press("replan");
  await contains("decisions","3 p · 30 min");
  for(const [weight,expected] of [["teacher","A24-840"],["tie","A24-840"],["noMove","A24-840"],["balanced","B28-720"]]) {
    const change=JSON.stringify(weight);
    const actual=await js("var x=document.getElementById('weight'); x.value="+change+"; x.dispatchEvent(new Event('change')); document.querySelector('.option[aria-pressed=true]').dataset.candidate");
    assert.equal(actual,expected);
  }
  assert.equal(await js("document.querySelectorAll('#comparison tbody tr').length"),6);
  await shot("03-vaihtoehdot",...desktop);
  await firstView("#approve",desktop[1]);
  await press("approve");
  await js("document.querySelector('.action-extra').open=true");
  await press("duplicate");
  await contains("status","Sama kuitti");
  await contains("edition","J1");
  await press("roles");
  await contains("student-view","14.00–15.30");
  await contains("teacher-view","14.00–15.30");
  assert.ok(!(await content("student-view")).includes("12.00–13.30"));
  await press("check");
  await contains("decisions","Näkyy käyttäjille");
  await contains("status","12.00–13.30");
  await shot("04-tarkistus",...desktop);
  await press("publish");
  await contains("edition","J2");
  await contains("decisions","Ryhmän tauko lyheni 120 min");
  assert.equal(await js("actions.publish(); s.publication"),2);
  await contains("student-view","12.00–13.30");
  await contains("teacher-view","Aikaa jää 20 min");
  await contains("teacher-view","Kurssiohjeessa 14.00");
  assert.ok(!(await content("student-view")).includes("14.00–15.30"));
  await shot("05-julkaistu",...desktop);
  await press("published-roles");
  const roleTop=await js("window.scrollY");
  await shot("06-kayttajat",...desktop,roleTop);
  await click("note-update");
  await click("report");
  await contains("student-view","14.00–15.30");
  await contains("incident","DEMO-42");
  await js("document.querySelector('#incident details').open=true");
  await shot("08-hairio",...desktop,await js("document.getElementById('incident').offsetTop-30"));
  await click("repair"); await click("verify"); await click("acknowledge");
  await contains("incident","Häiriö kuitattu");
  assert.ok(!(await content("student-view")).includes("14.00–15.30"));
  await click("student-feedback"); await click("teacher-feedback");
  await click("calendar");
  await click("audit"); await click("export");
  const calendar=join(downloadDir,"kirjaamisen-harjoitus-E42.ics");
  const audit=join(downloadDir,"muutosloki-E42.json");
  for(let n=0;n<80 && (!existsSync(calendar)||!existsSync(audit)||downloads.size<2);n++) await delay(50);
  const ics=readFileSync(calendar,"utf8");
  assert.match(ics,/DTSTART:20270118T100000Z\r\n/);
  assert.match(ics,/LOCATION:B28/);
  assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,1);
  const log=JSON.parse(readFileSync(audit,"utf8")).loki;
  assert.ok(log.some(item=>item.role==="Palveluvastaava"));
  assert.ok(log.some(item=>item.description.includes("V9 säilyi")));
  await click("systems");
  await contains("technical","Kurssiohje");
  await shot("10-vaikutukset",...desktop,await js("document.getElementById('technical').offsetTop-15"));
  await js("document.querySelector('#impact').value='changes'; document.querySelector('#impact').dispatchEvent(new Event('change'))");
  assert.ok(await js("Array.from(document.querySelectorAll('#technical .system-grid .tag')).every(tag=>tag.textContent==='Muuttuu')"));
  await click("restore"); await click("approve"); await click("check"); await click("publish");
  await contains("edition","J3");
  await contains("student-view","14.00–15.30");
  await click("reset");
  await contains("edition","J1");
  await shot("07-mobiili",390,844);
  await firstView("#propose",844);
  for (const id of ["propose","conflict","result","replan"]) await press(id);
  await shot("09-mobiilivertailu",390,844);
  await firstView("#approve",844);
  await click("reset");
  await shot("11-matala-aloitus",...shortDesktop);
  for (const selector of [".calendar-panel","#propose"]) await firstView(selector,shortDesktop[1]);
  for (const id of ["propose","conflict","result","replan"]) await press(id);
  await shot("12-matala-vertailu",...shortDesktop);
  for (const selector of [".calendar-panel","#weight",".option[aria-pressed=true]","#approve"]) await firstView(selector,shortDesktop[1]);
  await send("Emulation.setDeviceMetricsOverride",{width:desktop[0],height:desktop[1],deviceScaleFactor:1,mobile:false});
  const toOptions = async () => {
    await click("reset");
    for (const id of ["propose","conflict","result","replan"]) await click(id);
  };
  await toOptions();
  await click("systems");
  await click("scenario29");
  await contains("status","29 opiskelijalle ei löydy tilaa");
  assert.equal(await js("document.querySelectorAll('.option').length"),0);
  assert.equal(await js("document.querySelectorAll('#comparison tbody tr').length"),6);
  assert.equal(await js("document.querySelectorAll('#comparison tbody tr td:last-child').length===6 && [...document.querySelectorAll('#comparison tbody tr td:last-child')].every(cell=>cell.textContent.includes('konepaikkaa'))"),true);
  assert.equal(await js("s.revision===3 && s.batches.size===0"),true);
  await toOptions();
  await click("systems"); await click("lockCandidate"); await click("approve");
  await contains("status","Tallennus pysäytettiin"); await contains("edition","J1");
  assert.equal(await js("s.batches.size"),0);
  await click("replan"); await click("approve");
  await contains("status","Nykyinen aika säilytetty");
  assert.equal(await js("s.batches.size===0 && s.publication===1 && s.locks.length===2"),true);
  await toOptions();
  await click("approve"); await click("lose");
  assert.equal(await js("document.getElementById('check')===null && !s.checked"),true);
  await click("retrieve");
  await contains("status","Tallennuskuitti löytyi");
  assert.equal(await js("acceptBatch('P7',original,2,'balanced')===null && s.batches.size===1"),true);
  await click("check"); await click("systems"); await click("lockCandidate"); await click("publish");
  await contains("status","Julkaisu pysäytettiin"); await contains("edition","J1");
  await click("replan"); await click("approve"); await click("check"); await click("publish");
  await contains("edition","J2");
  assert.equal(await js("same(s.source,original) && same(s.published,original) && s.locks.length===2 && s.batches.size===2"),true);
  await toOptions();
  await js("document.getElementById('comparison').open=true");
  await js("document.querySelector('#comparison [data-candidate=B28-840]').scrollIntoView()");
  const alt = await js("document.querySelector('#comparison [data-candidate=B28-840]').textContent");
  assert.equal(alt,"Valitse B28 klo 14.00");
  await js("document.querySelector('#comparison [data-candidate=B28-840]').click()");
  await contains("timeline","Julkaistu 14.00–15.30 · A24");
  await contains("timeline","Valittu ehdotus 14.00–15.30 · B28");
  assert.equal(await js("document.querySelector('#timeline .projection')===null"),true);
  await click("approve"); await click("check"); await click("publish"); await click("published-roles");
  await contains("student-view","14.00–15.30 · B28");
  await contains("teacher-view","Aikaa jää 140 min");
  assert.equal(await js("!overlaps(600,690,690,720) && overlaps(720,810,720,810)"),true);
  await toOptions();
  await click("approve"); await click("check"); await click("publish");
  await click("systems"); await click("lockOriginal"); await click("restore");
  await contains("status","Paluu estettiin"); await contains("edition","J2");
  assert.equal(await js("s.batches.size"),1);
  await verifyMap({ send,js,press,key,shot,file,contains });

  const projectPath = "/oikeaan-luokkaan/";
  pagesServer = createServer((incoming,response)=>{
    if (incoming.url===projectPath) {
      response.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});
      response.end(pagesBytes);
    } else {
      response.writeHead(incoming.url==="/favicon.ico" ? 204 : 404);
      response.end();
    }
  });
  pagesServer.listen(0,"127.0.0.1");
  await once(pagesServer,"listening");
  const origin = "http://127.0.0.1:"+pagesServer.address().port;
  const site = origin+projectPath;
  localHttp.add(site);
  localHttp.add(origin+"/favicon.ico");
  await send("Network.emulateNetworkConditions",{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});

  async function openServed(target,ready) {
    const navigation = await send("Page.navigate",{url:target});
    assert.ok(!navigation.errorText,navigation.errorText);
    for (let checks=0;checks<90;checks++) {
      if (await js("location.href==="+JSON.stringify(target)+" && ("+ready+")")) return;
      await delay(50);
    }
    assert.fail("HTTP-versio ei avannut näkymää: "+target);
  }
  await openServed(site,"document.querySelectorAll('#stops button').length===12 && !document.getElementById('map-page').hidden");
  await verifyMapGeometry({send,js,shot});
  await openServed("about:blank","Boolean(document.body)");
  await openServed(site+"#tapaus-6","Boolean(document.getElementById('case-ask')) && !document.getElementById('case-page').hidden");
  await contains("case-title","Hyväksytty kurssille");
  await openServed("about:blank","Boolean(document.body)");
  await openServed(site+"#lukkari","Boolean(document.getElementById('timetable-frame')?.contentDocument?.getElementById('propose'))");

  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  console.log("OK · identtiset HTML-koonnit, 12 tukitapausta, pitkä lukujärjestysdemo, näppäimistö, kartta ja suorat linkit HTTP:llä. Kartta → Peppi → kartta: päällekkäisyydet ja reitin linjaus tarkistettu 12 näyttö- ja skaala-asetuksella. Ei ulkoisia verkkopyyntöjä.");
} finally {
  socket?.close();
  if (browser.exitCode===null && browser.signalCode===null) {
    const exit = once(browser,"exit");
    browser.kill();
    await exit;
  }
  if (pagesServer?.listening) await new Promise(resolve=>pagesServer.close(resolve));
  try { rmSync(profile,{recursive:true,maxRetries:4,retryDelay:200}); }
  catch { console.warn("Selaimen väliaikaisen testiprofiilin poisto odottaa selaimen sulkeutumista."); }
}
