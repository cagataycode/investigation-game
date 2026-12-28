import {ui} from './ui.js'
import {world} from './world.js'
import {audio} from './audio.js'
import {createCase, act, goal, targets, waitLabel} from './case.js'

const {sin,cos,hypot,atan2,exp,min,max,PI}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
const angle=x=>atan2(sin(x),cos(x))
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const night=s=>s.time%1440>=1080
const spawn=()=>({x:-.86,z:13.6,yaw:.38,pitch:-.078})
const saveKey='drownedBell.case.1',optionsKey='drownedBell.settings.1'
function read(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function valid({s,player}={}){
 return s&&!s.ending&&['town','village'].includes(s.area)&&Array.isArray(s.log)&&s.flags&&
  s.time>=990&&s.time<=2640&&player&&['x','z','yaw','pitch'].every(k=>Number.isFinite(player[k]))
}
let warned=false
function store(key,obj){
 try{localStorage.setItem(key,JSON.stringify(obj))}
 catch{
  if(!warned)requestAnimationFrame(()=>view.toast('Browser storage unavailable. Keep this tab open to retain your progress.'))
  warned=true
 }
}
let saved=read(saveKey)
if(!saved||!valid(saved))saved=null
let settings={muted:false,sensitivity:1,quality:1,...read(optionsKey)}
if(![.6,.8,1].includes(settings.quality))settings.quality=1
if(!(settings.sensitivity>=.25&&settings.sensitivity<=2.5))settings.sensitivity=1
const view=ui(DATA, dispatch),canvas=view.canvas,sound=audio(DATA)
sound.mute(settings.muted)

let scene, mode='loading', s=createCase(), player=spawn(), flash=false, panel=null
let t=0, filmTime=0, fade=0, storm=0, danger=0, first=0, autosave=0, frozen=false
let focus=null, returning=null, bob=0, stride=0, fromBook=false
const keys=new Set(), locked=()=>document.pointerLockElement===canvas
let drag=null, intentional=false, capture=false, recapture=false
function save(){
 if(s.ending)return
 saved=structuredClone({s,player,flash})
 store(saveKey,saved)
 autosave=0
}
function show(next,response=null,dissolve=0){
 if(mode==='play')recapture=locked()
 mode=next
 panel=response
 keys.clear()
 drag=null
 filmTime=0
 fade=dissolve
 view.show(mode,{s,player,panel,saved:!!saved,settings})
 view.fade(fade)
 if(mode!=='play'&&locked()){
  intentional=true
  document.exitPointerLock()
 }
}
function resume(dissolve=0){
 if(focus){
  if(focus.pose&&!dissolve){
   const {x,z,yaw,pitch}=focus.pose
   returning={x:x-player.x,z:z-player.z,yaw:angle(yaw-focus.yaw),pitch:pitch+.095,mix:1}
  }
  player.yaw=focus.yaw
  player.pitch=-.095
  focus=null
 }
 fromBook=false
 show('play',null,dissolve)
 if(recapture)lock()
}
function pause(){
 if(mode!=='play')return
 save()
 show('pause')
}
function reset(){
 danger=storm=stride=bob=first=autosave=0
 focus=returning=null
 recapture=fromBook=false
 flash=false
 s=createCase()
 player=spawn()
}
function title(){
 reset()
 show('title',null,1)
}
function dispatch(action,value){
 sound.start()
 switch(action){
  case 'settings':
   if(settings.quality!==value.quality){resolution=value.quality;scene.resize(resolution);dirty=true}
   settings={...value}
   sound.mute(settings.muted)
   store(optionsKey,settings)
   break
  case 'begin':
   reset()
   first=14
   save()
   show('intro',null,1)
   sound.play('intro')
   break
  case 'continue':
   if(!saved)return
   reset()
   ;({s,player,flash}=structuredClone(saved))
   if(s.log.length===1)first=10
   resume(1)
   break
  case 'title':title();break
  case 'skip':if(mode==='intro')finishFilm();break
  case 'resume':resume();break
  case 'close':
   if(fromBook){
    fromBook=false
    show('book')
   }else resume()
   break
  case 'act':
   if(mode==='book'&&value!=='wait')fromBook=true
   perform(value)
   break
 }
}

function aim(q,p){
 const d=distance(q,p)
 const height=q.kind==='npc'?.37:q.kind==='body'?1.68:q.kind==='clue'?1.31:.68
 return {yaw:atan2(p.x-q.x,p.z-q.z),pitch:-atan2(height,d)}
}
function perform(id,q){
 const known=s.flags[id],wasNight=night(s)
 const response=act(s,id)
 if(!response)return
 const {kind}=response
 first=0
 if(q&&kind!=='travel'){
  returning=null
  focus={...aim(q,player),q,mix:0}
 }
 if(wasNight!==night(s))flash=night(s)
 if(kind==='travel'){
  player={x:1.87,z:s.area==='town'?-13:14,yaw:s.area==='town'?PI-.13:.14,pitch:-.06}
  sound.play('bus')
  show('travel',response,.7)
 }else if(kind==='ritual'){
  sound.play('ritual')
  show('ritual',response,1)
 }else if(kind==='ending'){
  sound.play('arrest')
  sound.play('bell')
  show('finale',response,1)
 }else{
  if(id==='wait'){
   sound.play(night(s)?'bell':'door',.56)
  }else if(q?.kind==='body'&&!known)sound.play('fright',.81)
  else if(kind==='clue')sound.play(q&&!known?'clue':'paper')
  else if(kind==='report')sound.play('paper',.55)
  show('panel',response,id==='wait'?1:0)
 }
 // Save the ritual only after it has played. The report stays open for revision on Continue.
 if(kind!=='ritual'&&kind!=='ending')save()
}

const lines=[
 [.2,2.05,'Sit tight a minute, Ward.'],
 [2.55,4.8,'Half the station’s down with the flu.'],
 [5.3,9.55,'I’m due at the inquest in York, so you’re alone till Monday.'],
 [10.5,16.25,'Now, three shops on Market Street have rung about a smell in the yard they share.'],
 [17,19.35,'Find out which building it’s coming from.'],
 [19.9,21.45,'Start with the grocer.']
]
const duration={intro:26,travel:2.35,ritual:14,finale:10}
function finishFilm(){
 if(!duration[mode])return
 if(mode==='intro')sound.stopIntro()
 if(mode==='finale'){
  sound.play('end')
  show('ending',s.ending,1)
 }else{
  resume(1)
  save()
 }
}
function film(dt){
 const old=filmTime
 filmTime+=dt
 const passed=time=>old<time&&filmTime>=time
 if(mode==='intro'){
  view.caption(lines.find(([a,b])=>filmTime>=a&&filmTime<b)?.[2]||'')
  for(const time of [23.2,23.72,24.24,24.76,25.28])if(passed(time))sound.step('wood')
  if(passed(25.5))sound.play('door')
 }else if(mode==='ritual'){
  view.caption(filmTime>1.3&&filmTime<9.5?panel.text:'')
  if(passed(9.5))sound.play('bell')
 }else if(mode==='finale'){
  if(passed(5)){storm=1;sound.play('thunder')}
  if(passed(8.6))sound.play('fright')
 }
 const left=duration[mode]-filmTime
 if(left<=0)finishFilm()
 else if(mode!=='finale'&&left<.45)fade=1-left/.45
}

function explore(dt){
 const key=code=>Number(keys.has(code))
 const x=key('KeyD')-key('KeyA'), z=key('KeyS')-key('KeyW')
 player.yaw=angle(player.yaw+(key('ArrowLeft')-key('ArrowRight'))*2.15*dt)
 player.pitch=clamp(player.pitch+(key('ArrowUp')-key('ArrowDown'))*1.52*dt,-1.46,1.42)
 const fast=keys.has('ShiftLeft')||keys.has('ShiftRight')
 const scale=(fast?5.15:2.77)*dt/max(1,hypot(x,z))
 const c=cos(player.yaw),a=sin(player.yaw)
 const d=scene.move(s,player,scale*(x*c+z*a),scale*(z*c-x*a))
 const old=Math.floor(stride)
 stride+=d/(fast?1.26:1.02)
 if(Math.floor(stride)>old)sound.step(s.area==='town'?'stone':'dirt')
 bob+=((d>.001?(fast?.049:.03)*sin(stride*2*PI):0)-bob)*(1-exp(-dt*20))

 let fear=0
 for(const q of targets(s)){
  if(q.kind!=='body'&&q.kind!=='ritual')continue
  const gap=distance(q,player)
  fear=max(fear,clamp((12-gap)/10,0,1)*(s.flags[q.id]?.23:1))
  if(s.flags[q.id]||q.kind==='ritual')continue
  const approaching='approach'+q.id,near='near'+q.id
  if(gap<4&&!s.flags[near]){
   s.flags[approaching]=s.flags[near]=true
   sound.play(q.index===0?'knock':'whisper',.68)
  }else if(gap<9&&!s.flags[approaching]){
   s.flags[approaching]=true
   sound.play(['whisper','thunder','knock'][q.index],.55)
   if(q.index===1)storm=.66
  }
 }
 danger+=(fear-danger)*(1-exp(-dt*2))
 first=max(0,first-dt)
 autosave+=dt
 if(autosave>=5)save()
 view.hud({s,player,target:scene.pick(s,player),guide:keys.has('KeyQ'),first:first>0,flash,locked:locked()})
}

// Preserve the player's feet while easing the view to the speaker or evidence.
function cameraPose(dt){
 if(returning&&mode==='play'){
  const {x,z,yaw,pitch}=returning
  const mix=returning.mix*=exp(-dt*12)
  if(mix<.005)returning=null
  return {x:player.x+x*mix,z:player.z+z*mix,yaw:player.yaw+yaw*mix,pitch:player.pitch+pitch*mix}
 }
 if(!focus||mode!=='panel')return player
 const npc=focus.q.kind==='npc'
 const mix=focus.mix+=(1-focus.mix)*(1-exp(-dt*9))
 const pose={...player}
 pose.yaw+=angle(focus.yaw-player.yaw)*mix
 pose.pitch+=((npc?-.22:focus.pitch)-player.pitch)*mix
 if(npc){
  const dolly=(distance(player,focus.q)-1.34)*mix
  scene.move(s,pose,-sin(focus.yaw)*dolly,-cos(focus.yaw)*dolly)
 }
 focus.pose=pose
 return pose
}

function turn(dx,dy){
 const gain=.00225*settings.sensitivity
 player.yaw=angle(player.yaw-dx*gain)
 player.pitch=clamp(player.pitch-dy*gain,-1.46,1.42)
}
function lock(){
 if(!canvas.requestPointerLock||locked()||mode!=='play')return
 try{
  // A fast Escape can arrive before Chrome delivers pointerlockchange.
  canvas.requestPointerLock()?.then(()=>{
   if(mode==='play'&&locked()){
    capture=true
    intentional=false
   }
  }).catch(()=>{})
 }catch{}
}
document.addEventListener('pointerlockchange',()=>{
 if(locked()){
  capture=true
  intentional=false
  drag=null
  if(mode!=='play'){intentional=true;document.exitPointerLock()}
 }else{
  if(capture&&!intentional)pause()
  intentional=capture=false
 }
})
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='play'||e.button!==0||locked())return
 drag={x:e.clientX,y:e.clientY}
 lock()
})
addEventListener('mousemove',e=>{
 if(mode!=='play')return
 if(locked())turn(e.movementX,e.movementY)
 else if(drag&&e.buttons&1){
  turn(e.clientX-drag.x,e.clientY-drag.y)
  drag={x:e.clientX,y:e.clientY}
 }
})
addEventListener('pointerup',()=>{drag=null})
addEventListener('pointerdown',()=>sound.start(),true)
addEventListener('blur',()=>{keys.clear();drag=null;pause()})
addEventListener('pagehide',()=>{if(mode==='play')save()})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('keydown',e=>{
 if(mode==='loading'||mode==='error'||e.ctrlKey||e.altKey||e.metaKey)return
 sound.start()
 if(view.key(e)){e.preventDefault();return}
 const code=e.code
 if(mode==='intro'&&(code==='Space'||code==='Escape')){
  e.preventDefault()
  finishFilm()
  return
 }
 if(mode!=='play')return
 if(code.startsWith('Arrow')||code==='Space'||code==='Tab')e.preventDefault()
 if(e.repeat)return
 keys.add(code)
 if(code==='Escape')pause()
 if(code==='KeyF'){flash=!flash;sound.play('torch')}
 if(code==='KeyJ'||code==='KeyM'){
  sound.play('paper')
  show('book')
 }
 if(code==='KeyT'){
  if(waitLabel(s))perform('wait')
  else view.toast(goal(s).text)
 }
 if(code==='KeyE'){
  const q=scene.pick(s,player)
  if(q)perform(q.id,q)
  else view.toast('Move closer and face the person or object. Hold Q for your lead.')
 }
})

let last=0,frames=0,sample=0,fps=0,resolution=settings.quality
function performanceCheck(elapsed){
 if(mode!=='play'||frozen||document.hidden){
  frames=sample=0
  return
 }
 sample+=elapsed
 frames++
 if(sample<2.4)return
 fps=frames/sample
 frames=sample=0
 let scale=resolution
 if(fps<26)scale=max(.48,resolution-(fps<15?.2:.1))
 else if(fps>51)scale=min(settings.quality,resolution+.1)
 if(Math.abs(scale-resolution)>.01){
  resolution=scale
  scene.resize(scale)
 }
}
function draw(now){
 const elapsed=max(0,(now-last)/1000)
 last=now
 performanceCheck(elapsed)
 const dt=frozen?0:min(.1,elapsed)
 const still=mode==='title'||mode==='pause'||mode==='book'||mode==='ending'
 if(!still)t+=dt
 fade=max(0,fade-dt*1.72)
 storm*=exp(-dt*7)
 // The briefing follows the voice track. Keep the silent camera sequences
 // on screen if the browser suspends rendering in a background tab.
 if(duration[mode])film(frozen?0:mode==='intro'?elapsed:min(.25,elapsed))
 else if(mode==='play')explore(dt)
 view.fade(fade)
 const camera=cameraPose(dt)
 const threat=mode==='finale'?1:mode==='ritual'?.66:danger
 sound.update(dt,{...camera,area:mode==='intro'?'station':s.area,night:Number(night(s)),danger:threat,
  mode:mode==='panel'?'play':mode==='ending'?'end':mode})
 if(!still||(dirty&&mode!=='title')){
  scene.render({s,player:camera,t,dt,mode,filmTime,flash,danger:threat,storm,
   talking:panel?.kind==='talk'?panel.index:null,bob:mode==='play'?bob:0})
  dirty=false
 }
 requestAnimationFrame(draw)
}
let dirty=true
addEventListener('resize',()=>{scene?.resize(resolution);dirty=true})

function debug(){
 return {
  get mode(){return mode}, get s(){return s}, get player(){return player},
  get panel(){return panel}, get flash(){return flash}, get settings(){return settings},
  get filmTime(){return filmTime}, get world(){return scene}, get goal(){return goal(s)},
  get targets(){return targets(s)}, get target(){return scene.pick(s,player)}, get fps(){return fps},
  tutorial(on){first=on?14:0}, skip:finishFilm,
  seek(seconds){filmTime=seconds;fade=0}, freeze(on){frozen=on;dirty=true},
  place(id){
   if(mode!=='play')throw Error('Place requires play mode')
   returning=null
   if(typeof id==='object'){Object.assign(player,id);return}
   const q=targets(s).find(q=>q.id===id)
   if(!q)throw Error('Target missing: '+id)
   for(const d of [1.73,1.3,2.1,1])for(let i=0;i<24;i++){
    const a=PI*(i/12-Math.sign(q.x)/2)
    const p={x:q.x+d*sin(a),z:q.z+d*cos(a)}
    if(scene.move(s,p,.0001,.0001)>.01)continue
    Object.assign(p,aim(q,p))
    if(scene.pick(s,p)?.id===id){player=p;return}
   }
   throw Error('Unreachable: '+id)
  }
 }
}
async function start(){
 try{
  scene=await world(canvas,DATA)
  scene.resize(resolution)
  // Compile the station before timing the recorded briefing.
  scene.render({s,player,t:0,dt:0,mode:'intro',filmTime:0})
  scene.render({s,player,t:0,dt:0,mode:'title'})
  dirty=false
  title()
  if(location.hash==='#test')window.game=debug()
  last=performance.now()
  requestAnimationFrame(draw)
 }catch(error){
  console.error(error)
  mode='error'
  view.show('error',{error:'Unable to open the 3D scene. Enable hardware acceleration and WebGL 2, then reload.'})
 }
}
start()
