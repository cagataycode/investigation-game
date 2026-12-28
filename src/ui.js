import {clock, goal, waitLabel, evidence, residents, targets} from './case.js'

const byId=id=>document.getElementById(id)
const places={town:'Blackmere',village:'Fell Beck'}
const safe=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const keycap=text=>'<kbd>'+text+'</kbd>'
const button=(action,label,value='',attrs='')=>`<button data-action="${action}" data-value="${safe(value)}" ${attrs}>${label}</button>`
const menu=(...items)=>'<nav class="menu">'+items.join('')+'</nav>'
const mark=`<svg class="mark" viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 <g stroke-width="1.45">
 <path d="M56 19c-10-12 18-12 8 0M51 19h18v4H51zM55 23C36 29 47 45 30 55h60C73 45 84 29 65 23M35 51h50M42 37h36M41 40h38"/>
 <path d="M60 26c-9 4-9 9-9 9m-2 7-4 7m13-7-1 7M65 26l5 8M29 56q-5 4 2 4h58q7 0 2-4M55 61a5 5 0 0 0 10 0"/>
 <path d="M7 64c19-4 23 7 42 3m22 0c19 4 23-7 42-3M20 71c15-5 28 8 41 1s23 4 39-2M32 77q11-3 22 1t30-1M53 84h14"/>
 </g>
 <path d="M31 39a29 29 0 0 1 17-22m24 0a29 29 0 0 1 17 22M60 1v6M37 9l4 5M21 25l6 3M17 43h8M83 9l-4 5M99 25l-6 3M103 43h-8"/>
 </svg>`
const title=`<h1 aria-label="The Drowned Bell">
 <svg viewBox="0 0 620 280" aria-hidden="true">
 <defs><linearGradient id="foil" x2="0" y2="100%"><stop stop-color="#fff8e6"/><stop offset=".68" stop-color="#efe4cd"/><stop offset="1" stop-color="#cebc9b"/></linearGradient></defs>
 <g text-anchor="middle" fill="url(#foil)">
 <text x="317" y="28" font-size="32" letter-spacing="14">THE</text>
 <text x="310" y="133" font-size="122" textLength="605" lengthAdjust="spacingAndGlyphs">DROWNED</text>
 <text x="317" y="267" font-size="155" letter-spacing="14" textLength="421" lengthAdjust="spacingAndGlyphs">BELL</text>
 </g></svg></h1>`
const audioButton=muted=>button('muted',`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
 <path d="M2 9h4l6-5v16l-6-5H2z${muted?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14'}"/></svg>Sound ${muted?'off':'on'}`,'','class="audio"')
const back=button('back',keycap('Esc')+'Back','','class="return"')
const controls=[
 ['Walk','W A S D'],['Walk faster','Hold Shift'],['Look around','Click for mouse look · Drag or arrows'],
 ['Speak or examine','E'],['Choose a reply','Number keys'],['Torch','F'],
 ['Follow current lead','Hold Q'],['Map and casebook','M or J'],['Wait when available','T'],['Close or pause','Esc']
]
function options({muted,quality,sensitivity}){
 return `<div class="centre">${mark}<h2>Options</h2><section class="settings">
 <label>Sound ${button('muted',muted?'Off':'On','','aria-pressed="'+!muted+'"')}</label>
 <label>Mouse sensitivity <span><input id="sensitivity" type="range" min=".25" max="2.5" value="${sensitivity}" step=".05"><output>${Number(sensitivity).toFixed(2)}×</output></span></label>
 <label>Picture quality<select id="quality">${[[1,'High'],[.8,'Balanced'],[.6,'Low']].map(([n,label])=>`<option value="${n}" ${n===quality?'selected':''}>${label}</option>`).join('')}</select></label>
 </section>${back}</div>`
}
function weather(DATA){
 const css=document.documentElement.style
 for(const [name,file] of [['village','title.png'],['paper','ic_paper.jpg'],['copper','ic_copper.jpg']]){
  css.setProperty('--'+name,'url('+DATA[file]+')')
 }
 const grain=document.createElement('canvas')
 grain.width=grain.height=180
 const pen=grain.getContext('2d')
 const image=pen.createImageData(180,180)
 for(let i=0;i<image.data.length;i+=4){
  const tone=Math.random()*255
  image.data.set([tone,tone,tone,255],i)
 }
 pen.putImageData(image,0,0)
 css.setProperty('--grain','url('+grain.toDataURL()+')')
 const rain=byId('rain'),ctx=rain.getContext('2d')
 const drops=Array.from({length:290},()=>[Math.random(),Math.random(),Math.random()])
 let frame
 function fall(t){
  if(rain.width!==innerWidth||rain.height!==innerHeight){rain.width=innerWidth;rain.height=innerHeight}
  ctx.clearRect(0,0,rain.width,rain.height)
  ctx.strokeStyle='#cfdee8'
  for(const [x,y,s] of drops){
   const h=((y+t*(s+.4)*.00057)%1)*(rain.height+32),w=((x+1-h*.15/rain.width)%1)*rain.width
   const l=7+s*s*22
   ctx.globalAlpha=.034+s*.085
   ctx.beginPath();ctx.moveTo(w,h);ctx.lineTo(w+.15*l,h-l);ctx.stroke()
  }
  frame=requestAnimationFrame(fall)
 }
 return active=>{
  byId('art').hidden=!active
  cancelAnimationFrame(frame)
  if(active&&!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(fall)
 }
}

// Coordinates follow the same east and south axes as the playable streets, in metres.
const buildings={
 town:[[-12,-17.5,6.5,7.5,'Drapers'],[-10,-10,4.5,7.5,'Bakery'],[-10,2.5,4.5,11,'Bell & Son'],[-12,13.5,6.5,8.5,'Books'],
 [5.5,-17,6,7.5,'Post Office'],[5.5,-9.5,6,7.5,'Chemist'],[5.5,-2,6,10,'Golden Hare'],[5.5,10,6,12,'Police'],
 [-19,-10,9,4,''],[-19,6,9,6,'']],
 village:[[-4,-23,8,6,'Chapel'],[-13,-14,6,7,''],[7,-14,6,7,''],[-11,-5,5,6,'Mill'],[-12,10,5,8,''],[6,.5,6,8,''],[6,10,6,7,'']]
}
function streetMap(s,player,people,point){
 const town=s.area==='town'
 const bus=targets(s).find(t=>t.id==='bus')
 const label=(x,z,name)=>`<text x="${x}" y="${z}" dominant-baseline="middle">${name}</text>`
 const dot=(p,r,fill)=>`<circle cx="${p.x}" cy="${p.z}" r="${r}" fill="${fill}" stroke="#f8eaca" stroke-width=".15"><title>${safe(p.name||p.label)}</title></circle>`
 const here=point?.area===s.area
 return `<svg class="map" viewBox="-25 -25 50 50" role="img" aria-label="Street map of ${places[s.area]}">
 <defs><pattern id="lines" width=".6" height=".6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
 <path d="M0 0V.6" stroke="#846747" stroke-width=".12"/></pattern></defs>
 <g font-family="Baskerville,serif" font-size="1.52" fill="#402c19" text-anchor="middle">
 <path d="${town?'M-4 -24V-3H-19V3H-4V23M4 -24V23':'M-4 -16V1H-11V7H-4V20M4 -16V-6H17V0H4V20'}" fill="none" stroke="#76634a" stroke-width=".14" stroke-dasharray=".65 .35"/>
 ${buildings[s.area].map(([x,z,w,d,name])=>`<rect x="${x}" y="${z}" width="${w}" height="${d}" fill="url(#lines)" stroke="#624e38" stroke-width=".17"/>${name?label(x+(x<0?-3.8:w+5.25),z+d/2,name):''}`).join('')}
 ${town?label(-13,4.35,'Tradesmen’s Yard'):label(14,2,'Apple shed')+label(-10,8.35,'Loading bay')}
 ${label(20,-21,'N')}<path fill="currentColor" d="M20 -20l-1.1 4L20 -17l1.1 1z"/>
 ${people.filter(p=>p.area===s.area).map(p=>dot(p,.44,'#53402b')).join('')}
 ${dot(bus,.96,'#342c21')}<text font-size="1.27" x="${bus.x}" y="${bus.z+.43}" fill="#f3e7c8">B</text>
 <g transform="translate(${player.x} ${player.z}) rotate(${-player.yaw*180/Math.PI})"><path d="M0 -1.7L1.13 1.1 0 .65 -1.13 1.1Z" stroke="#fff1d2" stroke-width=".16" fill="#13434d"/></g>
 ${here?`<circle cx="${point.x}" cy="${point.z}" r="1.55" stroke="#933928" stroke-width=".3" fill="none"/>${dot(point,.64,'#933928')}`:''}
 </g></svg>`
}

const pages=['Map','People','Evidence','Log']
function notebook(s,player,page,selected){
 const people=residents(s),lead=goal(s),wait=waitLabel(s)
 const person=page==='People'&&people.find(r=>r.id===selected)
 const tab=page==='Map'?'Duty notes':page
 const items=evidence(s)
 const point=person||lead.target
 const marker=point?.area===s.area?point:null
 const entry=({time,title,text})=>`<article><small>${clock({time})}</small><b>${safe(title)}</b><p>${safe(text)}</p></article>`
 let entries=''
 if(page==='People'){
  for(const area of [s.area,s.area==='town'?'village':'town']){
   entries+='<small>'+places[area]+'</small>'
   for(const p of people.filter(r=>r.area===area)){
    entries+=button('person',`<b>${p.name} · ${p.job}</b><p>${p.activity}</p>${p===person?`<p>Home · ${p.home}<br>${p.hobby}</p>`:''}`,p.id,'aria-pressed="'+(p===person)+'"')
   }
  }
 }else if(page==='Evidence'){
  entries=items.map(i=>button('act',`<small>Exhibit 0${i.index+1} · Examine</small><b>${i.title}</b><p>${safe(i.front)}</p><p><i>${safe(i.back||'Reverse unseen')}</i></p>`,i.id)).join('')||'<p>No exhibits collected.</p>'
 }else{
  entries=s.log.slice(page==='Map'?-2:0).reverse().map(entry).join('')
 }
 return `<section class="book"><nav class="tabs">${pages.map(p=>button('page',p,p,'aria-pressed="'+(page===p)+'"')).join('')}</nav>
 <div class="binding"><section class="leaf sheet"><h3>${places[s.area]} <small>${clock(s)}</small></h3>
 ${streetMap(s,player,people,point)}
 <div class="legend"><span>▲ You</span><span>B &nbsp;Bus</span><span>• Locals</span><span>${marker?'◎ '+safe(marker.name||marker.label):person?places[person.area]:''}</span></div>
 </section><section class="leaf sheet"><h3>${tab} <small>PC Ward</small></h3>
 <div class="entries" tabindex="0">${entries}</div>
 <div class="lead"><small>Current lead</small><p>${lead.text}</p>${wait?button('act',keycap('T')+wait,'wait'):''}</div></section></div>
 <footer><small>Blackmere Police &nbsp; · &nbsp; 1936</small>${button('close',keycap('Esc')+'Close casebook')}</footer></section>`
}

function exhibit(panel){
 const {id,title,front,back}=panel
 // A damaged key on the relief office machine prints a little above the line.
 function face(text,reverse){
  if(id==='tally'){
   const [stamp,...rows]=text.split('\n')
   return '<strong>'+safe(stamp)+'</strong><div>'+safe(rows.join('\n'))+'</div>'
  }
  if(reverse)return '<div>'+safe(text)+'</div>'
  const lines=text.split('\n')
  const note=lines.pop()
  const typed=safe(lines.join('\n')).replace(/[kK]/g,'<sup>$&</sup>')
  return '<div>'+typed+'<em>'+safe(note)+'</em></div>'
 }
 return `<div class="exhibit"><small>Exhibit 0${panel.index+1} &nbsp; · &nbsp; <span id="side">${panel.subtitle}</span></small><h2>${title}</h2>
 <div class="turntable"><div class="object ${id}">
 <div class="face sheet">${face(front,false)}</div>
 <div class="face sheet" aria-hidden="true">${face(back,true)}</div>
 </div></div><nav><button data-action="act" id="flip"></button>${button('close',keycap('Esc')+'Put away')}</nav></div>`
}
function interview({kind,subtitle,title,text,choices}){
 const replies=choices.map(({id,label},i)=>button('act',keycap(i+1)+safe(label),id)).join('')
 const leave=button('close',keycap('Esc')+(kind==='talk'?'Leave':'Put away'))
 const actions='<nav class="choices">'+replies+leave+'</nav>'
 if(kind==='report')return `<section class="centre sheet report"><small>Blackmere Police &nbsp; · &nbsp; ${subtitle}</small><h2>${title}</h2><p>${safe(text)}</p>${actions}</section>`
 const observation=kind==='note'
 return `<section class="dialogue ${observation?'observation':''}"><div><small>${safe(subtitle)}</small><h3>${safe(title)}</h3><p>${safe(text)}</p></div>
 ${observation?button('close',keycap('E')+'Continue'):actions}</section>`
}

const hudLayout=`<section id="hud">
 <header><div><span id="location"></span><small id="clock"></small></div>
 <small>${keycap('Esc')}Pause</small></header>
 <div id="lead" hidden></div><div id="dot"></div><div id="prompt"></div>
 <div id="guide" hidden><span id="direction"><svg viewBox="0 0 32 32"><path d="M16 2L27 29 16 22 5 29Z" stroke="currentColor" fill="#14110c80"/><path d="M16 2V22L5 29Z" fill="currentColor"/></svg></span><span id="distance"></span></div>
 <footer><small>${keycap('J')}Casebook</small><div><div id="torch" hidden>${keycap('F')}Torch on</div><small>${keycap('Q')}Hold for lead</small><div id="wait"></div></div></footer>
 <div id="tutorial"><span>${keycap('WASD')}Walk</span><span id="mouse"></span><span>${keycap('E')}Interact</span><span>${keycap('F')}Torch</span></div></section>`
// Aim down the street before turning through a narrow opening. Reverse the
// route on the way out so the arrow never sends Ward through the shop wall.
function direction(area,player,to){
 const lane=p=>{
  if(area==='town')return p.x < -5.3&&Math.abs(p.z)<6.5 ? {x:-2.5,z:0,name:'Yard arch'} : null
  if(p.x < -4.1&&p.z>=0&&p.z<8)return {x:-2.2,z:3.6,name:'Mill lane'}
  if(p.x > 4.2&&p.z>=-6.5&&p.z<=1.2)return {x:2.2,z:-3,name:'East lane'}
  return null
 }
 const from=lane(player),into=lane(to)
 if(from?.name===into?.name)return to
 if(from)return from
 if(into&&(Math.abs(into.z-player.z)>1.2||Math.abs(into.x-player.x)>1.6))return into
 return to
}
function hud({s,player,target,guide,flash,first,locked}){
 const write=(id,value)=>{const el=byId(id);if(el.textContent!==value)el.textContent=value}
 const change=(id,key,html)=>{
  const el=byId(id)
  if(el.dataset.key===key)return
  el.dataset.key=key
  el.innerHTML=html
 }
 const hide=(id,hidden)=>{const el=byId(id);if(el.hidden!==hidden)el.hidden=hidden}
 write('location',places[s.area])
 write('clock',clock(s))
 hide('tutorial',!first)
 write('mouse',locked?'Mouse to look':'Click to look · Or use arrows')
 hide('torch',!flash)
 const wait=waitLabel(s)
 change('wait',wait||'',wait?keycap('T')+wait:'')
 const q=target
 const verb={npc:'Speak to ',clue:'Examine ',body:'Inspect '}
 change('prompt',q?.id||'',q?keycap('E')+(verb[q.kind]||'')+safe(q.label)+(q.kind==='npc'?'<small>'+safe(q.job)+'</small>':''):'')
 hide('lead',!guide&&!first)
 hide('guide',!guide)
 if(!guide&&!first)return
 const lead=goal(s)
 write('lead',lead.text)
 if(!guide)return
 const to=lead.target
 hide('direction',!to)
 if(!to){write('distance',wait?'T · '+wait:'');return}
 const next=direction(s.area,player,to)
 const dx=next.x-player.x,dz=next.z-player.z
 byId('direction').style.transform='rotate('+(Math.atan2(dx,-dz)+player.yaw)+'rad)'
 write('distance',(next===to?to.label:next.name)+' · '+Math.round(Math.hypot(dx,dz))+' m')
}

export function ui(DATA,dispatch){
 const canvas=byId('scene'),root=byId('ui'),film=byId('caption')
 const rain=weather(DATA)
 let mode,context={},settings={muted:false,sensitivity:1,quality:1}
 let submenu='',page='Map',selected='',timer,focused
 const find=action=>root.querySelector('[data-action="'+action+'"]')
 const submenus=button('options','Options')+button('controls','Controls')
 function highlight(item){
  if(!item||!item.closest('.menu'))return
  root.querySelector('.menu .active')?.classList.remove('active')
  item.classList.add('active')
  focused=item
 }
 function markup(){
  const {s,player,panel,saved,error}=context
  if(submenu==='options')return options(settings)
  if(submenu==='controls')return `<section class="centre"><h2>Controls</h2><div class="settings">
   ${controls.map(([a,b])=>`<div class="control">${a}<b>${b}</b></div>`).join('')}</div>${back}</section>`
  if(submenu==='confirm')return `<section class="centre">${mark}<h2>Start again?</h2><p>This replaces your saved investigation.</p>${menu(button('back','Keep current case'),button('new','Begin again'))}</section>`
  switch(mode){
   case 'loading':return '<section class="centre loading">'+mark+'<span class="caps">Opening the case</span></section>'
   case 'error':return '<section class="centre">'+mark+'<p>'+safe(error)+'</p>'+button('reload','Reload')+'</section>'
   case 'title':return `<section class="title">${mark}${title}<div class="date caps">Yorkshire &nbsp;·&nbsp; 1936</div>
    ${menu(saved?button('continue','Continue'):'',button('begin','Begin investigation'),submenus)}</section>
    <div class="warning">Contains graphic violence</div>${audioButton(settings.muted)}`
   case 'pause':return `<section class="centre">${mark}<small class="rubric">${clock(s)}</small><h2>Paused</h2>
    ${menu(button('resume','Resume'),submenus,button('title','Main menu'))}<p class="note">Progress saves automatically in this browser.</p></section>`
   case 'book':return notebook(s,player,page,selected)
   case 'play':return hudLayout
   case 'panel':return panel.kind==='clue'?exhibit(panel):interview(panel)
   case 'intro':return '<div class="film"></div>'+button('skip',keycap('Space')+'Skip','','class="skip caps"')
   case 'ritual':case 'finale':return '<div class="film"></div>'
   case 'travel':return `<section class="centre"><small class="rubric">Motor bus</small><h2>${panel.text}</h2><p>${panel.subtitle}</p></section>`
   case 'ending':return `<section class="centre">${mark}<small class="rubric">${panel.subtitle}</small>
    <h2>${panel.title}</h2><p>${panel.text}</p>${menu(button('title','Main menu'))}
    <p class="note">Continue reopens the case before you filed your report.</p></section>`
  }
 }
 function render(){
  const dim=!!submenu||['clue','report'].includes(context.panel?.kind)
  root.classList.toggle('scrim',dim)
  root.innerHTML=markup()
  root.scrollTop=0
  focused=null
  highlight(root.querySelector('.menu button'))
 }
 function caption(value){
  if(film.textContent!==value)film.innerHTML=value?'<span>'+safe(value)+'</span>':''
 }
 function show(next,data={}){
  const flip=next==='panel'&&data.panel?.kind==='clue'&&mode==='panel'&&data.panel.id===context.panel?.id
  if(next==='book'&&context.panel?.kind!=='clue'){page='Map';selected=''}
  context=data
  if(data.settings)settings={...data.settings}
  mode=next
  document.body.dataset.mode=mode
  submenu=''
  rain(mode==='title')
  caption('')
  byId('toast').textContent=''
  if(!flip)render()
  if(mode==='panel'&&data.panel.kind==='clue'){
   const reverse=data.panel.subtitle==='Reverse'
   root.querySelector('.object').classList.toggle('reverse',reverse)
   root.querySelectorAll('.face').forEach((el,i)=>el.setAttribute('aria-hidden',i!==Number(reverse)))
   byId('side').textContent=data.panel.subtitle
   const choice=data.panel.choices[0]
   byId('flip').dataset.value=choice.id
   byId('flip').innerHTML=keycap('E')+choice.label
  }
 }
 function adjust(key,value){
  settings={...settings,[key]:value}
  dispatch('settings',settings)
 }
 root.addEventListener('input',e=>{
  if(e.target.id==='sensitivity'){
   adjust('sensitivity',Number(e.target.value))
   root.querySelector('output').textContent=settings.sensitivity.toFixed(2)+'×'
  }
  if(e.target.id==='quality')adjust('quality',Number(e.target.value))
 })
 root.addEventListener('click',event=>{
  const item=event.target.closest('button')
  if(!item)return
  const {action,value}=item.dataset
  switch(action){
   case 'controls':case 'options':submenu=action;render();break
   case 'back':submenu='';render();break
   case 'begin':
    if(context.saved){submenu='confirm';render()}
    else dispatch('begin')
    break
   case 'new':dispatch('begin');break
   case 'reload':location.reload();break
   case 'muted':
    adjust('muted',!settings.muted)
    if(submenu){
     item.textContent=settings.muted?'Off':'On'
     item.setAttribute('aria-pressed',!settings.muted)
    }else item.outerHTML=audioButton(settings.muted)
    find('muted').focus()
    break
   case 'page':
    page=value
    render()
    root.querySelector('.tabs [aria-pressed=true]').focus()
    break
   case 'person':{
    const offset=root.querySelector('.entries').scrollTop
    selected=value===selected?'':value
    render()
    root.querySelector('.entries').scrollTop=offset
    root.querySelector('[data-value="'+value+'"]').focus()
    break
   }
   default:dispatch(action,value)
  }
 })
 root.addEventListener('focusin',event=>highlight(event.target))
 root.addEventListener('pointerover',event=>highlight(event.target.closest('button')))
 function key(event){
  const {code,repeat}=event
  if(['play','loading','error','intro','ritual','finale','travel'].includes(mode))return false
  if(code==='Escape'){
   if(!repeat){
    if(submenu)find('back').click()
    else if(mode==='pause')dispatch('resume')
    else if(['book','panel'].includes(mode))dispatch('close')
   }
   return true
  }
  if(mode==='panel'){
   if(/^Digit[1-9]$/.test(code)){
    if(!repeat)root.querySelectorAll('[data-action=act]')[Number(code.at(-1))-1]?.click()
    return true
   }
   if(code==='KeyE'&&['note','clue'].includes(context.panel.kind)){
    if(!repeat)root.querySelector('button').click()
    return true
   }
  }
  if(mode==='book'){
   if(['KeyJ','KeyM'].includes(code)){if(!repeat)dispatch('close');return true}
   if(code==='KeyT'){
    if(!repeat)root.querySelector('[data-value=wait]')?.click()
    return true
   }
   if(['ArrowRight','ArrowLeft'].includes(code)){
    const index=(pages.indexOf(page)+(code==='ArrowRight'?1:-1)+pages.length)%pages.length
    root.querySelectorAll('.tabs button')[index].click()
    return true
   }
  }
  const active=document.activeElement
  const items=[...root.querySelectorAll('button,input,select,[tabindex="0"]')]
  if(!items.length)return false
  const index=items.indexOf(active)
  if(code!=='Tab'&&active.matches('input,select,.entries'))return false
  if(['ArrowDown','ArrowUp','Tab'].includes(code)){
   const up=code==='ArrowUp'||(code==='Tab'&&event.shiftKey)
   const start=index<0&&code!=='Tab'?items.indexOf(focused):index
   items[start<0?(up?items.length-1:0):(start+(up?-1:1)+items.length)%items.length].focus()
   return true
  }
  if(['Enter','Space'].includes(code)){
   if(!repeat)(items[index]||focused||items[0]).click()
   return true
  }
  return false
 }
 show('loading')
 return {canvas,show,hud,caption,key,
  fade(opacity){byId('fade').style.opacity=opacity},
  toast(text){
   clearTimeout(timer)
   byId('toast').textContent=text
   timer=setTimeout(()=>byId('toast').textContent='',3000)
  }
 }
}
