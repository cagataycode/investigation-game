// The same surveyed outlines drive the casebook, rain cover and ground underfoot.
// Local +Z points out through the front door. Include any enclosing transforms.
export function survey(k,api){
 api.buildings=[]
 api.roof=(x,z,yaw,w,d,tall,closed=false)=>{
  k.local(x,0,z,yaw,()=>{
   const p=k.world(0,0,-d/2),axis=k.world(0,0,1).sub(k.world(0,0,0))
   const b={x:p.x,z:p.z,c:axis.z,s:axis.x,w:w/2,d:d/2,tall,closed}
   if(!closed){
    const entry=k.world(0,0,-.93)
    b.entry={x:entry.x,z:entry.z}
   }
   api.buildings.push(b)
  })
 }
 api.shelter=(x,z)=>api.buildings.find(b=>clearance(b,x,z)<=0)
}

export function clearance({x,z,c,s,w,d},X,Z){
 const a=Math.abs((X-x)*c-(Z-z)*s)-w,b=Math.abs((X-x)*s+(Z-z)*c)-d
 return Math.max(a,b)
}

export const extent={x:48,z:42}

// Shortest distance from a ground sample to any marked track.
export function paths(roads){
 const segments=[]
 for(const road of roads)for(let i=1;i<road.length;i++){
  const [x,z]=road[i-1],dx=road[i][0]-x,dz=road[i][1]-z
  const length=dx*dx+dz*dz
  if(length)segments.push({x,z,dx,dz,length})
 }
 return (x,z)=>{
  let best=Infinity
  for(const s of segments){
   const u=x-s.x,v=z-s.z,t=Math.min(1,Math.max(0,(u*s.dx+v*s.dz)/s.length))
   best=Math.min(best,(u-t*s.dx)**2+(v-t*s.dz)**2)
  }
  return Math.sqrt(best)
 }
}
