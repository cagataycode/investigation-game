// Display rooms extend behind the street wall. Keep the glass and the
// furnishings separate so a passer-by can see around the window bars.
export function displays(k,lamp){
 const {plane,v,box,rod,ball,rf,local}=k
 const sides=[-1,1]
 function pane(x,y,z,w,h){
  plane('pane',v(x-w/2,y-h/2,z),v(x+w/2,y-h/2,z),v(x+w/2,y+h/2,z),v(x-w/2,y+h/2,z),1)
 }
 function backdrop(w,h,d,lit){
  const c=lit?rf(.31,.67):.075
  plane(lit?'glass':'ic_plaster',v(-w/2,-h/2,-d),v(w/2,-h/2,-d),v(w/2,h/2,-d),v(-w/2,h/2,-d),
   [c*.35,c*.3,c,c*.86],[0,0,w/2,h/2])
  for(const s of sides){
   box('beam',s*w/2,0,-d/2,.055,h,d,.54)
   box('planks',0,s*h/2,-d/2,w,.052,d,.57)
  }
 }
 function drape(w,h,d,s,extent,lit){
  const point=(i,top)=>v(s*w*(.51-extent*i/12*(top?1:.86)),h*(top?.5:-.49+.008*Math.sin(i*3)),-d+.035*Math.cos(i*2.7))
  for(let i=0;i<12;i++){
   const a=point(i,false),b=point(i+1,false),c=point(i+1,true),e=point(i,true)
   const light=j=>(.62+.2*Math.cos(j*2.7))*(lit?.9:.34)
   plane(lit?'glass':'ic_ticking',a,b,c,e,[light(i)*.67,light(i+1)*.67,light(i+1),light(i)],[i*.047,0,(i+1)*.047,h*.59])
  }
 }
 function pendant(x,y,z){
  rod('iron',x,(y+.9)/2,z,.013,.9-y,.38)
  rod('brass',x,y,z,.107,.079,.62,.038,12)
  ball('bulb',x,y-.131,z,.093,.083,.093)
  rod('glass',x,y-.058,z,.203,.135,1.15,.095,14)
  rod('brass',x,y-.123,z,.205,.013,.63,.205,14)
 }
 function room(w,h,lit){
  backdrop(w,h,.57,lit)
  const width=rf(.19,.46)
  for(const s of sides)drape(w,h,.24,s,width,lit)
  if(lit&&rf()<.62)pendant(rf(-.19,.19),h*.196,-.426)
  else if(rf()<.44){
   rod('ic_enamel',0,-h/2+.116,-.192,.076,.183,.73,.11)
   for(let j=0;j<4;j++)k.card(9,0,-h/2+.2,-.192,j*1.7,.145,rf(.17,.33),.78,rf(-.11,.11))
  }
 }
 function bottle(x,y,z,h){
  const c=rf()<.47?[.125,.25,.16]:[.42,.155,.05],r=h*.138
  rod('ic_enamel',x,y+h*.32,z,r,h*.64,c)
  rod('ic_enamel',x,y+h*.71,z,r,h*.14,c,r*.45)
  rod('ic_enamel',x,y+h*.89,z,r*.45,h*.22,c)
  rod('ic_paper',x,y+h*.35,z,r+.002,h*.26,.91)
  rod('brass',x,y+h,z,r*.56,.024,.72)
 }
 function books(x,y,z,width){
  for(let at=0;at<width;){
   const b=rf(.038,.081),h=rf(.179,.277),cx=x+at+b/2
   box('bd_leather',cx,y+h/2,z,b-.003,h,.155,[rf(.22,.91),rf(.24,.62),rf(.2,.62)])
   box('ic_paper',cx,y+h*.76,z+.079,b*.79,.036,.006,.84)
   at+=b
  }
 }
 function counter(w,h,label,lit){
  const pub=label==='GOLDEN HARE',chemist=label==='CHEMIST',bakery=label==='BAKERY'
  const bookshop=label.startsWith('BOOKS'),fruit=label==='S. BELL & SON'
  backdrop(w,h,1.34,lit)
  if(lit){
   const x=rf(-.18,.18)*w
   pendant(x,.39,-.675)
   if(pub||fruit)lamp(x,.248,-.675,pub?7:4)
  }
  if(pub||chemist||bookshop||bakery){
   const n=Math.floor(w/.96)
   for(let j=0;j<=n;j++)box('beam',w*(j/n-.5),0,-1.11,.041,h,.352,.68)
   for(let j=0;j<3;j++){
    const y=-.69+.41*j
    box('beam',0,y,-1.1,w,.052,.377,1.09)
    for(let i=0;i<n;i++){
     const x=w*((i+.5)/n-.5)
     if(bookshop)books(x-.458,y+.026,-1.04,rf(.46,.79))
     else if(bakery)for(let q=-1;q<=1;q++)ball('beam',x+q*.261,y+.122,-1.03,.236,.186,.33,[2.8,1.59,.78])
     else for(let q=-2;q<=2;q++)if(rf()<.83)bottle(x+.153*q,y+.026,-1.052,rf(.19,.318))
    }
   }
   if(pub||chemist)for(let j of sides)for(let i=0;i<4;i++)bottle(j*(w/2-.16-.132*i),-h/2+.026,rf(-.32,-.17),rf(.217,.325))
   if(bookshop)books(-w*.36,-h/2+.026,-.197,w*.57)
  }else if(fruit||label==='DRAPERS'){
   for(let j=0;j<3;j++){
    const y=-.78+.36*j
    box('beam',0,y,-.55-.21*j,w,.051,.435)
    for(let i=0;i<6;i++){
     const x=(i-2.5)*w/6
     if(fruit){
      box('gate',x,y+.102,-.54-.21*j,w/6-.046,.168,.401,1.27)
      for(let q=-1;q<=1;q++){
       const r=rf(.112,.166)
       ball('ic_paper',x+q*.166,y+.185+r*.26,rf(-.61,-.441)-.21*j,r,r*.9,r,j===1?[.35,.49,.11]:[1.21,.31,.069])
      }
     }else for(let q=0;q<3;q++)box('ic_ticking',x,y+.069+.08*q,-.48-.21*j,.47,.076,.31,[rf(.35,.91),.49,rf(.36,.791)])
    }
   }
  }else{
   // Partly drawn roller blinds above the counter.
   const drop=rf(.36,.86)
   box('ic_ticking',0,(h-drop)/2,-.195,w,drop,.01,.58)
   box('beam',0,h/2-drop,-.195,w,.03,.028,.79)
   box('planks',0,-.7,-.81,w,.427,.652,.74)
   for(let j=0;j<6;j++)box('ic_paper',rf(-.39,.39)*w,-.412,-.761,.262,.15,.235,.63)
   if(label==='BOOTMAKER')for(let j=-2;j<=2;j++){
    const x=j*.39
    ball('bd_leather',x,-.809,-.284,.141,.139,.312,.8)
    rod('bd_leather',x,-.728,-.357,.071,.213,.8,.084)
   }
  }
  for(const s of sides)if(pub||!lit)drape(w,h,.426,s,rf(.102,.159),false)
 }
 return {pane,room,counter}
}
