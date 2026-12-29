import * as T from 'three'
import {ages,profile} from './sculpt.js'

const {sin,cos,PI,abs,max,min,exp}=Math
const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const bell=(x,w)=>exp(-x*x/(w*w))

// Centre the UV layout on the bind head. Keep the nose and lips planar,
// stretch around the temples and reserve the far edges for ear cartilage.
function skinUV(name,x,y,z){
 if(name==='ear')return [.5+Math.sign(x)*(12.65-z*.77)/32,(y+19)/32]
 const side=smooth(4,7,abs(x))
 x+=Math.sign(x)*side*max(0,8-z)*.45
 y=mix(y,-16+y*.065,1-smooth(-3,1,z))
 return [.5+x/32,(y+19)/32]
}

export async function complexion(DATA){
 const loader=new T.TextureLoader()
 const [normalMap,roughnessMap,...shades]=await Promise.all(
  ['skinDetail','dermis','rose','peach','amber','shaven','umber','weathered']
   .map(name=>loader.loadAsync(DATA[name+'.webp'])))
 for(const map of shades)map.colorSpace=T.SRGBColorSpace
 const hairMat=new T.MeshStandardMaterial({map:fibres(),roughness:.64,vertexColors:true,side:T.DoubleSide,alphaTest:.39})
 // Sky reflected from fine hair is most visible at grazing angles.
 // Use the scene's indirect illumination so this also fades in darkness.
 hairMat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <map_fragment>',`
    #include <map_fragment>
    // Sparse brows reveal skin between the fibres at their roots and tips.
    if(vMapUv.y<.243){
     float density = smoothstep(.015,.23,vMapUv.x)*(1.-smoothstep(.59,.99,vMapUv.x));
     float edge = abs(vMapUv.y-.127)*9.;
     float coverage = clamp(.08+.27*(1.-density)+.29*edge+.25*(1.-sampledDiffuseColor.a),0.,.78);
     diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.39,.196,.134),coverage);
    }`)
   .replace('#include <opaque_fragment>',`
   float rim = 1.-abs(dot(normal,normalize(vViewPosition)));
   float glint = pow(max(0.,dot(normal,normalize(vec3(-.2,.69,.74)))),8.);
   vec3 sky = reflectedLight.indirectDiffuse / max(diffuseColor.rgb,vec3(.008));
   outgoingLight += sky * (rim*rim*.028+glint*.021)*sampledDiffuseColor.r;
   #include <opaque_fragment>`)
 }
 function skinMat(i,female){
  if(i===23)i=21
  const age=ages[i]
  const map=shades[female?(age>=53?2:[1,6,8,16].includes(i)?0:1):age>=51?5:[0,2,15,17,19].includes(i)?4:3]
  const scale=(female?.46:.57)+age*.004
  const color=new T.Color([0xfffaf5,0xffeee6,0xe9d5bd,0xf6eae9,0xf1dfd1,0xfff6ef][i%6])
  color.multiplyScalar((female?1.12:.96)+.08*cos(4.41*i))
  const mat=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(scale,scale),
   color,vertexColors:true,roughnessMap,roughness:1})
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader
    .replace('#include <opaque_fragment>',`
     float facing = max(dot(normal,normalize(vViewPosition)),0.);
     vec3 bounce = reflectedLight.indirectDiffuse * vec3(.64,.59,.56) * facing;
     outgoingLight += bounce * (1.-smoothstep(.07,.34,totalDiffuse.r));
     outgoingLight *= vec3(1.,1.02,1.065)/(1.+.42*max(outgoingLight.r-.18,0.));
     #include <opaque_fragment>`)
  }
  return mat
 }
 return {skinMat,skinUV,hairMat,groom}
}

// A strip of combed fibres and a pair of softer, feathered edges for
// hairlines and brows. Reuse the same strand field across every resident.
function fibres(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 let seed=217
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function ink(width,light){
  ctx.strokeStyle='rgb('+[light,light,light].join(',')+')'
  ctx.lineWidth=width;ctx.stroke()
 }
 for(let k=0;k<1650;k++){
  const x=rand()*512,wave=8*sin(x*.085)+7*rand(),end=307+78*rand()
  const tone=51+178*rand()+29*sin(.28*x)
  for(const d of [-512,0,512]){
   const u=x+d
   ctx.beginPath();ctx.moveTo(u,rand()*55)
   ctx.bezierCurveTo(u+wave,120,u-wave,212,u+wave*.48,end)
   ink(.81+rand()*1.95,tone)
  }
 }
 for(let k=0;k<363;k++){
  const t=rand(),x=15+t*402,y=421+rand()*57+(rand()-.5)*36
  const dx=18+63*t+rand()*20,dy=-(y-434)*.8-26+42*t+17*rand()
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.32,y+dy*.82,x+dx,y+dy)
  ink(1.04+rand()*1.77,83+rand()*164)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.wrapS=T.RepeatWrapping
 tex.anisotropy=4
 return tex
}

function groom({i,female,seed,head,jaw,eye,faceW,faceH,hair,brass,ball,cord,project,brows,locks}){
 if(i===23){i=21;seed=i*73.42}
 const pale=[5,11,15,18,20].includes(i)
 const tint=new T.Color(hair).lerp(new T.Color(0xa19788),pale?.37:.041)
 const bun=female&&[1,8,14,18,20].includes(i)
 const bob=female&&!bun
 const covered=![0,1,4,10,16,18].includes(i)
 const part=({0:-.48,1:.41,4:.03,10:-.17,16:-.58,18:.51})[i]??.34
 const wave=female?.75:.32
 const yAt=h=>eye+h*faceH

 // Each ribbon follows the head in its bind pose. Vertical texture
 // coordinates run down the individual hairs, from root to tip.
 function ribbon(b,n,m,point){
  const first=locks.count()
  for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
   const [x,y,z,u,v,tone]=point(k/n,j/m)
   locks.vertex(b,x,y,z,tint.clone().multiplyScalar(tone),u,1-v/512)
   if(j&&k){
    const p=first+j*(n+1)+k
    locks.tri.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
   }
  }
 }

 // Follow the skull section, adding depth for pomade, waves and a part.
 function scalp(a,h,lift){
  h=min(10.6,h)
  const j=profile.findIndex(p=>p[0]>=h),r=profile[j-1],s=profile[j]
  const t=(h-r[0])/(s[0]-r[0]),front=cos(a)>0
  const w=mix(r[1],s[1],t),d=front?mix(r[2],s[2],t):mix(r[3],s[3],t)
  const side=sin(a),facing=cos(a)
  const fall=smooth(7,10.6,h)
  const depth=lift*(1-fall)
  return [faceW*(w+depth)*side,yAt(h)+lift*smooth(2,9,h),
    3+Math.sign(facing)*(abs(d)+depth)*abs(facing)**(front?.70:1)]
 }
 function hairline(a){
  const angle=abs(a)
  return mix(5.85+.22*sin(4*a+seed)-.39*bell(a,.27)+.68*bell(angle-.68,.18),
   -.74-.9*bell(angle-1.19,.13)+2.36*bell(angle-1.58,.26)-
   6.72*smooth(1.63,2.38,angle),smooth(.65,1.35,angle))
 }
 const parting=a=>bell(a-part,.056)
 ribbon(head,72,22,(u,t)=>{
  const a=(u-.5)*2*PI,line=hairline(a)
  const h=mix(line,10.6,sin(t*PI*.5))
  const arc=a-part*.88*sin(t*PI)*bell(a,1.12)
  const fullness=.65+wave*(.71+.2*cos(14*a+3*t)+.18*sin(22*a+t))-.43*parting(a)
  const volume=mix(.1,fullness,smooth(0,.27,t))+.19*smooth(.8,1.4,abs(a))
  const lift=covered?mix(volume,.21,smooth(1.58,3.54,h)):volume
  return [...scalp(arc,h,lift),u*6,2+295*t,
   (.9+.19*cos(18*a+2*t)+.07*sin(55*a))*(.67+.88*smooth(0,.31,t))*(1-.64*parting(a))]
 })

 if(!covered){
  // Curve both sides of the part toward the ears. Adjacent rows
  // share positions, so no hard edges separate the ridges of the waves.
  for(const s of [-1,1]){
   const long=s*part<0
   function sweep(row,t){
    const angle=part+s*(.008+t*(1.78-s*part+.29*row))
    const strand=sin(31*row+2.7*sin(6*t+seed)+cos(10*row))
    const dip=i===16?2.16:i===10?1.42:i===1?1.02:i===0?.73:.45
    const h=mix(5.62+4.31*row,.24+3.99*row,t)+
     (long?1.43:.91)*sin(t*PI)-(dip-dip*.88*row)*sin(2*t*PI+row*2)+
     .14*sin(16*t+row*7+seed)*sin(t*PI)
    const lift=.24+(.89+wave)*sin(t*PI)**.63+
     (.11*strand+.075*sin(16*row+4*t))*sin(t*PI)+.17*row
    const light=(1.34+.22*strand+.28*cos(53*row+seed)+.26*sin(82*row))*(.48+.65*sin(t*PI)**.5)
    return [...scalp(angle,min(10.49,h),lift),row*1.63,2+377*t,light]
   }
   ribbon(head,48,21,sweep)
   // Shorter, thinner strands break up the edge above each temple.
   for(let j=0;j<21;j++){
    const phase=seed+6.46*j+j*j*.27,depth=.03+.29*sin(phase)**2
    ribbon(head,1,16,(u,v)=>{
     const t=.016+.9*v,r=.14*(j/21)**3
     const [x,y,z]=sweep(r,t)
     const stray=sin(v*PI)*(.19*sin(phase+v*5)-.042)
     return [x+s*depth*t,y+stray+(.024+.038*sin(phase)**2)*u*(1-v),z+depth*cos(t*PI*.58),
      j*.084+.015*u,8+355*v,1.83+.9*cos(phase)]
    })
   }
  }
 }
 if(bob||bun){
  // A shaped outer layer carries volume behind the ears, clear of the collar.
  ribbon(head,56,18,(u,t)=>{
   const edge=(bob?.96:1.04)+(bun?.83:.19)*smooth(.21,.89,t)+.064*cos(7*t+seed)
   const a=edge+u*(2*PI-2*edge),wave=sin(21*a+sin(7*t+seed))
   const length=bob?15.6+1.53*sin(seed):12.61
   const h=6.9-length*t+.54*t*wave
   const w=7.02+2.06*sin(t*PI)+.37*wave-.49*t-(bun?1.17:0)*smooth(.31,.77,t)
   const z=cos(a)*((bob?11.2:10.4)+.94*sin(t*PI)+.39*wave)-1.21*t
   return [sin(a)*w*faceW,yAt(h),3+z,u*6,2+t*380,.94+.37*wave+.34*sin(t*PI)]
  })
  if(bun)ribbon(head,40,18,(u,v)=>{
   const a=u*2*PI,d=sin(v*PI),h=cos(v*PI)
   const r=(4.72+.29*sin(a*11+v*6))*d
   return [r*sin(a+v*2),yAt(-5.4+4.63*h),-7.5+r*cos(a+v*2),u*4,45+274*v,1.27+.38*sin(a*11+v*6)]
  })
 }
 for(const s of [-1,1]){
  const brow=brows[s<0?0:1]
  ribbon(brow,23,6,(t,v)=>{
   const x=s*(.88+4.98*t)*faceW
   const arch=sin(PI*t*(.93+.085*cos(seed)))*(female?.52:.36)+
    (.18*sin(seed)+.09*cos(seed+s))*t+.068*sin(t*9+seed)
   const thick=(female?1.12:1.29)+.19*sin(seed)
   const y=yAt(1.19+(female?.19:0)+arch+(v-.5)*thick*(.67+.33*smooth(0,.23,t)-.67*t**2))
   const z=project(x,y)??10
   // Taper into the complexion along both edges and at the roots.
   const fade=1-sin(v*PI)*smooth(0,.27,t)*(1-smooth(.62,1,t))
   const shade=(pale?.58:female?.94:1.01)*(1+fade*.52)
   return [x,y,z+.042+.039*sin(v*PI),t,505-v*113,shade]
  })
  if(i===1||i===20)ball(head,brass,s*7.04*faceW,yAt(-4.81),2.75,.39,.61,.41)
  if([0,5,7,9,13,15,19,22].includes(i)){
   const wide=i===22?3.36:i===0?3.21:i===7?2.46:3.05+.43*cos(seed)
   const length=i===5||i===15?1.72:i===22?1.4:1.19+.23*sin(seed)
   const droop=i===22?.34:i===7?.13:i===9?1.04:.75+.29*cos(seed)
   ribbon(head,25,9,(u,t)=>{
    const x=s*(-.014+(wide-.99)*u+t*(.035+.91*u))*faceW
    const y=yAt(-5.04-droop*u*u-.17*cos(4*u)-t*(length+.33*u+.081*sin(u*22)))
    const z=project(x,y)??11.58
    const body=sin(u*PI)**.52
    return [x,y,z+.086+t*.33+body*.55*sin(t*PI)+.042*sin(35*u),u*.62,3+t*378,
     (.72+.68*sin(t*PI))*(1.1+.19*sin(46*u+seed))]
   })
  }
  if(i===15||i===19){
   // Find the tangent to the cheek so the whiskers wrap around
   // the jaw even on a broader face or a narrow chin.
   ribbon(jaw,32,18,(u,t)=>{
    const h=-8.05-.97*bell(u-.26,.18)+5.67*u*u
    const y=yAt(mix(h,(i===15?-14.61:-13.03)+4.38*u*u,t))
    let left=0,right=8.1
    for(let n=0;n<9;n++){
     const x=(left+right)*.5
     if(project(s*x,y)===null)right=x
     else left=x
    }
    const a=1.42*u
    const x=s*left*sin(a)
    const z=project(x,y)??3
    const drape=(i===15?11.8:10.91)-6.29*u*u
    const depth=max(z,mix(z,drape,smooth(.11,.61,t)))
    const lift=.085+sin(t*PI*.78)*(.98+.14*sin(34*u))
    return [x+s*lift*sin(a),y,depth+lift*cos(a),u*1.61,4+t*377,1.04+.37*sin(45*u+t*.66)]
   })
  }
  if([5,14,18,20].includes(i)){
   const metal=i===14?0x574236:0xa48259
   const rim=t=>[s*(3.28*faceW+2.14*cos(t)),eye-.17+1.89*sin(t),13.58-.37*cos(t)]
   for(const k of [0,1])cord(head,metal,Array.from({length:11},(_,j)=>rim(PI*(k+j/10))),.071)
   cord(head,metal,[rim(0),[s*6.86,eye,9.3],[s*7.58*faceW,eye+.89,3.8],[s*7.42*faceW,eye+.26,1.4]],.067)
   if(s===1)cord(head,metal,[rim(PI),[0,eye+.43,14.18],[-rim(PI)[0],eye-.17,13.95]],.083)
  }
 }
}
