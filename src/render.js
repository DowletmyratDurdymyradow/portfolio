import * as T from 'three'
import {visor} from './visor.js'
import {road} from './road.js'
import {planet} from './planet.js'
import {covers} from './covers.js'
import helmet from '../assets/cinema/visor.webp'
import astronaut from '../assets/scene/pilot.webp'
import earth from '../assets/scene/earth.webp'
const {min,max,sin,cos,PI,random,pow}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const stars=Array.from({length:640},()=>[random(),random(),random(),random()])
const pilot=new Image(),orbit=new Image()
pilot.src=astronaut;orbit.src=earth
function portal(ctx,s,depth){
  if(depth<=0||!pilot.naturalWidth||!orbit.naturalWidth)return
  const {w,h,portrait,clock}=s
  const size=portrait?min(h*.45,w*.77):min(h*.61,w*.39)
  const px=(portrait?w*.51:w*.745)+.05*size*sin(clock*1.32)
  const py=h*(portrait?.70:.51)+.035*size*cos(clock*1.11)
  ctx.save()
  ctx.globalAlpha=depth*.84
  ctx.drawImage(orbit,portrait?-w*.63:0,portrait?h*.38:0,portrait?w*1.63:w,portrait?h*.62:h)
  ctx.globalAlpha=depth
  ctx.translate(px,py)
  for(let j=0;j<3;j++){
    ctx.save()
    ctx.rotate(clock*.15+j*.06)
    ctx.beginPath()
    ctx.ellipse(0,0,size*(.58+j*.06),size*(.51+j*.04),.62,0,PI*2)
    ctx.strokeStyle='#bddaff38';ctx.lineWidth=1
    ctx.stroke()
    ctx.restore()
  }
  ctx.rotate(.16*sin(clock*.9)-.8*(1-depth))
  const height=size*(.15+.85*depth)
  ctx.drawImage(pilot,-.4*height,-.5*height,.8*height,height)
  ctx.restore()
}
function signature(ctx) {
  const mark=new Path2D('M0 0H13a16 16 0 0 1 0 32H0zm8 8v16h5a8 8 0 0 0 0-16zM25 0h9a16 16 0 0 1 0 32h-9c2.8-2.2 4.6-4.8 5.8-8H34a8 8 0 0 0 0-16h-3.2A20 20 0 0 0 25 0')
  const points=[]
  for(let u=0;u<61;u+=.365)for(let v=0;v<33;v+=.365){
    const dot=Math.hypot(u-56.5,v-28)<4.1
    if(!dot&&!ctx.isPointInPath(mark,u,v,'evenodd'))continue
    points.push({u:u-28-(v-16)*.21,v:v-16,z:random()*4-2,dot,theta:random()*2*PI,phi:Math.acos(random()*2-1)})
  }
  return (s)=>{
    const {w,h,portrait,clock,pressure,x,y}=s
    const r=portrait?min(w*.013,h*.009):min(w*.0066,h*.012)
    const angle=sin(clock*.6)*.32+pressure*PI*2
    const cx=portrait?w*.51:w*.718,cy=portrait?h*.665:h*.5
    const a=cos(angle),b=sin(angle)
    for(const p of points){
      const phi=p.phi,theta=p.theta+clock*.31
      const dx=p.u*(1-pressure)+sin(phi)*cos(theta)*23*pressure
      const dy=(p.v+sin(clock*1.3+p.u*.14)*.56)*(1-pressure)+cos(phi)*23*pressure
      const dz=p.z+sin(phi)*sin(theta)*23*pressure
      const z=dx*b+dz*a,k=95/(95+z)
      let X=cx+k*r*(dx*a-dz*b),Y=cy+k*r*(dy+z*.09)
      const d=Math.hypot(X-x,Y-y)
      if(d<95&&!s.calm){
        const f=1.9*(1-d/95)**2
        X+=(X-x)*f;Y+=(Y-y)*f
      }
      ctx.fillStyle=p.dot?'#ff5b22':'#fffbf4'
      ctx.globalAlpha=clamp((.8+.25*sin(.15*p.u+.18*p.v+clock*2+p.z))*(1-z/40))
      const size=r*.213*k
      ctx.fillRect(X,Y,size,size)
    }
    ctx.globalAlpha=1
  }
}
function particles(ctx,s,index,burst) {
  const {w,h,clock,portrait}=s
  const cx=w*.57,cy=h*.54
  for (const [a,b,z,t] of stars) {
    const spark=z>.95
    const mx=a*w+(a-.5)*burst*w*z*1.65+sin(clock*.18+t*29)*13
    const my=(b*h-clock*z*(spark?36:3)%h+h)%h+(b-.5)*burst*h*z*1.5
    const size=spark?1.8:.25+z
    ctx.globalAlpha=(.26+.2*sin(clock+t*17))*(spark?1.6:.63)
    ctx.fillStyle=spark?'#ff7138':'#d9e3ff'
    if(burst>.025){
      ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(mx+(mx-cx)*burst*.48,my+(my-cy)*burst*.48)
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=size;ctx.stroke()
    } else ctx.fillRect(mx,my,size,size)
  }
  ctx.globalAlpha=1
}
function simpleRoad(ctx,s,drive) {
  const {w,h}=s, van=h*.45, center=w/2
  const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#18112a');sky.addColorStop(.44,'#ff9052');sky.addColorStop(.46,'#514359');sky.addColorStop(1,'#0b0c12')
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
  for(let i=1;i<300;i+=4){
    const z=300-i+4-(drive.run%4),k=7/(7+z)
    for(const side of [-1,1]){
      ctx.fillStyle='#ff7941';ctx.fillRect(center+side*w*.7*k,van+h*.61*k,17*k,3*k)
      ctx.fillStyle='#fff';ctx.fillRect(center+side*w*.23*k,van+h*.61*k,7*k,4*k)
    }
  }
  for(const g of drive.zones){
    const k=8/(8-g.z)
    ctx.strokeStyle='#ffaf45';ctx.lineWidth=k*6;ctx.strokeRect(center+(g.x-1.6)*k*w*.09,van+k*h*.1,3.2*w*.09*k,k*h*.28)
  }
  ctx.save();ctx.translate(center+drive.x*w*.09,h*.8)
  ctx.fillStyle='#b9bbc2';ctx.beginPath();ctx.roundRect(-.097*w,-.077*w,.194*w,.087*w,9);ctx.fill()
  ctx.fillStyle='#22222c';ctx.fillRect(-.084*w,-.066*w,.168*w,.036*w)
  ctx.fillStyle='#ff2309';ctx.fillRect(-.091*w,-.024*w,.182*w,.011*w)
  ctx.restore()
}
export function visuals($,s){
  const stage=$('#stage'),poster=$('#poster'),sensor=$('#sensor'),canvas=$('#world'),sky=$('#atmosphere')
  const ctx=sky.getContext('2d'),studio=$('#studioArt')
  let renderer,drawVisor,drawRoad
  const drawMark=signature(ctx),drawCover=covers($,s)
  const texture=new Image()
  texture.src=helmet
  try{
    if(canvas.getContext('webgl2',{alpha:true,antialias:true})){
      renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
      drawVisor=visor(texture,renderer)
    }
  }catch{renderer=null}
  function fit() {
    const w=s.w=stage.clientWidth,h=s.h=stage.clientHeight
    s.portrait=(w<=740||w/h<=.9)&&!(h<=580&&w/h>=1.32)
    const d=min(devicePixelRatio,1.65,Math.sqrt(3150000/(w*h)))
    sky.width=Math.round(w*d);sky.height=Math.round(h*d)
    ctx.setTransform(d,0,0,d,0,0)
    if(renderer){renderer.setPixelRatio(d);renderer.setSize(w,h,false)}
    s.sizeChange=true
  }
  fit();new ResizeObserver(fit).observe(stage)
  function layout(burst) {
    const {w,h,x,y,portrait,calm,clock}=s
    const reel=s.mode==='reel'
    const horizontal=!portrait
    const move=calm?0:1
    const H=portrait?min(w*1.21,h*(reel?.76:.527)):min(h*.926,w*.605)
    const base=H*(1+burst*.42+(reel?.25:0))
    const W=base*1.777
    const dx=move*(x/w-.5)*9,dy=move*((y/h-.5)*9+sin(clock*.67)*2.5)
    const px=horizontal?max(w-W+12,w*.755-W*.752)+dx:w*.547-W*.752+dx
    const py=(portrait?(reel?.52:.734):.534)*h-base*.5+dy
    const box=s.box={x:px,y:py,w:W,h:base}
    const width=base*.251
    Object.assign(sensor.style,{left:px+W*.84+'px',top:py+base*.426+'px',width:width+'px',height:width+'px'})
    if(!renderer||!texture.naturalWidth){
      Object.assign(poster.style,{left:px+'px',top:py+'px',width:W+'px',height:base+'px',maxHeight:'none',opacity:1-s.pressure*.9,maskImage:'linear-gradient(transparent,black 3%,black 94%,transparent)'})
    }else{
      poster.style.opacity=0
      drawVisor(s,box)
    }
  }
  return (idx,burst,drive,ship)=>{
    const {w,h,portrait}=s
    ctx.clearRect(0,0,w,h)
    const driving=s.mode==='drive'
    const reel=s.mode==='reel'
    const opacity=1-burst*.96
    canvas.style.opacity=opacity
    sky.style.opacity=opacity
    canvas.style.visibility=(idx===1||idx===0)?'visible':'hidden'
    poster.style.display=idx===0?'':'none'
    studio.style.display=idx===3?'block':'none'
    sensor.hidden=idx!==0||!!s.mode||burst>.1
    stage.style.background=idx===2?'radial-gradient(ellipse at 68% 47%,#0b203d,#030812 65%)':idx===4?'radial-gradient(ellipse at 70% 52%,#291710,#070707 56%)':'#070707'
    if(idx===0){
      layout(burst)
      const progress=clamp((s.pressure-.83)/.165)
      const depth=progress*progress*(3-2*progress)
      portal(ctx,s,depth)
      sensor.style.opacity=1-depth
    }
    if(idx===1){
      if(renderer){
        if(!drawRoad)drawRoad=road(renderer)
        drawRoad(s,drive)
      }else simpleRoad(ctx,s,drive)
    }
    if(idx!==1)particles(ctx,s,idx,burst)
    if(idx===2)planet(ctx,s,ship)
    if(idx===3){
      studio.style.opacity=opacity;drawCover()
    }
    if(idx===4)drawMark(s)
    $('.vignette').style.background=idx===1&&!driving&&!reel?
      (portrait?'linear-gradient(#06070bd9 16%,#08080b77 40%,transparent 60%,#050506dd)':'linear-gradient(90deg,#06060beb,#07070bba 26%,transparent 68%),linear-gradient(#09080b90,transparent 30%,transparent 72%,#06070bf5)'):
      idx===0&&!portrait?'linear-gradient(#06060680,transparent 18%,transparent 79%,#060607ed),linear-gradient(90deg,#07070744,transparent 48%)':''
  }
}
