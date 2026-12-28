import {spots} from './plants.js'
import * as T from 'three'
import {makeKit,FAR} from './kit.js'
import {streets} from './streets.js'
import {people} from './people.js'
import {renderKit,paint} from './light.js'
import {residents,targets} from './case.js'
import {setpieces} from './setpieces.js'

const {PI,sin,cos,abs,min,max,hypot,atan2,exp}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
function clearance({x,z,c,s,w,d},X,Z){
 const a=abs((X-x)*c-(Z-z)*s)-w,b=abs((X-x)*s+(Z-z)*c)-d
 return max(a,b)
}

function landscape(k,town){
 const {rf,card,block,box,ball,line,v,plane}=k
 // The playable ground stays close to the floors, then climbs into the moors.
 function rise(x,z){
  const u=max(0,abs(x)-19),w=max(0,abs(z)-30)
  return hypot(u,w)*(.43+.12*sin(x*.13)+.18*cos(z*.16)+.07*sin(x*.49+z*.3))
 }
 const track=z=>.67*sin(.28*z)+.039*z
 const road=town?'road':'dirt'
 const b=k.batch(road),n=v(0,1,0)
 const buildings=k.blocks.filter(a=>a.w*a.d>.49)
 // Lower the middle of the carriageway just enough to expose the stone kerbs.
 const step=.25,cols=161
 for(let j=0;j<=232;j++){
  const z=j*step-29
  for(let i=0;i<cols;i++){
   const x=i*step-20,a=abs(x),edge=town?a:abs(x-track(z))
   const grooves=exp(-23*(edge-.83)**2)
   let h=town?-.049*clamp((3.5-a)*4,0,1):-.011*grooves
   h+=.004*sin(3*x+z)*cos(z*2.7)+rf(-.004,.003)-.004
   let c=town?.89:.96-.36*grooves
   c*=.93+.09*cos(.81*x+1.15*z)*sin(2.4*z)+rf(-.06,.08)
   let gap=1.1
   for(const p of buildings)gap=min(gap,clearance(p,x,z))
   c*=.48+.52*clamp(gap,0,1)
   if(town)c*=.7+.3*clamp(abs(a-3.25)*2,0,1)
   else c*=1-.37*clamp(edge-1.6,0,1)
   const id=b.p.length/3,scale=town?3.2:2.68
   k.vert(b,x,h,z,n,x/scale,-z/scale,town?[.83*c,.9*c,c]:[c,.94*c,.81*c])
   if(i&&j)b.i.push(id-cols-1,id-1,id,id,id-cols,id-cols-1)
  }
 }
 if(town){
  for(const s of [-1,1])for(let i=-26;i<25;i++){
   box('base',3.35*s,-.034,i+.5,.205,.095,.99,rf(.8,1.3))
   if(i%8===0){
    box('iron',3.058*s,-.055,i+.5,.353,.037,.595,.27)
    for(let j=-4;j<=4;j++)box('dark',3.05*s,-.035,i+.5+j*.056,.266,.009,.031)
   }
  }
 }else{
  plane('beck',v(-6,.025,0),v(-3.85,.025,0),v(-3.85,.025,-6),v(-6,.025,-6),1,[0,0,1.43,4])
  for(let i=0;i<58;i++){
   const x=rf()<.5?rf(-6,-5.7):rf(-4.18,-3.85)
   ball('moss',x,.01,rf(-6,0),rf(.12,.45),rf(.07,.24),rf(.13,.41),rf(.64,1.21))
  }
 }
 for(let z=-80;z<80;z+=2)for(let x=-80;x<80;x+=2){
  if(x>=-18&&x<18&&z>=-28&&z<28)continue
  const p=(a,b)=>v(a,rise(a,b)-.13,b)
  plane('earth',p(x,z+2),p(x+2,z+2),p(x+2,z),p(x,z),[.28,.39,.39])
 }
 // Close the gaps between buildings with orchard fences.
 function fence(x,z,yaw,length){
  k.local(x,0,z,yaw,()=>{
   const m=Math.ceil(length/1.82)
   for(let j=0;j<=m;j++)box('beam',length*(j/m-.5),.563,0,.131,rf(1.13,1.31),.126,.79)
   for(const h of [.31,.69,1.01])box('planks',0,h,.071,length,.119,.052,.9)
   block(0,0,length,.19,1.21)
  })
 }
 if(town){
  fence(0,-24.4,0,18);fence(0,23.24,0,18)
  for(const s of [-1,1])for(const z of [-14.45,14.45])fence(s*7.52,z,PI/2,19.5)
  for(const s of [-1,1])fence(-16.5,s*4.52,0,7)
 }else{
  for(const s of [-1,1]){
   fence(0,s===1?20.83:-16.53,0,27)
   for(const z of [-13.98,13.98])fence(s*8.52,z,PI/2,14.4)
  }
  fence(13.71,-6.47,0,10.64);fence(15,1.22,0,9.1)
  fence(17.62,-2.62,PI/2,8.05)
  fence(-11.35,.29,PI/2,15.95)
  fence(-10.71,-7.16,0,5.2)
  fence(-11.82,8.29,0,10)
  fence(10.47,-6.82,0,5.4)
  fence(10.57,5,PI/2,8.3)
  fence(10.24,8.74,0,4.7)
 }
 // Layers of trees, close trunks branch individually.
 for(let i=0;i<1250;i++){
  const x=rf(-61,61),z=rf(-67,67)
  if(abs(x)<19&&abs(z)<30)continue
  const h=rf(6,18),fir=rf()<.79
  for(let j=0;j<2;j++)card(fir?Math.floor(rf(0,3)):4,x,rise(x,z)-1.4,z,PI*j/2+.24,h*(fir?.48:1.04),h,rf(.37,.78))
 }
 function tree(x,z){
  const h=rf(5.5,9),stem=v(x,h*.6,z)
  block(x,z,.49,.49)
  line('bark',v(x,-.1,z),stem,.238,.78,.42)
  for(let j=0;j<12;j++){
   const a=j*2.4,d=rf(1.3,3.8),end=v(x+d*sin(a),h*rf(.57,.98),z+d*cos(a))
   const start=v(x,h*rf(.33,.6),z)
   line('bark',start,end,rf(.05,.101),.8,.25)
   for(let l=0;l<4;l++){
    const p=end.clone().lerp(start,rf(0,.66))
    card(rf()<.44?13:27,p.x,p.y-.26,p.z,a+l,rf(1.44,2.4),rf(1.02,2.2),rf(.59,1.38),rf(-.77,.77))
   }
  }
 }
 for(const [x,z] of town?[[5,24],[-6,-24],[-13,-5.7],[3.9,19.7]]:[
  [5.1,9.18],[-5.21,17.35],[-5.95,-7.28],[7.2,-6.88],[10.78,.74],[-6.3,8.2],[-4.7,-15.58],[5.3,-15.6],[-8,-16.3],[6.36,18.48]
 ])tree(x,z)
 for(let i=0;i<6100;i++){
  const x=rf(-15,15),z=rf(-25,25),edge=abs(x-track(z)),a=rf(0,PI)
  const open=town?abs(x)<5||abs(z)<6:edge<2.1||abs(z+3)<3.54||x<0&&z>0&&z<7
  if(open||!town&&edge<3.6+sin(2*z)*.6&&rf()<.78)continue
  const h=rf(.08,.45)*(edge<3.86?.53:1)
  card([30,7,22,23,16][i%5],x,-.018,z,a,h*rf(1,2.2),h,rf(.61,1.13),rf(-.13,.19))
  if(i%8===0&&abs(x)>5.6)card(6,x,-.021,z,a,1.3,.52,.71,.13)
 }
 for(let i=0;i<410;i++){
  const z=rf(-22,22),x=(rf()<.5?-1:1)*(town?rf(3.05,3.23):rf(2.36,4.76))
  const y=town?-.033:.009,r=rf(.05,.23)
  k.local(x,y,z,rf(0,PI),()=>plane('flora',v(-r,0,r),v(r,0,r),v(r,0,-r),v(-r,0,-r),.93,spots[24]))
 }
}

function settlement(engine,name){
 const api=engine.scene(name),town=name==='town'
 const kit=makeKit(api.group,engine.material,town?15121:1748)
 api.animate=streets(kit,name,api)
 landscape(kit,town)
 const lod=[]
 kit.build().traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry
  o.receiveShadow=true
  // Small trim gets contact shadows in screen space.
  o.castShadow=!['bulb','glass','dark','brass','iron','earth','road','dirt','beck'].includes(o.name)
  if(g.userData.far&&o.parent===kit.group)lod.push({o,g})
  if(o.parent===kit.group){o.updateMatrix();o.matrixAutoUpdate=false}
 })
 api.levels=p=>{
  for(const {o,g} of lod)o.geometry=g.boundingBox.distanceToPoint(p)>FAR?g.userData.far:g
 }
 api.blocks=kit.blocks
 return api
}

// Resolve a circle against the local axes of every rotated footprint.
function push(p,b,r){
 const dx=p.x-b.x,dz=p.z-b.z
 const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c
 if(abs(u)>=b.w+r||abs(v)>=b.d+r)return
 let a=u-clamp(u,-b.w,b.w),d=v-clamp(v,-b.d,b.d)
 const l=hypot(a,d)
 if(l>=r)return
 if(l){a*=r/l-1;d*=r/l-1}
 else if(b.w-abs(u)<b.d-abs(v))a=(u<0?-1:1)*(b.w+r)-u
 else d=(v<0?-1:1)*(b.d+r)-v
 p.x+=a*b.c+d*b.s;p.z+=d*b.c-a*b.s
}
function blocked(blocks,p,q){
 for(const b of blocks){
  if(b.tall<1.38||clearance(b,q.x,q.z)<.06)continue
  const dx=p.x-b.x,dz=p.z-b.z,ax=q.x-p.x,az=q.z-p.z
  const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c
  const du=ax*b.c-az*b.s||1e-8,dv=ax*b.s+az*b.c||1e-8
  const l=(-b.w-u)/du,r=(b.w-u)/du,a=(-b.d-v)/dv,d=(b.d-v)/dv
  if(max(0,min(l,r),min(a,d))<min(1,max(l,r),max(a,d)))return true
 }
 return false
}
function streetLife(make,areas){
 const actors=new Map()
 const shadow=paint(64,64,g=>{
  const shade=g.createRadialGradient(32,32,1,32,32,32)
  shade.addColorStop(0,'#000000ad');shade.addColorStop(.38,'#00000072');shade.addColorStop(1,'#00000000')
  g.fillStyle=shade;g.fillRect(0,0,64,64)
 })
 const foot=new T.Mesh(new T.PlaneGeometry(1.09,.77),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
 foot.rotation.x=-PI/2;foot.position.y=.008
 return function animate(frame){
  const {s,t,dt,player,area,talking}=frame
  const all=residents(s).filter(q=>q.area===area)
  for(const a of actors.values())a.root.visible=false
  const occupied=[]
  for(const q of all){
   const {index,x,z}=q
   if(!actors.has(index)){
    const a=make(index,q.female,q.job)
    a.root.add(foot.clone());actors.set(index,a)
   }
   const a=actors.get(index),{root}=a,api=areas[area]
   if(root.parent!==api.group)api.group.add(root)
   const d=hypot(player.x-x,player.z-z)
   const close=d<2.6||talking===index
   const other=all.find(p=>p!==q&&hypot(p.x-x,p.z-z)<2.33)
   const phase=(t+index*5.31)%15
   const moving=!close&&!other&&phase<1.37
   const offset=moving?.23*sin(phase*PI/1.37):0
   const loc={x:x-Math.sign(x)*offset+.15*sin(index*3.69),z:z+.09*cos(index*5.25)}
   for(let j=0;j<3;j++){
    for(const b of api.blocks)push(loc,b,.294)
    for(const b of occupied)push(loc,b,.71)
   }
   occupied.push({...loc,c:1,s:0,w:0,d:0})
   root.visible=d<43
   if(!root.visible)continue
   const fresh=x!==a.x||z!==a.z||t-a.last>.35
   const p=root.position
   p.set(loc.x,area==='town'?(abs(loc.x)<3.24?-.056:.01):-.006,loc.z)
   const aim=close?player:other
   const yaw=aim?atan2(aim.x-p.x,aim.z-p.z):x>0?-PI*.5+.35*cos(index):PI*.5+.37*cos(index)
   const turn=yaw-root.rotation.y
   root.rotation.y+=atan2(sin(turn),cos(turn))*(fresh?1:1-exp(-dt*(close?11:3)))
   if(fresh||d<13||t-a.last>.094){
    a.update(t,moving,talking===index)
    a.last=t
   }
   a.x=x;a.z=z
  }
  return occupied
 }
}

export async function world(canvas,DATA){
 const [engine,make]=await Promise.all([renderKit(canvas,DATA),people(DATA)])
 const {camera,resize}=engine
 const areas={station:{...engine.scene('station'),blocks:[]}}
 for(const name of ['town','village'])areas[name]=settlement(engine,name)
 const films=await setpieces(engine,DATA,areas,make),life=streetLife(make,areas)
 let occupied=[],lastArea
 function render(frame){
  const {s,player,t,mode,filmTime=0,flash=false,danger=0,storm=0,bob=0}=frame
  const film=mode==='intro'||mode==='ritual'||mode==='finale'
  const area=mode==='intro'?'station':film?'village':s.area
  const minutes=s.time%1440
  const night=area==='station'?0:minutes<420||minutes>=1080?1:minutes<600?.075:.16+.44*clamp((minutes-990)/90,0,1)
  const api=areas[area]
  if(!film){
   camera.position.set(player.x,1.65+bob,player.z)
   camera.rotation.set(player.pitch,player.yaw,0,'YXZ')
  }
  const context={dt:1/60,...frame,filmTime,area,night}
  occupied=life(film?{...context,area:'station'}:context)
  lastArea=area
  api.animate?.(t,night)
  films.update(context)
  api.levels?.(camera.position)
  api.draw(t,night,flash&&!film,danger,storm)
 }
 function move(s,p,dx,dz){
  const {x,z}=p,steps=Math.ceil(hypot(dx,dz)/.14)
  for(let i=0;i<steps;i++){
   p.x+=dx/steps;p.z+=dz/steps
   for(let j=0;j<2;j++){
    if(lastArea===s.area)for(const b of occupied)push(p,b,.54)
    for(const b of areas[s.area].blocks)push(p,b,.267)
   }
  }
  return hypot(x-p.x,z-p.z)
 }
 function pick(s,p){
  let best=null,score=Infinity
  const fx=-sin(p.yaw),fz=-cos(p.yaw)
  for(const q of targets(s)){
   const x=q.x-p.x,z=q.z-p.z,d=hypot(x,z),cosine=(fx*x+fz*z)/max(.001,d)
   const low=q.kind==='clue'||q.kind==='body'
   if(d>(q.kind==='ritual'||q.kind==='report'?3.85:2.86)||d>.52&&cosine<.57)continue
   if(blocked(areas[s.area].blocks,p,q))continue
   const tilt=atan2(low?-1.38:q.kind==='npc'?-.16:-.51,d)
   const cost=.31*d+3.4*(1-cosine)+.91*abs(p.pitch-tilt)
   if(cost<score){score=cost;best=q}
  }
  return best
 }
 return {render,move,pick,resize,camera,areas}
}
