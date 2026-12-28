import {displays} from './displays.js'
// The front of a building is at z=0. Its rooms extend in -Z.
// All trim, signs and lights are placed in that same frame.
export function streets(k, area, api) {
 const {box,ball,line,wire,rod,v,rf,plane,local,world,block,dynamic}=k
 const {PI,atan2,hypot,sin,cos}=Math
 const side=[-1,1], turn=PI/2, anim=[]
 const {room,counter,pane}=displays(k,lamp)
 const green=[.32,.69,.54], red=[.89,.32,.246], ink=[.28,.39,.45], slate=[.138,.37,.79]
 const front=(x,z,a,fn)=>local(x,0,z,a,fn)
 function sign(x,y,z,w,h,label,bg='#192e29',fg='#e8cc92'){
  const p=world(x,y,z),dir=world(0,0,1).sub(world(0,0,0))
  api.sign(p.x,p.y,p.z,atan2(dir.x,dir.z),w,h,label,bg,fg)
 }
 function lamp(x,y,z,power=12){
  const p=world(x,y,z)
  api.lamp(p.x,p.y,p.z,power)
 }
 function shade(x,y,z,power){
  local(x,y,z,0,()=>{
   line('iron',v(0,.35,-.65),v(0,.35,0),.026,.4)
   rod('iron',0,.21,0,.026,.29,.45)
   rod('iron',0,.06,0,.238,.115,.45,.075,16)
   rod('iron',0,0,0,.241,.021,.5,.241,16)
   ball('bulb',0,-.055,0,.099,.149,.099)
   lamp(0,-.13,0,power)
  })
 }
 function sash(x,y,w,h,lit,trim=ink,shutters=false,shop=null,deep=false){
  local(x,y,0,0,()=>{
   if(shop||deep){
    if(shop)counter(w,h,shop,lit)
    else room(w,h,lit)
   }else box(lit?'glass':'plain',0,0,.036,w,h,.032,lit?rf(.31,.59):[.027,.049,.062])
   const nx=shop?Math.round(w/(shop==='GOLDEN HARE'?.368:.572)):w>.9?3:2
   pane(0,0,.073,w,h)
   for(let j=1;j<nx;j++){
    const mid=shop&&j%3===0
    box('beam',w*(j/nx-.5),0,.097,mid?.054:.021,h,mid?.092:.043,1.14)
    if(mid)box('paint',w*(j/nx-.5),0,.146,.039,h,.021,trim)
   }
   for(let j of shop?[-.236,.046,.289]:[-.255,.02,.262])box('beam',0,h*j,.102,w,j===.02||j===.289?.054:.022,.057,1.19)
   for(let s of side){
    box('paint',s*(w+.06)/2,0,.062,.105,h+.2,.202,trim)
    box('beam',s*(w-.027)/2,0,.157,.028,h,.023,1.31)
    box('paint',0,s*(h+.092)/2,.121,w+.211,.087,.164,trim)
    box('beam',s*(w-.021)/2,0,.131,.032,h,.034,1.37)
    if(shutters)local(s*(w/2+.066),0,.227,-s*rf(.07,.38),()=>{
     box('paint',s*w/4,0,0,w*.486,h+.06,.058,green)
     for(let q of side){
      box('iron',s*w*.184,h*q*.324,.042,w*.37,.05,.028,.33)
      rod('iron',0,h*q*.324,.042,.022,.134,.51)
      for(let f of [.06,.32])ball('iron',s*w*f,h*q*.324,.057,.024,.024,.014,.61)
     }
     for(let q=1;q<4;q++)box('beam',s*w*q/8,0,.032,.009,h,.01,.37)
    })
   }
   box(shop?'paint':'masonry',0,-h/2-.133,.116,w+.33,.09,.326,shop?trim:.86)
   box(shop?'paint':'rock',0,h/2+.133,deep?.132:.061,w+.31,.096,.212,shop?trim:1.28)
  })
 }
 function door(x,trim,lit=false){
  local(x,0,0,0,()=>{
   box('dark',0,1.26,.051,1.46,2.52,.118)
   box('paint',0,1.182,.13,1.12,2.19,.08,trim)
   for(let s of side){
    box('paint',s*.647,1.25,.184,.143,2.43,.335,trim)
    for(let y of [.5,1.015]){
     box('beam',s*.246,y,.179,.416,.429,.027,.75)
     box('paint',s*.246,y,.196,.366,.377,.027,trim)
    }
   }
   box(lit?'glass':'dark',0,1.73,.178,.887,.808,.04,.73)
   for(let i of [-1,0,1])box('beam',i*.223,1.73,.215,.024,.816,.041,.88)
   box('beam',0,1.85,.218,.9,.03,.044,.88)
   box('paint',0,2.38,.184,1.55,.18,.38,trim)
   pane(0,1.73,.201,.887,.808)
   for(const s of side){
    box('beam',s*.561,1.217,.271,.029,2.218,.059,.84)
    box('paint',s*.651,1.247,.354,.099,2.302,.041,trim)
    box('paint',s*.651,.217,.364,.173,.317,.062,trim)
    box('paint',s*.651,2.242,.365,.193,.111,.063,trim)
    box('iron',-.536,1.185+s*.738,.189,.032,.122,.043,.43)
   }
   box('beam',0,2.274,.362,1.402,.048,.041,.86)
   box('paint',0,2.477,.19,1.601,.054,.431,trim)
   box('brass',.474,1.07,.201,.069,.207,.019)
   line('brass',v(.474,1.087,.201),v(.474,1.087,.268),.019,.94)
   ball('dark',.474,1.015,.212,.014,.028,.007)
   ball('brass',.474,1.087,.284,.065,.065,.067)
   box('brass',0,.77,.219,.326,.081,.037)
   box('dark',0,.776,.24,.286,.025,.014)
   box('rock',0,.065,.322,1.505,.139,.611,1.5)
  })
 }
 function roof(w,d,h,rise,material,tint,chimney=true){
  const run=d/2+.355,angle=atan2(rise,run),len=hypot(rise,run)
  const tiles=rf()<.21?[.396,.413,.59]:slate
  local(0,h,-d/2,0,()=>{
   for(let s of side){
    local(0,rise/2,s*run/2,0,()=>{
     box('beam',0,-.113,0,w+.36,.137,len,.66)
     box('roof',0,-.004,0,w+.396,.116,len+.042,tiles)
     for(let q of side)box('beam',q*(w/2+.19),-.07,0,.081,.175,len+.05,.91)
    },s*angle)
    box('beam',0,-.112,s*run,w+.47,.19,.12,.74)
    if(s===1){
     // Open half-round cast gutter with an iron lip and saddle straps.
     const edge=(x,i)=>v(x,.016-.088*sin(i*PI/6),run+.074-.088*cos(i*PI/6))
     const e=w/2+.189
     for(let i=0;i<6;i++)plane('iron',edge(-e,i),edge(e,i),edge(e,i+1),edge(-e,i+1),.29,[0,0,w,.06])
     line('iron',edge(-e,6),edge(e,6),.013,.48)
     for(let x=-w/2+.195;x<w/2;x+=1.04){
      box('iron',x,-.084,run+.063,.036,.028,.206,.39)
      box('iron',x,-.031,run+.166,.036,.118,.023,.47)
     }
    }else line('iron',v(-w/2-.189,-.028,-run-.074),v(w/2+.189,-.028,-run-.074),.071,.42)
    local(s*w/2,0,0,s*turn,()=>{
     plane(material,v(-d/2,-.028,0),v(d/2,-.028,0),v(.001,rise-.045,0),v(-.001,rise-.045,0),tint,[0,0,d/2.5,rise/2.5])
    })
   }
   line('roof',v(-w/2-.203,rise,0),v(w/2+.203,rise,0),.114,tiles)
   if(chimney)local(rf()<.5?-w*.34:w*.34,rise,rf(-.54,.54),0,()=>{
    box('base',0,.06,0,.861,2.13,.642,1.68,1.387)
    // Each stretcher has a separate UV patch. Half bricks meet the returns.
    for(let j=0;j<14;j++){
     const y=.879-j*.092
     for(let i=0;i<4+j%2;i++){
      const left=Math.max(-.43,-.43+(i-j%2*.5)*.215)+.005
      const right=Math.min(.43,left+((j%2&&i===0)?.098:.205))
      const z=rf(.323,.329),u=rf(),t=rf(),c=rf(.69,1.28)
      plane('masonry',v(left,y,z),v(right,y,z),v(right,y+.082,z),v(left,y+.082,z),[c,.525*c,.362*c],[u,t,u+.19,t+.08])
     }
    }
    box('base',0,.918,0,.933,.099,.718,1.27)
    box('iron',0,-.213,0,.902,.131,.721,.43)
    box('masonry',0,1.056,0,1.013,.16,.792,.9)
    for(let q of side){
     rod('masonry',q*.211,1.335,0,.152,.422,[.88,.5,.36],.122)
     rod('masonry',q*.211,1.553,0,.155,.066,[.94,.56,.45])
     rod('dark',q*.211,1.59,0,.117,.012)
    }
   })
  })
 }
 function pipe(x,h){
  rod('iron',x,h/2-.09,.18,.05,h-.235,.43)
  rod('iron',x,h-.306,.18,.069,.086,.51,.084)
  rod('iron',x,h-.106,.43,.056,.149,.46,.106)
  for(let y=.4;y<h-.39;y+=1.79){
   rod('iron',x,y,.18,.061,.084,.44)
   box('iron',x,y,.082,.143,.05,.176,.45)
  }
  line('iron',v(x,h-.31,.18),v(x,h-.026,.45),.049,.43)
  line('iron',v(x,.18,.18),v(x,.074,.32),.053,.42)
 }
 function crate(x,y,z,apples=false){
  local(x,y,z,rf(-.128,.128),()=>{
   box('gate',0,.029,0,.718,.058,.464)
   for(let j of side){
    for(let s of side)box('beam',j*.309,.21,s*.19,.053,.404,.051,1.3)
    for(let i=0;i<3;i++){
     const y=.092+.135*i
     box('beam',0,y,j*.23,.73,.11,.03,rf(.87,1.47))
     for(const q of side)box('iron',q*.309,y,j*.246,.015,.015,.004,.58)
     box('beam',j*.35,.092+.135*i,0,.03,.11,.435,rf(.96,1.4))
    }
   }
   if(apples){
    box('gate',0,.227,0,.65,.234,.39,.55)
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
     let a=.129*i+rf(-.017,.017),b=.126*j+rf(-.011,.011),h=rf(.39,.448)
     const r=rf(.089,.12),gold=rf()<.14
     local(a,h,b,rf(0,6),()=>{
      ball('ic_paper',0,0,0,r,r*.936,r,gold?[1.35,.65,.056]:[rf(.68,1.35),rf(.043,.167),.018])
      line('beam',v(0,r*.376,0),v(.008,r*.582,0),.003,.7)
      if(rf()<.19)k.card(8,.022,r*.471,0,.7,.038,.024,.98,.014)
     },rf(-.54,.54),rf(-.81,.81))
    }
   }
  })
 }
 function sack(x,y,z){
  local(x,y,z,rf(0,6),()=>{
   // Turn the canvas in towards the tie, puckering the mouth.
   const rows=[[0,.178],[.043,.238],[.167,.279],[.407,.256],[.577,.202],[.694,.069],[.726,.066],[.819,.135],[.799,.11],[.74,.043]]
   const point=(i,j)=>{
    const a=PI*i/9,[y,r]=rows[j],tuck=.017*cos(7*a+j*.281)+.009*sin(a*3)
    const radius=r+tuck*(j>=4?1:.4)
    return v(radius*sin(a)+.045*y*y,y+(j>=7?.026*sin(4*a):0),radius*cos(a)*.874)
   }
   for(let j=0;j<rows.length-1;j++)for(let i=0;i<18;i++){
    const c=j<7?rf(.89,1.12):.39
    plane('ic_cloth',point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),[.71*c,.56*c,.34*c],[i/24,rows[j][0]*.74,(i+1)/24,rows[j+1][0]*.74])
   }
   for(let j=-1;j<=1;j++)rod('beam',.024,.711+j*.014,0,.086,.016,1.27)
   line('beam',v(.074,.716,.058),v(.128,.542,.127),.007,.88)
  },0,rf(-.115,.115))
 }
 function barrel(x,z){
  front(x,z,rf(0,6),()=>{
   for(let s of side){
    rod('gate',0,.461+s*.223,0,s>0?.358:.305,.45,1.19,s>0?.305:.358,16)
    for(let y of [.22,.412])rod('iron',0,.46+s*y,0,.374-y*.119,.057,.52,.374-y*.119,16)
   }
   rod('planks',0,.919,0,.302,.027,1.19,.302,16)
   block(0,0,.648,.648,.93)
  })
 }
 function bench(x,z,yaw=0){
  front(x,z,yaw,()=>{
   for(let j of side){
    for(let i of side){
     line('iron',v(j*.687,.023,i*.209),v(j*.687,.418,i*.162),.033,.51)
     box('iron',j*.687,.032,i*.207,.095,.044,.123,.47)
     line('iron',v(j*.687,.159,i*.187),v(j*.687,.397,0),.017,.53)
    }
    for(let i=-1;i<=1;i++)ball('iron',j*.687,.804+i*.142,-.189-i*.021,.021,.021,.009,.64)
    box('iron',j*.687,.422,0,.068,.071,.552,.42)
    line('iron',v(j*.687,.38,-.201),v(j*.687,1.012,-.302),.044,.44)
   }
   for(let i=-1;i<=1;i++){
    box('beam',0,.474,i*.156,1.694,.053,.141,1.23)
    box('beam',0,.804+i*.142,-.219-i*.021,1.694,.115,.052,1.31)
   }
   block(0,0,1.72,.52,1.02)
  })
 }
 function hanging(x,label,bg){
  local(x,0,.18,0,()=>{
   box('iron',0,3.54,.064,.148,.92,.134,.38)
   line('iron',v(0,3.74,0),v(0,3.74,1.59),.031,.38)
   line('iron',v(0,3.19,0),v(0,3.74,.81),.027,.38)
   ball('brass',0,3.74,1.604,.099,.099,.099)
   for(let j of side){
    rod('iron',0,3.57,.96+j*.384,.015,.352,.48)
    local(j*.051,2.994,.96,j*turn,()=>sign(0,0,0,1.125,.759,label,bg))
   }
   box('paint',0,2.994,.96,.092,.818,1.18,.79)
  })
 }
 function awning(w){
  const n=Math.floor(w/.335)
  // Shallow hollows in each strip of canvas between the tensioning seams.
  const point=(i,j)=>{
   const u=i/(n*2),f=j/6
   return v((u-.5)*w,3.012-.717*f-(.048+.017*(i%2))*sin(PI*f),.173+1.768*f)
  }
  for(let i=0;i<n*2;i++)for(let j=0;j<6;j++){
   const faded=.81+.11*cos(.91*Math.floor(i/2))
   plane('ic_cloth',point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),[.547*faded,.089,.079],[i*.12,-(j+1)*.178,(i+1)*.12,-j*.178])
   if(i%6===0)line('ic_cloth',point(i,j),point(i,j+1),.012,[.74,.439,.26])
  }
  for(let i=0;i<n;i++){
   const x=(i/n-.5)*w
   for(let j=0;j<6;j++){
    const a=PI*j/6,b=PI*(j+1)/6,u=x+w/n*j/6,t=x+w/n*(j+1)/6
    plane('ic_cloth',v(u,2.193-.104*sin(a),1.94),v(t,2.193-.104*sin(b),1.94),v(t,2.32,1.94),v(u,2.32,1.94),[.434,.066,.059],[u,0,t,.17])
   }
  }
  for(let i of side)line('iron',v(i*(w/2-.06),1.88,.18),v(i*(w/2-.06),2.29,1.923),.025,.42)
  line('iron',v(-w/2,2.29,1.922),v(w/2,2.29,1.922),.027,.38)
 }
 function shop(w,label,tint,bg){
  const pub=label==='GOLDEN HARE',fruit=label==='S. BELL & SON'
  box('paint',0,2.876,0,w,.764,.291,tint)
  for(const i of side)box('paint',i*(w/4+.37),.324,0,w/2-.74,.686,.291,tint)
  local(0,0,.131,0,()=>{
   local(0,0,-.483,0,()=>door(0,tint,pub))
   box('masonry',0,.057,.058,1.578,.133,.719,1.19)
   box('beam',0,2.482,-.126,1.636,.083,.792,.72)
   for(const i of side){
    box('paint',i*.734,1.273,-.197,.153,2.508,.624,tint)
    box('paint',i*(w/2-.172),1.324,-.076,.371,2.65,.282,tint)
   }
   for(let i of side){
    let cx=i*(w/4+.296),span=w/2-1.42
    sash(cx,1.639,span,1.78,pub||fruit||rf()<.32,tint,false,label)
    box('beam',cx,.707,.162,span+.27,.049,.265,.89)
    box('paint',cx,.581,.151,span+.269,.035,.126,tint)
    box('paint',cx,.115,.138,span+.269,.085,.179,tint)
    for(let j=0;j<4;j++){
     let x=cx+span*(j/4-.375)
     box('beam',x,.349,.041,span/4-.048,.426,.1,.7)
     box('paint',x,.349,.082,span/4-.105,.367,.063,tint)
    }
    for(let p of [.818,w/2-.175]){
     box('paint',i*p,1.407,.154,.211,2.814,.29,tint)
     for(const j of side)box('paint',i*p+j*.085,1.503,.307,.029,2.041,.039,tint)
     box('paint',i*p,1.491,.301,.092,1.921,.027,tint)
     for(let [y,b,h] of [[.205,.287,.41],[.438,.34,.069],[2.603,.268,.107],[2.696,.322,.088]])
      box('paint',i*p,y,.163,b,h,.358,tint)
    }
   }
   box('paint',0,3.016,.138,w,.579,.275,tint)
   for(let y of [2.774,3.284,3.362])box('paint',0,y,.251,w,.083,.301,tint)
   box('iron',0,3.406,.24,w,.045,.505,.46)
   sign(0,3.025,.288,w-.5,.407,label,bg)
   if(pub){
    hanging(-w/2+.24,'HARE',bg)
    shade(0,2.605,.81,19)
    bench(2.4,.777)
    rod('iron',-2.37,.415,1.009,.063,.789,.39)
    rod('beam',-2.37,.828,1.009,.432,.065,.98,.432,24)
    rod('iron',-2.37,.812,1.009,.438,.026,.55,.438,24)
    for(const [y,r] of [[.224,.073],[.288,.081],[.713,.094],[.769,.145]])rod('iron',-2.37,y,1.009,r,.051,.48,r,12)
    for(let j=0;j<3;j++)local(-2.37,0,1.009,j*2*PI/3,()=>line('iron',v(0,.29,0),v(.305,.031,0),.026,.49))
    block(-2.37,1.009,.78,.78,.87)

   }
   if(fruit){
    awning(w-.41)
    for(let j=0;j<3;j++){
     const x=-2.7+j*.778
     crate(x,0,1.132,j===2)
     if(j!==2)crate(x,.421,1.132,true)
    }
    block(-1.92,1.13,2.34,.58,.87)
    sack(-3.39,0,1.168)
    block(-3.39,1.168,.54,.51,.85)
    crate(2.5,0,.79,true)
    block(2.5,.79,.74,.5,.5)

   }
  })
 }
 function house(x,z,yaw,w,d,h,wall,tint,label,trim=green,bg='#1a332b'){
  front(x,z,yaw,()=>{
   const trading=!!label
   // Continuous brick courses across the piers, lintels and reveals.
   const depth=trading?1.39:.846,span=wall==='rock'?2.29:3.34
   const u=rf(),t=rf()
   function wallPiece(left,right,bottom,top){
    if(right<=left||top<=bottom)return
    box(wall,(left+right)/2,(top+bottom)/2,-depth/2,right-left,top-bottom,depth,tint,span,[u+left/span,t+bottom/span])
   }
   box(wall,0,h/2-.14,-(d+depth)/2,w,h+.28,d-depth,tint,span)
   block(0,-d/2+.139,w,d+.278)
   for(const j of side)box(wall,j*(w/2-.063),h/2,-depth/2,.126,h,depth,tint,span)
   box('rock',0,.186,-(d+.84)/2,w+.067,.681,d-.778,1.21)
   roof(w,d,h,Math.min(2.94,d*rf(.317,.464)),wall,tint)
   let cursor=trading?3.2:2.483
   if(trading)shop(w,label,trim,bg)
   else{
    local(0,0,-.209,0,()=>door(0,trim))
    for(let j of side){
     const pier=(a,b,y,z)=>j<0?wallPiece(-b,-a,y,z):wallPiece(a,b,y,z)
     const x=w*.283
     pier(.683,x-.521,-.28,cursor)
     pier(x+.521,w/2-.126,-.28,cursor)
     pier(x-.521,x+.521,-.28,1.025)
     pier(x-.521,x+.521,2.206,cursor)
     box('rock',j*(w/4+.367),.19,-.397,w/2-.732,.671,.857,1.13)
     local(j*x,1.616,-.167,0,()=>sash(0,0,1.013,1.141,rf()<.63,trim,w>7.1,null,true))
    }
    if(area==='village')shade(0,2.513,.637,7)
   }
   for(let s of side){
    local(s*w/2,0,-d/2,s*turn,()=>{
     sash(0,1.671,.814,1.098,false)
     if(h>4.6)sash(0,4.575,.924,1.161,rf()<.18)
    })
   }
   local(0,0,-d,PI,()=>{
    door(0,ink)
    for(let j of side)sash(j*w*.269,1.55,.893,1.01,false)
    if(h>4.6)for(let j of [-1,0,1])sash(j*w*.315,4.597,.888,1.224,rf()<.19)
   })
   pipe(w/2-.17,h)
   const n=w>=9?4:w>=6.5?3:2
   for(let level=h>7.8?1:0;h>4.61&&level>=0;level--){
    const y=h-1.36-level*2.52
    wallPiece(.126-w/2,w/2-.126,cursor,y-.766)
    let left=.126-w/2
    for(let j=0;j<n;j++){
     const x=(j/n+.5/n-.5)*w
     wallPiece(left,x-.551,y-.766,y+.766)
     local(x,y,-.178,0,()=>sash(0,0,1.074,1.5,rf()<.31,trim,false,null,true))
     left=x+.551
    }
    wallPiece(left,w/2-.126,y-.766,y+.766)
    cursor=y+.766
    if(trading)box('masonry',0,y-1.047,.063,w,.084,.162,.91)
   }
   wallPiece(.126-w/2,w/2-.126,cursor,h)
   box('beam',0,h-.191,.09,w,.173,.235,.81)
   for(let j=-w/2+.25;j<w/2;j+=.53)box('beam',j,h-.164,.223,.09,.148,.387,.96)
  })
 }
 // A covered work space with clear sight lines from the lane.
 function shed(x,z,yaw,w,d,loft=false){
  front(x,z,yaw,()=>{
   const h=3.176
   box('gate',0,h/2,-d,w,h,.2,.79)
   block(0,-d,w,.2)
   for(let j of side){
    box('gate',j*w/2,h/2,-d/2,.18,h,d,.85)
    block(j*w/2,-d/2,.192,d)
    for(let zz=0;zz>=-d;zz-=d/2)box('beam',j*(w/2-.109),h/2,zz,.221,h,.252,1.19)
    for(let y of [.177,2.856])box('beam',j*(w/2-.087),y,-d/2,.228,.201,d,1.15)
    line('beam',v(j*(w/2-.109),2.191,.046),v(j*(w/2-.981),3.037,.046),.132,.88,1,true)
   }
   box('planks',0,.009,-d/2,w,.034,d,.85)
   // Set the tool rack flush to the back wall, clear of the investigation area.
   for(const j of side){
    box('beam',j*w*.33,1.56,-d+.156,.124,3.126,.125,.84)
    box('beam',j*w*.33,1.94,-d+.237,.131,.159,.193,.61)
    line('beam',v(j*w*.33,1.523,-d+.221),v(j*w*.33,1.958,-d+.592),.077,.98,1,true)
   }
   box('planks',0,2.013,-d+.346,w-.523,.097,.526,1.21)
   for(let j=-2;j<=2;j++){
    const x=j*.914
    if(loft&&j%2===0)sack(x,2.062,-d+.357)
    else crate(x,2.062,-d+.359)
   }
   for(let i=0;i<5;i++)box('beam',0,2.997,-i*d/4,w,.117,.127,.91)
   for(let j of side)for(let y of [.431,2.68])box('iron',j*(w/2-.109),y,.042,.237,.073,.267,.42)
   box('beam',0,h,-d/2,w+.18,.245,d+.25,.82)
   box('beam',0,h,.14,w+.34,.211,.152,1.083)
   box('beam',0,h-.06,.476,w+.9,.132,.128,.86)
   if(!loft)roof(w+.45,d,h+.26,1.29,'planks',.84,false)
   shade(0,2.721,.57,15)
   lamp(.64,2.346,-d*.569,5)
  })
 }
 // Individual Yorkstone flags, with a bevel catching light around each worn edge.
 function paving(){
  function slab(x,z,w,d,y,c){
   const b=.013,u=rf(),t=rf()
   const corners=(e,h)=>[v(x-w/2+e,h,z+d/2-e),v(x+w/2-e,h,z+d/2-e),v(x+w/2-e,h,z-d/2+e),v(x-w/2+e,h,z-d/2+e)]
   const top=corners(b,y),rim=corners(0,y-.012)
   const light=[c*.82,c*.95,c,c*.91]
   plane('flag',...top,light,[u,t,u+w/1.82,t+d/1.82])
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    plane('lime',rim[i],rim[j],top[j],top[i],[.12,.12,c*.92,c*.92],[u,t,u+(i%2?d:w)/1.82,t+.014])
   }
  }
  for(const s of side){
   for(let j=0;j<3;j++){
    const width=.684
    for(let start=-23.981;start<23.78;){
     const d=rf(.686,1.176),z=start+d/2
     if(s>0||Math.abs(z)>2.24)slab(s*(3.46+(j+.5)*width),z,width-.005,d-.006,rf(.012,.018),rf(.39,.55)*(j===2?.66:1))
     start+=d
    }
   }
   for(let i=-24;i<24;i++){
    if(s<0&&Math.abs(i+.5)<2)continue
    slab(3.35*s,i+.5,.212,.994,.022,rf(.42,.56))
    if(i%8===0)front(3.058*s,i+.5,0,()=>{
     for(let q of side){
      box('iron',q*.149,-.029,0,.027,.02,.551,.36)
      box('iron',0,-.029,q*.269,.328,.02,.037,.36)
      for(let j of side)rod('iron',j*.127,-.016,q*.27,.012,.008,.61)
     }
     box('iron',0,-.029,0,.019,.018,.524,.43)
    })
   }
  }
 }
 function bus(x,z,name){
  front(x,z,-turn+.44,()=>{
   rod('iron',0,1.337,0,.041,2.713,.42,.037,12)
   for(const [y,r,h] of [[.055,.129,.11],[.128,.112,.037],[.681,.098,.039],[.742,.087,.033],[1.936,.064,.073],[2.711,.066,.047]])
    rod('iron',0,y,0,r,h,.46,r,16)
   ball('iron',0,2.806,0,.099,.156,.099,.41)
   for(let j=0;j<12;j++)local(0,0,0,j*PI/6,()=>line('iron',v(0,.176,.098),v(0,.638,.082),.009,.61))
   // The service notice has a raised rolled edge and two brass catches.
   box('iron',0,1.419,.071,.357,.491,.086,.37)
   box('ic_paper',0,1.419,.116,.318,.447,.009,1.33)
   for(const [y,h,text] of [[1.576,.068,'MOTOR SERVICE'],[1.491,.052,'BLACKMERE'],[1.43,.042,'TO AND FROM'],[1.362,.052,'FELL BECK'],[1.274,.064,'18 MINUTES']])
    sign(0,y,.123,.281,h,text,'#cabda2','#312b27')
   for(const s of side){
    box('brass',s*.167,1.419,.119,.019,.073,.016,.79)
    box('iron',s*.557,2.329,0,.021,.733,.129,.46)
    box('iron',0,2.329+s*.354,0,1.125,.023,.129,.48)
   }
   pane(0,1.419,.129,.313,.441)
   rod('iron',0,.35,0,.107,.727,.45,.078)
   for(let q of [0,PI])local(0,0,0,q,()=>{
    sign(0,2.48,.06,1.094,.376,'MOTOR BUS','#7c2822','#f4e3ba')
    sign(0,2.142,.06,1.094,.304,name,'#dacfac','#30271e')
   })
   box('paint',0,2.329,0,1.111,.697,.103,.58)
   block(0,0,.2,.2)
  })
 }
 function wall(x,z,yaw,w,h){
  front(x,z,yaw,()=>{
   box('rock',0,h/2-.078,0,w,h+.158,.464,1.31)
   block(0,0,w,.504,h+.143)
   const n=Math.ceil(w/.397)
   for(let j=0;j<n;j++)
    local(w*((j+.5)/n-.5),h,rf(-.031,.031),rf(-.09,.09),()=>{
     const r=w/n*.514,d=rf(.245,.283),top=rf(.091,.173)
     const corners=[[-r+.044,d],[r-.058,d],[r,d-.041],[r,-d+.059],[r-.033,-d],[-r+.062,-d],[-r,-d+.038],[-r,d-.062]]
     const mat=rf()<.48?'moss':'rock',c=rf(.87,1.56)
     const low=corners.map(([x,z])=>v(x,-.116,z))
     const high=corners.map(([x,z])=>v(x*rf(.74,.97),top+rf(-.022,.025),z*rf(.76,.97)))
     for(let i=0;i<8;i++){
      const q=(i+1)%8
      plane(mat,low[i],low[q],high[q],high[i],[.47,.47,c,c],[.13,.2,.13+low[i].distanceTo(low[q])*.63,.34])
      const p=v(0,top+.018,0)
      plane(mat,high[i],high[q],p,p,c,[.42,.4,.42+high[i].distanceTo(high[q])*.63,.54])
     }
     if(rf()<.23)k.card(14,0,-.167,.281,0,.364,.266,.91,-.037)
    },rf(-.07,.07),rf(-.11,.11))
  })
 }
 function spire(x,y,z,w,h){
  const apex=v(0,h,0)
  local(x,y,z,0,()=>{
   for(let j=0;j<4;j++)local(0,0,0,j*turn,()=>{
    plane('roof',v(-w,0,w),v(w,0,w),apex,apex,slate,[0,0,1.5,h/2.5])
    line('iron',v(-w,0,w),apex,.042,.56)
   })
   box('beam',0,-.085,0,w*2,.193,w*2,.77)
   rod('iron',0,h+.297,0,.052,.794,.58)
   ball('brass',0,h+.37,0,.252,.252,.252)
  })
 }
 function tower(){
  front(1.69,-26.45,0,()=>{
   box('rock',0,5.8,-2.116,4.228,11.86,4.232,1.43)
   block(0,-2.116,4.261,4.32)
   for(let y of [.42,3.8,8.35,11.637])box('masonry',0,y,-2.114,4.574,.261,4.546,1.11)
   door(0,ink)
   sign(0,3.146,.091,3.85,.576,'BLACKMERE','#243438')
   for(let j of side)sash(j*.728,6.014,.626,1.818,false)
   local(0,10.05,.097,0,()=>{
    local(0,0,0,0,()=>{
     rod('iron',0,0,0,1.206,.148,.49,1.206,32)
     rod('glass',0,.087,0,1.078,.054,.83,1.078,32)
    },turn)
    for(let j=0;j<12;j++)local(0,0,.135,0,()=>box('dark',0,.888,0,.048,.215,.03),0,j*PI/6)
    for(let [length,a] of [[.754,1.35],[.491,-.88]])local(0,0,.174,0,()=>box('dark',0,length/2,0,.068,length,.046),0,a)
    ball('iron',0,0,.213,.148,.148,.087,.38)
   })
   spire(0,11.846,-2.115,2.38,3.37)
  })
 }
 function telegraph(x,points){
  let last
  for(let z of points){
   const h=rf(5.35,6.32)
   rod('bark',x,h/2,z,.135,h+.53,.77,.081)
   block(x,z,.238,.238)
   box('beam',x,h-.18,z,1.236,.079,.119,1.23)
   for(let i of [-.526,-.264,.264,.526]){
    rod('iron',x+i,h-.113,z,.021,.232,.54)
    rod('ic_enamel',x+i,h,z,.049,.097,1.27)
    if(last)wire(v(x+i,last.h,last.z),v(x+i,h,z),.58+i*.179,.012,'iron',.31)
   }
   last={h,z}
  }
 }
 function streetlamp(x,z){
  local(x,0,z,0,()=>{
   rod('iron',0,1.627,0,.079,3.282,.27,.043)
   for(let [y,r,h] of [[.313,.148,.667],[.681,.13,.109],[.805,.091,.231],[3.17,.102,.091],[3.263,.188,.051]])rod('iron',0,y,0,r,h,.38)
   for(let i=0;i<10;i++)local(0,0,0,i*PI/5,()=>rod('iron',0,.345,.148,.012,.481,.42))
   for(let [y,r,h,r2] of [[.035,.188,.071,.188],[.104,.174,.071,.145],[.617,.161,.041,.161],[.737,.124,.086,.091],[.937,.106,.039,.106],[3.063,.118,.165,.058],[3.217,.107,.079,.173],[3.779,.289,.033,.29]])
    rod('iron',0,y,0,r,h,.381,r2,y>3.7?4:12)
   rod('glass',0,3.527,0,.186,.489,1,.261,4)
   for(let i=0;i<4;i++)local(0,0,0,turn*i,()=>line('iron',v(.182,3.27,0),v(.262,3.788,0),.018,.21))
   rod('iron',0,3.843,0,.347,.183,.36,.069,4)
   ball('iron',0,4.003,0,.13,.149,.13,.38)
   lamp(0,3.163,0,19)
   block(0,0,.281,.281)
  })
 }
 function town(){
  const cream=[1.06,1.01,.908],rust='#672f27',navy='#1b2d3d'
  house(-5.5,17.813,turn,8.626,6.26,8.821,'masonry',1.23,'BOOKS  &  STATIONERY',ink,navy)
  house(-5.5,8,turn,11,3.5,6.428,'ic_plaster',cream,'S. BELL & SON',red,rust)
  house(-5.5,-6.25,turn,7.50,3.5,6.078,'lime',1.19,'BAKERY',ink,'#44392c')
  house(-5.5,-13.75,turn,7.5,6,8.91,'masonry',1.2,'DRAPERS',red,rust)
  house(-5.5,-20.56,turn,6.12,6,5.94,'ic_plaster',cream)
  house(5.5,16.016,-turn,12.096,6.32,8.694,'rock',1.63,'BLACKMERE   •   POLICE',ink,navy)
  house(5.5,3,-turn,10,6.75,6.527,'ic_plaster',cream,'GOLDEN HARE')
  house(5.5,-5.75,-turn,7.5,6.25,8.687,'masonry',1.21,'CHEMIST')
  house(5.5,-13.29,-turn,7.58,5.5,6.129,'lime',1.16,'POST  OFFICE',red,rust)
  house(5.5,-20.368,-turn,6.576,6.73,6.673,'rock',1.52,'BOOTMAKER',ink,navy)
  wall(6.831,8.978,turn,2.14,2.25)
  house(-4.18,-26.08,0,7.52,6,6.09,'lime',1.313)
  house(7.5,-27.32,-.019,7.3,6,7.21,'masonry',1.12)
  house(-4.19,24.76,PI,8.4,6,6.47,'rock',1.47)
  house(4.075,24.76,PI,8.13,6,8.75,'lime',1.18)
  tower()
  shed(-15,0,turn,6,4)
  house(-13.93,-6.37,0,9.89,3.594,5.53,'masonry',.88)
  house(-14.18,6.43,PI,10.32,6.04,4.128,'siding',1.08)
  for(let j of side)wall(-19,j*4.68,turn,3.5,2.573)
  front(-5.5,0,turn,()=>{
   box('beam',0,3.719,-.193,5.386,.267,.324,.9)
   for(let j of side){
    box('beam',j*2.39,1.842,-.193,.207,3.72,.249,.76)
    line('beam',v(j*2.39,2.653,-.193),v(j*1.35,3.678,-.193),.149,.82,1,true)
   }
   sign(0,3.619,.012,3.376,.421,'TRADESMEN’S  YARD','#40382c')
   shade(0,3.164,.387,9)
   wire(v(-2.542,4.9,-1.69),v(2.542,5.12,-2.073),.893)
  })
  barrel(-10.22,-4.78)
  barrel(-11.09,-5.174)
  barrel(-14.258,4.797)
  crate(-13.33,0,4.886)
  crate(-13.33,.422,4.886)
  block(-13.33,4.886,.8,.54,.87)
  barrel(-4.694,14.921)
  barrel(-4.529,15.77)
  barrel(4.69,-1.098)
  bus(4,-13,'FELL BECK')
  bench(4.568,-15.025,-turn)
  for(let [x,z] of [[4.208,12.611],[-4.166,-3.488],[4.12,-8.925],[-4.265,-18.54],[1.792,21.341]])streetlamp(x,z)
  paving()
  telegraph(-4.197,[20.282,4.195,-9.214,-21.197])
  wire(v(-5.52,5.146,4.1),v(5.592,5.703,-.928),.974)
  wire(v(-5.52,5.146,-9.215),v(5.592,6.217,-7.583),.664)
 }
 function wheel(){
  front(-5,-2.6,turn,()=>{
   const r=2.131
   const wheel=dynamic(0,2.104,0,()=>{
    local(0,0,0,0,()=>{
     rod('beam',0,-.183,0,.225,1.93,.84,.225,14)
     rod('iron',0,.803,0,.161,.152,.53,.161,16)
    },turn)
    for(let i=0;i<32;i++)local(0,0,0,0,()=>{
     box('planks',0,r-.169,0,.103,.371,1.135,rf(.8,1.22))
     for(let j of side){
      box('beam',0,r-.142,j*.579,.414,.247,.131,rf(.83,1.31))
      box('iron',0,r-.008,j*.581,.423,.031,.153,.59)
      if(i%4===0){
       box('beam',0,.987,j*.518,.146,1.993,.172,1.275)
       box('iron',0,.33,j*.643,.177,.295,.084,.54)
      }
     }
     ball('iron',0,r-.128,.644,.058,.058,.051,.451)
    },0,i*PI/16)
   })
   anim.push(t=>wheel.rotation.z=-t*.234)
  })
  wall(-3.825,-3,turn,6.189,.421)
  wall(-4.883,-6.023,0,2.127,.52)
  wall(-4.883,.021,0,2.127,.472)
  block(-5,-3,2.28,6)
 }
 function mill(){
  shed(-6,4,turn,6,5,true)
  front(-6,1,turn,()=>{
   box('rock',3,1.524,-2.502,6,3.376,5,1.42)
   block(3,-2.5,6,5)
   box('gate',0,4.737,-2.5,12,3.147,5,1.13)
   box('beam',0,3.291,0,12.25,.236,.258,1.09)
   box('beam',0,6.191,0,12.28,.222,.266,1.04)
   roof(12,5,6.321,2.238,'gate',1.14)
   for(let j=-6;j<=6;j+=3)box('beam',j,4.733,.065,.185,3.041,.19,.835)
   for(let x of [-4.5,-1.5,1.5,4.5])sash(x,4.723,1.724,1.232,false,red)
   for(let x of [-5.62,-.427]){
    box('gate',x,1.445,.164,.767,2.83,.123,.926)
    for(let y of [.372,2.429])box('beam',x,y,.246,.798,.139,.083,1.215)
    line('beam',v(x-.318,.458,.256),v(x+.318,2.395,.256),.11,1.117,1,true)
    block(x,.172,.781,.254)
   }
   sign(-3,3.359,.167,4.611,.496,'FELL  BECK   •   MILL','#41362b')
   local(-3,3.761,.649,0,()=>box('roof',0,0,0,6.626,.13,1.874,slate),.302)
   for(let j of [-5.834,-.161])line('beam',v(j,2.52,0),v(j,3.439,1.348),.115,.94,1,true)
  })
  wheel()
  for(let [x,z] of [[-5.217,6.421],[-4.718,6.219],[-5.465,5.938],[-5.277,5.475],[-6.467,6.341]])sack(x,0,z)
  block(-5.09,6.031,1.291,1.429,.884)
  barrel(-6.623,1.737)
 }
 function chapel(){
  front(0,-17,0,()=>{
   box('rock',0,2.786,-5,8,5.843,10,1.49)
   block(0,-5,8.261,10.22)
   local(0,0,-5,turn,()=>local(0,0,4,0,()=>roof(10,8,5.663,3.36,'rock',1.49,false)))
   for(let j of side){
    box('masonry',j*3.764,2.539,.21,.558,5.167,.68,1.04)
    box('masonry',j*3.764,5.157,.21,.718,.196,.823,1.21)
    sash(j*2.519,3.271,.848,3.073,true)
    for(let z of [-2.121,-5,-7.877])local(j*4,0,z,j*turn,()=>sash(0,3.067,1.416,3.18,rf()<.368))
    for(let y=.203;y<2.466;y+=.431)box('masonry',j*1.272,y,.165,.378,.42,.421,rf(.92,1.4))
    shade(j*1.712,2.123,.677,8)
   }
   box('gate',0,1.27,.086,2.171,2.599,.144,.737)
   for(let j=0;j<18;j++)local(0,2.514,.081,0,()=>{
    box('masonry',0,1.263,.113,.216,.38,.431,rf(.946,1.292))
    box('gate',0,.542,0,.2,1.093,.138,.72)
   },0,(j-8.5)*PI/18)
   for(let j of side){
    for(let y of [.481,2.224])box('iron',j*.651,y,.198,1.008,.101,.092,.331)
    ball('brass',j*.174,1.219,.241,.124,.124,.09)
   }
   box('iron',0,1.789,.187,.041,3.547,.062,.28)
   box('rock',0,7.043,-1.481,2.884,5.961,3.196,1.48)
   box('masonry',0,9.986,-1.481,3.246,.331,3.517,1.14)
   sash(0,8.721,.746,1.623,false)
   box('masonry',0,5.89,.346,.237,2.432,.328,1.94)
   box('masonry',0,6.335,.349,1.323,.228,.329,1.94)
   spire(0,10.248,-1.48,1.811,4.173)
  })
 }
 function village(){
  mill()
  chapel()
  shed(12,-3,-turn,6,5)
  for(let j of side){
   for(let i=0;i<2;i++)crate(11.286,i*.417,-3+j*2.689,i===1)
   block(11.286,-3+j*2.689,.823,.511,.857)
   wall(10.576,-3+j*2.851,0,2.85,.742)
  }
  barrel(16.186,-1.074)
  barrel(16.119,-5.24)
  house(6.519,4.165,-turn-.085,7.969,5.582,3.526,'ic_plaster',1.06)
  house(6.13,13.294,-turn+.065,6.884,5.311,5.863,'masonry',1.18)
  house(-7.279,13.931,turn+.113,7.914,5.138,3.332,'lime',1.202)
  house(-6.947,-10.397,turn-.14,7.312,5.783,5.731,'masonry',.947)
  house(6.863,-10.735,-turn+.172,7.759,5.781,3.672,'lime',1.071)
  house(-9.037,-18.284,.132,7.91,5,4.39,'siding',1.116)
  house(9.793,-18.58,-.157,7.331,5.732,5.68,'rock',1.34)
  house(-4.91,22.654,PI+.158,8.912,5.472,4.061,'masonry',1.21)
  house(5.082,23.238,PI-.18,7.378,5.413,3.617,'lime',1.25)
  wall(4.275,1.518,turn,3.687,.714)
  wall(4.275,7.349,turn,4.064,.82)
  wall(4.175,-9.434,turn,5.036,.685)
  wall(-4.78,11.31,turn,5.089,.682)
  wall(-5.279,-11.437,turn,3.772,.61)
  bench(4.978,11.88,-turn)
  bus(4,14,'BLACKMERE')
  telegraph(-4.172,[17.427,8.073])
  streetlamp(4.814,-.536)
  // Laundry across the orchard gate.
  for(let j of [6.45,10.642]){
   rod('beam',j,1.429,.367,.061,2.964,.79)
   block(j,.367,.14,.14)
  }
  wire(v(6.45,2.734,.367),v(10.642,2.734,.367),.258,.009,'beam',1.31)
  for(let j=0;j<4;j++){
   const f=.153+j*.229,y=2.734-4*f*(1-f)*.258
   local(6.45+f*4.192,y,.367,0,()=>{
    const sheet=dynamic(0,0,0,()=>{
     const size=rf(.712,1.177)
     const p=(a,b)=>v(.784*(a/12-.5),-b*size/5-.019*sin(a*PI/12),(.018+.007*b)*cos(a*1.52+j)+b*b*.002)
     for(let a=0;a<12;a++)for(let b=0;b<5;b++)
      plane('ic_cloth',p(a,b+1),p(a+1,b+1),p(a+1,b),p(a,b),j===2?[.582,.391,.341]:1.21,[a/17,-(b+1)/7,(a+1)/17,-b/7])
     for(const q of side)box('beam',q*.319,0,0,.018,.089,.035,1.62)
    })
    anim.push((t,night)=>{sheet.rotation.x=.137*sin(t*1.84+j*.52);sheet.visible=night<.68})
   },0,(2*f-1)*.243)
  }
 }
 if(area==='town')town()
 else village()
 // Preserve the landscape random sequence when shop stock or trim changes.
 k.reseed(area==='town'?1826348501:3431628875)
 return (t,night)=>anim.forEach(update=>update(t,night))
}
