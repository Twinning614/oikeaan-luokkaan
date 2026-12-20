import assert from "node:assert/strict";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";

const read = path => readFileSync(new URL(path,import.meta.url),"utf8").replace(/\r\n/g,"\n");
const data = JSON.parse(read("./data/kohteet.json"));
const caseData = JSON.parse(read("./data/tapaukset.json"));
const itemIds = new Set(data.items.map(item=>item.id));
const routeIds = new Set(data.routes.map(route=>route.id));
assert.equal(data.items.length,12,"Kohteita kuuluu olla 12");
assert.equal(data.routes.length,12,"Pysäkkejä kuuluu olla 12");
assert.equal(itemIds.size,12,"Kohteen tunnus esiintyy kerran");
assert.equal(routeIds.size,12,"Pysäkin tunnus esiintyy kerran");

const assigned = new Set();
for (const route of data.routes) {
  for (const id of route.steps) {
    const item = data.items.find(entry=>entry.id===id);
    assert.ok(item?.route===route.id && !assigned.has(id),"Kohteen reitti ei täsmää: "+id);
    assigned.add(id);
  }
}
assert.equal(assigned.size,12);
for (const item of data.items) {
  assert.ok(item.name && item.purpose,"Kohteen sisältö puuttuu: "+item.id);
  for (const url of item.sources) assert.equal(new URL(url).protocol,"https:","Lähteen osoite käyttää HTTPS:ää");
}
assert.equal(caseData.cases.length,12,"Tapauksia kuuluu olla 12");
assert.deepEqual(new Set(caseData.cases.map(item=>item.id)),itemIds,"Jokaisella pysäkillä on oma tapaus");
for (const spec of caseData.cases) {
  const context = "Tapaus "+spec.id;
  for (const key of ["title","role","ticket","ask","reply","tool","before","after","test","confirmation","next","hint"]) {
    assert.ok(typeof spec[key]==="string" && spec[key].trim(),context+": "+key+" puuttuu");
  }
  assert.equal(spec.checks.length,3,context+": tarvitaan kolme havaintolähdettä");
  assert.equal(spec.causes.length,3,context+": tarvitaan kolme syyvaihtoehtoa");
  assert.ok(Number.isInteger(spec.cause) && spec.causes[spec.cause],context+": syyindeksi puuttuu");
  assert.equal(spec.controls.length,2,context+": tarvitaan kaksi säädintä");
  assert.ok(spec.controls.some(control=>control.initial!==control.target),context+": korjaus vaatii muutoksen");
  for (const check of spec.checks) {
    assert.ok(check.name && check.rows.length && check.rows.every(row=>row.length===2 && row.every(value=>typeof value==="string")),context+": havaintolähde on vajaa");
  }
  for (const control of spec.controls) {
    assert.ok(control.label && control.key && control.fail && control.options[control.initial] && control.options[control.target],context+": korjaussäädin on vajaa");
  }
}

const literal = value => JSON.stringify(value).replace(/</g,"\\u003c");
const publicCatalogue = {
  routes:data.routes,
  items:data.items.map(({id,name,purpose,sources})=>({id,name,purpose,source:sources[0]}))
};
const scripts = [
  "const catalogue = "+literal(publicCatalogue)+";",
  "const simulator = "+literal(caseData)+";",
  "const timetableMarkup = "+literal(read("./src/lukkari.html"))+";",
  read("./src/tila.js"),
  read("./src/tapaukset.js"),
  read("./src/esikatselut.js"),
  read("./src/tyotila.js"),
  read("./src/kartta.js")
].join("\n");

const artifact = read("./src/polku.html")
  .replace("/* TYYLIT */",()=>read("./src/polku.css")+"\n"+read("./src/tyotila.css"))
  .replace("/* SOVELLUS */",()=>scripts);
writeFileSync(new URL("./Oikeaan_luokkaan.html",import.meta.url),artifact);
mkdirSync(new URL("./docs/",import.meta.url),{recursive:true});
writeFileSync(new URL("./docs/index.html",import.meta.url),artifact);
console.log("Oikeaan_luokkaan.html ja docs/index.html · "+itemIds.size+" pysäkkiä ja "+caseData.cases.length+" tapausta");
