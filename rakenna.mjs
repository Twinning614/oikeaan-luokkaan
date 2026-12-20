import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";

const read = path => readFileSync(new URL(path,import.meta.url),"utf8").replace(/\r\n/g,"\n");
const data = JSON.parse(read("./data/kohteet.json"));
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
  assert.ok(item.name && item.field && item.label && item.task && item.to && item.proof,"Kohteen sisältö puuttuu: "+item.id);
  assert.ok(item.options.some(option=>option.ok) && item.options.some(option=>!option.ok),"Kohde tarvitsee hyväksyttävän ja estyvän vaihtoehdon: "+item.id);
  assert.equal(new Set(item.options.map(option=>option.value)).size,item.options.length,"Vaihtoehdot ovat yksilöllisiä: "+item.id);
  assert.ok(["JSON","XML","CSV"].includes(item.format),"Sanomamuoto puuttuu: "+item.id);
  for (const url of item.sources) assert.equal(new URL(url).protocol,"https:","Lähteen osoite käyttää HTTPS:ää");
}

const literal = value => JSON.stringify(value).replace(/</g,"\\u003c");
const publicCatalogue = {
  routes:data.routes,
  items:data.items.map(({id,name,purpose,tech,tags,task,label,options,proof,sources})=>
    ({id,name,purpose,tech,tags,task,label,options,proof,source:sources[0]}))
};
const scripts = [
  "const catalogue = "+literal(publicCatalogue)+";",
  "const timetableMarkup = "+literal(read("./src/lukkari.html"))+";",
  read("./src/tila.js"),
  read("./src/kokeet.js"),
  read("./src/kartta.js")
].join("\n");

const artifact = read("./src/polku.html")
  .replace("/* TYYLIT */",()=>read("./src/polku.css"))
  .replace("/* SOVELLUS */",()=>scripts);
writeFileSync(new URL("./Oikeaan_luokkaan.html",import.meta.url),artifact);
console.log("Oikeaan_luokkaan.html · "+itemIds.size+" kohdetta, "+routeIds.size+" reittiä");
