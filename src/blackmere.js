// North is -z. Shop coordinates are at the threshold, facing the street.
// The lanes run between, and all the way around, the original shop backs.
const {PI,sin,cos}=Math, E=PI/2,W=-E,S=0,N=PI
const pine=[.26,.59,.46],claret=[.8,.24,.18],ink=[.29,.36,.48],cream=[1.11,1.04,.89]
const rust='#632c25',navy='#1d3040',jade='#233f36',sides=[-1,1]
const publicRooms={
 bank:{x:-17.6,z:-31.6,yaw:S,w:13.6,d:7.8,h:7.35,trim:ink,wall:'rock',tint:1.55,chimney:false},
 hall:{x:-30.9,z:-17.4,yaw:S,w:12.3,d:6.4,h:5.7,storeys:1,label:'BLACKMERE    •    ASSEMBLY ROOMS',trim:claret,bg:rust},
 stores:{x:-18.5,z:-16.9,yaw:S,w:7.7,d:5.9,h:6.1,label:'FELL BECK  •  STORES',trim:pine,wall:'siding',tint:.9,bg:jade,rearDoor:true},
 tea:{x:-41.2,z:-.3,yaw:E,w:10.4,d:5.75,h:6.4,label:'THE WILLOW  •  TEA ROOMS',trim:pine,wall:'ic_plaster',tint:cream,bg:jade},
 clock:{x:-41.4,z:9.85,yaw:E,w:8.7,d:5.45,h:8.5,label:'L. WHITBY   •   CLOCKS & WATCHES',trim:ink,bg:navy},
 library:{x:20.55,z:-31.6,yaw:S,w:13.4,d:7.2,h:6.9,label:'FREE LIBRARY   •   READING ROOM',trim:ink,bg:navy,wall:'rock',tint:1.5},
 office:{x:36.4,z:-32.2,yaw:S,w:13.7,d:7.7,h:8.9,label:'RURAL DISTRICT   •   RELIEF OFFICE',trim:pine,bg:jade},
 surgery:{x:41.15,z:-11.65,yaw:W,w:9.4,d:5.8,h:6.8,label:'DISTRICT SURGERY',trim:pine,bg:jade,wall:'ic_plaster',tint:cream},
 cinema:{x:39.8,z:8.6,yaw:W,w:12.2,d:7.4,h:6.6,storeys:1,wall:'ic_plaster',tint:cream,trim:claret,sideWindows:false,chimney:false},
 press:{x:25.7,z:3.1,yaw:S,w:12.4,d:7.8,h:7,label:'THE  BLACKMERE  GAZETTE',trim:ink,bg:navy,wall:'lime',rearDoor:true},
 depot:{x:18.9,z:31.3,yaw:N,w:13.4,d:7.6,h:4.15,label:'DALES MOTOR SERVICES   •   BOOKINGS',trim:claret,wall:'lime',bg:rust}
}

export const townPlan={
 roads:[
  [[-38,-27],[37,-27]], [[-38,26],[37,26]],
  [[-38,-27],[-38,26]], [[-24,-27],[-23,-13],[-22.7,15],[-23,26]],
  [[-38,-13],[-10.3,-13],[-10.3,0],[-4,0]], [[-38,14.7],[-14,14.7],[-14,16]],
  [[-29.7,-13],[-29.7,14.7]], [[-38,1.5],[-22.7,1.5]],
  [[15.8,-27],[15.8,26]], [[36.1,-27],[36.1,26]],
  [[15.8,-10.5],[36.1,-10.5]], [[5,9],[22.8,9],[25,6.6],[29,6.6],[31,9],[36.1,9]]
 ],
 labels:[[-35,-35,'Memorial Gardens'],[-17.6,-35,'Bank'],[-30.9,-21,'Assembly Rooms'],[-29.7,1.5,'Covered Market'],
  [-43.8,-.3,'Tea Rooms'],[-30.9,19,'Stables'],[-25,27,'Stable Row'],[20,-35,'Library'],[36.4,-36,'Relief Office'],
  [44,-12,'Surgery'],[25.7,-1,'Gazette'],[43.5,9,'Cinema'],[25.8,19,'Garage'],[29,35,'Bus Depot']],
 doors:Object.values(publicRooms).map(({x,z,yaw})=>[x-sin(yaw),z-cos(yaw)]).concat([[-29.7,1.5],[-30.9,20],[25.8,16],[36,33]]),
 // Only freestanding canopies here. Enclosed rooms register their own roof areas.
 footprints:[[-29.7,1.5,10.6,18],[-30.9,19,11,6],[25.8,19,12,7],[36,35.8,16,8]]
}

export function blackmere(k,api,h){
 const {box,ball,line,rod,local,rf,block,plane,card,wire,v}=k
 const {building,sign,streetlamp,bench,crate,barrel,sack,lamp,table,chair,shelf,counter,pendant}=h
 const at=(x,z,a,fn)=>local(x,0,z,a,fn)
 const post=(x,z,y,height,w=.09,c=.45)=>box('iron',x,y,z,w,height,w,c)
 const brace=(a,b,w=.07,c=.45)=>line('iron',v(...a),v(...b),w,c,1,true)
 const stock=['books','bottles']
 // Broad flags, weathered stone kerb and the occasional iron drain.
 function pavement(x,z,a,length,depth=1.62){
  at(x,z,a,()=>{
   const n=Math.ceil(length/1.26),width=length/n
   for(let j=0;j<n;j++){
    const u=(j+.5)*width-length/2
    box('flag',u,-.028,depth*.5,width-.014,.086,depth-.017,rf(.46,.69),1.81)
    box('base',u,-.026,depth+.092,width-.012,.1,.187,rf(.91,1.32))
    if(j%10===4){
     box('iron',u,-.017,depth+.447,.41,.057,.56,.47)
     for(let q=-3;q<=3;q++)box('dark',u,.013,depth+.449+.071*q,.325,.013,.037)
    }
   }
  })
 }
 function pane(x0,y0,z0,x1,y1,z1){
  const A=v(x0,y0,z0),B=v(x1,y1,z0),C=v(x1,y1,z1),D=v(x0,y0,z1)
  plane('pane',A,B,C,D,1);plane('pane',D,C,B,A,1)
 }
 function streetTree(x,z,r=1.16){
  at(x,z,rf(0,PI),()=>{
   rod('masonry',0,.17,0,r,.36,.91,r,12)
   rod('earth',0,.365,0,r-.09,.06,.65,r-.09,12)
   block(0,0,r*1.65,r*1.65,.43)
   const top=v(.125,rf(4.5,6.2),-.11)
   line('bark',v(0,.35,0),top,.2,.77,.44)
   for(let i=0;i<11;i++){
    const a=2.4*i,d=rf(1.09,2.38)
    const tip=v(sin(a)*d,top.y+rf(-1.3,1.98),cos(a)*d)
    line('bark',top.clone().multiplyScalar(rf(.46,.97)),tip,.064,.85,.25)
    for(let q=0;q<3;q++)card(q===0?27:13,tip.x,tip.y-.38,tip.z,a+q,2,1.65,rf(.76,1.29),rf(-.78,.78))
    card(i%2?7:16,.58*r*sin(a),.345,.58*r*cos(a),a,rf(.4,.91),rf(.21,.56),.83)
   }
  })
 }
 // Glass ridge above two slate aisles and a continuous iron truss.
 function market(){
  at(-29.7,1.5,0,()=>{
   box('flag',0,-.021,0,10.6,.078,18,.53)
   for(const s of sides){
    const slope=Math.atan2(1.55,5.3)
    local(3.92*s,4.105,0,0,()=>box('roof',0,0,0,2.97,.103,18.3,[.19,.47,.86]),0,-s*slope)
    pane(0,5.25,-9,s*2.56,4.5,9)
    box('iron',s*2.5,4.48,0,.13,.166,18.1,.38)
    box('paint',5.04*s,3.664,0,.21,.363,18.18,pine)
    box('iron',5.29*s,3.64,0,.12,.19,18.3,.55)
    for(let j=-9;j<=9;j++)brace([0,5.25,j],[2.58*s,4.5,j],.058)
    for(let j=-9;j<=9;j+=3){
     const x=5*s
     rod('iron',x,1.92,j,.093,3.8,.44,.073)
     for(const [y,r,d] of [[.28,.19,.56],[.6,.16,.104],[3.17,.145,.12],[3.415,.19,.21]])rod('paint',x,y,j,r,d,pine)
     block(x,j,.32,.32)
     brace([x,3.65,j],[0,5.19,j],.136)
     brace([x,2.72,j],[3.91*s,3.59,j],.117)
     brace([x,3.57,j],[2.31*s,4.46,j])
     brace([2.31*s,4.46,j],[0,3.57,j])
     if(j!==9)brace([x,2.74,j],[x,3.55,j+.84],.097)
     if(j!==-9)brace([x,2.74,j],[x,3.55,j-.84],.097)
    }
    at(0,s*9,s===1?S:N,()=>{
     box('paint',0,3.886,0,5.76,.66,.222,pine)
     sign(0,3.886,.121,5.52,.535,'BLACKMERE   •   MARKET',jade)
     for(const i of sides)rod('brass',i*2.75,4.34,0,.044,.44)
    })
   }
   box('iron',0,5.267,0,.16,.16,18.3,.45)
   for(let j=-9;j<=9;j+=3){
    box('iron',0,3.566,j,10.12,.119,.146,.5)
    post(0,j,4.37,1.57)
    if(j%6===0){
     rod('iron',0,3.265,j,.022,.56,.36)
     rod('paint',0,2.983,j,.366,.139,pine,.12,12)
     ball('bulb',0,2.875,j,.175,.21,.175)
     lamp(0,2.826,j,19)
    }
   }
   const trades=['fish','cloth','bread','cheese','cider','flowers']
   for(const [i,goods] of trades.entries()){
    const s=i<3?-1:1, z=(i%3-1)*5.75
    at(3.32*s,z,-s*E,()=>{
     const trim=[ink,claret,pine][i%3]
     box('gate',0,.46,0,3.86,.844,1.02,1.1)
     box('beam',0,.892,0,4,.075,1.18,1.43)
     block(0,0,3.93,1.17,.96)
     for(const q of sides){
      box('beam',1.88*q,1.36,-.47,.087,2.71,.087)
      line('beam',v(1.88*q,1.92,-.47),v(1.88*q,2.31,.74),.069,1,1,true)
     }
     local(0,2.53,.1,0,()=>{
      for(let j=-6;j<=6;j++)box('ic_cloth',.338*j,0,0,.338,.043,1.72,j%2?trim:cream)
     },.285)
     box('ic_cloth',0,2.205,.9,4.4,.176,.041,trim)
     for(let j=-2;j<=2;j++)local(j*.737,.937,0,rf(-.07,.07),()=>{
      if(goods==='flowers'){
       rod('masonry',0,.161,0,.179,.322,[1.38,.54,.32],.251,10)
       for(let n=0;n<6;n++)card(n%2?6:14,rf(-.09,.09),.295,rf(-.09,.09),n,.53,rf(.36,.79),1.18)
      }else if(goods==='cloth'){
       for(let n=0;n<4;n++)box('ic_cloth',0,.044+n*.088,(n%2)*.037,.6,.088,.88,[claret,cream,pine,ink][(n+j+2)%4])
      }else if(goods==='bread'){
       for(let n=-1;n<=1;n++)ball('ic_wicker',.186*n,.091,0,.187,.178,rf(.53,.87),[1.49,1.08,.67])
      }else if(goods==='cheese'){
       for(let n=0;n<(j===0?3:2);n++)rod('ic_enamel',0,.065+.129*n,0,.305,.126,[1.22,.81,.29],.301,14)
      }else if(goods==='fish'){
       box('ic_enamel',0,.035,0,.693,.07,.927,.94)
       for(let n=-1;n<=1;n++){
        const x=n*.2
        ball('ic_enamel',x,.115,0,.158,.121,.579,[.59,.77,.87])
        ball('dark',x+.028,.158,.182,.027,.023,.027)
        plane('iron',v(x-.101,.112,-.402),v(x+.101,.112,-.402),v(x+.035,.12,-.216),v(x-.035,.12,-.216),1.4)
       }
      }else{
       crate(0,0,0)
       for(let n=-1;n<=1;n++){
        rod('paint',.19*n,.201,0,.078,.395,pine)
        rod('paint',.19*n,.424,0,.076,.083,pine,.03)
        rod('paint',.19*n,.513,0,.031,.101,pine)
        rod('brass',.19*n,.566,0,.035,.02)
       }
      }
     })
    })
   }
  })
 }
 function books(x,y,z,n=4){
  for(let i=0;i<n;i++)local(x,y+.035*i,z,rf(-.18,.18),()=>{
   box('beam',0,.017,0,.305,.035,.231,[ink,claret,pine][i%3])
   box('ic_paper',0,.017,.007,.302,.026,.228,1.4)
  })
 }
 function dial(x,y,z,r){
  local(x,y,z,0,()=>{
   local(0,0,0,0,()=>{
    rod('brass',0,0,0,r,.067,1,r,24)
    rod('ic_enamel',0,.036,0,r*.91,.028,1.43,r*.91,24)
   },E)
   for(let j=0;j<12;j++)local(0,0,.057,0,()=>box('dark',0,.755*r,0,r*.053,r*.175,.012),0,j*PI/6)
   for(const a of [-1.04,1.88])local(0,0,.071,0,()=>box('dark',0,r*(a>0?.2:.31),0,.022,r*(a>0?.46:.68),.018),0,a)
  })
 }
 function desk(x,z){
  at(x,z,0,()=>{
   table(0,0,2.1,.95);chair(0,-.8)
   books(-.72,.8,.125)
   box('ic_paper',0,.805,0,.54,.017,.4,1.2)
   // Enamel banker's lamp with a brass gooseneck.
   rod('brass',.77,.824,0,.12,.072,.85,.063)
   rod('brass',.77,1.012,0,.017,.39)
   box('paint',.77,1.205,0,.363,.115,.132,pine)
   box('glass',.77,1.141,0,.31,.022,.105)
  })
 }
 function grille(x,z,width){
  counter(x,z,width)
  for(const s of sides)box('beam',x+s*(width*.5-.045),1.7,z,.09,1.4,.106,1.12)
  for(let j=0;j<=width*6;j++){
   const u=j/6-width/2, bottom=Math.abs(u)<.48?1.39:1.04
   rod('brass',x+u,(2.3+bottom)/2,z,.012,2.3-bottom)
  }
  for(const y of [2.31,1.4])box('beam',x,y,z,width,.083,.101,1.24)
 }
 function bank(){
  // Projecting pediment and four tapered columns over the pavement.
  box('masonry',0,3.54,.87,13.41,.84,2.28,1.3)
  for(const y of [3.124,3.89,4.019])box('rock',0,y,.94,13.72,.153,2.36,1.65)
  sign(0,3.542,2.026,10.26,.493,'BLACKMERE    •    SAVINGS BANK',navy)
  plane('lime',v(-6.48,4.01,2.01),v(6.48,4.01,2.01),v(.01,5.75,2.01),v(-.01,5.75,2.01),1.2,[0,0,5,1])
  for(const s of sides){
   for(const x of [1.71*s,5.95*s]){
    rod('masonry',x,1.59,1.54,.283,2.92,1.54,.218,14)
    for(const y of [.23,2.944]){
     box('rock',x,y,1.54,.79,.345,.79,1.42)
     rod('masonry',x,y<1?.49:2.705,1.54,.394,.153,1.31,.375,12)
    }
    block(x,1.54,.76,.76)
   }
   line('masonry',v(0,5.732,2.018),v(6.87*s,3.939,2.018),.287,1.41,1,true)
   grille(2.34*s,-3.96,4.69)
   desk(s*2.52,-5.37)
   bench(s*5.53,-2.61,-s*E)
  }
  // Strongroom door and handwheel behind the tellers.
  box('iron',0,1.35,-7.41,2.4,2.68,.22,.71)
  box('paint',0,1.34,-7.27,2.06,2.42,.105,ink)
  for(let j=0;j<12;j++)local(0,1.21,-7.14,0,()=>{
   box('brass',0,.406,0,.236,.05,.058)
   if(j%3===0)box('iron',0,.211,0,.049,.4,.059,.79)
  },0,j*PI/6)
  block(0,-7.27,2.39,.33)
 }
 function assembly(){
  box('planks',0,.206,-5.26,10.8,.357,1.78,1.21)
  block(0,-5.26,10.8,1.78,.41)
  box('ic_cloth',0,2.07,-6,10.88,3.48,.126,[.37,.052,.044])
  for(const s of sides){
   for(let i=0;i<6;i++)rod('ic_cloth',s*(4.42+i*.165),2.106,-4.58,.125,3.56,[.53,.08,.07])
   bench(s*4.63,-2.35,-s*E)
   wire(v(5.6*s,3.94,-4.25),v(4.01*s,3.96,-.73),.7)
   for(let i=1;i<8;i++){
    const u=i/8,y=3.943-2.8*u*(1-u)
    local(s*(5.6-1.59*u),y,-4.25+3.52*u,-1.16*s,()=>{
     plane('ic_cloth',v(-.166,0,0),v(.166,0,0),v(0,-.334,0),v(0,-.334,0),[cream,ink,claret][i%3])
    })
   }
  }
  // An upright piano with a raised fallboard and a complete keyboard.
  box('beam',-2,.999,-5.57,1.58,1.24,.434,.66)
  box('beam',-2,1.078,-5.263,1.496,.153,.357,.74)
  box('ic_enamel',-2,1.164,-5.22,1.259,.034,.24,1.26)
  for(let j=0;j<52;j++){
   const x=-2.62+j*.0242
   box('dark',x,1.182,-5.22,.002,.006,.234)
   if(![0,2].includes(j%7))box('dark',x,1.201,-5.26,.014,.028,.141)
  }
  for(let i=0;i<3;i++)rod('brass',-2.104+.104*i,.444,-5.26,.028,.103)
  for(let i=0;i<3;i++)line('iron',v(1,-4e-1+1,-4.93),v(1+.26*sin(i*2.094),.383,-4.93+.26*cos(i*2.094)),.018,.48)
  rod('iron',1,1.086,-4.93,.017,1.4,.39)
  ball('iron',1,1.825,-4.93,.153,.215,.106,.67)
 }
 function stores(){
  for(const s of sides){
   for(let j=0;j<3;j++){
    const z=-1.24-j*1.52
    if(s===1){
     for(let q=0;q<3;q++)crate(2.41,q*.426,z)
     crate(1.63,0,z)
     block(2,z,1.5,.57,1.26)
    }else{
     barrel(-2.187,z);barrel(-2.95,z+.44)
     sack(-2.94,0,z-.34);block(-2.94,z-.34,.54,.54,.82)
    }
   }
  }
 }
 function tea(){
  counter(0,-3.7,5.12);shelf(0,-5.27,2.55,0,'bottles')
  for(const s of sides){
   for(const x of [1.63,3.67]){
    table(x*s,-1.808,1.114,.942)
    box('ic_cloth',x*s,.82,-1.808,1.16,.045,.995,[1.17,1.03,.86])
    for(const q of sides){
     const u=x*s+.234*q,z=-1.81+.244*q
     chair(x*s,-1.808+.83*q,q===1?N:S)
     rod('ic_enamel',u,.853,z,.106,.012,1.39,.106,12)
     rod('ic_enamel',u,.901,z,.036,.088,1.39,.056,12)
     rod('plain',u,.946,z,.046,.006,[.164,.057,.018])
     rod('ic_enamel',x*s-.181*q,.862,z,.157,.028,1.32,.154,12)
    }
   }
   pendant(3.43*s,-1.809)
   for(let j=0;j<3;j++)rod('ic_copper',s*(1.16+j*.359),1.18,-3.7,.125,.32,.94)
  }
 }
 function clocks(){
  desk(0,-3.34)
  for(let i=-3;i<=3;i++)dial(i,2.06,-5.133,i%2?.325:.425)
  for(const s of sides){
   at(s*2.807,-1.24,s>0?-.3:.3,()=>{
    box('beam',0,1.074,0,.573,2.092,.433,.89)
    box('gate',0,.951,.216,.436,1.22,.043,.55)
    for(const y of [.18,1.477,2.187])box('beam',0,y,0,.736,.178,.616,1.37)
    rod('brass',0,1,.273,.014,.781)
    ball('brass',0,.64,.27,.25,.25,.06)
    dial(0,1.826,.227,.232)
    block(0,0,.73,.63)
   })
  }
 }
 function library(){
  for(const s of sides){
   for(const z of [-1.82,-4.5])shelf(6.17*s,z,2.38,-s*E)
   shelf(s*3.79,-6.69,3.64)
   table(s*2.782,-3.32,2.69,1.05)
   for(const dir of sides){
    for(const q of sides)chair(s*2.782+.69*q,-3.32+.927*dir,dir>0?N:S)
    books(s*2.782+dir*.82,.8,-3.32,dir===1?4:2)
   }
   pendant(s*2.782,-3.32,2.15)
  }
  sign(0,2.302,-6.925,2.81,.38,'SILENCE  PLEASE',navy)
 }
 function office(){
  grille(2.5,-4.242,5.88);desk(2.424,-5.426)
  bench(3.23,-1.023,N)
  desk(-3.62,-2.795)
  for(let i=0;i<4;i++){
   const x=-5.242+i*.929
   box('paint',x,1.173,-6.904,.913,2.276,.636,ink)
   for(let j=0;j<5;j++){
    const y=.264+j*.446
    box('gate',x,y,-6.55,.826,.403,.073,.884)
    box('brass',x,y,-6.47,.178,.043,.134)
    box('ic_paper',x,y+.108,-6.506,.191,.074,.016,.978)
   }
  }
  block(-3.852,-6.885,3.74,.81)
  for(const s of sides)pendant(s*3.22,-3.48)
 }
 function surgery(){
  for(const x of [-3.34,-1.37]){
   box('ic_ticking',x,.574,-3.239,1.044,.242,2.14,1.13)
   box('ic_cloth',x,.707,-2.94,1.113,.098,1.517,[.54,.688,.633])
   ball('ic_cloth',x,.731,-3.961,.821,.148,.409,1.38)
   for(const j of sides){
    const z=-3.239+j*1.062
    for(const q of sides)post(x+.546*q,z,.552,1.087,.052,.76)
    for(const y of [.482,1.04])box('iron',x,y,z,1.118,.05,.051,.77)
    for(let n=-2;n<=2;n++)post(x+n*.168,z,.76,.528,.024,.72)
   }
   block(x,-3.239,1.143,2.17,1.12)
  }
  desk(2.492,-2.86);shelf(2.31,-5.253,2.97,0,'bottles')
  for(const [w,d] of [[.98,.32],[.321,.96]])box('paint',0,4.678,.12,w,d,.18,claret)
 }
}
