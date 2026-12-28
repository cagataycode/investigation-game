import assert from 'node:assert/strict'
import {createCase,clock,advance,waitLabel,residents,targets,goal,evidence,act} from '../src/case.js'

function choose(s,p,i=0){
 assert.ok(p.choices[i],p.title)
 const result=act(s,p.choices[i].id)
 assert.ok(result,p.choices[i].id)
 return result
}
function follow(s){
 const {text,target}=goal(s)
 if(!target)assert.ok(waitLabel(s),text)
 const p=act(s,target?.id||'wait')
 assert.ok(p,text)
 if(p.kind==='talk'||p.kind==='clue')choose(s,p)
 return target?.id||'wait'
}

const s=createCase(),steps=[],phases=new Map()
assert.equal(clock(s),'Saturday · 16:30')
assert.equal(act(s,'mill'),null)
assert.equal(act(s,'turn:tally'),null)
assert.equal(act(s,'wait'),null)
assert.equal(act(s,'file:rook:type:yes'),null)
while(!s.flags.ritual){
 assert.ok(steps.length<30)
 phases.set(steps.filter(i=>i==='wait').length,structuredClone(s))
 steps.push(follow(s))
}
assert.deepEqual(steps,[
 'npc0','yard','tally','npc2','wait','npc2','bus','mill','carbon','bus',
 'npc1','bus','wait','npc12','shed','letter','wait','ritual'
])
assert.equal(act(s,'ritual'),null)
assert.equal(clock(s),'Sunday · 18:00')
assert.equal(goal(s).target.id,'report')
assert.equal(evidence(s).length,3)
for(const e of evidence(s)){
 const p=act(s,e.id)
 assert.equal(p.text,e.front)
 assert.equal(choose(s,p).text,e.back)
}
for(const state of phases.values()){
 const all=residents(state)
 assert.equal(all.length,22)
 assert.equal(new Set(all.map(r=>r.name)).size,22)
 for(const r of all){
  assert.ok(r.name&&r.job&&r.home&&r.hobby&&r.activity)
  for(const other of all){
   if(other.index!==r.index&&other.area===r.area)assert.ok(Math.hypot(r.x-other.x,r.z-other.z)>=1,r.name)
  }
  const copy={...structuredClone(state),area:r.area}
  const target=targets(copy).find(q=>q.id===r.id)
  assert.deepEqual([target.x,target.z],[r.x,r.z])
  assert.ok(Math.hypot(r.lookX-r.x,r.lookZ-r.z)>.1,r.name)
  const p=act(copy,r.id)
  assert.equal(p.index,r.index)
  assert.ok(p.text&&p.choices.length>=2)
  p.choices.forEach((c,i)=>assert.ok(choose(structuredClone(copy),p,i).text))
 }
}
for(const r of residents(s)){
 const moves=[...phases.values()].map(q=>residents(q)[r.index]).map(q=>[q.x,q.z].join(','))
 assert.ok(new Set(moves).size>1,r.name)
}
for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<2;k++){
 const copy=JSON.parse(JSON.stringify(s))
 const review=[i,j,k].reduce((p,n)=>choose(copy,p,n),act(copy,'report'))
 assert.equal(choose(copy,review,1).kind,'report')
 const result=choose(copy,review)
 assert.equal(result.code,i!==1?'wrong':j===2&&k===0?'silence':'echo')
 assert.deepEqual(result,copy.ending)
 assert.equal(goal(copy).target,null)
 assert.equal(act(copy,'bus'),null)
}

// Progress remains possible after taking the bus early, leaving a clue
// half-read, missing the explicit wait or entering an interview twice.
const wandering=createCase()
act(wandering,'bus')
assert.equal(goal(wandering).target.id,'bus')
act(wandering,'bus')
act(wandering,'tally')
assert.equal(evidence(wandering)[0].back,'')
advance(wandering,99999)
assert.ok(wandering.time<1080)
for(let i=0;i<50&&!wandering.flags.ritual;i++){
 const before=goal(wandering).target
 if(before?.kind==='npc')act(wandering,before.id)
 follow(wandering)
 advance(wandering,99999)
}
assert.ok(wandering.flags.ritual)
console.log('Case passed · 22 residents · 4 schedules · 18 reports · early travel and missed shifts')
