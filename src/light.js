import {prepareLights} from './irradiance.js'
import {skyShader} from './sky.js'
import * as T from 'three'
const {min,max,sin}=Math
const col=h=>new T.Color(h)
const vertexShader='varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}'
const noise=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
`
// Reconstruct camera-space positions to catch contact shadows at shoes,
// joints, windows and kerbs, then grade the linear image in one pass.
const finish=`
uniform sampler2D frame,depth;
uniform vec2 pixel,frustum;
uniform vec3 up;
uniform vec4 lamps[6];
uniform float torch;
uniform float time,night,danger,exposure;
varying vec2 v;
${noise}
float dist(vec2 uv){return .055*120./(120.-texture2D(depth,uv).r*119.945);}
vec3 pos(vec2 uv){return vec3((uv*2.-1.)*frustum,-1.)*dist(uv);}
void main(){
 vec3 p=pos(v);float z=-p.z;
 vec4 sampleColor=texture2D(frame,v);
 vec3 c=sampleColor.rgb;
 float seed=hash(gl_FragCoord.xy),ang=seed*6.283;
 vec2 dir=vec2(cos(ang),sin(ang));mat2 rot=mat2(-.737,.676,-.676,-.737);
 float occ=0.;vec3 bloom=vec3(0.);
 vec3 normal=normalize(cross(dFdx(p),dFdy(p))+vec3(1e-10));
 float r=min(.085,.18/max(z,.1));
 for(int i=0;i<12;i++){
  float f=(float(i)+.5)/12.;
  vec2 stepv=dir*vec2(pixel.x/pixel.y,1.);
  vec3 d=pos(v+stepv*r*(.07+.93*f*f))-p;
  float l=length(d);
  occ+=max(0.,dot(normal,d)/(l+.0001)-.14)*(1.-smoothstep(.03,.52,l));
  vec3 br=texture2D(frame,v+stepv*(.001+.029*f*f)).rgb;
  bloom+=min(max(br-.72,vec3(0.)),vec3(3.));
  dir=rot*dir;
 }
 c*=1.-min(.61,occ*.155)*(1.-smoothstep(8.,26.,z));
 // Scattering around the nearest practical lights. Clamp to the visible
 // segment so a post or a pedestrian can cut off the glow.
 vec3 ray=normalize(p);
 float air=0.,power=0.;
 vec3 key=vec3(0.);
 for(int i=0;i<6;i++){
  vec3 light=lamps[i].xyz;
  vec3 delta=light-p;
  float influence=lamps[i].w/(.25+dot(delta,delta));
  if(influence>power){key=delta;power=influence;}
  float along=dot(ray,light);
  vec3 nearPoint=light-ray*clamp(along,0.,length(p));
  float d2=dot(nearPoint,nearPoint);
  air+=lamps[i].w*max(0.,1.-d2*.09)*smoothstep(.2,2.,along)/(.41+d2);
 }
 vec3 haze=vec3(1.,.51,.213)*air*.0019;
 haze+=torch*vec3(.017,.014,.011)*(1.-smoothstep(.05,.46,length(ray.xy)))*smoothstep(.2,6.,z);
 // Short depth traces add contact shadows facing the strongest lamp.
 if(power>.18&&dot(key,normal)>0.&&z<16.){
  float covered=0.;
  vec3 stepL=normalize(key)*min(.93,length(key))*.14;
  for(int j=0;j<7;j++){
   vec3 q=p+normal*.018+stepL*(float(j)+.48+.38*seed);
   vec2 uv=.5-.5*q.xy/(q.z*frustum);
   if(q.z>=-.05||max(abs(uv.x-.5),abs(uv.y-.5))>.5)break;
   float gap=-q.z-dist(uv);
   covered=max(covered,smoothstep(.018,.052,gap)*(1.-smoothstep(.09,.27,gap)));
  }
  c*=1.-covered*min(.49,power*.24);
 }

 // Opaque road surfaces store their reflectance in the spare alpha channel.
 float wet=1.-sampleColor.a;
 if(wet>.023&&z<32.){
  vec3 R=reflect(ray,up);
  // Small ripples follow the water, independent of pixel noise.
  R.xy+=(vec2(seed,hash(gl_FragCoord.yx))-.5)*.004;
  R.y+=.008*sin(wet*21.);

  vec3 mirror=mix(vec3(.22,.255,.32),vec3(.021,.036,.061),night);
  float travel=.15,previous=0.;
  for(int j=0;j<14;j++){
   vec3 q=p+up*.026+R*travel;
   vec2 u=.5-.5*q.xy/(q.z*frustum);
   if(q.z>-.06||max(abs(u.x-.5),abs(u.y-.5))>.5) break;
   float gap=-q.z-dist(u);
   if(gap>0.&&gap<.25+travel*.27){
    for(int k=0;k<3;k++){
     float mid=.5*(previous+travel);
     vec3 a=p+up*.026+R*mid;
     vec2 b=.5-.5*a.xy/(a.z*frustum);
     if(-a.z>dist(b)){travel=mid;u=b;}else previous=mid;
    }
    float rim=1.-smoothstep(.41,.5,max(abs(u.x-.5),abs(u.y-.5)));
    mirror=mix(mirror,min(vec3(2.),textureLod(frame,u,0.).rgb),rim);
    break;
   }
   previous=travel;travel*=1.43;
  }
  c+=mirror*wet*(.18+.69*pow(1.-abs(dot(up,ray)),4.));
 }
 c+=bloom*.011+haze;
 float mist=noise(p.xy*.25+time*.055)*.62+noise(p.xy*.85-time*.072)*.38;
 c+=mix(vec3(.054,.059,.067),vec3(.006,.009,.014),night)*mist*smoothstep(9.,42.,z)*(1.-smoothstep(45.,95.,z));
 vec2 q=v-.5;
 float vignette=1.-(.61+.45*danger)*dot(q,q);
 c*=exposure*vignette;
 // Soft shoulder and a cool toe, retaining warm practical lights.
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 c=mix(vec3(dot(c,vec3(.24,.65,.11))),c,.82);
 c=pow(max(c,vec3(0.)),vec3(.47));
 c+=vec3(.018,.022,.026)+.016*(hash(gl_FragCoord.xy+fract(time)*109.)-.5);
 c.r+=danger*.034*dot(q,q);
 gl_FragColor=vec4(c,1.);
}`
const u=value=>({value})
export async function renderKit(canvas,data){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const camera=new T.PerspectiveCamera(62,1,.055,120), loader=new T.TextureLoader(),tex={},materials={}
 await Promise.all(Object.entries(data).filter(([n])=>/\.(jpg|webp)$/.test(n)&&!n.startsWith('residents')).map(async([n,url])=>{
   const t=await loader.loadAsync(url)
   t.colorSpace=n.endsWith('N.jpg')||n==='height.jpg'?T.NoColorSpace:T.SRGBColorSpace
   t.anisotropy=n.startsWith('road')?8:4
   t.wrapS=t.wrapT=T.RepeatWrapping
   tex[n.split('.')[0]]=t
 }))
 const uniform={night:u(0),time:u(0),danger:u(0),exposure:u(1)}
 function material(k){
   if(materials[k])return materials[k]
   if(k==='pane')return materials[k]=new T.ShaderMaterial({
     uniforms:uniform,transparent:true,depthWrite:false,
     vertexShader:`
       varying vec3 eye,N;
       void main(){
         vec4 p=modelViewMatrix*vec4(position,1.);
         eye=-p.xyz;N=normalMatrix*normal;
         gl_Position=projectionMatrix*p;
       }`,
     fragmentShader:`
       varying vec3 eye,N;
       uniform float night;
       void main(){
         vec3 V=normalize(eye),n=normalize(N);
         vec3 R=reflect(-V,n)*mat3(viewMatrix);
         float fresnel=pow(1.-clamp(dot(n,V),0.,1.),5.);
         float sky=smoothstep(.04,.44,R.y+.035*sin(13.*R.x));
         vec3 reflected=mix(vec3(.021,.036,.048),vec3(.39,.5,.61),sky);
         gl_FragColor=vec4(reflected*mix(1.,.092,night),.105+.14*sky+.57*fresnel);
       }`
   })
   const n={flag:'lime',cloth:'ic_cloth',brass:'ic_copper',glass:'ic_ticking',beck:'dirt'}[k]||k
   const road=k==='road'||k==='dirt'||k==='flag',leaf=k==='flora'
   const opt={name:k,vertexColors:true,side:T.DoubleSide,roughness:.82}
   if(tex[n])opt.map=tex[n]
   if(tex[n+'N']){opt.normalMap=tex[n+'N'];opt.normalScale=new T.Vector2(1.,1.)}
   if(leaf)Object.assign(opt,{alphaTest:.39,color:0xb4b7a4})
   if(k==='brass')Object.assign(opt,{color:0xffc674,metalness:.43,roughness:.36})
   if(k==='dark')opt.color=0x100f10
   if(k==='bulb')Object.assign(opt,{emissive:0xffb662,emissiveIntensity:6})
   if(k==='glass')Object.assign(opt,{color:0x5b4127,emissive:0xff9c42,emissiveIntensity:1,roughness:.2})
   if(k==='iron')opt.metalness=.29
   const m=materials[k]=new T.MeshStandardMaterial(opt)
   m.customProgramCacheKey=()=>[!!opt.normalMap,road?k:'',k==='beck',k==='glass',leaf].join('-')
   m.onBeforeCompile=s=>{
     s.uniforms.time=uniform.time
     if(leaf)s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.x+=.014*min(3.,max(position.y,0.))*sin(time*1.35+position.z+position.x*.29);`)
     if(k==='glass')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance*=vColor.rgb*(.25+.8*texture2D(map,vMapUv).r);`)
     if(!opt.normalMap)return
     if(road||k==='beck'){
       s.uniforms.heightTex=u(tex.height)
       s.fragmentShader='uniform sampler2D heightTex; uniform float time;\n'+noise+s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
       gl_FragColor.a=1.-reflectance;`)
     }
     if(k==='road'){
       // Shift the colour and normal together at grazing angles. The map
       // spans 3.2 m with about 3 cm of relief between stones and joints.
       s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         vec3 eye=normalize(vViewPosition)*mat3(viewMatrix);
         vec2 shift=vec2(eye.x,-eye.z)*(.009/max(.28,eye.y));
         vec2 cobbleUV=vMapUv;
         for(int stepIndex=0;stepIndex<3;stepIndex++){
           float top=texture2D(heightTex,cobbleUV).r;
           cobbleUV=mix(cobbleUV,vMapUv+(top-.64)*shift,.67);
         }
         diffuseColor*=texture2D(map,cobbleUV);
       `)
     }
     s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       vec3 packedSurface=texture2D(normalMap,${k==='road'?'cobbleUV':'vNormalMapUv'}).rgb;
       roughnessFactor=clamp(packedSurface.b*.88,.24,.95);`)
     s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
       vec2 slope=(packedSurface.rg*2.-1.)*normalScale;
       ${road?`
       vec2 w=vNormalMapUv*1.58;
       float pool=noise(w*.81)+.4*noise(w*3.2)+.18*noise(w*9.);
       float height=${k==='road'?'texture2D(heightTex,cobbleUV).r':'packedSurface.b'};
       float puddle=smoothstep(.63,.86,pool-.50*height);
       float reflectance=${k==='flag'?'.048+.19*puddle':'.084+.75*puddle'};
       reflectance*=1.-min(.47,length(slope)*.75)*(1.-puddle);
       slope*=mix(1.12,.14,puddle);
       roughnessFactor=mix(roughnessFactor*.84,.145,puddle);
       diffuseColor.rgb*=mix(.84,.37,puddle);
       ${k==='road'?`
       diffuseColor.rgb*=.78+.39*height;
       slope*=1.24;
       `:''}`:k==='beck'?`
       vec2 flow=vNormalMapUv*vec2(1.,.51)+vec2(0.,time*.46);
       slope=(texture2D(normalMap,flow).rg-.5)*.49+(texture2D(normalMap,flow*.57+time*.16).rg-.5)*.58;
       roughnessFactor=.16;
       diffuseColor.rgb=vec3(.016,.039,.043)+.14*smoothstep(.71,.91,noise(flow*8.));
       float reflectance=.92;`:''}
       normal=normalize(tbn*vec3(slope,sqrt(max(.075,1.-dot(slope,slope)))));
     `)
   }
   return m
 }
 const half=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),type:half?T.HalfFloatType:T.UnsignedByteType,samples:half?2:0})
 uniform.up=u(new T.Vector3())
 uniform.lamps=u(Array.from({length:6},()=>new T.Vector4()))
 uniform.torch=u(0)
 const fx=new T.Scene(), flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const post=new T.ShaderMaterial({uniforms:{...uniform,frame:u(target.texture),depth:u(target.depthTexture),pixel:u(new T.Vector2()),frustum:u(new T.Vector2())},vertexShader,fragmentShader:finish,depthTest:false,depthWrite:false})
 fx.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
 function resize(quality=1){
  const w=innerWidth,h=innerHeight,r=min(devicePixelRatio,Math.sqrt(1650000/(w*h)))*quality
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setSize(Math.round(w*r),Math.round(h*r),false)
  target.setSize(canvas.width,canvas.height)
  post.uniforms.pixel.value.set(1/canvas.width,1/canvas.height)
  const f=Math.tan(camera.fov*Math.PI/360)
  post.uniforms.frustum.value.set(f*camera.aspect,f)
 }
 resize()
 const lighting=prepareLights()
 function scene(area){
  const group=new T.Scene(),station=area==='station'
  group.fog=new T.FogExp2(0x9ca5af,.03)
  const sky=new T.Mesh(new T.SphereGeometry(95,32,18),new T.ShaderMaterial({side:T.BackSide,uniforms:uniform,depthWrite:false,vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyShader(noise)}))
  sky.renderOrder=-10;group.add(sky)
  const sun=new T.DirectionalLight(0xffdbad,2.65)
  sun.position.set(-20,17,-28);sun.castShadow=true
  sun.shadow.mapSize.setScalar(station?1024:2048)
  const radius=station?6:27
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.5,far:90})
  sun.shadow.normalBias=.021;sun.shadow.bias=-.00015
  sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
  const torch=new T.SpotLight(0xffe6c6,0,18,.48,.74,2)
  torch.castShadow=true;torch.shadow.mapSize.setScalar(768);torch.shadow.bias=-.00036;torch.shadow.normalBias=.012
  group.add(sun,sun.target,torch,torch.target)
  const lamps=[],lights=Array.from({length:6},()=>new T.PointLight(0xffad5c,0,12,2))
  const relight=lighting(group,station,lamps)
  group.add(...lights)
  const glowTex=paint(160,160,(g,w,h)=>{
   const a=g.createRadialGradient(80,80,0,80,80,80)
   for(const [f,c] of [[0,'#fff6d8'],[.045,'#ffb56dcb'],[.19,'#ffad6e56'],[.5,'#ffb26916'],[1,'#ff9b4700']])a.addColorStop(f,c)
   g.fillStyle=a;g.fillRect(0,0,w,h)
  })
  function lamp(x,y,z,power=12){
    const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    glow.scale.setScalar(Math.sqrt(power)*.92);glow.position.set(x,y,z);group.add(glow)
    lamps.push({p:glow.position,glow,power,d:0})
  }
  function sign(x,y,z,yaw,w,h,text,bg='#172b24',fg='#efd7a1'){
   const map=paint(1024,Math.round(1024*h/w),(g,W,H)=>{
    g.fillStyle=bg;g.fillRect(0,0,W,H)
    g.strokeStyle=fg;g.lineWidth=H*.015;g.strokeRect(H*.055,H*.055,W-H*.11,H*.89)
    g.font='bold '+Math.floor(H*.68)+'px Georgia, serif';g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle'
    g.fillText(text,W/2,H*.54,W*.88)
    for(let i=0;i<6000;i++){g.fillStyle=i%2?'#ffffff0d':'#1f130d24';g.fillRect(Math.random()*W,Math.random()*H,Math.random()*6,Math.random()*4)}
   })
   const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.59,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
   o.position.set(x,y,z);o.rotation.y=yaw;group.add(o)
   return o
  }
  const rain=station?null:drizzle(group,area)
  let lastSun=-1
  function draw(t,night,flash,danger=0,storm=0){
   const day=1-night
   uniform.night.value=night;uniform.time.value=t;uniform.danger.value=danger
   uniform.exposure.value=station?1.:.935+.39*night
   sky.position.copy(camera.position)
   group.fog.color.copy(col(0x8896a7)).lerp(col(0x233349),night)
   group.fog.density=station?.016:.014+.01*night+danger*.008
   relight(night,storm)
   sun.intensity=station?.22:day*4.45+.245+storm*2
   sun.color.copy(col(0xffd5a5)).lerp(col(0xa2c3ef),night)
   if(t-lastSun>.19||t<lastSun){sun.shadow.needsUpdate=true;lastSun=t}
   if(materials.glass)materials.glass.emissiveIntensity=.154+1.23*night
   camera.updateMatrixWorld()
   uniform.up.value.set(0,1,0).transformDirection(camera.matrixWorldInverse)
   torch.position.set(.21,-.19,-.08).applyMatrix4(camera.matrixWorld)
   torch.target.position.set(.04,-.03,-5).applyMatrix4(camera.matrixWorld)
   torch.intensity=flash?24:0
   torch.shadow.autoUpdate=flash
   for(const a of lamps){
    a.d=a.p.distanceToSquared(camera.position)
    a.glow.material.opacity=(station?.48:.078+.29*night)*min(1,a.d*.32)
   }
   lamps.sort((a,b)=>a.d-b.d)
   lights.forEach((l,i)=>{
    const a=lamps[i]
    if(a){l.position.copy(a.p);l.intensity=a.power*(station?1:.086+night*.81)*(1+.013*sin(t*16+a.p.x))*min(1,max(0,(340-a.d)/120))}
    else l.intensity=0
    const p=uniform.lamps.value[i]
    p.set(l.position.x,l.position.y,l.position.z,1).applyMatrix4(camera.matrixWorldInverse)
    p.w=station?0:l.intensity
   })
   uniform.torch.value=flash?1:0
   if(rain)rain(t,camera.position)
   renderer.setRenderTarget(target);renderer.render(group,camera)
   renderer.setRenderTarget(null);renderer.render(fx,flat)
  }
  return {group,draw,lamp,sign,lamps}
 }
 return {scene,material,camera,renderer,resize,tex}
}
export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
function drizzle(scene,area){
 const geo=new T.BufferGeometry(),p=new Float32Array(6*1100)
 const b=new T.BufferAttribute(p,3);geo.setAttribute('position',b)
 const o=new T.LineSegments(geo,new T.LineBasicMaterial({transparent:true,opacity:.115,color:0xbdd1e0,depthWrite:false,blending:T.AdditiveBlending}))
 o.frustumCulled=false;scene.add(o)
 const seed=Array.from({length:p.length/6},()=>[Math.random()*20,Math.random()*11,Math.random()*20])
 return (t,c)=>{
  let i=0
  for(const [a,f,d] of seed){
   const x=(a+t*.61-c.x+110)%20+c.x-10,z=(d-c.z+110)%20+c.z-10,y=(f+11-t*7.36%11)%11
   // Keep the mill, yard and apple shed dry under their canopies.
   if(y<3.32&&(area==='town'?x< -14.42&&Math.abs(z)<3.15:
      x< -5.42&&Math.abs(z-4)<3.15||x>11.42&&Math.abs(z+3)<3.15))continue
   p[i++]=x;p[i++]=y;p[i++]=z;p[i++]=x+.012;p[i++]=y-.155;p[i++]=z+.006
  }
  geo.setDrawRange(0,i/3)
  b.needsUpdate=true
 }
}
