import * as T from 'three'

const {sin,cos,PI,abs,max,min,exp}=Math
const TAU=2*PI,C=x=>new T.Color(x)
const mix=(x,y,t)=>x+(y-x)*t, smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const bell=(x,w)=>exp(-x*x/(w*w))

// Twill with a broken diagonal and uneven threads. One small map for all outfits.
export function weave(){
 const data=new Uint8Array(256*256*4)
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const i=(256*y+x)*4
  const grain=15*sin(87*x+16*y*y)+13*cos((x+(x&32?-y:y))*PI*.5)+7*cos(41*y)+8*sin(33*x)
  data[i]=data[i+1]=data[i+2]=min(255,222+grain);data[i+3]=255
 }
 const tex=new T.DataTexture(data,256,256)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}

export function dress({i,female,police,killer,seed,width,waist,hips,chest,sides,cloth,loft,ball,cord,coat,ivory,coal,leather,brass,cuff}){
 const peak=police||i===7,apron=[0,1,3,10,13,16,19].includes(i)
 const tie=peak||killer||[5,9,11].includes(i),long=female||killer
 const canvas=[0xbba987,0xcabda6,,0x887963][i]||({10:0x78817b,13:0xbdb092,16:0xb3ada2,19:0x503225})[i]
 const pants=female?cuff:police?coat:i===3?0x394550:0x35312d
 const linen=i===8?0xeeeeea:ivory,button=peak?brass:female?0xc6ab88:0x31271e
 const w=waist+(i===0?1.3:0),belly=11.2+(width-1)*8+(i===0?2:0)
 const slope=female?1:.4+.56*sin(seed),bust=female?1.8:0

 // Panels sample the same body in the bind pose and share skin weights with it.
 // Use the physical width of each piece to keep threads roughly the same size.
 function panel(color,n,rows,span,sample){
  const base=cloth.count(),ink=C(color)
  for(let j=0;j<rows.length;j++)for(let k=0;k<=n;k++){
   const u=k/n,[x,y,z,tone=1,b=hips,next=chest,t=smooth(91,113,y)]=sample(u,rows[j],j)
   cloth.vertex(b,x,y,z,ink.clone().multiplyScalar(tone),u*span/18,y/18,next,t)
   if(k&&j){
    const l=base+j*(n+1)+k
    cloth.tri.push(l-n-2,l-n-1,l,l-n-2,l,l-1)
   }
  }
 }
 const shape=[[100,w+.6,belly+.2],[104,w,belly],[106,w+.28,belly+.36],[108,w+.14,belly+.21],
  [111,w+.38,belly+.4],[115,w+.84,belly+.82],[121,17.4,12.35],[127,18.3,12.7],[131,18.7,12.84],
  [136,18.8,12.45],[140,19.1,11.86],[144,19.48,10.64],[146,19.14,9.82],
  [148,16.3,8.94],[149.5,12.4,8.26],[151,8.1,7.36],[152,6.6,6.68]]
 function size(y){
  let j=1
  while(j<shape.length-1&&shape[j][0]<y)j++
  const [a,x,z]=shape[j-1],[b,X,Z]=shape[j],t=(y-a)/(b-a)
  return [mix(x,X,t),mix(z,Z,t)]
 }
 function torso(y,a,lift=0){
  const [r,d]=size(y),s=sin(a),c=cos(a),x=r*s
  const crease=.44*sin(10*a+.17*y+seed)*bell(y-110,7)+.21*sin(1.34*y+4*c)*bell(y-107,4)
   +.47*sin(1.09*y+7*abs(s))*bell(y-132,8)*s*s+.27*sin(12*a+seed)*bell(y-142,9)
  const front=bust*bell(y-130,8)*bell(abs(x)-6.6,6)*max(c,0)
  return [(r+crease+lift)*s,y-slope*s*s*smooth(138,148,y)*(1-smooth(149,152,y)),
   (d+crease+lift)*c+front+smooth(144,152,y)*1.6-.82*bell(y-131,12)*max(0,-c),
   (1+.54*crease)*(.74+.26*abs(c))*(1-.18*bell(y-104,3))]
 }
 const heights=shape.map(row=>row[0])
 panel(coat,40,heights,99,(u,y)=>torso(y,(u-.5)*TAU))
 // Each half of the trouser seat fans out from a thigh to a half-ellipse.
 // At the centre line the two halves share the same position and weights.
 for(const {s,thigh,shin} of sides){
  const l=s*9
  if(!female){
   panel(pants,20,[8,8.6,10,11,13,15,17,25,36,41,44,46,48,50,53,57,66,73,78,82,86,90,95,101,103],54,(u,y)=>{
    const a=TAU*(u-.25),g=smooth(74,90,y),h=smooth(90,103,y)
    const fold=.4*sin(a*4+.16*y)+.51*sin(1.37*y+2.7*cos(a))*(bell(y-47,5)+bell(y-12,5))
    const r=7.1+2.4*smooth(47,78,y)+fold,d=r+.46+1.6*smooth(52,80,y)
    const q=max(0,min(PI,a))
    const x=mix(l+s*r*sin(a),s*mix(19,w,h)*sin(q),g)
    const z=mix(d*cos(a),mix(13.45,belly,h)*cos(a)-1+h,g)
    const tone=(1+.3*fold*(1-g))*(y===8?.55:1)
    return y<65?[x,y,z,tone,shin,thigh,smooth(43,54,y)]:[x,y,z,tone,thigh,hips,g]
   })
  }else loft(shin,0x76513f,[[6,3.22,3.6,0,l],[14,3.21,3.6,0,l],[31,5.15,5.4,-1,l],[42,5.18,5.39,-1,l],[50,4.68,5,0,l]],14)
 }
 // Pleats flare below the hip. The centre of the skirt follows the pelvis,
 // while each outer edge follows its leg through the stride.
 function drape(y,a,lift=0){
  const flare=smooth(0,20,102-y),drop=max(0,(86-y)/55)
  const fold=(long?1:.42)*flare*(.64*sin(11*a+.02*y+seed)+.43*sin(16*a-.01*y)+.18*cos(22*a))
  const r=mix(w+.3,20,flare)+4.8*drop+fold+lift,d=mix(belly+.16,14.4,flare)+3.6*drop+fold+lift
  const x=r*sin(a),z=d*cos(a)-.74*flare
  const leg=sides[x<0?0:1],load=(1-smooth(57,92,y))*(.33+.67*smooth(0,12,abs(x)))
  return [x,y+.39*drop*sin(a*5),z,1+.32*fold,hips,leg.thigh,load]
 }
 const hem=31+4*sin(seed)
 if(long)panel(pants,48,[hem,hem+.6,hem+1.6,42,55,68,77,84,89,93,97,100,102],127,(u,y,j)=>{
  const p=drape(y,(u-.5)*TAU)
  if(j===0)p[3]*=.58
  return p
 })
 else if(!apron)panel(coat,36,[82,82.6,88,92,96,100,102],112,(u,y,j)=>{
  const p=drape(y,(u-.5)*TAU,.55)
  if(!j)p[3]*=.64
  return p
 })

 function front(y,x,lift){
  return torso(y,Math.asin(x/size(y)[0]),lift)
 }
 // Rows contain the two edges of a cut piece, measured from the placket.
 function facing(color,s,rows,lift,n=7){
  panel(color,n,rows,10,(u,[y,a,b])=>{
   const p=front(y,s*mix(a,b,u),lift+.13*sin(PI*u))
   p[3]*=u===1?.71:1
   return p
  })
 }
 const collar=police?coat:linen
 loft(chest,collar,[[149.6,8.36,8.12,1],[151.5,7.53,7.51,1.52],[153.5,6.81,6.87,1.71],[153.9,6.52,6.66,1.75],[153.9,4.51,4.38,1.75]],32,.036)
 if(tie){
  facing(linen,1,[[124,-.1,.1],[130,-2,2],[136,-4,4],[141,-5.7,5.7],[145,-6,6],[148,-6,6],[151,-5,5]],.28)
  facing(i===5?0x743c2e:coal,1,[[124,0,.1],[130,-2,2],[136,-1.7,1.7],[142,-1.1,1.1],[148,-1,1]],.65)
  ball(chest,coal,0,147.81,10.71,1.86,1.79,1.12,0,14)
 }
 for(const s of [-1,1]){
  if(tie||(!apron&&female)){
   facing(C(coat).multiplyScalar(1.34),s,[[123,0,.26],[130,1.73,5.68],[136,3.54,10],[140,4.6,12.87],[141.9,5,9.45],[143,5.25,12.44],[146,5.51,10.18],[148,5.63,8.4],[150,5,6.45]],.77)
  }
  if(peak||killer){
   facing(cuff,s,[[117,5.4,14],[119,5,14.7],[125,5,14.7],[129,5,14.7]],.38)
   facing(coat,s,[[124,9.6,10],[125.8,4.89,14.87],[129.45,4.89,14.87]],.79)
   ball(chest,brass,...front(126,9.75*s,1.26).slice(0,3),.67,.67,.42)
   ball(chest,cuff,14.7*s,148.5-slope,.38,5.96,.68,2.38,-s*.34,16)
   ball(chest,brass,10.4*s,150.5-slope,.38,.71,.64,.71)
  }
  if(tie||female||apron)facing(collar,s,[[144,4.64,4.87],[146,3.2,6.25],[148,1.75,6.89],[149.5,.87,6.27],[151,.35,5.46],[151.52,.62,4.39]],tie?1.31:.68)
 }
 function stud(x,y,r,color=button,lift=.36){
  const [X,Y,Z]=front(y,x,lift)
  ball(chest,C(color).multiplyScalar(.49),X,Y,Z,r*1.1,r*1.1,.25)
  ball(chest,color,X,Y,Z+.17,r,r,.24)
 }
 if(!tie){
  facing(C(coat).multiplyScalar(1.17),1,heights.filter(y=>y>104&&y<151).map(y=>[y,-1.48,1.48]),.26,4)
  for(let y=147;y>(apron?137:106);y-=6)stud(0,y,.58,button,.63)
 }else for(let y=123;y>106;y-=5.9)stud(0,y,.79)
 if(apron){
  for(const s of [-1,1]){
   // Continuous linen over the shoulder, turning into the waist ties behind.
   const rows=[136,138,140,144,146,148,149.5].map(y=>[y,0])
   for(let j=1;j<=10;j++)rows.push([149.5,j/10])
   for(const y of [148,146,144,140,136,131,127,121,115,111,108,105,102])rows.push([y,1])
   panel(canvas,6,rows,3.2,(u,[y,t])=>{
    // Carry a constant width across the shoulder tip by solving the profile
    // for the height at each longitude. Angular offsets alone pinch at the top.
    const x=9.67+(u-.5)*3.05-(t===1?6.35*smooth(0,47,149-y):0)
    const start=Math.asin(x/size(y)[0]),a=mix(start,PI-start,t)
    if(t>0&&t<1)y+=(12.4-x/sin(a))*1.5/4.3
    const p=torso(y,s*a,.41+.08*sin(PI*u))
    p[1]+=.21*smooth(144,149.5,y)
    p[3]*=u===0||u===1?.61:1
    return p
   })
  }
  panel(canvas,20,[102,105,108,111,115,121,127,131,134,136,137,137.46],25,(u,y)=>{
   const p=front(y,(2*u-1)*(11.21+1.6*bell(y-104,6)),.87+.28*sin(23*u)*bell(y-112,10))
   p[3]*=(y===136?.77:1)*(.87+.13*sin(23*u)*bell(y-112,11))
   return p
  })
  for(const s of [-1,1])stud(9.31*s,136,.55,i===19?brass:0x907451,1.27)
  panel(canvas,24,[45,45.68,47,60,72,81,86,90,94,98,102],53,(u,y,j)=>{
   const p=drape(y,(u-.5)*2.46,1.26+.52*sin(33*u)*bell(y-77,26))
   p[2]+=female?.46:1.55
   p[3]*=(j===0||u===0||u===1?.66:1)*(.92+.17*sin(33*u)*bell(y-77,26))
   return p
  })
 }
 const belt=apron?canvas:leather
 loft(hips,belt,[[99.1,w+.6,belly+.65],[99.55,w+1.24,belly+1.52],[100,w+1.38,belly+1.57],[103.2,w+1.18,belly+1.51],[103.64,w+1.29,belly+1.61],[104,w+.67,belly+.87]],36,.07)
 if(!apron)cord(hips,brass,[[-2.55,103.6,belly+1.79],[2.55,103.6,belly+1.79],[2.55,100.21,belly+1.79],[-2.55,100.21,belly+1.79],[-2.55,103.6,belly+1.79]],.28)
 else{
  ball(hips,canvas,0,102,-belly-1.6,2.27,1.72,1.21)
  for(const s of [-1,1]){
   ball(hips,canvas,s*3.4,102,-belly-1.7,3.65,1.21,.87,s*.21)
   panel(canvas,4,[86+s*3,92,96,99,102],3.7,(u,y)=>{
    const p=drape(y,PI+s*(102-y)*.018+(u-.5)*.19,2.21)
    p[3]*=.85+.22*sin(u*PI)
    return p
   })
  }
 }
 for(const {s,arm,fore,foot} of sides){
  const x=s*19.4,l=s*9
  const sleeve=female?.91:1
  // Tight folds on the inside of the elbow open towards the outer seam.
  loft(arm,coat,[[89,4.35,4.41],[92,4.67,4.5],[93,5.25,5.21],[94,5.09,4.9],[95,5.41,5.26],[98,5.36,5.28],[104,5.83,5.82],[108,5.74,5.67],[110,5.43,5.68],[111,5.94,6.17],[112,5.66,5.74],[113,5.97,6.18],[114,5.61,5.93],[115,5.98,6.11],[117,5.63,5.94],[120,5.86,6.12],[126,6.11,6.23],[133,6.28,6.58],[138,6.55,7.22],[141,6.43,7.16],[143,6.14,6.66],[145,5.54,5.93],[146.5,4.68,5.25],[147.7,3.54,4.12],[148.61,1.58,2],[149,.1,.1]],24,.16,(p,a)=>{
   const y=p.y,cap=smooth(137,149,y),fold=(bell(y-113,4)+bell(y-94,2))*(1+.62*cos(a))
   p.x=x+p.x*sleeve-s*cap*2.7
   p.z*=sleeve
   p.x+=.23*fold*sin(a)*cos(y*1.6+sin(a))
   p.y+=fold*(.91*sin(a+.5*s)+.47*sin(2*a+.13*y))-cap*(slope+.21*(abs(p.x)-16))
   return y>130?[arm,chest,.8*cap]:[fore,arm,smooth(108,120,y)]
  })
  loft(fore,cuff,[[88.75,.01,.01,0,x,.25],[88.64,3.5,3.6,0,x,.43],[88,3.62,3.73,0,x],[88.34,4.9,4.97,0,x],[88.84,4.78,4.81,0,x],[92,4.98,5,0,x],[92.4,4.77,4.8,0,x]],20)
  if(tie)loft(fore,ivory,[[86.75,4.16,4.33,0,x],[89,4.31,4.64,0,x]],18)
  for(let j=0;j<2;j++)ball(fore,peak?brass:button,x+s*4.86,89.41+j*1.52,0,.32,.5,.5)
  if(police){
   for(let k=0;k<3;k++){
    const y=135-k*2.35
    panel(ivory,10,[y-1.42,y],11,(u,h)=>{
     const a=(u-.5)*1.69
     return [x+s*6.79*cos(a),h-2.67+3.1*abs(a),6.95*sin(a),1,arm,arm,0]
    })
   }
  }
  const shoe=i%3?coal:leather
  loft(foot,0x171413,[[.25,5.47,13.43,5,l],[1.82,5.97,14,5,l],[2.28,5.86,13.89,5,l]],18)
  loft(foot,shoe,[[1.89,5.88,13.85,5,l],[3.25,5.83,13.61,5,l],[5.16,5.44,12.76,5,l],[6.26,5.24,10.53,3.11,l],[8.93,4.72,7.11,.8,l],[13.31,4.52,5.63,0,l],[14,3.62,4.55,0,l]],18,.086)
  for(let j=0;j<3;j++)cord(foot,0x594a3f,[[l-2,7+j*.71,11.7-j*1.3],[l,7.3+j*.71,12.41-j*1.3],[l+2,7+j*.71,11.7-j*1.3]],.14,4)
 }
}
