export const skyShader=noise=>`
varying vec3 dir;
uniform float time,night;
${noise}
void main(){
 vec3 d=normalize(dir);float h=max(0.,d.y);
 vec2 p=d.xz/(h+.18)*1.6+time*.009;
 float n=noise(p)*.49+noise(p*2.7)*.29+noise(p*5.4)*.14+noise(p*11.)*.06+noise(p*21.)*.02;
 vec3 cloud=mix(vec3(.23,.29,.35),vec3(.82,.77,.67),smoothstep(.2,.8,n));
 vec3 base=mix(vec3(.72,.76,.81),cloud,smoothstep(0.,.4,h));
 float sun=max(0.,dot(normalize(vec3(-.6,.33,-.77)),d));
 base+=vec3(.94,.48,.23)*pow(sun,9.)*smoothstep(.24,.63,n);
 vec3 dusk=vec3(.7,.235,.12)*pow(sun,4.)*max(0.,1.-h*2.)*4.*night*(1.-night);
 vec3 moonlight=mix(vec3(.013,.029,.056),vec3(.003,.007,.018),h)*(.52+.92*n);
 gl_FragColor=vec4(mix(base,moonlight,night)+dusk,1.);
}`
