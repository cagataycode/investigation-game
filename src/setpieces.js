import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {makeKit,v} from './kit.js'
import {targets} from './case.js'

const {sin,cos,PI}=Math, tau=2*PI
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const sides=[-1,1]
const gold=[.72,.408,.126],ivory=[.86,.75,.53],ink=[.025,.023,.019]
function workshop(engine,scene,seed){
 const materials={}
 const kit=makeKit(scene,key=>materials[key]||engine.material(key),seed)
 function surface(name,color,roughness,metalness=0,glow=0){
  return materials[name]=new T.MeshStandardMaterial({color,roughness,metalness,emissive:glow,vertexColors:true,side:T.DoubleSide})
 }
 surface('metal',0xd3c5a0,.31,.31)
 surface('bone',0xffedd9,.44)
 surface('wet',0x720900,.19)
 return {...kit,surface,finish(){
  kit.build().traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
 }}
}

function station(engine,room,makePerson){
 const {box,ball,line,rod,local,rf,wire,surface,finish}=workshop(engine,room.group,481)
 const oak=[.68,.46,.32],green=[.14,.36,.32]
 surface('frost',0x88afba,.6,0,0x93afbd)
 surface('shade',0x174630,.2,.13,0x12371c)
 box('planks',0,-.06,0,7,.12,6,.49)
 box('ic_plaster',0,3.31,0,7,.12,6,.67)
 for(const s of sides){
  local(0,0,-s*3,s>0?0:PI,()=>wall(7))
  local(s*3.5,0,0,-s*PI/2,()=>wall(6))
 }
 function wall(w){
  box('ic_plaster',0,1.65,-.08,w,3.3,.16,[.57,.64,.59])
  box('siding',0,.55,.013,w,1.1,.04,oak)
  for(const y of [.08,1.1,2.93,3.18])box('beam',0,y,.048,w,.105,.107,.52)
  for(let x=-w/2;x<w/2;x+=.45)box('beam',x,.55,.046,.039,1.02,.04,.65)
 }
 function blind(x){
  local(x,1.85,-2.91,0,()=>{
   box('frost',0,0,0,1.5,1.9,.05)
   for(let j=-2;j<=2;j++)box('beam',j*.368,0,.045,.048,2,.07,.45)
   for(let j of [-1,0,1])box('beam',0,j*.951,.05,1.6,.083,.115,.5)
   for(let j=0;j<20;j++)local(0,.944-.069*j,.145,0,()=>box('paint',0,0,0,1.58,.015,.1,.79),.46)
   for(let s of sides)line('cloth',v(s*.56,.95,.191),v(s*.56,-.41,.191),.006,.55)
   box('beam',0,-.986,.06,1.73,.07,.325)
  })
 }
 blind(-2.39)
 blind(2.39)
 // Open shelves with bound registers, card drawers and brass label holders.
 for(let s of sides)local(s*.918,0,-2.65,0,()=>{
  box('dark',0,1,0,.93,2,.46)
  for(let j of sides)box('beam',.48*j,1,0,.043,2.03,.54,oak)
  for(let i=0;i<6;i++)box('beam',0,.025+i*.39,0,1.01,.047,.55,oak)
  for(let i=0;i<5;i++){
   if(i===3||i===4){
    for(let j=-6;j<=6;j++){
     let h=rf(.23,.33),x=j*.068,y=.053+i*.39
     box('bd_leather',x,y+h/2,.132,.065,h,.251,[[1.3,.58,.31],[.6,1.4,.86],[.48,.57,.87]][(j+6)%3])
     for(let q of [.03,.05,h-.035])box('metal',x,y+q,.261,.063,.007,.007,gold)
    }
   }else for(let j of sides)for(let q of [-1,1]){
    let x=j*.229,y=.22+i*.39+q*.087
    box('beam',x,y,.238,.447,.163,.052,.84)
    box('metal',x,y,.269,.148,.066,.016,gold)
    box('bone',x,y,.279,.125,.043,.005,ivory)
    ball('metal',x,y-.05,.284,.031,.014,.026,gold)
   }
  }
 })
 room.sign(0,2.695,-2.886,0,2.66,.25,'COUNTY  CONSTABULARY','#182730')
 // The wall clock reads half past four.
 local(0,2.258,-2.823,0,()=>{
  for(let [r,z,c] of [[.244,0,ink],[.21,.048,gold],[.199,.054,ivory]])local(0,0,z,0,()=>rod('bone',0,0,0,r,.051,c,r,36),PI/2)
  for(let i=0;i<60;i++)local(0,0,.081,0,()=>box('metal',0,.173,0,.008,i%5?.011:.034,.003,ink),0,i*tau/60)
  line('metal',v(0,0,.084),v(0,-.153,.084),.009,ink)
  line('metal',v(0,0,.087),v(.076,-.076,.087),.014,ink)
 })
 local(3.43,0,.015,-PI/2,()=>{
  box('gate',0,1.181,.065,1.26,2.36,.096,.68)
  for(let s of sides){
   box('beam',s*.69,1.214,.119,.13,2.43,.154)
   box('beam',s*.255,.574,.127,.464,.83,.056,.77)
  }
  box('beam',0,2.423,.111,1.525,.136,.18)
  box('frost',0,1.704,.125,.973,1.03,.023)
  for(let i of [-1,1])box('beam',0,1.704+i*.461,.149,1,.085,.081)
  box('metal',-.52,1.036,.14,.121,.24,.046,gold)
  ball('metal',-.52,1.072,.226,.069,.069,.083,gold)
  box('metal',0,.104,.123,1.199,.186,.015,gold)
  room.sign(3.27,1.746,.015,-PI/2,.67,.168,'ENQUIRIES')
  for(let s of sides){
   box('beam',s*1.93,1.839,.049,1.65,1.284,.102,.41)
   box('planks',s*1.93,1.839,.105,1.56,1.194,.024,.72)
   for(let j=0;j<8;j++)local(s*1.93+(j%4-1.5)*.352,j<4?2.104:1.55,.139,0,()=>{
    box('ic_paper',0,0,0,.311,.419,.01,rf(.7,1.4))
    for(let i=0;i<16;i++)box('plain',0,.14-i*.016,.007,i?rf(.168,.24):.19,i?.004:.022,.003,.138)
    ball('metal',0,.18,.012,.011,.011,.01,gold)
   },0,rf(-.11,.11))
  }
 })
 // Desk, rolled edges, green inset, blotter, pen and files.
 box('beam',0,.704,0,2.14,.104,1,oak)
 box('beam',0,.763,0,2.174,.04,1.018,1.04)
 box('bd_leather',0,.787,0,1.96,.008,.867,[.38,1,.75])
 for(let s of sides){
  box('beam',s*.771,.328,0,.47,.655,.84,.63)
  for(let i=0;i<4;i++){
   box('beam',s*.771,.098+i*.15,.442,.442,.133,.036,.89)
   box('metal',s*.771,.098+i*.15,.484,.133,.023,.052,gold)
  }
 }
 local(.041,.795,.211,.098,()=>{
  box('bd_leather',0,0,0,.57,.008,.39)
  for(let i=0;i<3;i++)local(i*.014,.005+i*.003,0,-i*.055,()=>{
   box('bone',0,0,0,.236,.003,.31,ivory)
   for(let j=0;j<16;j++)box('plain',-.009,.0018,j*.013-.112,j?rf(.11,.189):.153,j?.002:.014,.001,.12)
  })
  line('metal',v(.165,.021,.131),v(.221,.021,-.015),.008,ink)
  rod('metal',-.214,.039,-.102,.035,.063,ink)
  rod('metal',-.214,.075,-.102,.024,.017,gold)
 })
 for(let i=0;i<4;i++)local(.653,.81+i*.039,-.18,rf(-.11,.11),()=>{
  box('ic_paper',0,0,0,.36,.035,.237,1.18)
  for(let s of sides)box('bd_leather',0,s*.017,0,.382,.004,.25,[1.34,.72,.44])
  box('bd_leather',0,0,.119,.382,.038,.019)
 })
 // Bakelite telephone and plaited lead.
 local(.642,.793,.239,-.305,()=>{
  rod('metal',0,.036,0,.148,.072,ink,.121,24)
  box('metal',0,.084,-.057,.211,.109,.114,ink)
  local(0,.096,.054,0,()=>{
   rod('metal',0,0,0,.078,.031,gold,.078,32)
   for(let j=0;j<10;j++)rod('dark',sin(j*.547)*.058,.016,cos(j*.547)*.058,.012,.003)
   rod('bone',0,.016,0,.032,.003,ivory,.032,20)
  },.48)
  line('metal',v(-.129,.161,-.047),v(.129,.161,-.047),.023,ink)
  for(let s of sides){
   ball('metal',s*.13,.149,-.047,.042,.036,.041,ink)
   rod('metal',s*.137,.116,-.047,.051,.056,ink,.028,16)
  }
  wire(v(.152,.136,-.046),v(.111,.029,.03),.108,.008,'dark')
 })
 // Banker's lamp and teacup.
 local(-.638,.795,.042,.24,()=>{
  rod('metal',0,.017,0,.117,.034,gold,.091,24)
  rod('metal',0,.242,0,.014,.442,gold)
  for(let y of [.06,.111,.328,.408])rod('metal',0,y,0,.028,.052,gold,.019,16)
  for(let s of sides)line('metal',v(0,.34,0),v(s*.171,.434,.062),.01,gold)
  ball('shade',0,.467,.084,.198,.078,.107)
  ball('bulb',0,.427,.094,.156,.046,.097)
  line('metal',v(.132,.411,.113),v(.132,.231,.113),.003,gold)
  ball('metal',.132,.229,.113,.009,.012,.009,gold)
 })
 rod('bone',-.439,.802,.301,.097,.012,ivory,.107,24)
 rod('bone',-.439,.85,.301,.044,.094,ivory,.066,24)
 rod('metal',-.439,.898,.301,.061,.003,[.092,.032,.011],.061,24)
 for(let i=0;i<10;i++){
  const p=j=>v(-.49-.039*sin(PI*j/10),.851+.033*cos(PI*j/10),.301)
  line('bone',p(i),p(i+1),.006,ivory)
 }
 room.lamp(-.625,1.175,.152,1.38)
 room.lamp(2.853,2.29,.047,3.51)
 const key=new T.PointLight(0xffdfae,3.45,5)
 key.position.set(.643,2.17,-.021)
 room.group.add(key)
 const rim=new T.PointLight(0x9abbee,5.9,6)
 rim.position.set(-1.85,2.12,-1.91)
 room.group.add(rim)
 finish()
 const sergeant=makePerson(22,false,'Sergeant')
 room.group.add(sergeant.root)
 sergeant.root.position.set(-.084,0,-.819)
 sergeant.root.rotation.y=.048
 const speech=[[.2,2.05],[2.55,4.8],[5.3,9.55],[10.5,16.25],[17,19.35],[19.9,21.45]]
 return t=>{
  sergeant.update(t,false,speech.some(([a,b])=>t>=a&&t<b))
  const up=ease(t,21.65,22.88),turn=ease(t,22.29,23.93),walk=ease(t,22.64,25.89)
  const dip=ease(t,21.48,22.12)-ease(t,22.12,22.9)
  const glance=ease(t,9.32,10.36)-ease(t,10.66,11.97)
  const stride=sin(PI*walk),phase=(t-23.2)*PI/.52
  const camera=engine.camera
  camera.position.set(.019*sin(t*.71)+.11*up+2.704*walk,
   1.171+.493*up-.048*dip+.009*sin(t*1.82)-.03*stride*cos(phase*2),
   1.03-.093*dip-.08*up-.835*walk+.032*stride*sin(phase))
  camera.rotation.set(.111-.32*glance-.275*dip-.215*up+.017*cos(t*1.53),
   .04-.078*glance-1.71*turn+.014*sin(t*1.16),.004*cos(t*1.23)+.014*stride*sin(phase),'YXZ')
 }
}

function check(k,x,y,z,r,n){
 k.rod('metal',x,y,z,r,r*.18,[1.72,.922,.215],r,28)
 k.rod('metal',x,y+r*.091,z,r*.84,r*.018,gold,r*.84,24)
 for(let i=0;i<n;i++)k.box('dark',x+r*.23*(i-(n-1)/2),y+.104*r,z+r*.61,.077*r,.027*r,.69*r)
}

async function crimes(engine,DATA,areas){
 const model=await new GLTFLoader().parseAsync(await (await fetch(DATA['ol_koylu.glb'])).arrayBuffer(),'')
 const sites=['town','village'].flatMap(area=>targets({area,time:2520,flags:{}}))
 const scenes=sites.filter(q=>q.kind==='body').map(body=>{
  const {x,z,index:i,area}=body,room=areas[area],root=new T.Group()
  const item=sites.find(q=>q.kind==='clue'&&q.index===i)
  const k=workshop(engine,root,358+i),{rod,ball,box,local,line,rf,block}=k
  room.group.add(root)
  const seated=i===1,pose=['yuz','otur','sirt'][i],yaw=[.189,PI/2,-2.61][i]
  const origin=v(x-(seated?.34:0),.026,z)
  const victim=new T.Group()
  victim.position.copy(origin)
  victim.rotation.y=yaw
  root.add(victim)
  for(const kind of ['ten','bez']){
   const geo=model.scene.getObjectByName(pose+'_'+kind).geometry
   const mat=engine.material('ol_'+kind).clone()
   mat.vertexColors=false
   if(kind==='bez')mat.color.setHex([0xabadae,0x8997ac,0xe0c2ae][i])
   const o=new T.Mesh(geo,mat)
   o.castShadow=o.receiveShadow=true
   victim.add(o)
  }
  // The cut, congealed streaks and the brass lodged in each mouth.
  const neck=[v(.063,.107,.603),v(.071,.679,.198),v(-.092,.162,.584)][i]
  const mouth=[v(.169,.071,.681),v(.119,.731,.272),v(-.137,.202,.701)][i]
  local(origin.x,origin.y,origin.z,yaw,()=>{
   block(0,seated?.42:0,.51,seated?.888:1.55,seated?.9:.25)
   const {x,y,z}=neck
   ball('wet',x,y,z,.092,seated?.047:.079,seated?.078:.034,1.42)
   ball('dark',x,y+.004,z,.086,seated?.016:.081,seated?.08:.01)
   for(let j=0;j<21;j++){
    const dx=rf(-.067,.067)
    line('wet',v(x+dx,y,z),v(x+dx*2,seated?.38:0,z+rf(-.113,.036)),rf(.004,.012),rf(.42,1.11),.26)
   }
   local(...mouth.toArray(),i===0?PI/2:0,()=>check(k,0,0,0,.022,i+1),[1.74,1.18,.15][i])
   if(seated){
    // Slumped against the end of a grain bin.
    box('gate',0,.47,-.391,1.41,.94,.781,.89)
    block(0,-.391,1.41,.781,.97)
    for(let s of sides){
     box('beam',s*.622,.472,.018,.099,.97,.061)
     box('beam',0,.467+s*.384,.019,1.427,.093,.083)
     for(let j=0;j<3;j++)ball('ic_cloth',s*.319,1.046,-.139-j*.235,.319,.164,.146,rf(.8,1.26))
    }
   }else if(i===2){
    local(-.397,.084,.815,.26,()=>{
     box('bone',0,0,0,.066,.002,.091,ivory)
     for(let j of [-1,0,1])local(0,.002,j*.025,PI/4,()=>box('wet',0,0,0,.013,.002,.013,2.4))
    })
   }
   const cz=seated?.273:.521
   // The fluid follows grooves in the boards. Layers differ in height to keep the highlights stable.
   for(let j=0;j<173;j++){
    let a=rf(0,tau),r=rf()**2*.91,s=rf(.004,.029)+.319*Math.exp(-11*r)
    ball('wet',.067+cos(a)*r,.0006,cz+sin(a)*r*.69,s,rf(.001,.005),s*rf(.41,1.13),rf(.31,1.02))
   }
   for(let j=0;j<17;j++){
    const a=rf(-.51,.49)
    line('wet',v(a,.002,cz),v(a,.002,cz-rf(.21,1.17)),rf(.004,.01),rf(.42,.89),.26)
   }
  })
  let corner
  // A low packing case keeps the evidence clear of the body and visible from the entrance.
  local(item.x,.026,item.z,i===2?-.21:.124,()=>{
   const h=i===2?.754:.426
   block(0,0,.966,.736,h)
   if(i===2){
    for(let s of sides)for(let q of sides)box('beam',s*.426,.357,q*.263,.081,.714,.081)
    box('beam',0,.674,0,.899,.079,.593)
    box('beam',0,.73,0,.987,.048,.719)
   }else{
    box('planks',0,h/2,0,.944,h,.712,1.13)
    for(let s of sides)for(let q of sides)box('beam',s*.413,h/2,q*.36,.082,h,.04,.62)
   }
   local(.088,h+.009,.071,.36,()=>{
    if(i===0){
     box('bd_leather',0,0,0,.321,.018,.223,.48)
     check(k,0,.022,0,.082,1)
     for(let j=0;j<3;j++)rod('metal',-.374,.063,-.113+j*.139,.053,.141,ink,.037,16)
    }else{
     const paper=i===1?[.185,.49,1.46]:ivory
     if(i===1){
      box('bone',0,0,-.024,.261,.008,.28,paper)
      corner=k.dynamic(0,0,.116,()=>box('bone',0,0,.024,.261,.008,.048,paper))
     }else box('bone',0,0,0,.261,.008,.328,paper)
     for(let j=0;j<14;j++)box('plain',0,.005,-.123+j*.014,j?rf(.119,.194):.211,.002,j?.003:.013,.043)
     if(i===2){
      line('beam',v(.004,0,.144),v(.051,.052,.171),.007,.82,.16)
      for(let j=0;j<3;j++)ball('bone',-.321,.036,j*.099-.031,.043,.045,.045,[.37,.047,.015])
     }
    }
   })
  })
  // Flies swarm unevenly around the collar, some settle on the tally.
  const flies=new T.InstancedMesh(new T.SphereGeometry(.0057,5,4),new T.MeshBasicMaterial({color:0x100b09}),37)
  root.add(flies)
  flies.frustumCulled=false
  const p=new T.Matrix4(),center=neck.applyAxisAngle(v(0,1,0),yaw).add(origin)
  k.finish()
  let active=false
  return (visible,t)=>{
   if(visible!==active){
    if(visible)room.blocks.push(...k.blocks)
    else room.blocks=room.blocks.filter(b=>!k.blocks.includes(b))
    active=visible
   }
   root.visible=visible
   if(!visible)return
   if(corner)corner.rotation.x=-.19-.26*Math.max(0,sin(t*4.4)+.44*sin(t*9.1))
   for(let j=0;j<flies.count;j++){
    let a=t*(6+cos(j))+j*61,r=.04+.21*(1+sin(a*.37)),tally=i===0&&j<7
    p.makeTranslation((tally?item.x:center.x)+r*cos(a*.71),(tally?.5:center.y)+.062+r*(.7+.66*sin(a*1.72)),(tally?item.z:center.z)+r*sin(a*.96))
    flies.setMatrixAt(j,p)
   }
   flies.instanceMatrix.needsUpdate=true
  }
 })
 let lastArea,lastTime,ids
 return ({s,t})=>{
  if(lastArea!==s.area||lastTime!==s.time){
   lastArea=s.area;lastTime=s.time
   ids=targets(s).filter(q=>q.kind==='body').map(q=>q.index)
  }
  scenes.forEach((animate,i)=>animate(ids.includes(i),t))
 }
}

// The three mouths repeat the three cuts. The middle one hangs open last,
// exposing the same scored brass as the dead, like a clapper in a bell.
function drowned(k){
 const {local,dynamic,ball,line,rod,rf,wire,surface}=k
 surface('hide',0x474348,.24,.14)
 surface('lip',0x852d2b,.231)
 surface('ivory',0xe8c999,.27,.11)
 surface('glint',0xedd7b8,.09,0,0xffd792)
 const mouths=[],limbs=[]
 const thing=dynamic(0,0,0,()=>{
  // Neck tapering down into the font.
  rod('hide',0,-.728,0,.204,1.43,.44,.363,24)
  for(let i=0;i<35;i++){
   const a=tau*i/35
   const c=rf(.23,.82)
   const start=v(.18*sin(a),-1.42,.18*cos(a)),mid=v(.253*sin(a+.35),-.56,.253*cos(a+.35))
   line('hide',start,mid,rf(.019,.046),c)
   line('hide',mid,v(.327*sin(a),0,.317*cos(a)),.04,c,1.51)
  }
  ball('hide',0,.031,0,.434,.523,.344,.61)
  for(let s of sides){
   // Horns and drowned hair.
   let p=v(s*.187,.29,0)
   for(let j=1;j<=16;j++){
    const u=j/16,next=v(s*(.19+.44*sin(1.98*u)),.29+.657*u*u,-.15*u)
    line('hide',p,next,.117*(1.07-u),.383+.154*sin(j*4),.84)
    ball('hide',p.x,p.y,p.z,.125*(1.07-u),.125*(1.07-u),.125*(1.07-u),.29)
    p=next
   }
   for(let j=0;j<57;j++){
    const x=rf(.26,.401),z=rf(-.11,.121),end=rf(-1.39,-.44)
    wire(v(s*x,.269,z),v(s*(x+rf(-.041,.103)),end,z+.077),.084,rf(.003,.017),'hide',rf(.039,.24),4)
   }
   // The sockets never move, even as the voices move independently.
   ball('dark',s*.14,.25,.276,.104,.081,.078)
   ball('glint',s*.139,.238,.354,.022,.021,.014)
   ball('dark',s*.137,.237,.366,.009,.018,.006)
   line('hide',v(s*.031,.284,.31),v(s*.237,.359,.218),.048,.58,1.42)
   for(let j=0;j<4;j++)line('wet',v(s*(.119+j*.013),.212,.346),v(s*(.141+j*.009),rf(.064,.176),.36),.007,.81,.24)
   // Each hand is jointed at the wrist, knuckle and claw.
   local(s*.21,-.51,0,s*.188,()=>{
    const arm=dynamic(0,0,0,()=>{
     line('hide',v(0,0,0),v(s*.36,-.233,.103),.147,.47,.69)
     line('hide',v(s*.36,-.233,.103),v(s*.431,.189,.384),.102,.69,.66)
     ball('hide',s*.433,.219,.381,.123,.159,.079,.53)
     for(let j=-2;j<=2;j++){
      const a=v(s*(.433+j*.04),.27,.398),b=v(s*(.433+j*.073),.506-.036*Math.abs(j),.433)
      const c=v(b.x-s*.025,b.y+.089,.524)
      line('hide',a,b,.027,.75,.66)
      ball('hide',b.x,b.y,b.z,.023,.023,.023,.66)
      line('hide',b,c,.018,.89,.75)
      line('ivory',c,v(c.x-s*.021,c.y-.093,.568),.014,.49,.038)
     }
    })
    limbs.push({arm,s})
   })
  }
  for(const s of [-1,1,0])local(s*.288,s?-.167:-.029,s?.226:.352,s*.591,()=>{
   const jaw=dynamic(0,0,0,()=>{
    ball('lip',0,0,0,.167,.178,.092,.73)
    ball('dark',0,0,.039,.151,.158,.083)
    for(let j=0;j<34;j++){
     let a=tau*j/34
     ball('lip',.156*sin(a),.169*cos(a),.067,.023,rf(.026,.039),.035,rf(.58,1.3))
    }
    for(let q of sides)for(let j=-6;j<=6;j++){
     const x=j*.021,y=q*(.14-.045*(j/6)**2)
     line('ivory',v(x,y,.096),v(x*.913,y-q*rf(.034,.083),.133),rf(.009,.014),rf(.45,1.12),.162)
    }
    ball('wet',0,-.093,.131,.079,.038,.045,2.77)
    local(0,-.081,.175,0,()=>check(k,0,0,0,.036,s+2),1.29)
   })
   mouths.push(jaw)
  },0,-s*.43)
  for(let j=0;j<108;j++){
   let x=rf(-.303,.303),y=rf(.304,.499),z=.336*Math.sqrt(Math.max(0,1-(x/.432)**2-((y-.03)/.523)**2))
   ball('hide',x,y,z,rf(.018,.049),rf(.022,.056),rf(.016,.054),rf(.24,.71))
  }
 })
 return t=>{
  thing.visible=t>=2
  if(!thing.visible)return
  const rise=ease(t,2,6.12),strike=ease(t,8.6,9.43)
  thing.scale.setScalar(.001+.999*rise)
  thing.position.set(.051*sin(t*1.72),.88+rise*(1.15+.036*sin(t*3.1))-.248*strike,.281*strike)
  thing.rotation.set(.41*(1-rise)+.13*strike,.083*sin(2*t),.112*cos(t*1.67))
  mouths.forEach((jaw,i)=>jaw.scale.y=.25+.68*(.5+.5*sin(t*(4+i)+i*2.35))+.39*strike)
  for(const {arm,s} of limbs)arm.rotation.set(.36*strike,.13*cos(t*2+s),s*(.22+.166*sin(t*2.5+s)-.384*strike))
 }
}

function chapel(engine,room,makePerson){
 const root=new T.Group()
 root.position.z=-12
 room.group.add(root)
 const k=workshop(engine,root,761),{ball,rod,box,local,dynamic,rf,surface,finish}=k
 const water=surface('water',0x152535,.094,.36,0x07121a)
 const waterY=.88
 // The outside pull hangs motionless while the sound comes from beneath the bowl.
 k.line('ic_wicker',v(.867,7.66,-4.45),v(.867,1.56,-4.45),.026,1.44)
 for(let j=0;j<20;j++){
  const loop=i=>v(.867+.089*sin(i*tau/20),1.354+.21*cos(i*tau/20),-4.45)
  k.line('ic_wicker',loop(j),loop(j+1),.024,1.44)
 }
 for(let j=0;j<6;j++)rod('ic_wicker',.867,1.568+j*.026,-4.45,.045,.026,1.22)
 for(let [y,r,h,top] of [[.06,.663,.163,.63],[.192,.458,.101,.368],[.394,.292,.386,.292],[.55,.345,.091,.381],[.698,.356,.237,.617],[.806,.625,.067,.625]]){
  rod('masonry',0,y,0,r,h,1.13,top,12)
 }
 rod('water',0,waterY-.026,0,.571,.052,1,.571,48)
 for(let i=0;i<24;i++)local(0,.866,0,tau*i/24,()=>{
  box('rock',0,0,.592,.161,.136,.092,rf(.98,1.48))
  if(i%2===0){
   ball('metal',0,-.02,.644,.023,.023,.012,gold)
   box('metal',0,-.091,.617,.019,.106,.019,gold)
  }
 })
 room.blocks.push({x:0,z:-12,w:.565,d:.565,c:1,s:0,tall:.94})
 const flames=[]
 for(let i=0;i<7;i++)local(0,0,0,(i-3)*.569,()=>{
  let h=rf(.076,.191)
  rod('bone',0,.929+h/2,-.592,.032,h,ivory,.03,12)
  flames.push(dynamic(0,.942+h,-.592,()=>ball('bulb',0,.019,0,.012,.034,.012)))
 })
 room.lamp(0,1.31,-12.031,2.13)
 const actors=[11,20,21,16,17,13,9].map((id,i)=>{
  const a=(i-3)*.652,p=makePerson(id,id===16||id===20,'Parishioner')
  root.add(p.root)
  p.root.position.set(-1.363*sin(a),-.006,-1.363*cos(a))
  p.root.rotation.y=a
  const coin=dynamic(0,0,0,()=>check(k,0,0,0,.047,i%3+1))
  return {a,p,coin}
 })
 const creature=drowned(k)
 finish()
 const rings=Array.from({length:5},()=>{
  const mesh=new T.Mesh(new T.RingGeometry(.949,1,64),new T.MeshBasicMaterial({transparent:true,opacity:.38,color:0xd9bf94,depthWrite:false}))
  mesh.rotation.x=-PI/2
  mesh.position.y=waterY+.002
  root.add(mesh)
  return mesh
 })
 const glow=new T.PointLight(0xff7241,0,4)
 glow.position.set(0,1.69,1.182)
 root.add(glow)
 const {camera}=engine
 function shot(x,y,z,tx,ty,tz){
  camera.position.set(x,y,z-12)
  camera.lookAt(tx,ty,tz-12)
 }
 return ({mode,filmTime:t,t:elapsed})=>{
  const ritual=mode==='ritual',end=mode==='finale'
  actors.forEach(({a,p,coin},i)=>{
   p.root.visible=ritual
   coin.visible=ritual&&t>3.1
   if(!ritual)return
   p.update(t,false,t>1.3&&t<9.5,t>.862+i*.109&&t<11.8+.07*i)
   const f=Math.min(1,Math.max(0,(t-3.68-i*.643)/.91)),r=1.099-.811*f
   coin.position.set(-r*sin(a),1.36-.519*f+.215*sin(PI*f),-r*cos(a))
   coin.rotation.x=.821+f*PI*2
  })
  flames.forEach((flame,i)=>{
   flame.visible=!end||t<2+i*.081
   flame.scale.y=.811+.215*sin(elapsed*18+i)+.095*cos(elapsed*35+i)
  })
  for(let i=0;i<rings.length;i++){
   const f=(t-(end?.1:9.5)-i*.275)/1.686,ring=rings[i]
   ring.visible=(ritual||end)&&f>=0&&f<1
   if(ring.visible){
    ring.scale.setScalar(.043+.484*f)
    ring.material.opacity=.637*(1-f)
   }
  }
  creature(end?t:0)
  glow.intensity=end?ease(t,2,5)*3.11:0
  water.emissive.setHex(end?0x400902:0x07121a)
  if(ritual){
   if(t<4)shot(-.36+.127*t,1.59,4.35-.361*t,0,1.19,0)
   else if(t<9.5)shot(.22*sin(.79*t),1.63+.061*cos(t),1.68-.158*(t-4),0,1.259-.052*(t-4),-.105)
   else{
    const recoil=ease(t,10.76,13.89)
    shot(-.134,1.752,.516+1.904*recoil,0,.889+.556*recoil,0)
   }
  }else if(end){
   const rise=ease(t,2.2,6.11),strike=ease(t,8.6,9.43)
   shot(.053*sin(2.4*t),1.611+.048*rise,1.198+.713*rise-.641*strike,0,.929+.967*rise-.199*strike,0)
  }
 }
}

export async function setpieces(engine,DATA,areas,makePerson){
 const intro=station(engine,areas.station,makePerson)
 const altar=chapel(engine,areas.village,makePerson)
 const bodies=await crimes(engine,DATA,areas)
 return {update(frame){
  bodies(frame)
  altar(frame)
  if(frame.mode==='intro')intro(frame.filmTime)
 }}
}
