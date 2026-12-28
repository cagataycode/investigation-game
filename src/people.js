import {sculptHead} from './sculpt.js'
import {complexion} from './complexion.js'
import {dress,weave} from './tailor.js'
import * as T from 'three'

const {sin,cos,PI,abs,max,min,sqrt,acos,atan2,exp}=Math
const TAU=2*PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x)
const mix=(x,y,t)=>x+(y-x)*t, smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const bell=(x,w)=>exp(-x*x/(w*w))
const shades=[0x302a25,0x523424,0x231e1b,0x804d2f,0x615248,0x32221d,0x988577]
const coats=[0x664a38,0x633636,0x615a46,0x645044,0x425960,0x4d483f,0x324657,0x283744,0xcac6b6,0x4d433b,0x3b5961,0x28272a,0x4b5541,0x8c8271,0x724641,0x5a4f3d,0x778588,0x53443c,0x465059,0x534539,0x453440,0x252629,0x202c3c,0x19191b]

// Centimetres. Each record stores positions, UVs, then normals and jaw weights.
// The base sculpt and UVs come from Şişli Köy. The skin was baked again without wounds.
function readSculpt(buffer){
 let byte=0
 function take(Type,count){const a=new Type(buffer,byte,count);byte+=a.byteLength;return a}
 return ['face','eyes','upper','lower','hand'].map(name=>{
  const [n,k]=take(Uint16Array,2)
  return {name,n,p:take(Int16Array,3*n),uv:take(Uint16Array,2*n),normal:take(Int8Array,4*n),tri:take(Uint16Array,3*k)}
 })
}

// One skin draw and one clothing draw per person. All positions start in the bind pose.
function surface(){
 const pos=[],color=[],norm=[],uv=[],bones=[],weights=[],tri=[]
 function vertex(b,x,y,z,c,u,v,other=b,w=0,n=null){
  pos.push(x,y,z);color.push(c.r,c.g,c.b);uv.push(u,v)
  bones.push(b.slot,other.slot,0,0);weights.push(1-w,w,0,0)
  if(n)norm.push(n.x,n.y,n.z)
 }
 function attach(parent,skeleton,material){
  const g=new T.BufferGeometry()
  for(const [name,list,k] of [['position',pos,3],['color',color,3],['uv',uv,2],['skinWeight',weights,4]])
   g.setAttribute(name,new T.Float32BufferAttribute(list,k))
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
  g.setIndex(tri)
  if(norm.length)g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  else g.computeVertexNormals()
  const mesh=new T.SkinnedMesh(g,material)
  parent.add(mesh);mesh.bind(skeleton)
  mesh.boundingSphere=new T.Sphere(V(0,95,0),115)
  mesh.receiveShadow=true;mesh.castShadow=true
 }
 return {vertex,tri,attach,count:()=>pos.length/3}
}

function tailor(dst){
 // Profiles run from hem to neck. A ring holds height, half-width, depth, forward
 // offset, lateral offset and shade. Repeated radii mark cuffs, seams and folds.
 function loft(b,c,rings,n=16,wrinkle=0,edit=null){
  const first=dst.count(),ink=C(c)
  let length=0
  for(let j=0;j<rings.length;j++){
   const [h,w,d,z0=0,x0=0,tone=1]=rings[j]
   if(j)length+=Math.hypot(h-rings[j-1][0],w-rings[j-1][1])
   for(let i=0;i<=n;i++){
    const a=TAU*i/n
    const fold=wrinkle*(.62*sin(6*a+h*.12)+.38*sin(9*a-h*.16+1.6)+.25*sin(5*a+h*.68))
    const pt=V(x0+(w+fold)*sin(a),h,z0+(d+fold)*cos(a))
    const [bone=b,next=bone,amount=0]=edit?.(pt,a,j)||[]
    const shade=ink.clone().multiplyScalar(tone*max(.5,1+fold*.36))
    dst.vertex(bone,pt.x,pt.y,pt.z,shade,i/n*TAU*(w+d)/36,length/18,next,amount)
    if(i&&j){const k=first+j*(n+1)+i;dst.tri.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
   }
  }
 }
 function ball(b,c,x,y,z,w,h,d,tilt=0,n=10){
  const rings=[]
  for(let i=0;i<=6;i++){
   const a=PI*(i/6-.5)
   rings.push([y+h*sin(a),w*cos(a),d*cos(a),z,x,.87+.13*sin(a)])
  }
  loft(b,c,rings,n,0,p=>{
   if(tilt){const dx=p.x-x,dy=p.y-y;p.x=x+dx*cos(tilt)-dy*sin(tilt);p.y=y+dx*sin(tilt)+dy*cos(tilt)}
  })
 }
 function patch(b,c,points){
  const k=dst.count()
  for(const [x,y,z] of points)dst.vertex(b,x,y,z,C(c),x/18,y/18)
  for(let i=2;i<points.length;i++)dst.tri.push(k,k+i-1,k+i)
 }
 function cord(b,c,points,r,n=6){
  const path=points.map(q=>V(...q))
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(path),max(2,path.length*2),r,n,false)
  const start=dst.count(),p=g.attributes.position
  for(let i=0;i<p.count;i++)dst.vertex(b,p.getX(i),p.getY(i),p.getZ(i),C(c),i*.13,0)
  for(const i of g.index.array)dst.tri.push(start+i)
 }
 return {loft,ball,cord,patch}
}

export async function people(DATA){
 const [sculpt,{skinMat,skinUV,hairMat,groom}]=await Promise.all([
  fetch(DATA['residents.bin']).then(r=>r.arrayBuffer()).then(readSculpt),complexion(DATA)
 ])
 const wet=new T.MeshStandardMaterial({vertexColors:true,roughness:.27,side:T.DoubleSide})
 const wool=new T.MeshStandardMaterial({map:weave(),vertexColors:true,roughness:.84,side:T.DoubleSide})
 return function make(index,female,job){
  const i=index,police=i===22,killer=i===21||i===23,seed=i*73.42
  const root=new T.Group(),model=new T.Group(),bones=[]
  root.name=job||'Resident';root.add(model)
  function bone(parent,x,y,z=0){
   const b=new T.Bone()
   b.slot=bones.length;bones.push(b);b.at=V(x,y,z)
   b.position.copy(b.at).sub(parent?.at||V());(parent||model).add(b)
   return b
  }
  const height=police?1.012:(female?.962:1)+.037*sin(seed+2)
  const width=police?1.07:(female?.905:1)+.081*cos(seed+1)
  const waist=(female?14.1:16.5)+(width-.96)*10
  const eye=166,shoulder=145
  const hips=bone(null,0,89),chest=bone(hips,0,105),head=bone(chest,0,eye-7,1)
  const jaw=bone(head,0,eye-2,3)
  const sides=[-1,1].map(s=>{
   const arm=bone(chest,s*19.4,shoulder),fore=bone(arm,s*19.4,114),hand=bone(fore,s*19.4,89)
   const thigh=bone(hips,s*9,89),shin=bone(thigh,s*9,49),foot=bone(shin,s*9,8)
   return {s,arm,fore,hand,thigh,shin,foot}
  })
  const skin=surface(),cloth=surface(),{loft,ball,cord,patch}=tailor(cloth)
  const coat=coats[i],hair=shades[[1,3,2,0,5,6,0,4,1,2,5,6,3,4,1,6,0,1,4,0,5,2,0,2][i]]
  const ivory=0xddd4bd,coal=0x211c19,leather=0x37261e,brass=0xb99c63
  const cuff=police?0x2d3b4e:C(coat).multiplyScalar(.69)
  const locks=surface(),optics=surface()
  const {faceW,faceH,nose,brows,project,animate}=sculptHead({i,female,eye,head,jaw,bone,skin,skinUV,optics})
  const tint=C(0xffffff)
  function sculptPart(part,b,side){
   const {name,n,p,uv,normal,tri}=part,base=skin.count()
   for(let j=0;j<n;j++){
    let x=p[3*j]/1000,y=p[3*j+1]/1000,z=p[3*j+2]/1000
    const normalV=V(normal[4*j],normal[4*j+1],normal[4*j+2]).normalize()
    let w=normal[4*j+3]/127,blend=jaw,c=tint
    if(name==='hand'){
     normalV.x*=side
     // Carry the cut end inside the sleeve even when the palms turn up.
     blend=b.parent;w=smooth(-4.3,1.3,y)
     x=x*side+b.at.x;y+=b.at.y
     if(killer)c=C(0x453931)
    }else{
     c=C(0x8e7568)
     x*=faceW
     y=eye+faceH*(y+(name==="upper"?.28:.4))
     z+=2.79
    }
    skin.vertex(b,x,y,z,c,...skinUV(name,x,y,z,uv[2*j]/65535,uv[2*j+1]/65535),blend,w,normalV)
   }
   for(let j=0;j<tri.length;j+=3)
    skin.tri.push(base+tri[j],base+tri[j+(side<0?2:1)],base+tri[j+(side<0?1:2)])
  }
  for(const part of sculpt.slice(2,4))sculptPart(part,head,1)
  for(const {hand,s} of sides)sculptPart(sculpt[4],hand,s)
  groom({i,female,police,killer,seed,head,jaw,eye,faceW,faceH,nose,hair,brass,loft,ball,cord,patch,model,root,skin,cloth,locks,project,brows})
  const flat=[2,3,9,13,15,17,19].includes(i),peak=police||i===7
  if(peak||flat){
   const hat=flat?(i%2?0x4a4036:0x554f43):coat
   loft(head,hat,[[169.1,8.65,11.51,2],[170,9,11.8,2],[172.9,9.29,11.89,2],[173.1,9.45,12,2],[175,11.43,13.47,2],[177.76,11.39,13.84,2],[178.3,10.94,13.61,2],[179.21,6.4,9,2],[179.5,0,0,2]],28,flat?.15:.04,(p,a,k)=>{
    if(flat&&k>2){p.y-=max(0,cos(a))*(k===8?0:k===7?1.7:4.3);p.z+=1.46}
    else if(peak&&k>3&&k<8)p.y+=cos(a)*1.64
   })
   ball(head,peak?0x191719:hat,0,169.59,12,8.7,.46,5.5,0,24)
   if(peak){
    loft(head,coal,[[169.79,9.33,12.1,2],[170.7,9.44,12.18,2]],28)
    for(const s of [-1,1])ball(head,brass,s*7.14,170.16,10.03,.47,.47,.41)
    ball(head,brass,0,173.38,14.51,1.46,1.66,.47)
    ball(head,coat,0,173.33,14.94,.81,.94,.13)
    for(let k=0;k<3;k++)ball(head,brass,(k-1)*.52,175.18,15.17,.23,.49,.32)
   }
  }else if(killer||[5,6,11,12,14,20].includes(i)){
   const hat=killer?0x201e1c:cuff
   loft(head,hat,[[169,9.12,11.34,2],[170,9.6,12.2,2],[177,9.44,11.41,2],[180,8.43,10.1,2],[180.55,6.3,7.1,2],[179,0,0,2]],26,.13)
   ball(head,hat,0,169.82,2,female?12.4:14.2,.51,16,0,30)
   loft(head,female?0x723f35:coal,[[170,9.82,12.48,2],[172.68,9.92,12.43,2]],28)
  }else{
   if(i===8)loft(head,ivory,[[172.42,9.41,11,2],[176,11.41,11.4,2],[180,8,9.71,2],[180.1,0,0,2]],20,.21)
  }

  dress({i,female,police,killer,seed,width,waist,hips,chest,sides,cloth,loft,ball,cord,patch,coat,ivory,coal,leather,brass,cuff})
  model.updateMatrixWorld(true)
  const skeleton=new T.Skeleton(bones)
  skin.attach(model,skeleton,skinMat(i,female));cloth.attach(model,skeleton,wool)
  optics.attach(model,skeleton,wet)
  if(locks.count())locks.attach(model,skeleton,hairMat)
  model.scale.set(width*.01,height*.01,.01)

  // Some residents hold one wrist low in front. Others favour a bent elbow.
  const clasp=[1,4,8,11,14,16,18,21].includes(i)
  const leading=cos(seed+1)>.05?1:-1
  const restBend=.27+.38*(.5+.5*cos(seed*1.6))
  let walk=0,speech=0,prayer=0,last
  const down=V(0,-1,0),aim=V(),turn=new T.Quaternion(),offset=new T.Quaternion()
  function update(t,moving=false,talking=false,ritual=false,listener=null){
   const dt=last===undefined||t<last?1:t-last
   last=t
   walk=mix(walk,+!!moving,1-exp(-11*dt))
   speech=mix(speech,+!!talking,1-exp(-12*dt))
   prayer=mix(prayer,+!!ritual,1-exp(-4.4*dt))
   const phase=5.28*t+seed,step=sin(phase),breath=sin(t*1.86+seed)
   const sway=sin(.86*t+seed),accent=sin(t*4.2+seed)*sin(t*1.9)
   const opening=speech*max(0,.35+.27*sin(t*24.6)+.22*sin(t*14.73+1)+.17*sin(t*31))
   const idle=police?0:(1-walk)*(1-prayer)
   const loose=idle*(1-.79*speech)
   const balance=(2.25*leading+1.19*sin(t*.57+seed))*idle
   hips.position.y=88.73-.63*idle-4.21*walk*step*step-.39*prayer
   hips.position.x=balance+1.47*cos(phase)*walk+.49*sway*(1-walk)
   chest.rotation.set(.035+loose*(.033+.042*cos(seed))+.011*breath+.065*walk+.149*prayer+.041*speech*accent,
    loose*.118*sin(seed+2)-.081*step*walk+.035*sway*(1-walk),idle*.053*leading-.021*sway-.02*walk*cos(phase))
   const blink=bell((t+index*.17)%(3.4+.84*cos(seed))-.3,.073)
   head.rotation.set((police?.169:0)+loose*(.051+.108*sin(seed+1))+.023*sin(t*1.7+seed)+.056*speech*accent+.36*prayer-.051*walk,
    .101*loose*cos(seed)+.171*sin(.84*t+seed)*(1-.84*speech)*(1-prayer)+.034*sin(t*2.73),
    idle*(.092*cos(seed*1.73)-.046*leading)+.039*sin(t*1.26+seed)+.031*speech*accent)
   animate(t,speech,opening,prayer,loose,blink,accent,listener)
   for(const {s,arm,fore,hand,thigh,shin,foot} of sides){
    // Solve the hip and knee against an ankle target. The returning foot clears the ground.
    const swing=max(0,s*cos(phase)),lift=walk*9.3*swing*swing
    const z=walk*s*25.55*step+(1-walk)*s*3.1+idle*s*(2.5+3*sin(seed))
    const dy=hips.position.y-8-lift,d=min(80.99,Math.hypot(dy,z))
    const knee=acos((d*d-40*40-41*41)/(2*40*41))
    // Counter the sideways weight shift at the ankles.
    thigh.rotation.z=-balance/81
    thigh.rotation.x=-atan2(z,dy)-atan2(41*sin(knee),40+41*cos(knee))
    shin.rotation.x=knee
    foot.rotation.set(-thigh.rotation.x-knee+lift*.033,s*(.097*(1-.63*walk)+idle*(s===leading?.051:.169)),-thigh.rotation.z)
    const gesture=speech*(s<0?.84:.19)*(.65+.35*sin(t*2.68+seed))
    const bend=loose*(s===leading?restBend:.122)
    const hold=clasp?idle*(1-speech):0
    arm.rotation.set(mix(.09+.33*bend+.354*walk*s*step+.021*breath-.22*gesture,-.35,prayer),
     .056*s,mix(s*(.154+.031*bend+.025*sway+.123*gesture),s*.03,prayer))
    arm.rotation.x=mix(arm.rotation.x,-.218+s*.035,hold)
    arm.rotation.z=mix(arm.rotation.z,s*.086,hold)
    fore.rotation.set(-.247-bend-.108*walk-.84*gesture+.037*sway,-s*.17*bend,-s*(.05+.14*bend))
    if(hold>.001){
     offset.copy(arm.quaternion).invert()
     aim.set(-s*14.8,-10+s*2.7,14.4+s*1.4).normalize().applyQuaternion(offset)
     fore.quaternion.slerp(turn.setFromUnitVectors(down,aim),hold)
    }
    if(prayer>.001){
     // Elbows stay outside the ribs while the wrists meet in front of the sternum.
     offset.copy(arm.quaternion).invert()
     aim.set(-s*17.27,12.25,13.6).normalize().applyQuaternion(offset)
     turn.setFromUnitVectors(down,aim);fore.quaternion.slerp(turn,prayer)
    }
    hand.rotation.set(.082+.11*gesture,s*.12,-s*.09)
    if(hold>.001){
     offset.multiplyQuaternions(arm.quaternion,fore.quaternion).invert()
     turn.setFromEuler(new T.Euler(-.08,-s*.1,-s*1.07,'ZXY'))
     hand.quaternion.slerp(offset.multiply(turn),hold)
    }
    if(prayer>.001){
     offset.multiplyQuaternions(arm.quaternion,fore.quaternion).invert()
     turn.setFromAxisAngle(V(1,0,0),-PI+.095)
     hand.quaternion.slerp(offset.multiply(turn),prayer)
    }
   }
  }
  update(0)
  return {root,update}
 }
}
