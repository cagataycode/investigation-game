// Building tools. Everything drawn with one material is merged, so a whole village stays cheap.
// Each part of the world makes its own kit with its own seed, so a change in one place
// does not reshuffle the others.
import * as T from 'three'
import {spots} from './plants.js'
const {sin,cos,abs,max,PI:P}=Math
const SLICE=7
// Beyond FAR metres a mesh may use a second, shorter list of triangles over the same points.
export const FAR=10
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=v(0,1,0)
export function makeKit(scene,material,seed=381350){
 const rf=(l=0,h=1)=>l+(h-l)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const blocks=[]
 const layers=new Map(),fixed=new T.Group()
 scene.add(fixed)
 let root=fixed,pose=new T.Matrix4(),zone=''
 function batch(k){
  let map=layers.get(root)
  if(!map)layers.set(root,map=new Map())
  let name=k+':'+zone
  if(!map.has(name))map.set(name,{k,zone,p:[],n:[],c:[],u:[],i:[],two:[]})
  return map.get(name)
 }
 function local(x,y,z,yaw,fn,pitch=0,roll=0){
  let old=pose
  pose=old.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).setPosition(x,y,z))
  fn()
  pose=old
 }
 function dynamic(x,y,z,fn){
  const old=root,m=pose
  root=new T.Group();old.add(root)
  pose.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)).decompose(root.position,root.quaternion,root.scale)
  pose=new T.Matrix4()
  fn()
  let out=root;pose=m;root=old
  return out
 }
 function world(x,y,z){return v(x,y,z).applyMatrix4(pose)}
 let temp=v()
 function vert(b,x,y,z,n,u,w,c){
  const p=temp.set(x,y,z).applyMatrix4(pose)
  b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);b.u.push(u,w)
  if(typeof c==='number')b.c.push(c,c,c);else b.c.push(...c)
 }
 const scale={beam:1.55,iron:.8,planks:2.08,gate:1.9,siding:1.7,roof:2.6,rock:2.7,base:2.9,masonry:2.6,paint:1.2,bark:2.2}
 const cube=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,10,7),cylinders=new Map()
 function geo(k,g,x,y,z,w,h,d,c=1,span=scale[k]||2,uvOff){
  let b=batch(k),start=b.p.length/3,att=g.attributes
  let a=uvOff?uvOff[0]:rf(),o=uvOff?uvOff[1]:rf(),nor=v(),isBox=g===cube
  let swap=(k==='beam'||k==='gate'||k==='bark')&&h<max(w,d), side
  for(let i=0;i<att.position.count;i++){
   nor.fromBufferAttribute(att.normal,i)
   let u=att.uv.getX(i),t=att.uv.getY(i)
   if(isBox){
    side=abs(nor.x)>.8
    u*= (side?d:w)/span;t*=(abs(nor.y)>.8?d:h)/span
    // Grain follows the longest side. On the top of a board that runs in depth it already does.
    if(swap&&!(d>w&&abs(nor.y)>.8)){let s=u;u=t;t=-s}
   }else{u*=P*w/span;t*=h/span}
   nor.transformDirection(pose)
   vert(b,x+att.position.getX(i)*w,y+att.position.getY(i)*h,z+att.position.getZ(i)*d,nor,a+u,o+t,c)
  }
  const less=max(w,d)<.1&&!isBox&&!/^(bulb|glow)/.test(k)&&coarse(g,h/w)
  if(less)b.two.push({start,near:g.index.array,far:less})
  else for(const idx of g.index.array)b.i.push(start+idx)
 }
 // Triangles of a small ball or rod for far away: every second edge, without the parts too thin to see.
 function coarse(g,long){
  const {widthSegments:n=0,heightSegments:m=0,radialSegments:q=n}=g.parameters,thin=n?0:long>2?1:long<.3?2:0,key=thin
  g.less||=[]
  if(g.less[key])return g.less[key]
  const out=[],k=q>7?Math.ceil(q/2):q,at=Array.from({length:k+1},(_,i)=>Math.round(i*q/k))
  if(n)for(const [a,b] of [[0,2],[2,m-2],[m-2,m]])for(let i=0;i<k;i++){
   const w=n+1,A=a*w+at[i],B=a*w+at[i+1],C=b*w+at[i],D=b*w+at[i+1]
   if(a)out.push(B,A,D);if(b<m)out.push(A,C,D)
  }else for(let i=0;i<k;i++){
   const A=at[i],B=at[i+1],w=q+1
   if(thin<2)out.push(A,A+w,B,A+w,B+w,B)
   // Each lid has one middle point per side, then its rim.
   if(thin!==1)for(const lid of [0,1]){const o=2*w+lid*(2*q+1),r=o+q;out.push(...(lid?[r+B,r+A,o+A]:[r+A,r+B,o+A]))}
  }
  return g.less[key]=out
 }
 function box(k,x,y,z,w,h,d,c,span,uv){geo(k,cube,x,y,z,w,h,d,c,span,uv)}
 function ball(k,x,y,z,w,h,d,c){geo(k,sphere,x,y,z,w,h,d,c)}
 function rod(k,x,y,z,r,h,c=1,rTop=r,sides=8){
  let key=(rTop/r).toFixed(2)+'/'+sides
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(rTop/r,1,1,sides))
  geo(k,cylinders.get(key),x,y,z,r,h,r,c)
 }
 function line(k,A,B,r,c=1,taper=1,rect=false){
  let dir=v().subVectors(B,A),length=dir.length()
  if(length<.0001)return
  let mid=v().lerpVectors(A,B,.5),old=pose
  pose=pose.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize())).setPosition(mid))
  if(rect)box(k,0,0,0,r,length,r,c);else rod(k,0,0,0,r,length,c,r*taper,6)
  pose=old
 }
 function wire(A,B,sag,r=.013,k='iron',c=.32,n=16){
  let last=A
  for(let i=1;i<=n;i++){
   let f=i/n,p=v().lerpVectors(A,B,f);p.y-=4*f*(1-f)*sag
   line(k,last,p,r,c);last=p
  }
 }
 function plane(k,A,B,C,D,color,uv){
  let b=batch(k),id=b.p.length/3
  let normal=v().subVectors(B,A).cross(v().subVectors(D,A)).normalize().transformDirection(pose)
  let [u0,t0,u1,t1]=uv||[0,0,1,1]
  for(let [i,p] of [A,B,C,D].entries())vert(b,p.x,p.y,p.z,normal,i===1||i===2?u1:u0,i<2?t0:t1,Array.isArray(color)&&color.length===4?color[i]:color)
  b.i.push(id,id+1,id+2,id+2,id+3,id)
 }
 function card(i,x,y,z,a,w,h,c,lean=0,tilt=0,flip=false){
  let r=w/2* (flip?-1:1)
  let dx=cos(a)*r,dz=-sin(a)*r,ox=sin(a)*lean+tilt*cos(a),oz=cos(a)*lean-tilt*sin(a)
  plane('flora',v(x-dx,y,z-dz),v(x+dx,y,z+dz),v(x+dx+ox,y+h,z+dz+oz),v(x-dx+ox,y+h,z-dz+oz),c,spots[i])
 }
 // tall is only given for what a man can look over.
 function block(x,z,w,d,tall=9){
  const t=world(x,0,z),a=pose.elements
  blocks.push({x:t.x,z:t.z,c:a[0],s:a[8],w:w/2,d:d/2,tall})
 }
 // Ground for far away: points that share a cell become one. Points on the rim stay, so slices still meet.
 function thinned(list,p,cell=.34){
  const rim=new Map(),first=new Map(),to=new Map()
  for(let t=0;t<list.length;t+=3)for(let e=0;e<3;e++){
   const a=list[t+e],b=list[t+(e+1)%3];rim.set(a,(rim.get(a)||0)+b);rim.set(b,(rim.get(b)||0)-a)
  }
  for(const [q,sum] of rim){
   if(sum){to.set(q,q);continue}
   const key=[p[q*3]/cell,p[q*3+1]/.12,p[q*3+2]/cell].map(Math.floor).join()
   if(!first.has(key))first.set(key,q)
   to.set(q,first.get(key))
  }
  const out=[]
  for(let t=0;t<list.length;t+=3){const [a,b,c]=[0,1,2].map(e=>to.get(list[t+e]));if(a!==b&&b!==c&&c!==a)out.push(a,b,c)}
  return out
 }
 // Turns everything collected so far into meshes.
 function build(){
  for(let [node,map] of layers)for(let {k,zone,p,n,u,c,i,two} of map.values()){
   // Still things are cut into slices along the street, so what is out of view is not drawn.
   const slices=new Map(),pick=q=>{
    const slice=node===fixed&&!zone?Math.floor(p[q*3+2]/SLICE):0
    if(!slices.has(slice))slices.set(slice,{list:[],far:[]})
    return slices.get(slice)
   }
   for(let t=0;t<i.length;t+=3)pick(i[t]).list.push(i[t],i[t+1],i[t+2])
   for(const q of slices.values())q.far=k==='road'||k==='earth'?thinned(q.list,p):two.length?q.list.slice():[]
   for(const {start,near,far} of two){const q=pick(start);for(const a of near)q.list.push(start+a);for(const a of far)q.far.push(start+a)}
   for(const {list,far} of slices.values()){
    const g=new T.BufferGeometry(),used=new Map(),index=list.map(q=>{if(!used.has(q))used.set(q,used.size);return used.get(q)})
    for(let [key,data,count] of [['position',p,3],['normal',n,3],['uv',u,2],['tint',c,3]]){
     const out=new Float32Array(used.size*count)
     for(const [from,to] of used)for(let q=0;q<count;q++)out[to*count+q]=data[from*count+q]
     g.setAttribute(key,new T.BufferAttribute(out,count))
    }
    g.setAttribute('color',g.attributes.tint);g.setIndex(index);g.computeBoundingSphere();g.computeBoundingBox()
    if(far.length&&far.length<list.length*.9){
     const less=g.userData.far=new T.BufferGeometry()
     Object.assign(less.attributes,g.attributes);less.setIndex(far.map(q=>used.get(q)));less.boundingSphere=g.boundingSphere
    }
    let mesh=new T.Mesh(g,material(k));mesh.name=k;mesh.userData.zone=zone
    mesh.renderOrder=k==='flora'?3:k==='road'?2:0
    node.add(mesh)
   }
  }
  layers.clear()
  return fixed
 }
 return {rf,rand:rf,v,box,ball,rod,line,wire,plane,card,local,dynamic,world,block,blocks,vert,batch,build,group:fixed,
  reseed(n){seed=n},
  // Meshes with the same zone name stay together and can be hidden together.
  zone(name){zone=name}}
}
