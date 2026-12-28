import {spots} from './plants.js'
import {extent,clearance,paths} from './survey.js'
const {PI,sin,cos,abs,min,max,hypot,exp}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
export function tree(k,x,z){
 const {rf,v,block,line,card}=k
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

export function landscape(k,town,api){
 const {plan,buildings}=api
 const path=paths(plan.roads)
 const halfX=extent.x,halfZ=extent.z
 const beck=town?null:new Map(plan.beck.map(([x,z])=>[z,x]))
 const stream=x=>beck.get(Math.floor(x))+(x-Math.floor(x))*(beck.get(Math.floor(x)+1)-beck.get(Math.floor(x)))
 const {rf,card,block,box,ball,line,v,plane}=k
 // The playable ground stays close to the floors, then climbs into the moors.
 function rise(x,z){
  const u=max(0,abs(x)-halfX-1),w=max(0,abs(z)-halfZ-1)
  return hypot(u,w)*(.43+.12*sin(x*.13)+.18*cos(z*.16)+.07*sin(x*.49+z*.3))
 }
 const road=town?'road':'dirt'
 const b=k.batch(road),n=v(0,1,0)
 // Lower the middle of the carriageway just enough to expose the stone kerbs.
 const step=.5,cols=2*halfX/step+1
 for(let j=0;j<=2*halfZ/step;j++){
  const z=j*step-halfZ
  for(let i=0;i<cols;i++){
   const x=i*step-halfX,a=abs(x),edge=path(x,z)
   const grooves=exp(-23*(edge-.83)**2)
   let h=town?-.049*clamp((3.5-a)*4,0,1)*clamp(25-abs(z),0,1):-.011*grooves
   if(!town&&abs(x-stream(z))<1.8)h=-1
   h+=.004*sin(3*x+z)*cos(z*2.7)+rf(-.003,.002)-.009
   let c=town?.89:.96-.36*grooves
   c*=.93+.09*cos(.81*x+1.15*z)*sin(2.4*z)+rf(-.06,.08)
   let gap=1.1
   for(const p of buildings)gap=min(gap,clearance(p,x,z))
   c*=.48+.52*clamp(gap,0,1)
   if(town)c*=.68+.32*clamp(3.9-edge,0,1)
   else c*=1-.37*clamp(edge-1.6,0,1)
   const id=b.p.length/3,scale=town?3.2:2.68
   k.vert(b,x,h,z,n,x/scale,-z/scale,town?[.83*c,.9*c,c]:[c*(1-.38*clamp(edge-1.6,0,1)),.94*c,.81*c*(1-.39*clamp(edge-1.6,0,1))])
   if(i&&j)b.i.push(id-cols-1,id-1,id,id,id-cols,id-cols-1)
  }
 }
 if(town){
  for(const s of [-1,1])for(let i=-26;i<25;i++){
   box('base',3.35*s,s<0&&abs(i+.5)<2?-.077:-.041,i+.5,.205,.095,.99,rf(.8,1.3))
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
 for(let z=-112;z<112;z+=2)for(let x=-112;x<112;x+=2){
  if(x>=-halfX+2&&x<halfX-2&&z>=-halfZ+2&&z<halfZ-2)continue
  const p=(a,b)=>v(a,rise(a,b)-.13,b)
  plane('earth',p(x,z+2),p(x+2,z+2),p(x+2,z),p(x,z),[.28,.39,.39])
 }
 // The roads run to both ends of each settlement, bounded by garden walls or field fences.
 function fence(x,z,yaw,length){
  k.local(x,0,z,yaw,()=>{
   const m=Math.ceil(length/1.82)
   for(let j=0;j<=m;j++)box('beam',length*(j/m-.5),.563,0,.131,rf(1.13,1.31),.126,.79)
   for(const h of [.31,.69,1.01])box('planks',0,h,.071,length,.119,.052,.9)
   block(0,0,length,.19,1.21)
  })
 }
 for(const side of [-1,1]){
  const boundary=(x,z,yaw,length)=>{
   if(!town){fence(x,z,yaw,length);return}
   k.local(x,0,z,yaw,()=>{
    box('rock',0,.635,0,length,1.43,.34,1.4)
    box('moss',0,1.36,0,length,.14,.41,1.23)
    for(let i=0;i<length;i+=5){
     box('masonry',i-length/2,.72,0,.53,1.64,.52,1.17)
     box('base',i-length/2,1.6,0,.62,.18,.61,1.4)
    }
    block(0,0,length,.43,1.42)
   })
  }
  boundary(0,side*halfZ,0,halfX*2)
  boundary(side*halfX,0,PI/2,halfZ*2)
 }
 // Layers of trees, close trunks branch individually.
 for(let i=0;i<2200;i++){
  const x=rf(-98,98),z=rf(-94,94)
  if(abs(x)<halfX+2&&abs(z)<halfZ+2)continue
  const h=rf(6,18),fir=rf()<.79
  for(let j=0;j<2;j++)card(fir?Math.floor(rf(0,3)):4,x,rise(x,z)-1.4,z,PI*j/2+.24,h*(fir?.48:1.04),h,rf(.37,.78))
 }
 for(const [x,z] of town?[[5,24],[-6,-24],[-14,-5.72],[3.9,19.7]]:[
  [5.1,9.18],[-5.21,17.35],[-5.95,-7.28],[7.2,-6.88],[10.78,.74],[-6.3,8.2],[-4.7,-15.58],[5.3,-15.6],[-8,-16.3],[6.36,18.48]
 ])tree(k,x,z)
 for(let i=0;i<(town?3800:19000);i++){
  const x=rf(-halfX,halfX),z=rf(-halfZ,halfZ),edge=path(x,z),a=rf(0,PI)
  if(edge<1.76||!town&&abs(x-stream(z))<2.4)continue
  if(town&&min(halfX-abs(x),halfZ-abs(z))>1.3)continue
  if(buildings.some(b=>clearance(b,x,z)<.14))continue
  if(edge<2.9+sin(2*z)*.6&&rf()<.78)continue
  const h=rf(.08,.45)*(edge<3.86?.53:1)
  card([30,7,22,23,16][i%5],x,-.018,z,a,h*rf(1,2.2),h,rf(.61,1.13),rf(-.13,.19))
  if(i%8===0&&abs(x)>5.6)card(6,x,-.021,z,a,1.3,.52,.71,.13)
 }
 for(let i=0;i<410;i++){
  const z=rf(-22,22),x=(rf()<.5?-1:1)*(town?rf(3.05,3.23):rf(2.36,4.76))
  if(api.shelter(x,z))continue
  const y=town?-.033:.009,r=rf(.05,.23)
  k.local(x,y,z,rf(0,PI),()=>plane('flora',v(-r,0,r),v(r,0,r),v(r,0,-r),v(-r,0,-r),.93,spots[24]))
 }
}
