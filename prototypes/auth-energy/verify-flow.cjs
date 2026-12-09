const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={EnergyBeamShader:''};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'renderer.js'),'utf8'),context);
const state=context.EnergyField.flowState;
let checks=0;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);
for(const panel of [[.5,.47,.24,.28],[.5,.48,.45,.31]]){
  const initial=state(0,panel),{incoming,period,lap,gap,routeEnd}=initial;
  near(gap,.2);near(period,lap+gap+incoming);
  near(routeEnd,.5);near(2*routeEnd,1);near(lap*.098,.5);checks++;
  assert.equal(initial.stage,'incoming');near(initial.uniforms[0],1);near(initial.uniforms[2],0);checks++;
  for(let round=0;round<3;round++){
    const arrival=incoming+round*period;
    const orbit=state(arrival+lap-.01,panel);
    assert.equal(orbit.stage,'orbit');assert.equal(orbit.cycle,round+1);assert.ok(orbit.uniforms[1]>.49&&orbit.uniforms[1]<.5);checks++;
    const rest=state(arrival+lap+gap/2,panel);
    assert.equal(rest.stage,'pause');near(rest.uniforms[0],1);checks++;
    const launch=state(arrival+lap+gap+1e-7,panel);
    assert.equal(launch.stage,'replenish');near(launch.uniforms[0],1);near(launch.uniforms[1],.5+gap*.098);checks++;
    const halfway=state(arrival+lap+gap+incoming/2,panel);
    assert.equal(halfway.stage,'replenish');near(halfway.uniforms[0],.5);
    for(const lead of halfway.sources)near(lead*halfway.uniforms[0],lead/2);checks++;
    const before=state(arrival+period-1e-7,panel),after=state(arrival+period+1e-7,panel);
    assert.ok(before.uniforms[1]>.5&&before.uniforms[1]<1);assert.equal(after.stage,'orbit');assert.equal(after.cycle,round+2);
    near(before.uniforms[0],after.uniforms[0]);near(after.uniforms[1],0);checks++;
  }
}
// Responsive/form geometry changes must not interrupt the loop or reset its timing.
const narrow=state(30,[.5,.5,.45,.35]),wide=state(30,[.5,.47,.2,.26]);
assert.equal(narrow.stage,wide.stage);assert.equal(narrow.cycle,wide.cycle);
narrow.uniforms.forEach((value,index)=>near(value,wide.uniforms[index]));checks++;
console.log(`PASS ${checks} flow timeline checks: repeated launches, complete laps, source continuity, responsive timing`);
