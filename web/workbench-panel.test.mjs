import { test } from "node:test";
import assert from "node:assert/strict";
import { panelLayout, LCD, LauncherNavigation, paintPanel } from "./workbench-panel.js";
test("wide phone expands only upper gutters and keyboard spacing, not LCD or knobs",()=>{
  for (const [w,h] of [[2280,1080],[2400,1080],[2772,1240],[1600,1000],[600,500]]) {
    const l=panelLayout(w,h);
    assert(l.width>=1280);
    assert.equal(l.rect(LCD.x,LCD.y,LCD.w,LCD.h).w,480);
    assert.equal(l.rect(62,90,90,90).w,90);
    assert.equal(l.rect(904,404,348,64).w,348);
    for (const y of [42,135,300,450,650,760]) for(const x of [0,65,110,250,332,340,348,370,850,872,880,890,1211,1280])
      assert(Math.abs(l.sourceX(l.mapX(x,y),y)-x)<1e-8);
    const draws=[]; paintPanel({drawImage(...a){draws.push(a)}},{},l);
    assert.equal(draws.length,6);
    assert.equal(l.bands.reduce((sum,b)=>sum+b.dw,0),l.width);
  }
});
test("SELECT navigates; KNOB 1 wraps dropdown choice; actions never execute on rotation",()=>{
  const rows=[{id:"fw",options:true},{id:"update"},{id:"mhz",options:true}];
  const nav=new LauncherNavigation();
  assert.equal(nav.adjust(1,rows,[{value:"a"},{value:"b"}],"a"),"b");
  assert.equal(nav.dropdown,"fw");
  assert.equal(nav.move(1,rows).id,"update");
  assert.equal(nav.dropdown,null);
  assert.equal(nav.adjust(1,rows,[],""),null);
  assert.equal(nav.move(1,rows).id,"mhz");
  assert.equal(nav.adjust(-1,rows,[{value:"60"},{value:"160"}],"60"),"160");
  assert.equal(nav.move(1,rows).id,"fw");
  nav.setPage("files"); assert.equal(nav.focus,0);
});
