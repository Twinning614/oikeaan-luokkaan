const caseIndex = new Map(simulator.cases.map(item=>[item.id,item]));
const requiredObservations = spec=>spec.id===6 ? spec.checks.length : 2;

function newCase(spec) {
  return {
    asked:false, observed:[], activeCheck:null, diagnosis:null,
    draft:spec.controls.map(control=>control.initial), previous:[],
    test:null, retest:false, confirmed:false
  };
}

function caseStage(spec,progress) {
  if (progress.confirmed) return 5;
  if (!progress.asked) return 0;
  if (progress.observed.length<requiredObservations(spec)) return 1;
  if (progress.diagnosis!==spec.cause) return 2;
  if (progress.test?.ok) return 4;
  return 3;
}

function attemptCase(state,spec,action,value) {
  const progress = state.cases[spec.id] ??= newCase(spec);
  if (action==="reset") {
    delete state.cases[spec.id];
    return "Tapauksen lähtötilanne palautettu.";
  }
  if (progress.confirmed && action!=="observe") return "";
  const stage = caseStage(spec,progress);
  if (action==="ask" && stage===0) {
    progress.asked = true;
    return "Käyttäjän vastaus saatu.";
  }
  if (action==="observe" && progress.asked && spec.checks[value]) {
    if (!progress.observed.includes(value)) progress.observed.push(value);
    progress.activeCheck=value;
    return "Havainto avattu: "+spec.checks[value].name+".";
  }
  if (action==="diagnose" && stage===2 && Number.isInteger(value) && spec.causes[value]) {
    progress.diagnosis=value;
    return value===spec.cause ? "Syy vastaa havaintoja. Korjaustyökalu on käytössä." : "Vertaa valittua syytä avattuihin havaintoihin.";
  }
  if (stage<3) return "";
  if (action==="change") {
    const {index,option} = value;
    if (!spec.controls[index]?.options[option] || progress.draft[index]===option) return "";
    progress.previous.push([...progress.draft]);
    if (progress.previous.length>25) progress.previous.shift();
    progress.draft[index]=option;
    invalidateTest(progress);
    return progress.retest ? "Tilanne muuttui. Testaa korjaus uudelleen." : "Esikatselu päivitetty.";
  }
  if (action==="undo" && progress.previous.length) {
    progress.draft=progress.previous.pop();
    invalidateTest(progress);
    return "Edellinen muutos peruttu. "+(progress.retest ? "Testaa korjaus uudelleen." : "Esikatselu päivitetty.");
  }
  if (action==="test") {
    const fails = failuresFor(spec,progress.draft);
    progress.test = {ok:fails.length===0,fails};
    progress.retest = false;
    return progress.test.ok ? "Korjaus läpäisi testin." : "Käyttäjän ongelma näkyy vielä testissä.";
  }
  if (action==="confirm" && stage===4) {
    progress.confirmed = true;
    logEvent(state,systems.get(spec.id).name,"Tapaus ratkaistu · "+spec.title);
    return "Käyttäjä vahvisti korjauksen. Tapaus ratkaistu.";
  }
  return "";
}

function failuresFor(spec,draft) {
  if (spec.id===10) {
    const station = spec.controls[0].options[draft[0]];
    const time = examTime(draft);
    const messages = [];
    if (station!=="07") messages.push("Laitteella "+station+" ei ole taulukkolaskentaa. Alkuperäinen varaus säilyy.");
    if (time.failure) messages.push(time.failure);
    return messages;
  }
  const overrides = {
    2:[
      ["D30:ssa on 30 istumapaikkaa ja vain 18 konetta. Kuusi jää ilman konetta.","A24 on varattu toiselle ryhmälle sovittuna aikana."],
      []
    ],
    4:[
      ["A24 on varattu toiselle ryhmälle. Opiskelijan aiempi aika säilyy.",null,"C18:ssa on kuusi konepaikkaa liian vähän."],
      ["Ehdotus ei näy opiskelijan kalenterissa. Voimassa oleva julkaisu säilyy."]
    ]
  };
  return spec.controls.flatMap((control,index)=>draft[index]===control.target ? [] :
    [overrides[spec.id]?.[index][draft[index]] || control.fail]);
}

function examTime([station,slot]) {
  if (slot===0) return { label:"Oma opetus",tone:"bad",failure:"Klo 10 opiskelijalla on opetusta. Alkuperäinen varaus säilyy." };
  if (slot===1 && station===0) return { label:"Oma alkuperäinen varaus",tone:"good",failure:"Laitteen 04 klo 12 varaus on jo opiskelijan oma." };
  if (slot===1 && station===1) return { label:"Varattu toiselle",tone:"bad",failure:"Laite 07 on klo 12 varattu toiselle. Alkuperäinen varaus säilyy." };
  if (station===1) return { label:"Vapaa aika",tone:"good" };
  return { label:"Saatavuutta ei tarkistettu",tone:"" };
}

function invalidateTest(progress) {
  progress.retest ||= Boolean(progress.test);
  progress.test = null;
}

function solvedCases() {
  return Object.values(demoStorage.state.cases).filter(progress=>progress.confirmed).length;
}
