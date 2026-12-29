// The beck divides the mill lane from the smithy and the fold. A cart can
// cross at either end of the village. The middle bridge is for people on foot.
const {PI,cos,sin,atan2,hypot}=Math
const q=PI/2,sides=[-1,1]
const bends=[[-46,-22],[-34,-20.3],[-25,-22.9],[-16,-21],[-6,-22.8],[2,-21.7],
 [8.5,-21.5],[16,-22.5],[23.5,-21.4],[32,-23.3],[46,-20.1]]
function channel(z){
 const i=bends.findIndex(([end],i)=>i&&z<=end)
 const [a,x]=bends[i-1],[b,y]=bends[i],f=(z-a)/(b-a)
 return x+(y-x)*f*f*(3-2*f)
}
const beck=Array.from({length:93},(_,i)=>[channel(i-46),i-46])
const bridges=[[-21,-16,6.6,4.1],[-21.5,8.5,5.7,2.1],[-21.4,23.5,6.3,3.8]]
const barn=[-33,-28,10,8]
const buildings={
 forge:{x:-37.5,z:-7.65,yaw:q,w:8.3,d:7,h:4,wall:'rock',tint:1.55,label:'H. ASH  •  SMITHY'},
 cooper:{x:-38.3,z:2,yaw:q+.033,w:8.9,d:6.9,h:3.6,wall:'siding',tint:1.24,label:'POTTER  •  COOPER'},
 wash:{x:-31.5,z:16.5,yaw:-q,w:8.4,d:5.5,wall:'lime',tint:1.13,label:'WASH HOUSE'},
 cider:{x:31,z:-20.4,w:10.4,d:7.6,h:4.5,wall:'gate',label:'FELL BECK  •  CIDER PRESS'},
 clinic:{x:21,z:12.4,yaw:q,w:6.9,d:5.5,wall:'ic_plaster',tint:1.06,label:'DISTRICT NURSE'},
 hall:{x:37,z:15.7,yaw:-q,w:10,d:8.5,h:4.1,wall:'siding',label:'ASSEMBLY ROOMS'},
 school:{x:20,z:29.25,yaw:PI,w:11.4,d:8,h:4.4,wall:'masonry',tint:1.2,label:'FELL BECK  •  SCHOOL'}
}
export const villagePlan={
 beck,bridges,
 roads:[
  [[0,-16],[0,-9],[-.65,-4],[0,2],[.86,7],[0,13],[.3,20],[0,23]],
  [[0,3.8],[-8.75,4]], [[0,-3],[14,-3]],
  // Chapel Lane reaches the pasture beyond the stream, and the press in the east.
  [[-33,-28],[-33,-21],[-34,-16],[-28,-16],[-16,-16],[-10,-16.3],[0,-15.8],[10,-16.1],[17,-16],[26,-15],[32,-16.5],[39,-14],[43,-8],[42,2],[39,7],[33,8]],
  [[-16,-16],[-16,-25],[-14,-31],[0,-31],[11,-30],[17,-26],[17,-16]],
  [[-34,-16],[-33,-10],[-34,-4],[-33,3],[-34,8.5],[-35,17],[-34,23.5],[-37,29],[-34,34],[-28,32],[-28,23.5]],
  [[-34,8.5],[-18,8.5],[-12,8.5],[-8,8.2],[0,8.7],[9,9],[14,8],[21,5],[28,6],[33,8],[34,15],[31,22],[27,24],[20,23],[14,22],[6,22],[0,23],[-9,22],[-16,23.5],[-34,23.5]],
  [[-16,-16],[-16,-10],[-14,-4],[-15,3],[-16,8.5],[-15,16],[-16,23.5]],
  [[17,-16],[19,-11],[20,-6],[21,5],[24,10],[24,16],[20,23],[20,29.25]],
  [[14,8],[13.5,15],[14,22]], [[32,-16.5],[31,-20.4]],
  [[31,22],[37,25],[40,31],[38,36],[29,36],[28,30],[27,24]],
  [[-33,-10],[-37.5,-7.65]],[[-33,3],[-38.3,2]],[[-35,17],[-31.5,16.5]],
  [[24,10],[21,12.4]],[[34,15],[37,15.7]]
 ],
 labels:[[-33,-32,'Top Fold'],[-41,-8,'Smithy'],[-41,2,'Cooperage'],[-29,16.5,'Wash house'],
  [0,-36,'Churchyard'],[31,-24,'Cider press'],[31,-5,'Orchard'],[18,12,'Nurse'],[41,16,'Hall'],[20,33,'School']],
 doors:[...Object.values(buildings).map(({x,z,yaw=0})=>[x-sin(yaw),z-cos(yaw)]),[-33,-29]],
 footprints:[[barn[0],barn[1]-barn[3]/2,barn[2],barn[3]]]
}

export function fellBeck(k,api,h){
 const {rf,v,local,box,ball,line,rod,wire,plane,block,card}=k
 const {tree,bench,wall,streetlamp,sign,crate,barrel,sack,lamp,table,chair,shelf}=h
 const rust=[.92,.26,.18],green=[.21,.56,.45],slate=[.23,.33,.41],ivory=[1.23,1.14,.91]
 const place=(x,z,a,f)=>local(x,0,z,a,f)
 function room(id,trim,fn){
  h.building({...buildings[id],shop:false,trim},fn)
 }
 // Posts and rails follow the small changes of direction at field corners.
 function rail(...points){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,w]=points[i],len=hypot(u-x,w-z)
   place(x,z,atan2(z-w,u-x),()=>{
    const n=Math.ceil(len/1.95)
    for(let j=i>1?1:0;j<=n;j++)box('beam',j/n*len,.53,0,.115,rf(1.07,1.25),.112,.87)
    for(const y of [.36,.83])box('planks',len/2,y,0,len,.134,.061,.9)
    block(len/2,0,len,.12,1.1)
   })
  }
 }
 function hedge(x,z,len,a=0){
  place(x,z,a,()=>{
   for(let j=0;j<len*2;j++){
    const u=j/2-len/2
    card(5,u,-.12,rf(-.23,.23),rf(-.39,.39),rf(1.35,1.92),rf(1.1,1.76),rf(.52,.9))
    card(13,u,-.09,0,rf(.8,2.3),1.2,rf(.9,1.6),.95)
   }
   block(0,0,len,.91,1.24)
  })
 }
 function fingerpost(x,z,left,right,yaw=0){
  place(x,z,yaw,()=>{
   box('beam',0,1.33,0,.137,2.7,.137,.9)
   block(0,0,.17,.17)
   for(const s of sides){
    const y=2.28+.18*s
    box('paint',s*.8,y,0,1.6,.263,.077,.71)
    const board=s<0?left:right
    for(const facing of [0,PI])place(0,0,facing,()=>{
     const d=s*cos(facing)
     sign(.8*d,y,.046,1.57,.25,d<0?'‹  '+board:board+'  ›','#dfd8bb','#24342d')
    })
   }
  })
 }

 function river(){
  // Drop the surface below the towpath. Continuous stone faces below the
  // turf and the deck skirts hide the cut in the ground at all angles.
  for(let i=1;i<beck.length;i++){
   const [a,z]=beck[i-1],[b,t]=beck[i]
   plane('beck',v(b-2,-.36,t),v(b+2,-.36,t),v(a+2,-.36,z),v(a-2,-.36,z),1,[0,-t*.58,2.32,-z*.58])
   for(const s of sides){
    const u=a+s*1.72,w=b+s*1.72
    plane('moss',v(u,-.52,z),v(w,-.52,t),v(w,.07,t),v(u,.07,z),.7,[z*.5,0,t*.5,.34])
    plane('earth',v(u,.07,z),v(w,.07,t),v(b+s*2.52,-.04,t),v(a+s*2.52,-.04,z),.54,[z*.5,0,t*.5,.42])
    if(bridges.some(([,centre,,width])=>Math.abs(centre-z)<width/2+1.1))continue
    for(let j=0;j<3;j++){
     const f=j/3,x=u+(w-u)*f
     local(x,.028,z+f,rf(-.42,.42),()=>{
      box(rf()<.5?'moss':'rock',0,-.17,0,rf(.36,.79),rf(.33,.56),rf(.36,.56),rf(.71,1.19))
     },rf(-.15,.22),rf(-.3,.3))
     card(j?23:6,x+.44*s,.018,z+f,rf(0,PI),rf(.65,1.1),rf(.45,.88),.82,.11)
    }
    if(i%4===0)ball('moss',u-s*rf(.34,.88),-.382,z,rf(.35,.68),rf(.17,.43),rf(.44,.8),.83)
   }
  }
  // Fill each part of the water channel except beneath the three crossings.
  for(const [a,b] of [[-43,-18.05],[-13.95,7.45],[9.55,21.6],[25.4,43]]){
   const n=Math.ceil((b-a)/2)
   for(let j=0;j<n;j++){
    const z=a+(b-a)*j/n,t=a+(b-a)*(j+1)/n
    const l=channel(z),r=channel(t)
    place((l+r)/2,(t+z)/2,atan2(r-l,t-z),()=>block(0,0,3.71,hypot(t-z,r-l)+.08,.12))
   }
  }
  for(const [x,z,len,width] of bridges)place(x,z,0,()=>{
   const plank=width<3
   if(plank){
    for(let i=0;i<24;i++)box('planks',len*((i+.5)/24-.5),-.016,0,len/24-.01,.117,width,rf(.82,1.21))
   }else box('road',0,-.081,0,len,.248,width,1.05,3)
   for(const s of sides){
    const edge=s*width/2
    box(plank?'beam':'masonry',0,-.161,edge,len,.28,.234,1.13)
    if(plank){
     for(const i of [-2,-1,0,1,2])box('beam',i*1.32,.42,edge,.136,1.35,.124,1.06)
     for(const y of [.49,1.05])box('beam',0,y,edge,len,.107,.121,.94)
     block(0,edge,len,.15,1.12)
    }else{
     wall(0,edge,0,len,.61)
     for(const j of sides){
      box('rock',j*(len/2-.23),.24,edge,.578,1.41,.63,1.36)
      box('base',j*(len/2-.23),.99,edge,.654,.153,.713,1.21)
     }
    }
   }
  })
 }
 river()

 function rim(x,y,z,r,material='iron',width=.022){
  local(x,y,z,0,()=>{
   for(let j=0;j<20;j++)place(0,0,0,()=>local(0,0,0,0,()=>{
    box(material,0,r,0,r*.321,width,width*2,.63)
   },0,j*PI/10))
  })
 }
 function wheel(x,y,z,r){
  local(x,y,z,0,()=>{
   rim(0,0,0,r,'beam',.064)
   rim(0,0,0,r+.037)
   for(let j=0;j<6;j++)local(0,0,0,0,()=>box('beam',0,0,0,.038,2*r,.038,1.22),0,j*PI/6)
   line('iron',v(0,0,-.14),v(0,0,.14),.089,.68)
  })
 }
 function cart(x,z,a,fruit){
  place(x,z,a,()=>{
   box('planks',0,.812,0,2.05,.113,1.2,1.14)
   box('iron',0,.65,0,.115,.115,1.68,.74)
   for(const s of sides){
    box('beam',.71,.711,s*.439,3.54,.125,.089,1.29)
    for(const j of sides)box('beam',j*.919,1.122,s*.564,.091,.55,.084,1.26)
    for(let i=0;i<2;i++)box('paint',0,.97+i*.202,s*.62,2.1,.176,.045,rust)
    wheel(0,.64,s*.78,.594)
    if(fruit)crate(s*.432,.87,0,true)
    else sack(s*.36,.87,.13)
   }
   block(0,0,2.12,1.74,1.32)
   block(1.75,0,1.49,.97,.8)
  })
 }
 function tub(x,z,filled=true){
  place(x,z,rf(0,.39),()=>{
   rod('gate',0,.293,0,.349,.53,1.16,.47,16)
   for(const y of [.137,.466])rod('iron',0,y,0,.367+y*.221,.048,.73,.367+y*.221,16)
   rod('dark',0,.565,0,.43,.018,1,.43,16)
   if(filled)rod('beck',0,.58,0,.409,.01,1,.409,16)
   block(0,0,.87,.87,.57)
  })
 }

 room('forge',slate,()=>{
  // Coal hearth, sloping hood, hand bellows, a half-finished shoe and a rack of tongs.
  place(-1.26,-5.7,0,()=>{
   box('rock',0,.454,0,2.48,.89,1.34,.99)
   box('dark',0,.927,0,2.19,.084,1.17)
   block(0,0,2.48,1.34,.96)
   for(const s of sides){
    box('masonry',s*1.12,1.39,-.06,.22,1.3,1.14,.91)
    block(s*1.12,-.06,.22,1.14)
   }
   box('iron',0,1.912,0,2.48,.161,1.39,.38)
   local(0,2.377,-.12,PI/4,()=>rod('iron',0,0,0,1.22,.866,.46,.59,4))
   box('iron',0,4.43,-.12,.8,3.4,.8,.41)
   box('masonry',0,6.21,-.12,1,.211,1,.77)
   for(let j=0;j<25;j++)box(j%5?'dark':'glass',rf(-.59,.48),rf(.967,1.022),rf(-.34,.46),.133,.126,.118,.68)
   lamp(.03,1.124,.126,3)
  })
  place(-1.34,-2.62,.26,()=>{
   rod('bark',0,.345,0,.332,.635,.83,.31,12)
   box('iron',0,.688,0,.49,.11,.29,.72)
   box('iron',0,.782,0,.275,.228,.201,.93)
   box('iron',0,.907,0,.632,.124,.236,1.23)
   line('iron',v(.285,.884,0),v(.609,.884,0),.09,1,.12)
   box('beam',-.158,1.005,.168,.039,.037,.416,1.44)
   box('iron',-.158,1.015,.034,.186,.079,.087,.73)
   block(0,0,.79,.64,1)
  })
  table(2.42,-5.99,2.43,.81)
  for(let i=0;i<6;i++){
   const x=1.53+i*.331
   for(const s of sides)line('iron',v(x+s*.074,1,-6.322),v(x-s*.058,1.81,-6.322),.02,.92)
   rod('brass',x,1.91,-6.317,.034,.162,.75)
  }
  box('beam',2.35,1.794,-6.416,2.34,.139,.121)
  wheel(1.87,.76,-5.414,.651)
  block(1.87,-5.414,1.42,.24,1.34)
  tub(2.84,-1.73)
  for(const z of [-3.6,-2.91])barrel(3.21,z)
 })
 room('cooper',rust,()=>{
  table(-2.51,-5.77,2.68,.9)
  for(let i=0;i<8;i++){
   box('planks',-2.51,.85+i*.049,-5.94,rf(1.16,1.72),.048,.163,rf(1.02,1.49))
   local(3.51-.22*i,.048,-6.2,0,()=>box('beam',0,.741,0,.197,1.47,.081,rf(1,1.55)),rf(-.08,.22),-.08)
  }
  block(2.75,-6.03,1.9,.78,1.51)
  for(const x of [-3.62,-2.71,-1.8])rim(x,1.83,-6.44,.38,'iron',.041)
  box('beam',-2.71,2.18,-6.54,2.81,.16,.122,.86)
  // Twenty staves being drawn together on a low stand.
  place(-1.95,-2.71,0,()=>{
   rod('planks',0,.168,0,.669,.284,.89,.636,12)
   for(let j=0;j<20;j++)place(0,0,j*PI/10,()=>{
    local(0,.834,.426,0,()=>box('beam',0,0,0,.12,rf(1,1.09),.046,rf(.95,1.39)),.171)
   })
   for(const y of [.387,.71])rod('iron',0,y,0,.31+.18*y,.045,.67,.324+.18*y,20)
   block(0,0,1.33,1.33,1.39)
  })
  for(let j=0;j<3;j++)for(let i=0;i<=j;i++)barrel(3.36-i*.8,-1.16-j*.86)
  tub(1.66,-4.11,false)
 })
 room('wash',[.31,.61,.72],()=>{
  box('masonry',-2.38,.49,-4.28,2.26,.927,1.24,1.27)
  block(-2.38,-4.28,2.26,1.24,1.1)
  for(const s of sides){
   const x=-2.38+s*.539
   rod('ic_copper',x,.963,-4.28,.431,.216,.96,.512,18)
   rod('beck',x,1.073,-4.28,.448,.016,1,.448,18)
   box('iron',x,.366,-3.64,.52,.409,.069,.51)
   box('beam',x,.39,-3.559,.225,.043,.072,1.12)
  }
  for(const x of [-2.97,-1.62]){
   tub(x,-1.93)
   local(x,.856,-2.093,0,()=>{
    box('iron',0,0,0,.482,.684,.037,.92)
    for(let j=-5;j<=5;j++)box('ic_enamel',0,j*.057,.019,.421,.02,.025,.91)
    for(const s of sides)box('beam',s*.238,0,0,.054,.76,.074,1.41)
   },-.41)
  }
  table(2.36,-4.3,2.45,.78)
  for(let i=0;i<5;i++)box('ic_cloth',2.86,.842+i*.061,-4.3,.737,.061,.392,i%2?ivory:.92)
  // A pair of horizontal rollers, connected to a crank at one end.
  for(const s of sides){
   line('beam',v(1.36,1.16+s*.099,-4.3),v(2.17,1.16+s*.099,-4.3),.096,1.42)
   box('iron',1.765+s*.441,1.17,-4.3,.061,.731,.164,.63)
  }
  line('iron',v(1.18,1.05,-4.3),v(1.32,1.05,-4.3),.034)
  line('iron',v(1.17,1.05,-4.3),v(1.17,.82,-4.16),.024)
  line('beam',v(1.03,.82,-4.16),v(1.17,.82,-4.16),.036)
  for(const z of [-1.25,-2.23])rod('ic_wicker',2.93,.285,z,.41,.511,.98,.495,12)
  block(2.93,-1.74,.94,1.91,.54)
 })

 // The fold, barn and paddocks, approached by cart from Chapel Lane.
 const [bx,bz,bw,bd]=barn
 h.shed(bx,bz,0,bw,bd)
 place(bx,bz,0,()=>{
  sign(0,3.151,.24,2.83,.354,'TOP  FOLD','#503c2f')
  for(const s of sides){
   box('beam',s*1.86,1.577,0,.198,3.21,.218,.88)
   block(s*1.86,0,.21,.23)
   for(let j=0;j<3;j++)box('beam',s*3.35,.33+j*.406,-.083,3,.116,.11,1.01)
   block(s*3.36,0,3,.131,1.17)
   rail([s*1.86,0],[s*1.86,-4.06])
   for(let i=0;i<4;i++)sack(s*3.47,0,-3.6-i*.676)
   block(s*3.47,-4.59,.68,2.75,.87)
  }
  for(let i=0;i<5;i++)for(let j=0;j<2+(i<2);j++){
   const x=-2.78+i*1.29,z=-6.93,y=.371+j*.694
   box('ic_wicker',x,y,z,1.262,.69,.897,[1.09,.86,.54])
   for(const s of sides)box('beam',x+s*.378,y,z,.021,.701,.916,.69)
  }
  block(-.2,-6.93,6.45,.95,1.6)
 })
 rail([-39,-27],[-39,-38],[-46,-38],[-46,-27],[-41,-27])
 rail([-27,-20],[-27,-30],[-25,-37])
 h.house(-41.15,-20.8,q-.14,8.4,5.1,5.73,'masonry',1.19)
 cart(-29.25,-24.19,.83,false)
 wall(-44.1,-14.5,.05,6.7,.77)
 fingerpost(-30,-18.6,'SMITHY','CHAPEL')
 streetlamp(-36.4,-13.99)
 for(const i of [0,1,2])barrel(-37.47+i*.76,5.33)
 wheel(-36.78,.65,-11.31,.57)
 block(-36.78,-11.31,1.27,.28,1.28)
 rail([-26.5,-12],[-26.5,-8],[-27,-2],[-25.2,4.9])
 bench(-26.88,1.62,q)
 tree(-27.7,-8)
 tree(-28.45,5.38)
 h.house(-39.52,12.41,q+.115,7.36,5.25,4.08,'lime',1.07)
 h.house(-39.12,21.14,q-.053,8.1,6.04,5.89,'rock',1.52)
 wall(-41.97,26.86,.13,7.8,.78)
 tree(-45.15,31.72)
 tree(-37.53,37.12)
 streetlamp(-37.41,19.82)
 fingerpost(-17.8,10.06,'WASH HOUSE','MILL')
