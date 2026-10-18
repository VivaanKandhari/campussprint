const assert=require('node:assert/strict');
const {plan,calendar}=require('./dist/planner.js');
const settings={start:'2026-10-14',weekday:2,weekend:3,time:'18:00'};
const task=(id,due,hours,priority=1)=>({id,title:'Assignment '+id,course:'TEST',due,hours,priority,done:false});
let p=plan([task('later','2026-10-20',3),task('urgent','2026-10-14',2)],settings);
assert.equal(p.days[0].blocks[0].id,'urgent');
assert.equal(p.results.find(t=>t.id==='urgent').remaining,30); // 5-min gap means 2h work won't fit into 2h availability.
for(const d of p.days){assert.ok(d.used<=d.capacity);for(let i=1;i<d.blocks.length;i++)assert.ok(d.blocks[i].start>=d.blocks[i-1].start+d.blocks[i-1].minutes+5);for(const b of d.blocks){assert.ok(b.date<=p.results.find(t=>t.id===b.id).due);assert.ok(b.start+b.minutes<=1440);}}
assert.equal(plan([task('past','2026-10-13',2)],settings).results[0].remaining,120);
assert.equal(plan([{...task('done','2026-10-15',2),done:true}],settings).results.length,0);
assert.equal(plan([task('zero','2026-10-18',2)],{...settings,weekday:0,weekend:0}).results[0].scheduled,0);
p=plan([task('low','2026-10-14',1),task('high','2026-10-14',1,2)],settings);assert.equal(p.days[0].blocks[0].id,'high');
p=plan([task('late-night','2026-10-14',3)],{...settings,time:'23:30',weekday:8});assert.equal(p.results[0].scheduled,30);
p=plan([task('ics','2026-10-14',1)],settings);const ics=calendar(p);assert.match(ics,/DTSTART:20261014T100000Z/);assert.match(ics,/DTEND:20261014T110000Z/);
assert.equal(plan([task('distant','2026-12-01',200)],settings).days.length,14);
console.log('PASS: urgency, priority, gaps, capacity, past deadlines, completed tasks, zero availability, midnight limits, HK calendar timezone, 14-day horizon.');
