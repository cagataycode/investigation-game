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

function weave(){
 const data=new Uint8Array(128*128*4)
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const i=(128*y+x)*4
  const grain=15*sin(87*x+16*y*y)+10*cos((x+y)*PI*.5)+8*cos((x-y)*PI*.25)
  data[i]=data[i+1]=data[i+2]=220+grain;data[i+3]=255
 }
 const tex=new T.DataTexture(data,128,128)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}

export async function people(DATA){
 const loader=new T.TextureLoader()
 const [sculpt,map,normalMap]=await Promise.all([
  fetch(DATA['residents.bin']).then(r=>r.arrayBuffer()).then(readSculpt),
  loader.loadAsync(DATA['residents.jpg']),loader.loadAsync(DATA['residentsN.jpg'])
 ])
 map.colorSpace=T.SRGBColorSpace
 const skinMat=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.72,.72),vertexColors:true,roughness:.62})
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
  const jaw=bone(head,0,eye-2,3),lid=bone(head,0,eye-.15,10.25)
  const sides=[-1,1].map(s=>{
   const arm=bone(chest,s*19.4,shoulder),fore=bone(arm,s*19.4,114),hand=bone(fore,s*19.4,89)
   const thigh=bone(hips,s*9,89),shin=bone(thigh,s*9,49),foot=bone(shin,s*9,8)
   return {s,arm,fore,hand,thigh,shin,foot}
  })
  const skin=surface(),cloth=surface(),{loft,ball,cord,patch}=tailor(cloth)
  const coat=coats[i],hair=shades[[1,3,2,0,5,6,0,4,1,2,5,6,3,4,1,6,0,1,4,0,5,2,0,2][i]]
  const ivory=0xddd4bd,coal=0x211c19,leather=0x37261e,brass=0xb99c63
  const cuff=police?0x2d3b4e:C(coat).multiplyScalar(.69)
  const faceW=(female?.943:1)+.066*cos(seed+4),faceH=(female?.938:1)+.045*sin(seed)
  const eyes=[-1,1].map(s=>bone(head,s*3.25*faceW,eye-.15*faceH,10.25))
  const tint=C(0xffede1).multiplyScalar(1.11+.18*sin(seed+1))
  const chin=(female?.70:.84)+.07*sin(seed+2)
  const nose=(female?-.99:-.22)+.54*cos(seed)
  function sculptPart(part,b,side){
   const {name,n,p,uv,normal,tri}=part,base=skin.count()
   for(let j=0;j<n;j++){
    let x=p[3*j]/1000,y=p[3*j+1]/1000,z=p[3*j+2]/1000
    const normalV=V(normal[4*j],normal[4*j+1],normal[4*j+2]).normalize()
    let w=normal[4*j+3]/127,blend=jaw,c=tint
    if(name==='hand'){
     normalV.x*=side
     x=x*side+b.at.x;y+=b.at.y
     if(killer)c=C(0x453931)
    }else{
     const sideX=abs(x),front=smooth(3,8,z)
     const neck=(1-smooth(-15,-4,y))*(1-smooth(1.4,7,z))
     const dist=Math.hypot(sideX-3.25,y+.15,z-7.25)
     if(name==='face'&&dist<2.1&&y>-.3){
      w=(1-smooth(1.51,2.1,dist))*smooth(-.23,.1,y-.09*(sideX-3.35))
      blend=lid
     }
     if(name==='eyes'){c=C(0xe9ddd2);w=1;blend=eyes[x<0?0:1]}
     if(name==='face'&&female&&z>8.5&&Math.hypot(x*.32,(y+7.38+.055*x*x)*.9)<1)c=C(0xe59a90)
     // Narrow the mandible independently from the cheeks and tuck the neck inside the collar.
     x*=faceW*mix(chin,1,smooth(-11,-2.5,y))*mix(1,.59,neck)
     // Soften the broken bridge and vary cheek fullness without moving the eyelids.
     x-=.44*bell(y+1.9,1.3)*smooth(8.5,10.5,z)*bell(sideX,1.7)
     z+=(.24+.32*sin(seed))*bell(y+4.8,2.1)*bell(sideX-4.1,1.66)*front
     z+=nose*bell(sideX,1.93)*bell(y+3.45,2.2)*front
     z-=front*bell(y-1.6,1.18)*(female?.77:.22)
     z=mix(z,z*.51-1.4,neck)
     z+=3
     y=eye+faceH*y+front*bell(y+7.8,1.5)*smooth(1,3,sideX)*.27
    }
    skin.vertex(b,x,y,z,c,uv[2*j]/65535,uv[2*j+1]/65535,blend,w,normalV)
   }
   for(let j=0;j<tri.length;j+=3)
    skin.tri.push(base+tri[j],base+tri[j+(side<0?2:1)],base+tri[j+(side<0?1:2)])
  }
  for(const part of sculpt.slice(0,4))sculptPart(part,head,1)
  for(const {hand,s} of sides)sculptPart(sculpt[4],hand,s)
  // The head sculpt ends along the hairline. A swept cap of hair continues it down to the nape.
  const bun=female&&[1,8,14,18,20].includes(i),bob=female&&!bun
  loft(head,hair,[[156,4.7,4.2,-2],[159,6.8,6,-1.7],[164,7.77,7.4,-.9],[167,8.5,9.7,.3],[170,8.52,10.64,1.8],[172,8.25,10.55,2.1],[175,7,9,2],[177.4,4.4,6.4,1.8],[178.4,.01,.01,2]],32,.17,(p,a,k)=>{
   p.x*=faceW
   if(k<5)p.y+=(5-k)*2.12*max(0,cos(a))
   p.y+=.36*sin(3*a+seed)
  })
  if(bun)ball(head,hair,0,161,-8.6,5.17,5.3,4.1,0,16)
  const moustache=[0,5,7,9,13,15,19,22].includes(i)
  for(const s of [-1,1]){
   const brow=2.12*faceH,down=female?.68:.15
   cord(head,hair,[[1.18*s*faceW,eye+1.23,14.05-down],[3*s*faceW,eye+brow,13.69-down],[4.4*s*faceW,eye+brow,12.96-down],[5.53*s*faceW,eye+1.69,11.86-down]],female?.245:.36)
   ball(head,hair,s*7.32*faceW,166.1,5.5,1.03,3.98,1.65,-s*.13)
   if(bob||bun){
    ball(head,hair,s*6.86*faceW,164,1,bob?2.91:2.33,bob?8.7:6.12,6.4,s*.07,14)
    ball(head,hair,s*6.46*faceW,169.5,8,2.4,4.82,3.48,s*.36,14)
    for(let k=0;k<6;k++)
     cord(head,C(hair).multiplyScalar(.77+k*.11),[[s*(3+k*.47),174,10.3-k*.22],[s*(6+k*.32),171,11.3-k*.39],[s*(7+k*.27),168,9.1-k*.42],[s*(7.4+k*.34),165,5.3-k*.35]],.28)
    if(i===1||i===20)ball(head,brass,s*7.84,161.4,5.05,.51,.86,.51)
   }
   if(moustache){
    const y=eye-6.39*faceH,z=13.23+nose*.19
    ball(head,hair,s*1.52,y,z-.32,1.94,.76,.98,-s*.28,14)
    for(let k=0;k<9;k++){
     const a=k/9
     cord(head,C(hair).multiplyScalar(.69+.72*sin(8*k)**2),
      [[s*(.22+a*2),y+.65,z+.03-a*.37],[s*(.67+a*2),y+.27,z+.57-a*.53],[s*(1.34+a*2.16),y-.42-a*.63,z+.52-a*.91]],.122,4)
    }
   }
   if([5,14,18,20].includes(i)){
    for(let k=0;k<2;k++){
     const path=[]
     for(let j=0;j<=8;j++){const a=PI*(j/8+k);path.push([s*(3.46+2.32*cos(a)),165.62+2.09*sin(a),14.14-.45*cos(a)])}
     cord(head,0x826849,path,.098)
    }
    cord(head,0x826849,[[s*1.24,166,14.52],[0,166.52,14.61],[-s*1.24,166,14.52]],.105)
    cord(head,0x826849,[[s*5.71,166,13.7],[s*7.63,166.4,8],[s*7.91,167,2.43]],.096)
   }
  }
  if(i===15||i===19){
   ball(jaw,hair,0,eye-11.8*faceH,10.75,4.34,i===15?3.62:2.23,3.08)
   for(const s of [-1,1])ball(jaw,hair,s*4.44,157.5,9.22,1.91,4.31,2.9,s*-.61)
  }
  const flat=[2,3,9,13,15,17,19].includes(i),peak=police||i===7
  if(peak||flat){
   const hat=flat?(i%2?0x4a4036:0x554f43):coat
   loft(head,hat,[[169.1,8.65,11.51,2],[170,9,11.8,2],[172.9,9.29,11.89,2],[173.1,9.45,12,2],[175,11.43,13.47,2],[177.76,11.39,13.84,2],[178.3,10.94,13.61,2],[179.21,6.4,9,2],[179.5,0,0,2]],28,flat?.15:.04,(p,a,k)=>{
    if(flat&&k>2){p.y-=max(0,cos(a))*4.3;p.z+=1.46}
    else if(peak&&k>3)p.y+=cos(a)*1.64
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
   ball(head,hair,-1.9,173.2,9.1,5.62,2.63,3.99,.23,18)
   if(i===8)loft(head,ivory,[[172.42,9.41,11,2],[176,11.41,11.4,2],[180,8,9.71,2],[180.1,0,0,2]],20,.21)
  }

  const apron=[0,1,3,10,13,16,19].includes(i)
  const tie=police||killer||[5,7,9,11].includes(i)
  const w=waist,belly=11.2+(width-1)*9
  const apronColor=i===19?0x503225:i===10?0x6a726a:0xb6ab92
  const pants=female?cuff:police?coat:i===3?0x394550:0x35312d
  const skirt=(p,a,k)=>{
   const leg=sides[p.x<0?0:1],load=1-smooth(63,95,p.y)
   if(p.y<49)return [leg.thigh,leg.shin,1-smooth(25,49,p.y)]
   return [hips,leg.thigh,load]
  }
  if(female||killer)loft(hips,pants,[[31,23,17,0,0,.62],[32,23.5,17.33],[43,22.64,16],[64,21.6,14.1],[83,20.36,14],[91,19.5,13],[104,w,11]],32,.82,skirt)
  else ball(hips,pants,0,92,0,18,11,12.4,0,18)
  loft(chest,coat,[[84,18.3,13.41],[85,18.71,13.23],[94,18.4,13],[100,w+1,belly],[104,w,belly],[110,w-.21,belly+.2],[115,w+.51,belly+.4],[122,17.4,12.36],[131,19,13.2],[138,20.5,12.63],[143,21.8,11.28],[146,22,10.36],[149,18.6,9.66],[151.5,11.57,8.68],[152,7.5,7.76],[152.1,0,0]],28,.25,p=>[hips,chest,smooth(91,113,p.y)])
  const collar=police?coat:ivory
  loft(chest,collar,[[148,9.7,9.45],[151,9.12,9.28],[154,8.37,8.34],[154.36,6.21,6]],22)
  if(tie){
   patch(chest,ivory,[[-7,149,10.83],[0,126,14.31],[7,149,10.83]])
   patch(chest,coal,[[-1.3,148,11.74],[-2.17,132,14.29],[0,126,14.5],[2.17,132,14.29],[1.3,148,11.74]])
   ball(chest,coal,0,147,11.6,2.04,2.09,1.2)
  }
  for(const s of [-1,1]){
   const panel=(c,pts)=>patch(chest,c,pts.map(([x,y,z])=>[s*x,y,z]))
   if(tie||female){
    const lapel=C(coat).multiplyScalar(1.31)
    panel(lapel,[[6,150,10.88],[13.2,144,9.63],[9,141.41,12.7],[12.68,139.76,11.41],[0,122,14.36]])
    panel(collar,[[0,150,11.31],[6,152,8.24],[8,148,10.97],[4.4,142,13.51]])
   }
   if(peak||killer){
    panel(cuff,[[5.17,129,13.41],[15.43,129,8.63],[15.43,118,7.4],[5.17,118,12.53]])
    panel(coat,[[5,129.44,13.84],[15.81,129.44,9.11],[15.81,126,9.1],[10,124,11.56],[5,126,13.89]])
    ball(chest,brass,10*s,126,11.83,.77,.77,.47)
    ball(chest,cuff,15*s,149.11,1,6.42,1.08,3.02,-s*.245)
    ball(chest,brass,10.7*s,150.88,1,.81,.73,.81)
   }
   if(apron)cord(chest,apronColor,[[s*7,151,7],[s*9,145,10.75],[s*9.15,136,12.65]],1.37)
  }
  if(apron){
   const rows=[[45,20,16],[47,20,16.3],[68,19.86,15.2],[88,18,14.74],[104,w,belly+1.53],[115,11,belly+1.82],[129,11,14.81],[137,11,14.54]]
   loft(hips,apronColor,rows,22,.31,(p,a,k)=>{
    const angle=(a-PI)*.47
    p.x=rows[k][1]*sin(angle)
    p.z=rows[k][2]*(.45+.55*cos(angle))
    if(p.y<95)return skirt(p)
    return [hips,chest,smooth(91,113,p.y)]
   })
  }else{
   for(let k=0;k<4;k++)ball(chest,peak?brass:coal,.46,110+5*k,k<2?belly+1:13.41,.84,.84,.51)
  }
  loft(hips,apron?apronColor:leather,[[100,w+1.51,belly+1.52],[104.2,w+1.29,belly+1.44]],24)
  if(!apron)cord(hips,brass,[[-2.55,104,belly+1.79],[2.55,104,belly+1.79],[2.55,100.21,belly+1.79],[-2.55,100.21,belly+1.79],[-2.55,104,belly+1.79]],.34)
  for(const {s,arm,fore,thigh,shin,foot} of sides){
   const x=s*19.4,l=s*9
   loft(arm,coat,[[89,4.76,4.71],[91,4.91,4.86],[95,5.1,5],[99,5.86,5.51],[106,6.12,6.1],[110,5.76,5.73],[112,6.22,6.78],[114,5.8,6.1],[116,6.4,6.3],[121,6.51,6.7],[133,7.36,7.15],[141,7.61,8.35],[145,6.62,7.68],[148,4.84,5.31],[150,0,0]],16,.27,p=>{
    p.x+=x;return [fore,arm,smooth(109,120,p.y)]
   })
   loft(fore,cuff,[[88,3.8,3.97,0,x],[88.34,5.01,5.17,0,x],[92,5.21,5.26,0,x],[92.4,4.78,4.81,0,x]],14)
   if(tie)loft(fore,ivory,[[86.75,4.16,4.33,0,x],[89,4.31,4.64,0,x]],14)
   for(let j=0;j<2;j++)ball(fore,peak?brass:coal,x+s*5.13,89.41+j*1.52,0,.32,.57,.57)
   if(police){
    for(let k=0;k<3;k++){
     const y=135-k*2.35
     patch(arm,ivory,[[x+s*6,y,4.83],[x+s*7.9,y-2.7,0],[x+s*7.9,y-4.1,0],[x+s*6,y-1.42,4.83]])
     patch(arm,ivory,[[x+s*6,y,-4.83],[x+s*7.9,y-2.7,0],[x+s*7.9,y-4.1,0],[x+s*6,y-1.42,-4.83]])
    }
   }
   if(!female){
    loft(thigh,pants,[[8,7.48,8.21],[10,7.43,8.56],[11,7.26,7.41],[13,7.51,8.11],[15,7.02,7.44],[24,7.01,7.35],[36,7.41,7.89],[43,7.17,7.52],[46,7.55,7.89],[49,7.16,7.91],[52,7.61,8.14],[61,8.62,8.96],[74,9.23,10.34],[86,9.71,11.06],[94,9.11,10.72]],16,.36,p=>{
     p.x+=l;return [shin,thigh,smooth(43,54,p.y)]
    })
   }else loft(shin,0x76513f,[[6,3.22,3.6,0,l],[14,3.21,3.6,0,l],[31,5.15,5.4,-1,l],[42,5.18,5.39,-1,l],[50,4.68,5,0,l]],14)
   const shoe=i%3?coal:leather
   loft(foot,0x171413,[[.25,5.47,13.43,5,l],[1.82,5.97,14,5,l],[2.28,5.86,13.89,5,l]],18)
   loft(foot,shoe,[[1.89,5.88,13.85,5,l],[3.25,5.83,13.61,5,l],[5.16,5.44,12.76,5,l],[6.26,5.24,10.53,3.11,l],[8.93,4.72,7.11,.8,l],[13.31,4.52,5.63,0,l],[14,3.62,4.55,0,l]],18,.086)
   for(let j=0;j<3;j++)cord(foot,0x594a3f,[[l-2,7+j*.71,11.7-j*1.3],[l,7.3+j*.71,12.41-j*1.3],[l+2,7+j*.71,11.7-j*1.3]],.14,4)
  }
  model.updateMatrixWorld(true)
  const skeleton=new T.Skeleton(bones)
  skin.attach(model,skeleton,skinMat);cloth.attach(model,skeleton,wool)
  model.scale.set(width*.01,height*.01,.01)

  // Some residents hold one wrist low in front. Others favour a bent elbow.
  const clasp=[1,4,8,11,14,16,18,21].includes(i)
  const leading=cos(seed+1)>.05?1:-1
  const restBend=.27+.38*(.5+.5*cos(seed*1.6))
  let walk=0,speech=0,prayer=0,last
  const down=V(0,-1,0),aim=V(),turn=new T.Quaternion(),offset=new T.Quaternion()
  function update(t,moving=false,talking=false,ritual=false){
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
   const glance=Math.tanh(3.2*sin(t*1.33+seed)+sin(t*3.6))
   for(const e of eyes)e.rotation.set(.045*loose*cos(t*.92+seed),.095*loose*glance,0)
   head.rotation.set((police?.169:0)+loose*(.051+.108*sin(seed+1))+.023*sin(t*1.7+seed)+.056*speech*accent+.36*prayer-.051*walk,
    .101*loose*cos(seed)+.171*sin(.84*t+seed)*(1-.84*speech)*(1-prayer)+.034*sin(t*2.73),
    idle*(.092*cos(seed*1.73)-.046*leading)+.039*sin(t*1.26+seed)+.031*speech*accent)
   lid.rotation.x=.88*max(blink,prayer)
   jaw.rotation.x=.142*opening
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
