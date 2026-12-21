import assert from "node:assert/strict";

export async function verifyMapGeometry({send,js,shot}) {
  const views = [
    [1983,1021], [1366,768], [1280,620], [1080,554],
    [850,560], [630,440], [390,844], [360,480], [280,480]
  ];
  // Browser page zoom reduces the effective CSS viewport and increases the device scale.
  for (const zoom of [1.25,1.5,2]) views.push([Math.floor(1983/zoom),Math.floor(1021/zoom),zoom]);
  for (const [width,height,scale=1] of views) {
    await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:scale,mobile:false});
    await js("location.hash='#tapaus-2'");
    await js("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    assert.equal(await js("activeView"),"case");
    await js("document.getElementById('back-map').click()");
    await js("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))");
    const problems = await js(`(() => {
      const failures = [];
      const rect = element=>element.getBoundingClientRect();
      const route = document.getElementById("map-route");
      const origin = rect(route.ownerSVGElement);
      const cells = [...document.querySelectorAll(".stop button")];
      if (cells.length!==12 || activeView!=="map" || selectedId!==2) failures.push("Kartta ei palautunut Peppiin");
      if (document.documentElement.scrollWidth>innerWidth) failures.push("Vaakavieritys");
      const boxes = cells.flatMap(cell=>["number","bubble","stop-title","name"].map(kind=>{
        const bounds=rect(cell.querySelector("."+kind));
        const ring=kind==="bubble" ? 6 : 0;
        return {id:cell.id,kind,left:bounds.left-ring,right:bounds.right+ring,top:bounds.top-ring,bottom:bounds.bottom+ring};
      }));
      const intersects=(a,b)=>a.left < b.right-.5 && b.left < a.right-.5 && a.top < b.bottom-.5 && b.top < a.bottom-.5;
      boxes.forEach((box,index)=>{
        for (const other of boxes.slice(index+1)) {
          if (intersects(box,other)) failures.push(box.id+"/"+box.kind+" peittää "+other.id+"/"+other.kind);
        }
      });
      const labels = boxes.filter(box=>box.kind!=="bubble");
      const stroke = parseFloat(getComputedStyle(route).strokeWidth)/2;
      const points = [];
      for (let distance=0;distance<=route.getTotalLength();distance+=1) {
        const point=route.getPointAtLength(distance);
        points.push({x:point.x+origin.left,y:point.y+origin.top});
      }
      for (const label of labels) {
        if (points.some(point=>point.x>label.left-stroke && point.x<label.right+stroke &&
          point.y>label.top-stroke && point.y<label.bottom+stroke)) failures.push("Reittiviiva peittää "+label.id+"/"+label.kind);
      }
      for (const bubble of boxes.filter(box=>box.kind==="bubble")) {
        const x=(bubble.left+bubble.right)/2, y=(bubble.top+bubble.bottom)/2;
        if (!points.some(point=>Math.hypot(point.x-x,point.y-y)<1.1)) failures.push("Reittiviiva ei kulje "+bubble.id+" keskustasta");
      }
      return [...new Set(failures)];
    })()`);
    assert.deepEqual(problems,[],`${width}×${height}, skaala ${scale}: ${problems.join(", ")}`);
  }
  await shot("44-kartta-peppi-1983",1983,1021);
  await shot("45-kartta-peppi-1366",1366,768);
  await shot("46-kartta-peppi-1280",1280,620);
  await shot("47-kartta-peppi-mobiili",390,844);
}
