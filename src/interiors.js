// The Market Street terraces share a plan but each trader uses the floor differently.
const {PI}=Math,turn=PI/2,sides=[-1,1]
const oak=[.87,.67,.5],claret=[.39,.075,.061],cream=[.86,.8,.67],ink=[.14,.23,.26]
export function interiors(k,h,display){
 const {box,rod,ball,line,v,rf,local,block}=k
 const {sign,table,chair,shelf,counter,pendant,lamp,crate,sack,barrel,sash}=h
 const {bottle,books}=display

 // Cut the glazing out of the brickwork, keeping a continuous course across each wall.
 function elevation(width,height,wall,tint,windows,trim,thickness=.19){
  const u=rf(),t=rf()
  function fill(a,b,low,high){
   if(b<=a||high<=low)return
   box(wall,(a+b)/2,(low+high)/2,-thickness/2,b-a,high-low,thickness,tint,2.8,[u+a/2.8,t+low/2.8])
  }
  let bottom=-.17
  for(const [y,w,d,centres,privateRoom] of windows){
   fill(-width/2,width/2,bottom,y-d/2)
   let left=-width/2
   for(const x of centres){
    fill(left,x-w/2,y-d/2,y+d/2)
    local(x,y,-.086,0,()=>sash(0,0,w,d,privateRoom&&rf()<.43,trim,false,null,privateRoom?'room':'open'))
    left=x+w/2
   }
   fill(left,width/2,y-d/2,y+d/2)
   bottom=y+d/2
  }
  fill(-width/2,width/2,bottom,height)
 }
 function returns(w,d,height,wall,tint,trading,trim){
  for(const rear of [false,true]){
   const rows=[[1.66,rear?.91:.84,1.14,rear?[-w*.269,w*.269]:[0],!trading]]
   if(height>5.28)rows.push([4.52,.88,1.16,rear?[-w*.31,0,w*.31]:[0],true])
   if(height>7.8)rows.push([7.24,.88,1.16,rear?[-w*.31,0,w*.31]:[0],true])
   if(rear)local(0,0,-d,PI,()=>{
    elevation(w,height,wall,tint,rows,trim)
    h.door(0,ink)
   })
   else for(const s of sides)local(s*w/2,0,-d/2,s*turn,()=>{
    elevation(d-.02,height,wall,tint,rows,trim)
   })
  }
  if(trading){
   block(0,-d+.105,w,.23)
   for(const s of sides){
    block(s*(w/2-.095),-d/2,.21,d)
    // The full height front windows and their merchandise share one solid footprint.
    block(s*(w/4+.34),-.4,w/2-.68,1.51)
   }
  }else block(0,-d/2+.139,w,d+.278)
 }
 function drawer(x,y,z,w){
  box('beam',x,y,z,w,.18,.157,oak)
  box('brass',x,y,z+.089,.134,.061,.019)
  box('ic_paper',x,y,z+.099,.112,.043,.005,cream)
  ball('brass',x,y-.061,z+.111,.034,.034,.046)
 }
 function typewriter(x,z){
  local(x,1.02,z,0,()=>{
   box('iron',0,.042,0,.444,.084,.331,.24)
   box('iron',0,.105,-.077,.41,.13,.166,.3)
   line('iron',v(-.258,.191,-.121),v(.258,.191,-.121),.043,.18)
   local(0,.27,-.143,0,()=>box('ic_paper',0,0,0,.253,.227,.006,1.3),-.14)
   for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)rod('ic_enamel',i*.039,.098+j*.019,.117-j*.04,.015,.021,.84)
  })
 }
 function papers(x,z,y=1.02){
  for(let i=0;i<5;i++)local(x+rf(-.043,.045),y+.008+i*.011,z+rf(-.028,.03),rf(-.25,.25),()=>{
   box('ic_paper',0,0,0,.235,.011,.296,1.24)
   if(i===4)for(let j=0;j<9;j++)box('dark',-.016,.006,.02*j-.113,rf(.094,.17),.002,.003,.6)
  })
 }
 function scales(x,z){
  local(x,1.02,z,0,()=>{
   box('iron',0,.054,0,.58,.105,.268,.42)
   rod('brass',0,.32,0,.026,.55)
   ball('brass',0,.622,0,.072,.097,.072)
   box('brass',0,.538,0,.805,.027,.039)
   for(const s of sides){
    for(let i=0;i<3;i++)local(s*.341,0,0,i*PI*2/3,()=>line('brass',v(0,.548,0),v(.153,.192,0),.006))
    rod('brass',s*.341,.174,0,.086,.055,.83,.16,16)
   }
  })
 }
 function taproom(w,d){
  const back=1.75-d
  counter(0,back,5.25)
  sign(0,2.52,.208-d,2.6,.38,'ALES   •   STOUT','#43281c')
  for(const s of sides){
   shelf(.96*s,.48-d,1.87,0,'bottles')
   barrel(s*3.79,.83-d)
   local(s*3.43,0,-2.62,s*-.24,()=>{
    table(0,0,1.34,.9)
    for(const j of sides)chair(0,j*.84,j>0?PI:0)
    bottle(.34,.8,-.25,.254)
    for(let j=0;j<11;j++)local(rf(-.37,.13),.805+j*.001,rf(-.284,.298),rf(-1,1),()=>{
     box('ic_paper',0,0,0,.073,.003,.118,1.23)
     box('paint',0,.002,0,.041,.002,.08,claret)
    })
    pendant(0,0,2.38,11)
   })
  }
  for(let i=-1;i<=1;i++){
   const x=i*.41
   rod('brass',x,1.09,back,.072,.14)
   line('brass',v(x,1.13,back),v(x,1.4,back-.08),.023)
   ball('beam',x,1.415,back-.08,.09,.157,.09,1.3)
   rod('beam',x*2,.312,back+.788,.065,.58)
   rod('bd_leather',x*2,.623,back+.788,.233,.08,claret,.23,14)
   block(x*2,back+.788,.41,.41,.7)
  }
  for(let i=0;i<5;i++)bottle(1.46+i*.165,1.02,back-.11,rf(.21,.32))
  // A tiled hearth and coal grate beneath the mantelpiece.
  local(-w/2+.21,0,-4.59,turn,()=>{
   box('masonry',0,1.62,.23,1.86,3.24,.46,.91)
   box('beam',0,1.41,.38,2,.128,.86,1.09)
   box('dark',0,.613,.479,1.23,1.21,.05)
   for(let i=-3;i<=3;i++){
    ball(i%2?'glass':'iron',.138*i,.223,.62,.173,rf(.165,.23),.203,.8)
    rod('iron',.15*i,.238,.758,.015,.372,.42)
   }
   lamp(0,.39,.721,5)
   block(0,.34,1.92,.93)
  })
 }
 function store(w,d,label){
  box('planks',0,-.021,-d/2,w-.13,.113,d,.93)
  box('ic_plaster',0,3.188,-d/2,w,.154,d,cream)
  for(const s of sides){
   box('siding',s*(w/2-.21),.498,-d/2,.047,.98,d-.36,oak)
   box('beam',s*(w/2-.24),.963,-d/2,.079,.087,d-.34,1.2)
   box('beam',w*.278*s,3.056,-d/2,.109,.131,d,.77)
  }
  box('siding',0,.498,.215-d,w-.4,.98,.054,oak)
  box('beam',0,.964,.257-d,w-.43,.085,.081,.9)
  pendant(0,-d*.43,2.528,15)
  if(label==='GOLDEN HARE'){taproom(w,d);return}
  const deep=d>4.5,back=(deep?1.77:.73)-d
  const drapes=label==='DRAPERS',chem=label==='CHEMIST',bakery=label==='BAKERY'
  const fruit=label==='S. BELL & SON',post=label.startsWith('POST'),station=label.endsWith('POLICE')
  const bookshop=label.startsWith('BOOKS'),width=Math.min(w*.61,4.76)
  counter(0,back,width)
  if(deep){
   pendant(-w*.26,-d*.61,2.45,8)
   for(let s of sides){
    const x=(w/2-.46)*s
    if(chem||bookshop||station)shelf(x,-d*.52,2.34,-s*turn,chem?'bottles':'books')
    else h.bench(x,-d*.47,-s*turn)
   }
  }
  if(station||post){
   for(const s of sides)local(s*(w/2-1.09),0,.41-d,0,()=>{
    box('beam',0,1.19,0,1.61,2.33,.39,.84)
    for(let i=-1;i<=1;i++)for(let j=0;j<10;j++)drawer(i*.502,.42+j*.197,.213,.48)
    block(0,.027,1.61,.53)
   })
   sign(0,2.48,.21-d,2.7,.34,station?'COUNTY CONSTABULARY':'LETTERS   •   PARCELS',station?'#1e2b38':'#762f21')
   typewriter(-.61,back)
   papers(.46,back)
   if(station){
    table(3.21,-2.71,1.94,.97,.16)
    chair(3.22,-3.6,.21)
    papers(3.42,-2.65,.8)
    sign(-3.338,2.595,.21-d,1.71,.31,'DUTY ROSTER')
   }else{
    for(let i=0;i<3;i++)box('ic_paper',.97,1.09+i*.144,back,.36,.139,.31,[.77,.57,.33])
    for(let i=-3;i<=3;i++)rod('brass',i*.14,1.73,back-.29,.012,1.39)
    box('beam',0,2.42,back-.29,2.71,.09,.102)
   }
  }else if(fruit||bakery){
   scales(-.58,back)
   if(fruit){
    for(let i=0;i<3;i++)crate(1.106+.817*i,1.02,back,true)
    for(let i=0;i<5;i++)sack(-w/2+.63+i*.548,.036,back)
    block(-w/2+1.68,back,2.81,.61,.89)
   }else{
    for(let j=0;j<2;j++)for(let i=0;i<4;i++)ball('beam',.36+i*.321,1.123,back-.126+j*.263,.29,.198,.249,[2.41,1.74,1.21])
    box('iron',w/2-.765,.749,back,1,1.41,.83,.36)
    box('dark',w/2-.765,.864,back+.43,.734,.43,.031)
    block(w/2-.765,back,1.04,.89)
   }
  }else if(chem||bookshop){
   for(const s of sides)shelf(s*1.018,.48-d,1.93,0,chem?'bottles':'books')
   papers(-.79,back)
   if(chem)scales(.394,back)
   else books(.3,1.02,back,.84)
  }else if(drapes){
   for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const t=[claret,cream,ink,[.34,.46,.28],[.28,.21,.4]][j]
    box('ic_ticking',-.96+j*.48,1.074+.11*i,back,.44,.102,.41,t)
   }
   for(let j=0;j<7;j++)rod('ic_cloth',-1.21+j*.414,1.04,.545-d,.176,1.97,j%2?claret:cream)
   block(0,.545-d,2.93,.36)
  }else{
   table(-1.77,-2.37,1.268,.634,-.23)
   chair(-1.84,-3.021,.18)
   for(let i=-2;i<=2;i++){
    ball('bd_leather',i*.32,1.098,back,.161,.136,.32,.54)
    rod('bd_leather',i*.32,1.186,back-.097,.072,.158,.58)
   }
  }
 }
 return {store,returns,elevation}
}
