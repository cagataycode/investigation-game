import * as T from 'three'
const {abs,floor,max,min,round,sqrt}=Math

// Match kit coordinates. The first layer is the ground, the second is air.
// Only static architecture contributes. Actors sample the field as they move.
function voxelize(scene,w,h,d,step){
 const layer=w*d,size=layer*h
 const solid=new Uint8Array(size),albedo=new Float32Array(size*3),lit=new Float32Array(size)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),colors=new Map()
 function color(m){
  if(!colors.has(m)){
   const c=m.color.clone()
   if(m.map?.image){
    ctx.clearRect(0,0,1,1)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(m.map.image,0,0,1,1)
    const [r,g,b]=ctx.getImageData(0,0,1,1).data
    c.multiply(new T.Color(r/255,g/255,b/255).convertSRGBToLinear())
   }
   colors.set(m,c)
  }
  return colors.get(m)
 }
 for(let i=0;i<layer;i++){
  solid[i]=1;albedo[3*i]=.13;albedo[3*i+1]=.12;albedo[3*i+2]=.108
 }
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone()
 for(const root of scene.children)for(const mesh of root.children){
  if(!mesh.geometry?.attributes.tint||!mesh.material.isMeshStandardMaterial||
    /^(flora|road|flag|dirt|beck|earth|bulb|iron|brass|dark)$/.test(mesh.name))continue
  const {attributes:{position,tint},index}=mesh.geometry
  const base=color(mesh.material)
  for(let t=0;t<index.count;t+=3){
   const id=index.array[t]
   a.fromBufferAttribute(position,id)
   b.fromBufferAttribute(position,index.array[t+1]).sub(a)
   c.fromBufferAttribute(position,index.array[t+2]).sub(a)
   // Scan the dominant projection of each triangle, ignoring small trim.
   n.crossVectors(b,c)
   if(n.lengthSq()<step**4*.08)continue
   const axis=abs(n.x)>abs(n.y)?abs(n.x)>abs(n.z)?0:2:abs(n.y)>abs(n.z)?1:2
   a.divideScalar(step);b.divideScalar(step);c.divideScalar(step)
   a.x+=w/2;a.y+=1;a.z+=d/2
   const u=(axis+1)%3,v=(axis+2)%3
   const x=a.getComponent(u),y=a.getComponent(v),bx=b.getComponent(u),by=b.getComponent(v),cx=c.getComponent(u),cy=c.getComponent(v)
   const det=bx*cy-cx*by,top=max(0,by,cy),right=max(0,bx,cx)
   for(let j=floor(y+min(0,by,cy))+.5;j<y+top;j++)
    for(let i=floor(x+min(0,bx,cx))+.5;i<x+right;i++){
     const l=((i-x)*cy-(j-y)*cx)/det,m=((j-y)*bx-(i-x)*by)/det
     if(l<0||m<0||l+m>1)continue
     const X=floor(a.x+l*b.x+m*c.x),Y=floor(a.y+l*b.y+m*c.y),Z=floor(a.z+l*b.z+m*c.z)
     if(X<0||X>=w||Z<0||Z>=d||Y<1||Y>=h)continue
     const q=X+w*Z+layer*Y
     solid[q]=1
     albedo[q*3]=min(.8,base.r*tint.getX(id))
     albedo[q*3+1]=min(.8,base.g*tint.getY(id))
     albedo[q*3+2]=min(.8,base.b*tint.getZ(id))
     if(mesh.name==='glass')lit[q]=1.7
    }
  }
 }
 return {solid,albedo,lit}
}

function bake(scene,lamps,station){
 const [w,h,d,step]=station?[40,19,36,.2]:[80,21,112,.5]
 const layer=w*d,size=layer*h
 const {solid,albedo,lit}=voxelize(scene,w,h,d,step)
 // Trace from a surface towards the late sun, then inject lamplight.
 const sun=new Float32Array(size)
 for(let i=0;i<size;i++)if(solid[i]){
  const x=i%w,y=floor(i/layer),z=floor(i/w)%d
  let clear=true
  for(let j=1;y+j<h;j++){
   const X=x-round(20*j/17),Z=z-round(28*j/17)
   if(X<0||Z<0)break
   if(solid[X+w*Z+layer*(y+j)]){clear=false;break}
  }
  sun[i]=clear?1:0
  for(const {p,power} of lamps){
   const dx=(x+.5-w/2)*step-p.x,dy=(y-.5)*step-p.y,dz=(z+.5-d/2)*step-p.z
   const r=dx*dx+dy*dy+dz*dz
   if(r<36)lit[i]+=power*albedo[i*3]*(1-r/36)/(.6+r)
  }
 }
 // Integrate an equal-area sphere of directions at each probe. Precompute
 // offsets along every ray to avoid square roots and divisions in the march.
 const rays=24,steps=h+4,path=new Int16Array(rays*steps*3)
 const direction=[]
 for(let j=0;j<rays;j++){
  const y=1-(2*j+1)/rays,r=sqrt(1-y*y),x=r*Math.cos(j*2.4),z=r*Math.sin(j*2.4)
  direction.push({x,y,z})
  for(let k=1;k<=steps;k++){
   const q=(j*steps+k-1)*3
   path[q]=round(x*k);path[q+1]=round(y*k);path[q+2]=round(z*k)
  }
 }
 const sky=new Uint8Array(size*4),bounce=new Uint8Array(size*4)
 for(let i=layer;i<size;i++){
  const x=i%w,y=floor(i/layer),z=floor(i/w)%d
  let open=0,bx=0,bz=0,r=0,g=0,b=0,warm=0
  for(let j=0;j<rays;j++){
   let hit=-1
   for(let k=0;k<steps;k++){
    const q=(j*steps+k)*3
    const X=x+path[q],Y=y+path[q+1],Z=z+path[q+2]
    if(X<0||X>=w||Y>=h||Z<0||Z>=d)break
    const a=X+w*Z+Y*layer
    if(solid[a]){hit=a;break}
   }
   const dir=direction[j]
   if(hit<0){
    if(dir.y>0){open++;bx+=dir.x;bz+=dir.z}
   }else{
    const f=.28+sun[hit]
    r+=f*albedo[3*hit];g+=f*albedo[3*hit+1];b+=f*albedo[3*hit+2]
    warm+=lit[hit]
   }
  }
  const q=4*i
  sky[q]=round(510*open/rays)
  sky[q+1]=round(128+510*bx/rays)
  sky[q+2]=round(128+510*bz/rays)
  sky[q+3]=solid[i]?0:255
  bounce[q]=min(255,round(680*r/rays))
  bounce[q+1]=min(255,round(680*g/rays))
  bounce[q+2]=min(255,round(680*b/rays))
  bounce[q+3]=min(255,round(175*warm/rays))
 }
 function volume(data){
  const t=new T.Data3DTexture(data,w,d,h)
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
  return t
 }
 return {skyField:volume(sky),bounceField:volume(bounce),grid:new T.Vector4(1/(step*w),1/(step*d),1/(step*h),1/h)}
}

// Keep the standard BRDF and the separate clothing, skin and surface hooks.
// Reconstruct world coordinates from the final skinned view-space position.
const probeLight=`
 vec3 worldN=normal*mat3(viewMatrix);
 vec3 worldP=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec3 offset=nonPerturbedNormal*mat3(viewMatrix);
 vec3 uvw=(worldP+offset*fieldBias).xzy*grid.xyz+vec3(.5,.5,grid.w);
 vec4 probe=texture(skyField,uvw);
 vec4 reflected=texture(bounceField,uvw);
 vec2 bent=probe.gb-vec2(128./255.);
 float skyWeight=clamp(probe.r+1.1*dot(worldN.xz,bent),0.,1.);
 float hemi=clamp(.53+.47*worldN.y,.08,1.);
 vec3 skyLight=skyColor*(.117+hemi*(.16+1.17*skyWeight));
 vec3 wallLight=reflected.rgb*wallColor;
 vec3 lampLight=reflected.a*lampColor;
 irradiance=(skyLight+wallLight+lampLight)*(.64+.36*probe.a);
 // Broad reflection of the visible sky. Rough surfaces retain diffuse detail.
 vec3 mirrorDir=reflect(-geometryViewDir,normal)*mat3(viewMatrix);
 float fresnel=pow(1.-saturate(dot(normal,geometryViewDir)),5.);
 reflectedLight.indirectSpecular+=skyColor*skyWeight*smoothstep(-.14,.42,mirrorDir.y)*
   (.012+.22*fresnel)*mix(.56,.024,material.roughness);
`
export function prepareLights(){
 const uniforms={}
 for(const key of ['skyField','bounceField','grid','fieldBias','skyColor','wallColor','lampColor'])
  uniforms[key]={value:key.endsWith('Color')?new T.Color():null}
 const done=new WeakSet()
 function prepare(root){
  root.traverse(({material:m})=>{
   if(!m?.isMeshStandardMaterial||done.has(m))return
   done.add(m)
   const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-field'
   m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    Object.assign(shader.uniforms,uniforms)
    shader.fragmentShader=`
     uniform highp sampler3D skyField,bounceField;
     uniform vec4 grid;
     uniform float fieldBias;
     uniform vec3 skyColor,wallColor,lampColor;
    `+shader.fragmentShader.replace('#include <lights_pars_begin>',T.ShaderChunk.lights_pars_begin
     .replace('getDistanceAttenuation( lightDistance, pointLight.distance','getDistanceAttenuation( sqrt(lightDistance*lightDistance+.064), pointLight.distance'))
     .replace('#include <lights_fragment_end>',probeLight+'\n#include <lights_fragment_end>')
   }
  })
 }
 return function lighting(scene,station,lamps){
  scene.addEventListener('childadded',e=>prepare(e.child))
  let field
  return (night,storm)=>{
   if(!field){prepare(scene);field=bake(scene,lamps,station)}
   for(const k in field)uniforms[k].value=field[k]
   uniforms.fieldBias.value=station?.18:.405
   const day=station?.23:1-night
   uniforms.skyColor.value.setRGB(.086+day*1.24,.148+day*1.48,.248+day*1.84).addScalar(storm)
   uniforms.wallColor.value.setRGB(1.,.876,.712).multiplyScalar(.28+1.46*day)
   uniforms.lampColor.value.setRGB(1.,.433,.181).multiplyScalar(station?.34:.27+.62*night)
  }
 }
}
