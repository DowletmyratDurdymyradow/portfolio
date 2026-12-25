import * as T from 'three'
const common=`
uniform vec2 dims, cursor, start;
uniform float t, pressure, ratio, hover;
uniform sampler2D plate;
float grain(vec2 p) {return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float mask(vec2 uv) {
  float d=distance(uv*vec2(1.7778,1.),start*vec2(1.7778,1.));
  float cloud=sin(uv.x*220.+t*.5)*sin(uv.y*155.-t)*.019;
  float punch=smoothstep(-.12,.14,pressure*1.12-d+cloud)*smoothstep(0.,.13,pressure);
  float aim=length((uv-cursor)*vec2(1.7778,1.));
  float field=hover*(1.-smoothstep(.01,.118,aim));
  return max(punch,field)*smoothstep(.35,.53,uv.x);
}
`
export function visor(image, renderer) {
  const scene=new T.Scene(),camera=new T.Camera(), tex=new T.Texture(image)
  tex.generateMipmaps=true
  if (image.naturalWidth) tex.needsUpdate=true
  else image.addEventListener('load',()=>tex.needsUpdate=true)
  const u={plate:{value:tex},dims:{value:new T.Vector2()},cursor:{value:new T.Vector2(-1,-1)},start:{value:new T.Vector2(.84,.42)},t:{value:0},pressure:{value:0},ratio:{value:1},hover:{value:0},rect:{value:new T.Vector4()}}
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,transparent:true,
    vertexShader:`uniform vec4 rect; varying vec2 pt;
      void main(){pt=(vec2(uv.x,1.-uv.y)-rect.xy)/rect.zw;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:common+`
    varying vec2 pt;
    void main(){
      vec2 uv=pt;
      float m=mask(uv);
      vec2 st=vec2(uv.x,1.-uv.y);
      vec3 c=texture2D(plate,st).rgb;
      vec2 glass=(uv-vec2(.645,.444))*vec2(9.1,4.9);
      float flare=exp(-38.*abs(glass.y+(glass.x*.074)-.052))*exp(-2.*abs(glass.x+.29));
      float wave=sin(t*.87)*.8+clamp(cursor.x-.74,-.34,.34);
      float sheen=exp(-9.*abs(glass.x+glass.y*.2+wave))*(1.-smoothstep(.6,1.,length(glass)));
      c+=vec3(.11,.055,.032)*sheen+vec3(.19,.09,.02)*flare*(1.5+sin(t*1.9));
      float fade=smoothstep(0.,.0035,uv.y)*(1.-smoothstep(.955,1.,uv.y))*smoothstep(.002,.09,uv.x)*(1.-smoothstep(.999,1.,uv.x));
      float edge=(1.-abs(m*2.-1.));
      float bits=grain(floor(uv*vec2(480.,270.)));
      vec3 rgb=texture2D(plate,st+vec2(.008*edge,0.)).rgb;
      c.r=mix(c.r,rgb.r,edge);
      c*=1.-smoothstep(.04,.88,m+.24*bits*m);
      c+=vec3(.78,.2,.04)*edge*bits*bits;
      gl_FragColor=vec4(c,fade);
    }`
  }))
  plane.frustumCulled=false
  scene.add(plane)
  const columns=innerWidth<740?210:375, rows=Math.round(columns*1.09)
  const buffer=new Float32Array(columns*rows*3)
  for(let i=0;i<columns*rows;i++){
    buffer[i*3]=.485+.515*((i%columns)+Math.random())/columns
    buffer[i*3+1]=1-(Math.floor(i/columns)+Math.random())/rows
    buffer[i*3+2]=Math.random()
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(buffer,3))
  const particles=new T.Points(geometry,new T.ShaderMaterial({
    uniforms:u,transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,
    vertexShader:common+`
      uniform vec4 rect;
      varying vec4 colorOut;
      void main(){
        vec2 p=position.xy;
        float seed=position.z;
        float m=mask(p);
        if(m<.035){gl_Position=vec4(2.,2.,0.,1.);gl_PointSize=1.;return;}
        vec3 c=texture2D(plate,vec2(p.x,1.-p.y)).rgb;
        float l=dot(c,vec3(.3333));
        vec2 offset=p-(pressure>.01?start:cursor);
        float a=atan(offset.y,offset.x);
        float swirl=sin(t*1.6+seed*6.28+p.x*17.+p.y*7.);
        float depth=(.1+.9*seed*seed)*m;
        float angle=a+swirl*.55+cos(t+4.*p.y)*.29;
        float flyer=step(.84,seed);
        vec2 turbulence=vec2(sin(p.y*44.+2.*t),cos(24.*p.x-t));
        p+=depth*(.05+.34*pressure)*vec2(.7*cos(angle),sin(angle))*(.4+flyer);
        p+=depth*(.022+.022*pressure)*turbulence;
        vec2 shift=(p-vec2(.74,.48))*depth*.22;
        vec2 world=rect.xy+(p+shift)*rect.zw;
        gl_Position=vec4(world.x*2.-1.,1.-world.y*2.,0.,1.);
        gl_PointSize=ratio*(.9+1.7*seed+depth*1.4)*(.9+step(.975,seed));
        vec3 ember=mix(c*1.35,vec3(1.,.25,.038),.3*seed+flyer*.25);
        colorOut=vec4(ember,m*min(1.,l*4.+.19)*(.44+.55*seed));
      }`,
    fragmentShader:`varying vec4 colorOut;void main(){vec2 v=gl_PointCoord-.5;gl_FragColor=vec4(colorOut.rgb,colorOut.a*(1.-smoothstep(.1,.5,length(v))));}`
  }))
  particles.frustumCulled=false
  particles.renderOrder=2
  scene.add(particles)
  return (s,box)=>{
    const {w,h,x,y,clock,pressure,center,over}=s
    u.rect.value.set(box.x/w,box.y/h,box.w/w,box.h/h)
    u.dims.value.set(w,h)
    u.cursor.value.set((x-box.x)/box.w,(y-box.y)/box.h)
    u.start.value.set(...center)
    u.t.value=clock;u.pressure.value=pressure;u.hover.value=over
    u.ratio.value=renderer.getPixelRatio()*Math.min(1.35,Math.max(.65,w/1340))
    particles.visible=pressure>.003||over>.003
    renderer.render(scene,camera)
  }
}
