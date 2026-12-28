import './case.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const url=new URL('../outputs/The Drowned Bell.html#test',import.meta.url)
// npm test -- --previews exports spoiler-free game views. --screenshots also captures the full case.
const capture=process.argv.includes('--screenshots')
const previews=process.argv.includes('--previews')
const files={title:'Title',market:'Blackmere',pub:'Golden Hare','village-night':'Fell Beck'}
const errors=[]
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:capture||previews?{width:1600,height:900}:{width:1280,height:720}})
 page.setDefaultTimeout(15000)
 page.on('pageerror',err=>errors.push(err.stack))
 page.on('console',msg=>{
  if(msg.type()==='error')errors.push(msg.text().slice(-800))
  if(msg.type()==='warning')console.warn(msg.text().slice(-500))
 })
 page.on('request',req=>{
  if(req.url().split('#')[0]!==url.href.split('#')[0]&&!/^(data|blob):/.test(req.url()))errors.push('External request '+req.url())
 })
 await page.context().setOffline(true)
 // Observe real playback and failed decodes without stubbing the sound engine.
 await page.addInitScript(()=>{
  window.sounds=[]
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   sounds.push({seconds:this.buffer.duration,loop:this.loop,state:this.context.state})
   return start.apply(this,args)
  }
  const decode=AudioContext.prototype.decodeAudioData
  AudioContext.prototype.decodeAudioData=function(...args){
   return decode.apply(this,args).catch(e=>{console.error(e.message);throw e})
  }
 })
 const key=k=>page.keyboard.press(k)
 const button=(action,value)=>page.locator('[data-action="'+action+'"]'+(value?'[data-value="'+value+'"]':''))
 const click=(action,value)=>button(action,value).click()
 const mode=async expected=>{
  await page.waitForFunction(m=>window.game?.mode===m||document.body?.dataset.mode==='error',expected,{timeout:40000})
  assert.equal(await page.evaluate(()=>game.mode),expected,errors.join('\n')||undefined)
  assert.equal(await page.getAttribute('body','data-mode'),expected)
 }
 const show=async text=>page.getByText(text,{exact:false}).first().waitFor()
 const frames=(n=2)=>page.evaluate(async n=>{
  while(n--)await new Promise(r=>requestAnimationFrame(r))
 },n)
 async function shot(name,pose){
  const preview=previews&&files[name]
  if(!capture&&!preview)return
  if(pose)await page.evaluate(p=>game.place(p),pose)
  await frames(4)
  await page.waitForTimeout(1100)
  await page.screenshot({path:preview?'outputs/'+preview+'.png':'work/review/'+name+'.png'})
 }
 async function film(name,time){
  if(!capture)return
  await page.waitForFunction(()=>game.filmTime>1)
  await page.evaluate(t=>{game.seek(t);game.freeze(true)},time)
  await shot(name)
  await page.evaluate(()=>game.freeze(false))
 }
 const flag=async name=>assert.ok(await page.evaluate(k=>game.s.flags[k],name),name)
 const close=async()=>{await key('Escape');await mode('play')}
 async function interact(id,kind){
  await mode('play')
  assert.equal(await page.evaluate(()=>game.goal.target?.id),id)
  assert.equal(await page.evaluate(id=>{game.place(id);return game.target?.id},id),id)
  await frames()
  await key('e')
  await mode(['travel','ritual'].includes(kind)?kind:'panel')
  assert.equal(await page.evaluate(()=>game.panel.kind),kind)
 }
 async function talk(id,lead){
  await interact(id,'talk')
  if(id==='npc0')await shot('interview')
  await key('1')
  await flag(lead)
  await close()
 }
 async function inspect(site,id){
  await interact(site,'note')
  await shot(site)
  await key('e')
  await interact(id,'clue')
  await flag(id)
  await shot(id)
  await key('e')
  await flag(id+'Back')
  assert.ok(await page.evaluate(()=>game.panel.text===game.panel.back))
  await close()
 }
 async function wait(time,book=false){
  if(book){
   await key('j')
   await mode('book')
   await click('act','wait')
  }else await key('t')
  await mode('panel')
  assert.equal(await page.evaluate(()=>game.s.time),time)
  await close()
 }
 async function travel(destination){
  await interact('bus','travel')
  await mode('play')
  assert.equal(await page.evaluate(()=>game.s.area),destination)
 }

 await page.goto(url.href)
 await mode('title')
 await shot('title')
 await click('controls')
 await click('back')
 await click('options')
 await click('muted')
 await page.selectOption('#quality','0.8')
 await page.locator('#sensitivity').press('ArrowRight')
 const options=await page.evaluate(()=>game.settings)
 assert.ok(options.muted&&options.quality===.8&&options.sensitivity>1)
 await click('muted')
 await page.selectOption('#quality','1')
 await click('back')
 await click('begin')
 await mode('intro')
 await page.waitForFunction(()=>sounds.some(s=>!s.loop&&s.seconds>21&&s.state==='running'))
 await page.locator('#caption').waitFor({state:'visible'})
 await film('station',3)
 await key('Space')
 await mode('play')
 await page.evaluate(()=>game.tutorial(false))
 await frames(5)
 const perf=await page.evaluate(async()=>{
  const canvas=document.querySelector('#scene'),gl=canvas.getContext('webgl2')
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  const start=performance.now()
  let n=0
  do{
   await new Promise(r=>requestAnimationFrame(r))
   n++
  }while(performance.now()-start<2000)
  return [canvas.width,canvas.height,(n*1000/(performance.now()-start)).toFixed(1),ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]
 })
 console.log('Town · canvas %dx%d · %s FPS · %s',...perf)
 await shot('spawn')
 await shot('market',{x:1.55,z:13,yaw:.29,pitch:.055})
 await shot('grocer',{x:.5,z:11,yaw:.54,pitch:.06})
 await page.evaluate(()=>game.place({x:0,z:13,yaw:0,pitch:0}))
 await page.keyboard.down('w')
 await page.waitForFunction(()=>game.player.z<12.5)
 await page.keyboard.up('w')
 await page.keyboard.down('ArrowLeft')
 await page.waitForFunction(()=>game.player.yaw>.05)
 await page.keyboard.up('ArrowLeft')
 // Run into the north fence. Large steps must not tunnel through it.
 const z=await page.evaluate(()=>{
  const p={x:0,z:0}
  game.world.move(game.s,p,0,-40)
  return p.z
 })
 assert.ok(z< -20&&z> -24.4,'North fence collision, z='+z)
 await page.keyboard.down('q')
 await show(/Ask Silas Bell/i)
 await page.keyboard.up('q')
 await key('f')
 assert.equal(await page.evaluate(()=>game.flash),true)
 await key('Escape')
 await mode('pause')
 await key('Escape')
 await mode('play')
 await key('f')
 await talk('npc0','bell')
 await inspect('yard','tally')
 await key('j')
 await mode('book')
 for(const tab of ['People','Map','Log','Evidence']){
  await click('page',tab)
  if(tab==='People'){
   assert.equal(await button('person').count(),22)
   await click('person','npc0')
   await show('Grows prize leeks')
  }
  await shot('book-'+tab)
 }
 await click('act','tally')
 await mode('panel')
 assert.equal(await page.evaluate(()=>game.panel.id),'tally')
 await key('Escape')
 await mode('book')
 await close()
 await talk('npc2','refused')
 await wait(1080,true)
 await shot('pub',{x:-.5,z:9,yaw:-.58,pitch:.08})
 await talk('npc2','tom')
 await travel('village')
 await shot('village-night',{x:.54,z:8,yaw:.16,pitch:.085})
 await inspect('mill','carbon')
 await travel('town')
 await talk('npc1','whist')
 await travel('village')
 await wait(1920)
 await shot('village-day',{x:.54,z:8,yaw:.16,pitch:.085})
 await shot('mill-lane',{x:1.45,z:6,yaw:.72,pitch:.085})
 await talk('npc12','ada')
 await inspect('shed','letter')
 await wait(2520)
 await interact('ritual','ritual')
 await film('ritual',8)
 await mode('play')
 await flag('ritual')
 await interact('report','report')
 for(const k of ['2','3','1'])await key(k)
 await shot('report')
 await click('act','report')
 for(const k of ['2','3','1','1'])await key(k)
 await mode('finale')
 await film('finale',7.9)
 await mode('ending')
 assert.equal(await page.evaluate(()=>game.s.ending.code),'silence')
 await shot('ending')
 assert.ok(await page.evaluate(()=>sounds.some(s=>s.loop&&s.state==='running')))
 await click('title')
 await mode('title')
 await page.reload()
 await mode('title')
 assert.equal(await page.evaluate(()=>game.settings.sensitivity),options.sensitivity)
 await click('continue')
 await mode('play')
 await flag('ritual')
 assert.equal(await page.evaluate(()=>game.goal.target.id),'report')
 await key('Escape')
 await click('title')
 await click('begin')
 await click('new')
 await mode('intro')
 // On the second start let the whole briefing play, including the walk to the door.
 await mode('play')
 await page.locator('#hud').waitFor({state:'attached'})
 const spawn=await page.evaluate(()=>game.player.z)
 await page.keyboard.down('w')
 await page.waitForFunction(z=>game.player.z<z-.2,spawn)
 await page.keyboard.up('w')
 assert.deepEqual(await page.evaluate(()=>game.s.flags),{})
 assert.equal(await page.evaluate(()=>game.s.time),990)
 assert.deepEqual(errors,[])
 console.log('Offline Chrome passed · settings, sound, movement, investigation, report, save, restart')
}catch(error){
 if(errors.length)console.error(errors.join('\n'))
 throw error
}finally{
 await browser.close()
}
