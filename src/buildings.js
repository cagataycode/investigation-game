// The origin is the centre of the street face. Local +Z looks out of the
// front door. Ground floor fittings and collision shapes share this frame.
export function architecture(k,api,h){
 const {box,rod,ball,v,rf,plane,local,block}=k
 const {PI,min,max,round,ceil}=Math, sides=[-1,1]
 const green=[.27,.68,.53], walnut=[.91,.73,.61]
 const at=(x,z,yaw,fn)=>local(x,0,z,yaw,fn)
 const pane=(w,height,y=0,z=0)=>plane('pane',
  v(-w/2,y-height/2,z),v(w/2,y-height/2,z),v(w/2,y+height/2,z),v(-w/2,y+height/2,z),1)

 function pendant(x,z,y=2.55,power=8,ceiling=3.31){
  const length=max(.06,ceiling-y-.19)
  rod('beam',x,ceiling-.023,z,.116,.047,.78,.143,10)
  rod('iron',x,y+.19+length/2,z,.011,length,.32)
  rod('brass',x,y+.157,z,.043,.115,.85,.032)
  rod('ic_enamel',x,y+.072,z,.218,.125,[.18,.34,.29],.074,12)
  rod('brass',x,y+.011,z,.222,.016,.68,.222,12)
  ball('bulb',x,y,z,.114,.153,.114)
  h.lamp(x,y-.092,z,power)
 }
 function table(x,z,w=1.6,d=.8,yaw=0,height=.8){
  at(x,z,yaw,()=>{
   box('beam',0,height-.032,0,w,.064,d,1.31)
   for(const i of sides){
    box('beam',0,height-.119,i*(d/2-.086),w-.151,.119,.057,walnut)
    box('beam',i*(w/2-.086),height-.119,0,.057,.119,d-.151,walnut)
    for(const j of sides)box('beam',i*(w/2-.086),height/2-.021,j*(d/2-.086),.082,height-.066,.082,.89)
   }
   block(0,0,w,d,height)
  })
 }
 function chair(x,z,yaw=0){
  at(x,z,yaw,()=>{
   for(const j of sides){
    box('beam',j*.18,.24,.174,.044,.444,.044,walnut)
    box('beam',j*.18,.504,-.184,.048,.96,.048,walnut)
    box('beam',j*.18,.217,0,.026,.03,.365,.83)
   }
   box('beam',0,.467,0,.439,.052,.429,1.14)
   box('beam',0,.925,-.184,.416,.097,.038,1.19)
   for(const j of [-1,0,1])box('beam',j*.086,.677,-.184,.044,.416,.025,.97)
   block(0,0,.441,.435,.99)
  })
 }
 function shelf(x,z,w=1.6,yaw=0,stock='books'){
  at(x,z,yaw,()=>{
   box('gate',0,1.06,-.166,w,2.06,.044,.48)
   for(const s of sides)box('beam',s*(w/2-.028),1.06,0,.055,2.06,.38,.84)
   box('beam',0,2.074,0,w+.074,.076,.413,1.1)
   box('beam',0,.113,.113,w-.11,.167,.093,.82)
   for(let j=0;j<5;j++){
    const y=.212+.371*j
    box('beam',0,y-.021,0,w-.105,.042,.38,1.08)
    if(stock==='books'){
     const end=w/2-rf(.07,.31)
     for(let left=.063-w/2;left<end;){
      const size=min(end-left,rf(.042,.109)),high=rf(.21,.314),deep=rf(.155,.217)
      const spine=left+size/2
      box('bd_leather',spine,y+high/2,deep/2-.093,size-.002,high,deep,[rf(.24,1.47),rf(.32,.89),rf(.34,.85)])
      plane('ic_paper',v(left+.004,y+.145,deep-.091),v(left+size-.004,y+.145,deep-.091),
       v(left+size-.004,y+.181,deep-.091),v(left+.004,y+.181,deep-.091),.83)
      left+=size
      if(end-left<.02)break
     }
    }else if(stock==='bottles'){
     for(let xx=.15-w/2;xx<w/2-.11;xx+=.157){
      if(rf()<.21)continue
      const high=rf(.131,.214),r=rf(.041,.06),shade=rf()<.43?[.26,.092,.03]:[.08,.23,.15]
      rod('ic_enamel',xx,y+high/2,.016,r,high,shade,r,6)
      rod('ic_enamel',xx,y+high+.019,.016,r,.038,shade,.02,6)
      rod('ic_enamel',xx,y+high+.072,.016,.02,.068,shade,.02,6)
      box('ic_paper',xx,y+high*.49,.016+r*.92,r*.81,.066,.013,.78)
     }
    }
   }
   block(0,0,w,.38,2.11)
  })
 }
 function counter(x,z,w=2,yaw=0){
  at(x,z,yaw,()=>{
   box('gate',0,.49,0,w-.12,.94,.561,walnut)
   box('beam',0,.979,0,w,.082,.68,1.37)
   box('beam',0,.102,0,w-.058,.16,.598,.64)
   const n=max(1,round(w/.69)),width=(w-.19)/n
   for(let i=0;i<n;i++){
    const xx=width*(i+.5-n/2)
    box('beam',xx,.561,.298,width-.04,.687,.047,.68)
    box('gate',xx,.561,.321,width-.119,.604,.019,1.08)
    box('beam',xx,.823,-.289,width-.04,.152,.036,1.19)
    box('brass',xx,.815,-.333,.12,.034,.056,.97)
   }
   box('brass',0,.946,.338,w,.015,.022,.67)
   block(0,0,w,.68,1.02)
  })
 }
 // A partly drawn pair leaves a clear sight line through the room.
 function curtains(w,height){
  const fold=rf(.14,.37)
  for(const s of sides){
   const point=(i,y)=>v(s*w*(.5-fold*i/6),height*y,-.172+.023*(i%2))
   for(let i=0;i<6;i++)plane('ic_ticking',point(i,-.49),point(i+1,-.49),point(i+1,.5),point(i,.5),
    i%2?.61:.82,[.06*i,0,.06*i+.06,height*.7])
  }
 }
 function window(x,y,w,height,trim=green,shop=false,drape=false){
  local(x,y,-.106,0,()=>{
   pane(w,height)
   const nx=max(2,round(w/(shop?.57:.463)))
   for(let i=1;i<nx;i++){
    const thick=shop&&i%3===0
    box('paint',w*(i/nx-.5),0,0,thick?.063:.027,height,thick?.114:.057,trim)
   }
   for(let dy of shop?[.239]:[-.247,.018,.261]){
    const rail=shop||dy===.018
    box('paint',0,dy*height,.008,w,rail?.056:.023,rail?.098:.058,trim)
   }
   for(const s of sides){
    box('paint',s*(w/2-.022),0,.005,.075,height+.111,.181,trim)
    box('paint',0,s*(height/2-.023),.013,w+.083,.066,.182,trim)
   }
   box(shop?'paint':'masonry',0,-height/2-.052,.048,w+.235,.102,.382,shop?trim:1.16)
   box(shop?'paint':'rock',0,height/2+.065,.023,w+.211,.121,.309,shop?trim:1.34)
   if(drape)curtains(w,height)
  })
 }

 function entrance(trim,closed){
  for(const side of sides){
   box('paint',side*.828,1.273,-.099,.129,2.527,.327,trim)
   box('paint',side*.876,.204,-.093,.186,.376,.421,trim)
   // Each leaf can be seen from both sides of the doorway.
   at(.775*side,-.13,closed?0:-side*PI/2,()=>{
    const x=-side*.386
    box('paint',x,.534,0,.77,.966,.072,trim)
    box('paint',x,2.163,0,.77,.164,.072,trim)
    for(const i of sides){
     box('paint',x+i*.341,1.537,0,.089,1.129,.071,trim)
     box('beam',x,.531,i*.04,.59,.777,.021,.84)
     box('paint',x,.531,i*.053,.512,.689,.018,trim)
     box('brass',x-side*.321,1.038,i*.054,.063,.17,.027)
     ball('brass',x-side*.321,1.058,i*.087,.063,.063,.063)
    }
    local(x,0,0,0,()=>pane(.597,1.107,1.54))
    box('paint',x,1.777,0,.619,.033,.052,trim)
    if(!closed)block(x,0,.77,.083,2.25)
   })
  }
  box('paint',0,2.273,-.108,1.62,.075,.226,trim)
  box('paint',0,2.573,-.092,1.872,.128,.321,trim)
  pane(1.549,.236,2.403,-.094)
  for(const i of [-1,0,1])box('paint',i*.36,2.399,-.094,.031,.243,.069,trim)
  box('rock',0,.008,-.03,1.746,.068,.627,1.53)
  if(!closed)box('ic_wicker',0,.039,-.642,1.168,.017,.583,.77)
 }

 function shopfront(w,trim,label,bg){
  for(const s of sides){
   for(const x of [.892,w/2-.198]){
    box('paint',s*x,1.378,.062,.228,2.748,.175,trim)
    box('paint',s*x,1.453,.154,.122,2.213,.029,trim)
    for(const [y,width,height] of [[.171,.308,.342],[.378,.351,.072],[2.566,.277,.118],[2.672,.354,.094]])
     box('paint',s*x,y,.113,width,height,.271,trim)
   }
   const n=max(1,round((w/2-1.6)/.78)),width=(w/2-1.23)/n
   for(let j=0;j<n;j++){
    const x=s*(1.025+(j+.5)*width)
    box('beam',x,.31,.053,width-.057,.454,.047,.69)
    box('paint',x,.31,.083,width-.13,.381,.036,trim)
   }
  }
  box('paint',0,2.956,.067,w,.527,.187,trim)
  for(const y of [2.717,3.206])box('paint',0,y,.163,w,.065,.242,trim)
  box('iron',0,3.262,.113,w,.04,.43,.42)
  if(label)h.sign(0,2.963,.177,w-.44,.395,label,bg)
 }

 function building({x,z,yaw=0,w,d,h:height=3.6,wall='masonry',tint=1.2,trim=green,
  label,bg,shop=!!label,closed=false,rearDoor=false,sideWindows=true,chimney=true,
  storeys=height>8.1?3:height>5?2:1},furnish){
  api.roof(x,z,yaw,w,d,height,closed)
  at(x,z,yaw,()=>{
   const base=storeys===1?height:min(3.63,max(3.44,height-(storeys-1)*2.68))
   const upper=(height-base)/max(1,storeys-1)
   // All four walls are pierced. Use one UV origin per face to keep courses
   // of stone aligned across the jambs, the area below the sill and the head.
   function face(width,doorway,front=false,glazed=true){
    const u=rf(),t=rf(),scale=wall==='rock'?2.38:3.3
    function fill(a,b,low,high){
     if(b-a<.001||high-low<.001)return
     box(wall,(a+b)/2,(low+high)/2,-.11,b-a,high-low,.22,tint,scale,[u+a/scale,t+low/scale])
     if(low<base)plane('ic_plaster',v(b,low,-.221),v(a,low,-.221),v(a,high,-.221),v(b,high,-.221),
      [.72,.72,1.14,1.14],[a/2,low/2,b/2,high/2])
    }
    function bay(a,b,level){
     const display=front&&shop&&!level
     const bottom=level?base+(level-1)*upper:-.18,top=level?bottom+upper:base
     const centre=level?bottom+upper*.51:display?1.616:1.658
     const high=level?min(1.46,upper*.6):display?1.864:1.395
     const n=glazed&&b-a>1.16?display?1:max(1,round((b-a)/2.82)):0
     const span=(b-a)/max(1,n),opening=display?span-.448:min(span-.562,level?1.091:1.228)
     let left=a
     for(let i=0;i<n;i++){
      const xx=a+span*(i+.5),l=xx-opening/2,r=xx+opening/2
      fill(left,l,bottom,top)
      fill(l,r,bottom,centre-high/2)
      fill(l,r,centre+high/2,top)
      window(xx,centre,opening,high,trim,display,(closed||level>0)&&rf()<.87)
      left=r
     }
     fill(left,b,bottom,top)
     if(!level){
      block((a+b)/2,-.11,b-a,.22,height)
      box('beam',(a+b)/2,.125,-.238,b-a,.209,.035,.78)
      box('beam',(a+b)/2,.854,-.231,b-a,.051,.035,.99)
      if(!display)box('rock',(a+b)/2,.129,.004,b-a,.477,.094,1.09)
     }
    }
    if(doorway){
     bay(-width/2,-.86,0)
     bay(.86,width/2,0)
     fill(-.86,.86,2.556,base)
     entrance(trim,closed)
     if(closed)block(0,-.11,1.72,.22,height)
    }else bay(-width/2,width/2,0)
    for(let i=1;i<storeys;i++)bay(-width/2,width/2,i)
    box('beam',0,base-.157,-.236,width,.095,.075,.81)
   }
   face(w,true,true)
   at(0,-d,PI,()=>face(w,rearDoor))
   for(const s of sides)at(s*w/2,-d/2,s*PI/2,()=>face(d-.44,false,false,sideWindows))
   box('planks',0,-.021,-d/2,w-.33,.102,d-.33,.98)
   for(let i=0;i<storeys;i++){
    const ceiling=base+i*upper
    box('planks',0,ceiling-.055,-d/2,w-.41,.11,d-.41,1.13)
    if(!i){
     const count=ceil(d/2.08)
     for(let j=1;j<count;j++)box('beam',0,ceiling-.166,-d*j/count,w-.423,.126,.118,.89)
    }else if(rf()<.62){
     // Bedrooms visible through the top windows have their own light.
     rod('glass',0,ceiling-.569,-d/2,.236,.227,.68,.123,10)
     rod('iron',0,ceiling-.291,-d/2,.012,.39,.61)
    }
   }
   if(shop)shopfront(w,trim,label,bg)
   else if(label){
    const length=min(w-.62,3.6,max(1.91,label.length*.193))
    box('beam',0,2.919,.064,length+.161,.507,.141,.87)
    h.sign(0,2.919,.139,length,.398,label,bg)
   }
   box('beam',0,height-.156,.039,w,.161,.223,.88)
   h.roof(w,d,height,min(3.04,d*rf(.317,.418)),wall,tint,chimney)
   h.pipe(w/2-.108,height)
   pendant(0,-d/2,min(3.42,base-.812),closed?5:10,base-.102)
   if(furnish)furnish()
   else if(closed){
    const px=w*.208
    table(px,-d*.43,1.28,.72)
    chair(px-.39,-d*.43+.65,PI-.17)
    for(let i=0;i<3;i++)local(px,.828+.057*i,-d*.43,rf(-.3,.3),()=>{
     box('bd_leather',0,0,0,.184,.054,.271,[.47,.36,.19])
     box('ic_paper',0,0,.012,.172,.037,.253,.91)
    })
   }
  })
 }
 return {building,window,table,chair,shelf,counter,pendant}
}
