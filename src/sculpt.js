import * as T from 'three'

const {sin,cos,abs,min,max,sqrt,exp,PI}=Math
const TAU=2*PI,V=(x,y,z)=>new T.Vector3(x,y,z),C=x=>new T.Color(x)
const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
const bell=(x,w)=>exp(-x*x/(w*w))
export const ages=[48,34,32,28,25,66,47,45,29,53,42,69,46,57,38,44,31,34,59,48,62,54,51,54]

// Centimetres from the eyes, before the 3 cm forward offset.
// Height, half-width, front and back of the skull.
export const profile=[
 [-18,5,3.8,-6.5],[-14,4.7,4.4,-6.7],[-12.6,4.6,5,-7],
 [-11.9,4.68,7.63,-7.3],[-11.25,4.91,8.98,-7.6],[-10.3,5.48,9.3,-7.91],
 [-9,6.03,9,-8.25],[-8,6.22,9.3,-8.65],[-6.8,6.47,9.58,-9.33],
 [-5,6.86,9.51,-10.07],[-3,7.24,9.11,-10.51],[-2,7.31,8.99,-10.67],
 [0,7.13,8.94,-10.8],[1.68,7.24,9.5,-10.81],[3,7.53,9.5,-10.7],
 [5,7.62,9.13,-10.19],[6.5,7.22,8.58,-9.4],[8,6.24,7.55,-8.21],
 [9,5.2,6.11,-6.7],[10,3.26,3.73,-4.47],[10.6,.01,.01,-.01]
]

// Width, length, jaw, cheek fullness, nose width, nose projection,
// eye spacing, lid opening, mouth width and chin projection.
const faces=[
 [1.05,.96,1.04,.82,1.13,.28,1,.85,1.04,.08],
 [1,.95,.94,.71,.88,-.28,1.04,1.07,1.04,-.24],
 [.99,1.03,1.04,.13,.95,.11,.98,.91,.92,.19],
 [1.04,.94,1.1,.38,1.14,-.24,1.08,.97,1.08,.34],
 [.94,.98,.92,.29,.86,-.27,.99,1.08,.93,-.33],
 [.97,1.04,.92,.19,.99,.43,.97,.84,.96,-.26],
 [1.05,.98,1.06,.87,.96,.08,1.04,.87,1.02,-.26],
 [1.04,1,1.09,.73,1.12,-.07,1.03,.86,.95,.37],
 [.98,1,.93,.35,.92,-.26,1,1.02,1.07,-.09],
 [1,1.05,1.1,.06,.98,.32,.94,.9,1.11,.4],
 [1.06,.95,1.02,.92,1.14,-.32,1.06,1.02,1.13,-.16],
 [.94,1.08,.9,.03,1.05,.45,.94,.8,1,.16],
 [1.01,.96,1,.63,1.11,.2,1.04,.95,1.09,.1],
 [1.03,.97,1.02,.54,1.16,.41,.98,.85,1.1,-.19],
 [.97,1.05,.91,.16,.91,.08,1.06,1.03,.91,.21],
 [1.02,1.04,1.05,.17,.97,.09,.97,.95,.91,.29],
 [1.06,.93,.92,.92,.92,-.35,1.04,1.08,.98,-.38],
 [.97,.96,.96,.47,1.05,-.2,1.02,1.01,1.04,.12],
 [.98,1.04,.97,.42,.94,.22,1,.91,1.07,.05],
 [1.07,1,1.14,.28,1.13,.25,1.04,.81,1.11,.37],
 [.95,1.06,.9,.05,.97,.28,1.01,.88,.92,-.12],
 [.96,1.07,.98,.12,.95,.33,.94,.9,.94,.25],
 [1,1.01,1.05,.35,1.1,.16,1.03,.88,1.03,.3]
]

// Individual landmark offsets in cm: bridge convexity, nose length,
// tip rotation, socket depth, canthal tilt, lip height and fullness,
// cheekbone height, chin width, jaw angle and mouth corner elevation.
const landmarks=[
 [ .32, .16,-.21, .14,-.11, .13,-.13,-.43, .14, .26,-.16], // Silas
 [-.22,-.26, .21,-.12, .18, .16, .22, .39,-.08,-.28, .13], // Mabel
 [ .28, .22, .03, .17, .14,-.17,-.18, .58, .26, .38,-.16], // Tom
 [-.17,-.32, .19, .06, .02, .26, .09, .12, .27,-.28, .06], // Ivan
 [-.26, .02, .13,-.17, .27,-.18, .21, .42,-.22, .13, .22], // Nell
 [ .44, .45,-.26, .27,-.14,-.29,-.24,-.26,-.08,-.46,-.08], // Len
 [ .08, .24, .12,-.05,-.04, .11, .09,-.61, .17, .38, .25], // Rose
 [-.06,-.18,-.05, .25, .08,-.22,-.16,-.41, .32, .16,-.21], // Frank
 [-.05,-.19, .25,-.11, .06, .28, .19, .21, .06,-.23,-.02], // Edith
 [ .39, .31,-.27, .33, .05,-.14,-.23, .48, .29, .41,-.24], // Arthur
 [-.29,-.43, .25,-.14, .11, .33, .28,-.38, .24,-.33, .17], // Hettie
 [ .27, .53,-.34, .29,-.18,-.38,-.19, .44,-.15,-.29,-.27], // Walter
 [ .21, .16,-.14, .11, .06, .04, .11, .02, .11, .16, .12], // Ada
 [ .17, .04, .04, .09,-.16,-.17, .04,-.54,-.07, .27, .21], // Joe
 [ .26, .18,-.06, .03, .16, .06,-.14, .57,-.09,-.29,-.05], // Kit
 [ .24, .33,-.12, .16, .15,-.28,-.14, .37, .22, .23,-.09], // Ned
 [-.17,-.33, .28,-.19, .24, .09, .22, .07,-.19,-.25, .27], // Bess
 [-.21,-.15, .12,-.04,-.04, .23, .16, .43,-.04,-.06, .1], // Jack
 [-.04,-.04, .17, .04,-.07, .17, .11, .19, .09,-.12,-.18], // Ruth
 [-.13,-.08, .08, .24, .16,-.22, .15, .52, .33, .51,-.08], // Harry
 [ .14, .33,-.21, .18,-.11,-.16,-.22,-.34,-.16,-.17, .17], // Bea
 [ .36, .12,-.31, .23, .18,-.08,-.18, .38, .09, .26,-.2], // Abel
 [ .19, .15,-.04, .13,-.08,-.06, .02, .13, .26, .34,-.14]  // Sergeant
]

function section(y){
 const j=max(1,profile.findIndex(p=>p[0]>=y)),a=profile[j-1],b=profile[j]
 const l=profile[max(0,j-2)],r=profile[min(profile.length-1,j+1)]
 const d=b[0]-a[0],t=(y-a[0])/d
 return [1,2,3].map(k=>mix(a[k],b[k],t*t*(3-2*t))+
  d*t*(1-t)*((1-t)*(b[k]-l[k])/(b[0]-l[0])-t*(r[k]-a[k])/(r[0]-a[0])))
}

// Save the nearest point of each triangle in a 1 cm grid for fitting the groom.
function projection(points,tri){
 const cells=new Map()
 for(let j=0;j<tri.length;j+=3){
  const [a,b,c]=[points[tri[j]],points[tri[j+1]],points[tri[j+2]]]
  const u=b.x-a.x,v=b.y-a.y,r=c.x-a.x,s=c.y-a.y,d=u*s-r*v
  if(d<1e-8)continue
  for(let y=Math.floor(min(a.y,b.y,c.y));y<=max(a.y,b.y,c.y);y++)
   for(let x=Math.floor(min(a.x,b.x,c.x));x<=max(a.x,b.x,c.x);x++){
    const k=x+32*y
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push([a,b,c,u,v,r,s,d])
   }
 }
 return (x,y)=>{
  let z=null
  for(const [a,b,c,u,v,r,s,d] of cells.get(Math.floor(x)+32*Math.floor(y))||[]){
   const i=((x-a.x)*s-(y-a.y)*r)/d,j=((y-a.y)*u-(x-a.x)*v)/d
   if(i>=0&&j>=0&&i+j<=1){
    const value=a.z+i*(b.z-a.z)+j*(c.z-a.z)
    if(z===null||z<value)z=value
   }
  }
  return z
 }
}

export function sculptHead({i,female,eye,head,jaw,bone,skin,skinUV,optics}){
 const seed=(i===23?21:i)*73.42
 const [wide,long,mandible,fat,alar,nose,spacing,open,lips,chin]=faces[i===23?21:i]
 const [curve,length,turn,depth,slant,mouthY,fullness,zygoma,chinW,angle,expression]=landmarks[i===23?21:i]
 const age=(ages[i]-25)/45
 const faceW=wide*(female?.966:1),faceH=long*(female?.96:1)
 const gazeX=3.2*spacing*faceW,gazeZ=10.49-depth*.78
 const eyes=[],brows=[],lids=[],lower=[]
 const upperLip=bone(head,0,eye-6.8*faceH,12)
 for(const s of [-1,1]){
  const x=s*gazeX
  eyes.push(bone(head,x,eye,gazeZ))
  brows.push(bone(head,x,eye+1.6*faceH,12))
  lids.push(bone(head,x,eye,gazeZ))
  lower.push(bone(head,x,eye,gazeZ))
 }
 const points=[],weights=[],indices=[],edges=[]
 function vertex(p,uv,c,other=head,w=0){
  points.push(p)
  weights.push([uv,c,other,w])
 }
 function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
 // Dense rings around the two openings keep lid margins and vermilion continuous.
 const rows=[-18,-16,-14,-13,-12.6,-12.2,-11.9,-11.6,-11.25,-10.8,-10.3,-9.8,-9.4,-9,-8.7,-8.4,-8.12,-7.91,-7.7,-7.48,-7.32,-7.14,-7,-6.89,-6.8,-6.8,-6.72,-6.58,-6.45,-6.32,-6.18,-5.96,-5.7,-5.43,-5.18,-4.92,-4.77,-4.65,-4.54,-4.43,-4.31,-4.16,-3.96,-3.74,-3.51,-3.22,-2.91,-2.6,-2.27,-1.96,-1.65,-1.38,-1.15,-.94,-.77,-.61,-.48,-.35,-.23,-.13,-.06,0,0,.06,.14,.24,.35,.5,.68,.89,1.15,1.45,1.75,2.1,2.5,3,3.54,4.13,4.76,5.5,6.2,6.9,7.55,8.15,8.68,9.2,9.66,10,10.26,10.45,10.56,10.6]
 const front=40,back=34,N=2*front+back
 const edge=[]
 for(let j=0;j<rows.length;j++){
  const h=rows[j],top=h===rows[j-1]
  const [width,f,rear]=section(h)
  const span=min(width*.86,5.6),end=Math.asin(span/width)
  for(let k=0;k<N;k++){
   const a=k<=2*front?Math.asin((k/front-1)*span/width):end+(k-2*front)*(TAU-2*end)/back
   const x=width*sin(a),u=abs(x),side=x<0?0:1,s=side?1:-1
   const facing=max(0,cos(a)),mask=smooth(.04,.77,facing)
   const z0=facing?f*facing**mix(1.01,.67,smooth(-11,-4,h)):rear*(-cos(a))
   let z=z0,y=h,X=x,shade=1,w=0,b=head
   // Angle of the mandible, submental plane and jaw hinge.
   const jawline=bell(h+11.5,2.53)
   y+=jawline*(1-facing**2)*1.54
   X+=s*angle*.62*bell(h+8.41,2.4)*smooth(2.86,5.9,u)
   X+=s*chinW*bell(h+10.54,1.43)*bell(u-2.67,1.26)
   X+=s*age*.33*bell(h+8.52,1.95)*bell(u-4.91,1.15)
   y+=chinW*bell(h+11.73,1.32)*bell(u-3.1,1.4)
   y-=age*.21*bell(h+8.43,1.43)*bell(u-3.64,1.32)
   z-=mask*(1-smooth(-13,-10.9,h))*(female?1.32:1)
   z+=.58*bell(h+10.2,2.22)*(1-facing)
   X*=1+(mandible-1)*.84*bell(h+8.5,3.75)+fat*.032*bell(h+6,3)
   X*=1-(female?.063:.019)*bell(h+9.12,2.13)
   X*=1-(female?.089:.039)*(1-smooth(-13,-10,h))
   z+=mask*(chin*bell(h+10.5,1.5)-.18*bell(h+9, .56)*bell(x,2.1))
   z+=fat*.35*bell(h+6.6,3.7)*mask
   if(mask>.001){
    const cheek=bell(u-4.45,2.11)*bell(h+3.46+age*.68-zygoma,2.06)
    z+=mask*(cheek*(.48+.38*fat)+(.87*fat-.39)*bell(u-4.74,1.98)*bell(h+6.6,2.2))
    X+=s*mask*(.19*cheek+(alar-1)*u*bell(x,2.2)*bell(h+3.3,2.06))
    // Nasal root, bridge, tip, paired alae and recessed nostrils.
    const tip=bell(h+3.95,.73),bridge=bell(h+2.42,2.51)
    const wing=bell(u-1.31,.55)*bell(h+4.21,.55)
    const nostril=bell(u-.96,.42)*bell(h+4.51-.15*(u-.96),.174)
    const ridge=bell(x,.79+.23*bridge+.31*(alar-1))
    z+=mask*(ridge*(.63*bell(h-.41,1.38)+(1.81+nose*.72)*bridge)+
      (1.1+nose*.39)*tip*bell(x,.93)+1.25*wing-.73*nostril+
      .49*bell(x,.32)*bell(h+4.67,.37)-.255*bell(u-1.83,.21)*bell(h+4.45,.62))
    z+=mask*(curve*bell(h+1.68,1.34)*ridge+.24*turn*tip*bell(x,.75))
    X+=.16*sin(seed)*ridge*bridge*mask
    y+=mask*bell(x,1.98)*bell(h+4,1.8)*((female?.13:0)-length)+mask*turn*tip*bell(x,.81)
    shade*=1-mask*min(.98,.97*nostril+.19*bell(h+4.74,.22)*bell(x,1.78))
    // Philtrum, smile folds, cupid's bow and lower lip.
    const mouth=u/2.55,lip=max(0,1-mouth*mouth)
    const line=bell(h+6.8,1.6)*mask
    const fold=bell(u-1.76+.41*(h+4.45),.23)*bell(h+5.88,1.4)
    z+=mask*(.092*bell(u-.39,.18)*bell(h+5.78,.52)-(.056+age*.134)*fold)
    X+=x*(lips-1)*line*bell(u,3.8)
    const lipH=h+6.8,above=h>-6.8||h===-6.8&&top
    const curl=.085*bell(u-.67,.51)-.039*bell(u,.3)
    const smile=expression+.093*s*cos(seed)
    y+=line*(mouthY*bell(x,3.8)+curl*lip+smile*bell(u-2.53,1.05)+.044*sin(seed+1)*x)
    y+=mask*lip*((female?.14:.03)+fullness)*lipH*bell(lipH,.8)
    z+=mask*(.19*bell(x,2.68)*bell(lipH,1.28)+
     lip*(((female?.51:.41)+fullness*.68)*bell(lipH-(above?.27:-.36),above?.32:.39)-.33*bell(lipH,.102))-
     .23*bell(u-2.55,.39)*bell(lipH,.35))
    shade*=1-mask*(.58*bell(lipH,.099)*bell(x,2.64)+.16*fold+.16*bell(u-2.49,.32)*bell(lipH,.31))
    if(h<-3.5){
     const mobile=1-smooth(1.45,2.55,u)
     if(above){
      b=upperLip;w=mobile*line
     }else{
      b=jaw;w=mask*mix(1-smooth(-9.45,-6.8,h),1,mobile)*smooth(-15,-11.4,h)
     }
    }
    // The upper and lower margins lie just outside a common globe. Margin
    // weights converge to zero at both canthi, keeping them fixed in a blink.
    const dx=u-3.2,t=dx/1.398,margin=max(0,1-t*t)**.73
    const orbit=mask*bell(dx,2.1)*bell(h,1.66)
    const upper=h>0||h===0&&top
    const tilt=(slant+.04*s*cos(seed))*t*orbit
    const aperture=margin*open*mask*(1+.049*s*sin(seed+1))
    const up=.473-(.081+slant*.39)*t,down=.403+(.057+slant*.28)*t
    const offset=aperture*(upper?up:-down)*bell(h,1.11)
    y+=offset+tilt
    X+=s*3.2*(spacing-1)*mask*bell(h,2.2)*bell(dx,2.53)
    const brow=bell(h-1.6-.23*dx, .64)*bell(dx,2.1)*mask
    z+=((female?.02:.27)+depth*.41)*brow-(.19+depth)*orbit
    if(abs(h)<2.5&&abs(dx)<2.86){
     const dist=Math.hypot((abs(X)*faceW-gazeX)/1.64,y*faceH/1.44)
     const rim=bell(h,.095),crease=bell(h-.46+.08*cos(seed),.113)
     const shell=gazeZ-3+1.4+.163-.72*dist*dist
     const lid=shell+.102*bell(h-.17,.17)-.041*rim-.122*crease
     const fold=bell(h+.36,.26)*(.023+.042*age)-.023*bell(h+.62,.14)
     const blend=smooth(.37,1.28,dist)
     const bulge=lid+max(0,z-lid)*blend
     z=mix(z,mix(bulge,z,smooth(.89,1.58,dist)),mask)
     // Blend the lower orbital margin gently into the cheek.
     z+=mask*(fold+.134*bell(h+1.17,.54))*bell(dx,1.35)
     shade*=1-mask*bell(dx,1.62)*(.044+.2*crease+rim*(upper?.78:.36))
     if(abs(h)<.98){
      b=upper?lids[side]:lower[side]
      w=aperture*(1-smooth(.01,upper?.91:.71,abs(h)))
     }
    }
    if(h>=.98){b=brows[side];w=brow}
    if(h===0&&top&&margin>0&&k<=2*front)edge.push([side,V(X*faceW,eye+y*faceH,z+3),w])
   }
   const at=V(X*faceW,eye+y*faceH,z+3)
   // Retain the paired edge loops for the inner mouth and wet lid rims.
   if(k<=front*2&&(h===-6.8&&u<=2.68||h===0&&abs(u-3.2)<1.56)){
    if(k===0||edges.at(-1)?.row!==j||edges.at(-1)?.k!==k-1)edges.push({row:j,lip:h<0,list:[]})
    const strip=edges.at(-1)
    strip.k=k
    strip.list.push({at,b,w,u})
   }
   vertex(at,skinUV('face',x,h,z0),C(0xffffff).multiplyScalar(shade),b,w)
   if(j&&!top){
    const l=j*N+k,r=j*N+(k+1)%N
    quad(l-N,r-N,r,l)
   }
  }
 }
 const project=projection(points,indices)
 for(const strip of edges){
  const {lip,list}=strip,throat=lip&&strip.row===rows.indexOf(-6.8)
  const stride=throat?4:2
  for(let j=0;j<list.length;j++){
   const {at:p,b,w,u}=list[j],f=optics.count()
   const c=lip?0x371714:u<2.22?0xb57063:0x9c5e51
   const depth=lip?2.45:.73
   optics.vertex(head,p.x,p.y,p.z,C(c),0,0,b,w)
   optics.vertex(head,p.x,p.y,p.z-depth,C(lip?0x210c0d:0x642e2d),0,0,b,w)
   if(j)optics.tri.push(f-stride,f,f+1,f-stride,f+1,f-stride+1)
   // Close the throat behind the teeth.
   if(throat){
    const g=optics.count()
    optics.vertex(head,p.x,p.y-2,p.z-depth,C(0x250e0c),0,0)
    optics.vertex(head,p.x,p.y+1,p.z-depth,C(0x250e0c),0,0)
    if(j)optics.tri.push(g-4,g,g+1,g-4,g+1,g-3)
   }
  }
 }
 // Folded helix, concha, antihelix and lobe.
 for(const s of [-1,1]){
  const n=28,base=points.length
  const ear=[[.01,-.21,.46],[.24,-.17,.54],[.39,.12,.87],[.51,.24,.93],[.66,.08,.71],[.78,.23,.95],[.9,.38,1],[1,.09,.91],[.95,-.22,.81],[.54,-.48,.77],[.01,-.53,.74]]
  for(let j=0;j<ear.length;j++){
   const [r,d,light]=ear[j]
   for(let k=0;k<n;k++){
    const a=TAU*k/n,U=r*cos(a)*(1+.18*sin(a)),v=r*sin(a)
    const x=s*(7.25+U*1.04+.21*v+.79*d),y=-2.08+v*2.99,z=-.83-U*.81+.96*d-.29*v
    vertex(V(x*faceW,eye+y*faceH,z+3),skinUV('ear',x,y,z),C(0xffddd4).multiplyScalar(light))
    if(j){
     const l=base+j*n+k,q=base+j*n+(k+1)%n
     if(s>0)quad(l-n,l,q,q-n)
     else quad(l-n,q-n,q,l)
    }
   }
  }
 }
 const base=skin.count(),normals=points.map(()=>V(0,0,0))
 const ab=V(),ac=V()
 for(let j=0;j<indices.length;j+=3){
  const a=indices[j],b=indices[j+1],c=indices[j+2]
  ab.subVectors(points[b],points[a]).cross(ac.subVectors(points[c],points[a]))
  normals[a].add(ab);normals[b].add(ab);normals[c].add(ab)
  skin.tri.push(base+a,base+b,base+c)
 }
 points.forEach(({x,y,z},j)=>{
  const [uv,c,other,w]=weights[j]
  skin.vertex(head,x,y,z,c,...uv,other,w,normals[j].normalize())
 })
 // Rounded incisor crowns behind the lip opening, with darker gums.
 for(const s of [-1,1])for(const upper of [true,false]){
  const b=upper?head:jaw
  for(let n=0;n<3;n++){
   const x=(n+.5)*(upper?.81:.69),base=optics.count()
   for(let j=0;j<4;j++){
    const h=[0,.07,.53,.9][j],width=[.29,.386,.397,.32][j]
    for(let k=0;k<=6;k++){
     const a=PI*k/6
     const X=s*(x+width*cos(a)),Y=-7.045+mouthY+(upper?1:-1)*h+.036*n
     const Z=11.81-.22*x*x+.19*sin(a)-.11*abs(h-.38)-(upper?0:.19)
     optics.vertex(b,X*faceW,eye+Y*faceH,Z,C(0x9f8773).multiplyScalar(.76+.22*sin(a)-.37*h),0,0)
     if(j&&k){
      const f=base+j*7+k
      optics.tri.push(f-8,f-7,f,f-8,f,f-1)
     }
    }
   }
  }
 }
 const iris=C([0x674733,0x516953,0x40525d,0x715432,0x596d5c,0x514338,0x4a6066][(i===23?21:i)%7])
 for(const e of eyes){
  const n=56,base=optics.count()
  // Keep the limbus and pupil sharp even on a face seen at arm's length.
  const rings=[0,.215,.239,.31,.37,.5,.534,.571,.59,.63,.78,.985,1.19,1.36,1.49,1.6,1.64]
  for(let j=0;j<rings.length;j++){
   const r=rings[j]
   for(let k=0;k<n;k++){
    const a=TAU*k/n,x=r*cos(a),y=r*sin(a)*(1-.12*smooth(.63,1.6,r))
    const z=1.4*sqrt(max(0,1-(x/1.64)**2-(y/1.44)**2))
    // A soft limbal ring bounds the radial fibres. The sclera is
    // warm at the corners, cool and shaded beneath the upper lid.
    const fibre=.95+.26*cos(k*8+.4*r)+.21*sin(k*3+13*r)+.12*sin(19*k)
    const c=r<.23?C(0x0d0d10):r<.59?iris.clone()
     .lerp(C(0x987143),.31*bell(r-.31,.068))
     .multiplyScalar(fibre*(1-.64*smooth(.5,.577,r))):
     C(0xcfc7be).lerp(C(0xaa6456),.74*smooth(.8,1.42,abs(x)))
    if(r===.59)c.multiplyScalar(.23)
    c.multiplyScalar((1-.68*smooth(.63,1.47,r))*(1-.67*smooth(.07,.53,y)))
    optics.vertex(e,e.at.x+x,e.at.y+y,e.at.z+z,c,0,0)
    if(j){
     const l=base+j*n+k,q=base+j*n+(k+1)%n
     optics.tri.push(l-n,l,q,l-n,q,q-n)
    }
   }
  }
  for(const [x,y,r] of [[-.204,.128,.061],[.25,.018,.026]]){
   const f=optics.count()
   for(let j=0;j<7;j++){
    const X=x+r*cos(TAU*j/7),Y=y+r*sin(TAU*j/7)
    const z=1.4*sqrt(1-(X/1.64)**2-(Y/1.44)**2)+.012
    optics.vertex(e,e.at.x+X,e.at.y+Y,e.at.z+z,C(0xe3edff).multiplyScalar(2.07),0,0)
    if(j>=2)optics.tri.push(f,f+j-1,f+j)
   }
  }
 }
 for(let j=0;j<edge.length;j++){
  const [side,p,w]=edge[j],k=optics.count()
  for(let l=0;l<2;l++)optics.vertex(head,p.x,p.y+l*(female?.079:.053),p.z+.029+l*.083,C(0x402a22),0,0,lids[side],w)
  if(j&&side===edge[j-1][0])optics.tri.push(k-2,k,k+1,k-2,k+1,k-1)
 }
 const focus=V()
 // The lash ribbons follow the same lid weights as the wet margin.
 for(let j=0;j<edge.length;j++){
  const [side,p,w]=edge[j],s=side?1:-1
  const spread=(abs(p.x)-gazeX)/1.44
  const length=(female?.32:.21)*(.88+.17*sin(j*9))*(1-.55*spread**2)
  const k=optics.count()
  for(let n=0;n<3;n++){
   const t=n/2
   for(const sign of [-1,1])optics.vertex(head,
    p.x+s*(.28+spread*.63)*length*t+sign*.026*(1-t),
    p.y+.028+length*(.55*t*t-.12*t),p.z+.05+t*length,
    C(0x39211b),0,0,lids[side],w)
   if(n){const l=k+n*2;optics.tri.push(l-2,l-1,l,l-1,l+1,l)}
  }
 }
 function animate(t,speech,opening,prayer,loose,blink,accent,listener){
  const glance=Math.tanh(5*sin(t*1.14+seed)+1.4*sin(t*2.7))
  const shut=max(blink,prayer)
  if(listener){
   // Compensate for posture and head motion during an interview.
   focus.copy(listener)
   head.worldToLocal(focus)
  }
  for(let k=0;k<2;k++){
   const s=k?1:-1
   const e=eyes[k],distance=max(26,focus.z-e.position.z)
   e.position.z=gazeZ-head.at.z-.265*shut
   const pitch=listener?.22*Math.tanh((e.position.y-focus.y)/(.22*distance)):.033*loose*cos(t*.92+seed)
   const yaw=listener?.28*Math.tanh((focus.x-e.position.x)/(.28*distance)):.079*loose*glance-.038*s
   e.rotation.set(pitch+.013*sin(t*2),yaw+.017*sin(t*3)+.019*glance,0)
   lids[k].position.y=eye-head.at.y-faceH*.721*shut
   lids[k].position.z=gazeZ-head.at.z+.04*shut+.16*shut*(1-shut)
   lower[k].position.y=eye-head.at.y+.205*faceH*shut+.035*speech*max(0,accent)
   brows[k].position.y=eye-head.at.y+1.6*faceH+.23*speech*accent*(1+.31*s)-.081*shut+.042*sin(t*1.97+seed+s)
  }
  upperLip.position.y=(-6.8*faceH+eye-head.at.y)+.11*opening
  upperLip.position.z=12-head.at.z+.12*speech*sin(t*13.4)
  jaw.rotation.x=.095*opening
 }
 return {project,faceW,faceH,nose,brows,animate}
}
