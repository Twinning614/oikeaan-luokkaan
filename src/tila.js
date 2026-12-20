"use strict";

const routes = new Map(catalogue.routes.map(route=>[route.id,route]));
const systems = new Map(catalogue.items.map(item=>[item.id,item]));
function freshState() {
  return {
    log:[],
    activities:{}
  };
}

function logEvent(state,where,event) {
  state.log.unshift({ ordinal:(state.log[0]?.ordinal || 0)+1, where,event });
  if (state.log.length>180) state.log.length=180;
}

const demoStorage = {
  db:null,
  state:freshState(),
  get mode() { return this.db ? "IndexedDB" : "Muisti"; },
  async open() {
    try {
      this.db = await new Promise((resolve,reject)=>{
        const request = indexedDB.open("oikeaan-luokkaan-v2",1);
        request.onupgradeneeded = ()=>request.result.createObjectStore("istunto");
        request.onsuccess = ()=>resolve(request.result);
        request.onerror = ()=>reject(request.error);
        request.onblocked = ()=>reject(new Error("Selaintietokanta on varattu"));
      });
      this.db.onversionchange = ()=>this.useMemory();
      await this.transact(()=>null);
    } catch {
      this.useMemory();
    }
  },
  useMemory() {
    this.db?.close();
    this.db=null;
  },
  async transact(change) {
    if (this.db) {
      try {
        const outcome = await new Promise((resolve,reject)=>{
          const transaction = this.db.transaction("istunto","readwrite");
          const table = transaction.objectStore("istunto");
          const current = table.get("opiskelupolku");
          let result;
          let next;
          transaction.oncomplete = ()=>resolve({result,next});
          transaction.onabort = ()=>reject(transaction.error || new Error("Tallennus keskeytyi"));
          current.onsuccess = ()=>{
            next = current.result || freshState();
            result = change(next);
            table.put(next,"opiskelupolku");
          };
        });
        this.state = outcome.next;
        return outcome.result;
      } catch {
        this.useMemory();
      }
    }
    return change(this.state);
  }
};
