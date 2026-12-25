import * as T from 'three'
import {buildSport} from './car.js'
const {sin,cos,abs,min,max,PI}=Math
const surface=`
uniform float run,carX,lean;
float hash(float n){return fract(sin(mod(n,2345.53))*43758.5453);}
float noise(float x){float i=floor(x),f=fract(x);return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));}
float line(float d,float w){return 1.-smoothstep(w,w+.012+fwidth(d),abs(d));}
vec3 horizon(vec3 r){
  float e=max(r.y,0.);
  float angle=atan(r.x,-r.z);
  float az=angle+.28-.1*sin(run*.0018);
  float sun=length(vec2(az,e-.155));
  vec3 c=mix(vec3(.99,.48,.29),vec3(.333,.21,.33),smoothstep(.03,.29,e));
  c=mix(c,vec3(.035,.042,.115),smoothstep(.18,.66,e));
  c*=.61+.51*exp(-abs(az)*1.95);
  c+=vec3(.97,.443,.133)*exp(-4.7*sun);
  c+=vec3(1.,.88,.499)*(1.-smoothstep(.097,.098,sun));
  c+=.035*noise((angle+run*.00007)*4.+e*38.)+.017*noise(e*310.+angle*11.);
  for(int i=0;i<5;i++){
    float f=float(i);
    float a=angle*4.+run*.00028*exp(f*.65)+100.*f;
    float ridge=.053+.11*noise(a)+.035*noise(a*3.)+.03*noise(a*8.)+.014*noise(a*18.)+.009*noise(a*50.)+.004*noise(a*120.);
    ridge*=1.-.15*f;
    vec3 mountain=mix(vec3(.59,.304,.353),vec3(.08,.053,.124),f*.235)+vec3(.45,.23,.09)*exp(-abs(az)*5.)*(1.-.2*f);
    mountain+=.10*(noise(a*32.-e*72.)-.5)*max(0.,1.-.2*f);
    c=mix(c,mountain,1.-smoothstep(ridge-.002,ridge,e));
  }
  return c;
}
`
function makeWorld(u) {
  const mat=new T.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:`uniform mat4 inv; varying vec3 ray;
      void main(){ray=(inv*vec4(position.xy,1.,1.)).xyz;gl_Position=vec4(position.xy,.9999,1.);}`,
    fragmentShader:surface+`
      varying vec3 ray;
      void main(){
        vec3 r=normalize(ray);
        vec3 sky=horizon(r);
        float t=cameraPosition.y/max(.0001,-r.y);
        vec3 p=cameraPosition+t*r;
        float x=p.x,z=p.z-run;
        float d=abs(x);
        float grit=noise(311.*x+noise(z*29.)*25.);
        float rough=noise(x*12.+noise(z*.8)+.24*grit);
        vec3 asphalt=vec3(.074,.078,.124)+.035*rough;
        asphalt+=vec3(.29,.118,.103)*pow(1.+r.y,4.)*(.5+.5*rough);
        asphalt+=vec3(.97,.37,.091)*exp(-abs(r.x+.3)*4.)*pow(1.+r.y,7.)*(.52+.49*rough);
        float dash=1.-smoothstep(2.8,3.,mod(z+20.,8.));
        asphalt+=vec3(.76,.72,.68)*(.55+.45*grit)*(line(d-5.28,.06)+line(d-1.8,.053)*dash);
        asphalt+=vec3(1.,.20,.04)*(.4*line(d-5.6,.026)+.4*exp(-3.*abs(d-5.81)))*rough;
        asphalt*=.83+.28*grit;
        float shadow=length(vec2(max(0.,abs(x-carX)-.77)*2.6,max(0.,abs(p.z)-1.98)*2.2));
        asphalt*=.14+.86*smoothstep(0.,1.5,shadow);
        float taillight=exp(-3.1*abs(abs(x-carX)-.68))*exp(-.65*abs(p.z-2.8)) * smoothstep(2.,2.55,p.z);
        asphalt+=vec3(1.,.034,.018)*taillight*(.27+rough*.53);
        asphalt+=vec3(.21,.22,.21)*exp(-.14*abs(p.z+4.))*exp(-1.7*abs(abs(x-carX)-1.15))*step(p.z,-1.);
        vec3 col=r.y<0.?mix(asphalt,sky,smoothstep(90.,300.,t)):sky;
        col+=.033*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5);
        gl_FragColor=vec4(col,1.);
      }`
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  mesh.frustumCulled=false;mesh.renderOrder=-5
  return mesh
}
const paint=`
uniform float run;
varying vec3 n,pos,c;
varying float id;
void main(){
  vec3 normal=normalize(n);
  vec3 v=normalize(pos-cameraPosition);
  if(dot(v,normal)>0.)normal=-normal;
  vec3 ref=reflect(v,normal);
  float edge=pow(1.+dot(v,normal),3.);
  float rim=pow(1.-abs(ref.y),7.);
  vec3 light=normalize(vec3(-.4,.28,-.92));
  float highlight=pow(max(0.,dot(ref,light)),34.);
  vec3 color=vec3(.98,.96,.91);
  vec3 env=mix(vec3(.077,.054,.111),vec3(.285,.277,.37),max(ref.y,0.));
  env+=vec3(1.,.58,.31)*(rim*.63+highlight);
  float streak=smoothstep(.97,1.,sin(16.*ref.x+4.*ref.z+run*.62));
  env+=vec3(1.,.40,.13)*streak*rim;
  float daylight=.11+.36*max(0.,normal.y)+.48*max(0.,dot(normal,light));
  vec3 col=c*daylight;
  if(id<.5) col=color*daylight*vec3(1.,.86,.83)+env*(.54+edge*.65);
  else if(id<1.5)col=vec3(.032,.026,.054)+env*(.38+.69*edge);
  else if(id>2.5&&id<3.5) col=c*daylight*.43+env*.86;
  else if(id>3.5&&id<4.5) col=vec3(1.,.048,.017)+c*.3;
  else if(id>4.5&&id<5.5) col=vec3(1.,.865,.64);
  else col=c*(daylight+.1)+env*.08;
  col*=.43+.57*smoothstep(0.,.5,pos.y);
  gl_FragColor=vec4(col,1.);
}`
function gantries(u){
  const parts=[]
  function box(x,y,z,w,h,d,r,g,b){
    const geometry=new T.BoxGeometry(w,h,d).toNonIndexed().translate(x,y,z)
    const positions=geometry.attributes.position.array
    for(let i=0;i<positions.length;i+=3)parts.push(positions[i],positions[i+1],positions[i+2],r,g,b)
    geometry.dispose()
  }
  for(const side of [-1,1]) {
    box(side*5.96,.48,-6,.13,.45,12,.17,.13,.16)
    box(side*5.93,.74,-6,.12,.025,12,.94,.31,.075)
    box(side*6,.49,0,.3,1,.35,.14,.104,.138)
    box(side*5.88,.66,0,.12,.17,.11,1.,.91,.78)
    box(side*6.8,2.6,0,.119,5.6,.14,.092,.065,.13)
    box(side*6.72,3.7,0,.044,3.1,.12,1.,.57,.26)
  }
  const data=new T.InterleavedBuffer(new Float32Array(parts),6)
  const geom=new T.InstancedBufferGeometry()
  geom.instanceCount=25
  geom.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0))
  geom.setAttribute('tint',new T.InterleavedBufferAttribute(data,3,3))
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader:`
    uniform float run; attribute vec3 tint; varying vec3 col;
    void main(){vec3 p=position;p.z+=mod(run,12.)+24.-float(gl_InstanceID)*12.;
      col=mix(tint,vec3(.34,.22,.24),smoothstep(0.,260.,-p.z));
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,fragmentShader:`varying vec3 col;void main(){gl_FragColor=vec4(col,1.);}`})
  const mesh=new T.Mesh(geom,mat);mesh.frustumCulled=false
  return mesh
}
export function road(renderer) {
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.1,500)
  const u={run:{value:0},carX:{value:0},inv:{value:new T.Matrix4()}}
  scene.add(makeWorld(u),gantries(u))
  const car=buildSport(new T.ShaderMaterial({uniforms:u,vertexColors:true,side:T.DoubleSide,fragmentShader:paint,
    vertexShader:`attribute float materialId;
      varying vec3 n,pos,c; varying float id;
      void main(){pos=(modelMatrix*vec4(position,1.)).xyz;
      n=mat3(modelMatrix)*normal;c=color;id=materialId;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`
  }))
  scene.add(car.root)
  const gates=Array.from({length:4},()=>{
    const g=new T.Group()
    const frame=new T.MeshBasicMaterial({color:0xffba65})
    const glow=new T.MeshBasicMaterial({color:0xff591d,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending})
    for(let i=0;i<3;i++){
      const r=i===0?.061:.115*i
      for(const j of [-1,1,0]){
        const geom=new T.BoxGeometry(j?r:3.23,j?2.8:r,r)
        const mesh=new T.Mesh(geom,i?glow:frame)
        mesh.position.set(j*1.58,j?1.4:2.8,0)
        g.add(mesh)
      }
    }
    scene.add(g)
    return g
  })
  return (s,drive)=>{
    const {w,h,portrait,clock}=s
    const {run,x,roll,zoom,zones}=drive
    u.carX.value=x;u.run.value=run
    car.root.position.x=x
    car.root.rotation.y=-roll*.105
    car.frame.rotation.z=-roll*.045
    for(const wheel of car.wheels){
      const side=wheel.position.x<0?-1:1
      wheel.rotation.order='YXZ'
      wheel.rotation.y=side<0?PI:0
      wheel.rotation.x=-run*side/.35
    }
    cam.aspect=w/h;cam.fov=45+zoom*10;cam.updateProjectionMatrix()
    const orbit=(.76+.21*sin(clock*.39)+.22*(s.x/w-.5))*(1-zoom)
    const radius=(portrait?max(10.2,6.95*h/w):max(7.45,11.9*h/w))*(1-zoom)+(portrait?8.6:6.9)*zoom
    cam.position.set(x*(.97-.23*zoom)-sin(orbit)*radius,(1-zoom)*(1.65+.21*sin(clock*.55))+(portrait?4.1:2.85)*zoom,cos(orbit)*radius)
    cam.lookAt(x*(1-.44*zoom),.65-.45*zoom,-zoom*4.3)
    cam.projectionMatrix.elements[8]-=(1-zoom)*(portrait?0:.39)
    cam.projectionMatrix.elements[9]+=(1-zoom)*(portrait?.27:.14)
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    cam.updateMatrixWorld()
    u.inv.value.copy(cam.matrixWorld).setPosition(0,0,0).multiply(cam.projectionMatrixInverse)
    for(let i=0;i<gates.length;i++){
      const z=zones[i]
      gates[i].visible=!!z
      if(z) gates[i].position.set(z.x,0,z.z)
    }
    renderer.render(scene,cam)
  }
}
