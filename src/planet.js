import land from './land.js'
const {sin,cos,sqrt,PI,min,max}=Math,rad=PI/180
const sites=[[113.26,23.13],[58.38,37.96],[27.56,53.9]]
const sphere=(lng,lat)=>[sin(lng*rad)*cos(lat*rad),sin(lat*rad),cos(lng*rad)*cos(lat*rad)]
const dots=[]
for(const id of new Uint32Array(Uint8Array.from(atob(land),c=>c.charCodeAt(0)).buffer)){
  const lat=((id>>9)+.5)*180/233-90
  const lng=((id&511)+.5)*360/Math.round(cos(lat*rad)*466)-180
  dots.push(sphere(lng,lat))
}
const routes=sites.slice(1).map((dest,j)=>{
  const a=sphere(...sites[0]),b=sphere(...dest)
  return Array.from({length:151},(_,i)=>{
    const t=i/150,p=a.map((v,k)=>v+(b[k]-v)*t)
    const r=(1+(.155+j*.048)*Math.sin(t*PI))/Math.hypot(...p)
    return p.map(v=>v*r)
  })
})
export function planet(ctx,s,ship){
  const {w,h,portrait,clock,mode}=s
  const focus=mode==='ship', reel=mode==='reel'
  const cx=w*(portrait?.51:reel?.56:.722),cy=h*(portrait?(focus?.318:reel?.495:.635):.515)
  const R=portrait?min(w*.438,h*(focus?.205:.232)):min(h*.36,w*.228)
  const lon=(ship.lon+4*sin(clock*.26))*rad,lat=(ship.lat+1.3*sin(clock*.38))*rad
  const u=cos(lon),v=sin(lon),a=cos(lat),b=sin(lat)
  function project(p){
    const z=p[0]*v+p[2]*u
    return [(p[0]*u-p[2]*v)*R,(z*b-p[1]*a)*R,z*a+p[1]*b]
  }
  ctx.save();ctx.translate(cx,cy)
  const air=ctx.createRadialGradient(0,0,R*.98,0,0,R*1.47)
  air.addColorStop(0,'#398bd583');air.addColorStop(.21,'#1b568733');air.addColorStop(1,'#06152f00')
  ctx.fillStyle=air;ctx.fillRect(-R*1.5,-R*1.5,3*R,3*R)
  const globe=ctx.createRadialGradient(-R*.47,-R*.63,R*.15,0,0,R)
  globe.addColorStop(0,'#224467');globe.addColorStop(.77,'#09152b');globe.addColorStop(.93,'#071a36');globe.addColorStop(.995,'#23538b');globe.addColorStop(1,'#7bccfa')
  ctx.beginPath();ctx.arc(0,0,R,0,PI*2);ctx.fillStyle=globe;ctx.fill()
  ctx.strokeStyle='#afd9ff30';ctx.lineWidth=.66;ctx.beginPath()
  function grid(len,fn){
    let prev=false
    for(let i=0;i<=len;i+=3){
      const [x,y,z]=project(fn(i))
      if(z>0) {if(prev)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
      prev=z>0
    }
  }
  for(let i=0;i<360;i+=15)grid(180,j=>sphere(i,j-90))
  for(let i=-75;i<=75;i+=15)grid(360,j=>sphere(j,i))
  ctx.stroke()
  ctx.fillStyle='#aae1ff'
  const base=R*.0078
  for(const p of dots) {
    const [x,y,z]=project(p)
    if(z<.025)continue
    const scale=base*(.26+z*.84)
    ctx.globalAlpha=min(1,max(.19,.74-x*.29/R-y*.39/R+.12*sin(42*p[2]+clock)))
    ctx.fillRect(x,y,scale,scale)
  }
  ctx.globalAlpha=1
  const selected=ship.city
  const names=[s.copy.origin,s.copy.tm,s.copy.by]
  const progress=ship.progress
  function trail(index,limit,hot) {
    const path=routes[index]
    let prior=false
    ctx.beginPath()
    for(let i=0;i<=limit;i++){
      const [x,y,z]=project(path[i])
      const visible=z>0||x*x+y*y>R*R
      if(visible){if(prior)ctx.lineTo(x,y);else ctx.moveTo(x,y)}
      prior=visible
    }
    ctx.save();ctx.strokeStyle=hot?'#ff7b36':'#e9f6ff84';ctx.lineWidth=hot?2.6:1.2
    if(!hot)ctx.setLineDash([4,4])
    else{ctx.shadowColor='#ff4204';ctx.shadowBlur=11}
    ctx.stroke();ctx.restore()
  }
  if(!focus)trail(1-selected,150,false)
  trail(selected,150,false)
  const index=Math.floor(150*progress)
  trail(selected,index,true)
  const [x,y,z]=project(routes[selected][index])
  if(z>0){
    ctx.save();ctx.translate(x,y)
    const [ax,ay]=project(routes[selected][Math.min(150,index+1)])
    ctx.rotate(Math.atan2(ay-y,ax-x))
    ctx.shadowColor='#ff702d';ctx.shadowBlur=18;ctx.fillStyle='#fff5e3'
    ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-7,7);ctx.lineTo(-3,0);ctx.lineTo(-7,-7);ctx.fill();ctx.restore()
  }
  for(const [i,site] of sites.entries()){
    if(focus&&i!==selected+1&&i!==0)continue
    const [x,y,z]=project(sphere(...site));if(z<.04)continue
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,4.7,0,2*PI);ctx.fillStyle='#ff6426';ctx.fill()
    ctx.strokeStyle='#ffbc91';ctx.lineWidth=1;ctx.stroke()
    ctx.beginPath();ctx.arc(0,0,10+3*sin(clock*3),0,PI*2);ctx.strokeStyle='#ff8c548c';ctx.stroke()
    ctx.fillStyle='white';ctx.font='550 '+min(16,max(11,R*.051))+'px Onest, sans-serif'
    ctx.textAlign='center';ctx.shadowColor='#030718';ctx.shadowBlur=5;ctx.lineWidth=3;ctx.strokeStyle='#06162c88'
    const dy=i===2?-19:27
    ctx.strokeText(names[i],0,dy);ctx.fillText(names[i],0,dy)
    ctx.restore()
  }
  for(let i=0;i<3;i++){
    ctx.strokeStyle='#a8deff3d'
    ctx.beginPath();ctx.ellipse(0,0,R*(1.1+i*.064),R*(1+i*.084),-.6,0,PI*2);ctx.stroke()
    const a=clock*(i*.13+.1)+i*3
    ctx.save();ctx.rotate(-.6);ctx.translate(R*(1.1+i*.064)*cos(a),R*(1+i*.084)*sin(a));ctx.fillStyle=i===1?'#ff6735':'#cbe6ff';ctx.beginPath();ctx.arc(0,0,i===1?4:2,0,PI*2);ctx.fill();ctx.restore()
  }
  ctx.restore()
}
