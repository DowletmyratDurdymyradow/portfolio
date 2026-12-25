import {gallery} from './gallery.js'
import {visuals} from './render.js'
import {tk} from './turkmen.js'
const $=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)]
const pages=all('.page'),ids=pages.map(el=>el.id),rail=all('#rail a')
const root=document.documentElement, ui=$('#experience'),dialog=$('#details')
const media=matchMedia('(prefers-reduced-motion:reduce)')
const s={lang:'ru',mode:'',index:-1,clock:0,pressure:0,center:[.84,.42],over:0,x:innerWidth*.5,y:innerHeight*.5,calm:media.matches,reel:0}
const en={home:'Home',projects:'Projects',about:'About me',tagline:'I build web apps and games. I also make<br>tech videos in Turkmen.',view:'View projects',showreel:'Showreel',drive:'Take the wheel',ride:'Drive with no finish line. Pick a car, a road and the weather. Or hand the wheel to the autopilot.',more:'About the project',delivery:'From a product link to a package in your hands. A shopping service for orders from China to Turkmenistan and Belarus.',route:'Follow a parcel',channel:'My tech channel in Turkmen. I test AI, explain the news and design the graphics for each episode.',design:'Make a cover',bio:'I’m Dowletmyrat. In SERRA, I tune reflections on wet asphalt. At Baraka, I work on fitting an entire delivery journey onto one screen. And when I learn something interesting, I explain it in Turkmen on TÄZETECH.',github:'My GitHub',start:'Back to start',hold:'Hold',challenge:'Drive through the glowing gates',gates:'Light gates cleared',retry:'Try again',full:'Full game',sim:'Route simulation',origin:'Guangzhou',tm:'Ashgabat',by:'Minsk',title:'Headline',save:'Save PNG',cover:'Cover studio'}
const summary=$('meta[name="description"]')
const ru={
  scan:'Разобрать шлем на частицы',next:'Следующая',back:'Предыдущая',close:'Закрыть',left:'Налево',right:'Направо',pause:'Пауза или продолжение',seek:'Перемотка',
  menu:'Меню',soundOff:'Звук выкл.',soundOn:'Звук вкл.',delivered:'Доставлено',
  transit:'В пути',ready:'Готово к отправке',reset:'Сбросить',replay:'Повторить',
  send:'Отправить посылку',testDrive:'Тест-драйв',description:summary.content,
  colors:['Синий','Бирюзовый','Тёмно-синий','Оранжевый','Белый'],
}
Object.assign(en,{
  scan:'Disperse helmet particles',next:'Next',back:'Previous',close:'Close',left:'Left',right:'Right',pause:'Play or pause',seek:'Seek',
  developer:'Creative Developer',video:'Video · Motion design',speedUnit:'km/h',menu:'Menu',
  soundOff:'Sound off',soundOn:'Sound on',delivered:'Delivered',transit:'In transit',
  ready:'Ready to ship',reset:'Reset',replay:'Replay',send:'Send parcel',testDrive:'Test drive',
  description:'Dowletmyrat Durdymyradow. Web development, games and media. Explore SERRA, Baraka and TÄZETECH.',
  colors:['Blue','Teal','Navy','Orange','White'],
})
for(const el of all('[data-t]'))ru[el.dataset.t]=el.innerHTML
const translations={ru,en,tk}
const track=$('#track')
track.volume=.5
function sound(){
  $('#soundState').textContent=track.paused?s.copy.soundOff:s.copy.soundOn
  $('#sound').setAttribute('aria-pressed',String(!track.paused))
  $('#reelSound').textContent=$('#soundState').textContent
  $('#reelSound').setAttribute('aria-pressed',String(!track.paused))
}
track.onplay=track.onpause=sound
$('#sound').onclick=()=>{if(track.paused)track.play().catch(sound);else track.pause()}
$('#reelSound').onclick=$('#sound').onclick
function language(lang){
  root.lang=s.lang=Object.hasOwn(translations,lang)?lang:'ru'
  const dict=s.copy=translations[s.lang]
  for(const el of all('[data-t]'))el.innerHTML=dict[el.dataset.t]
  for(const el of all('[data-aria]'))el.setAttribute('aria-label',dict[el.dataset.aria])
  for(const el of all('[data-lang]'))el.setAttribute('aria-pressed',String(el.dataset.lang===s.lang))
  $('#mobileMenu').setAttribute('aria-label',dict.menu)
  document.title='Dowletmyrat Durdymyradow — '+dict.developer
  summary.content=dict.description
  all('#themes button').forEach((button,index)=>button.setAttribute('aria-label',dict.colors[index]))
  sendState()
  sound()
  try{localStorage.setItem('dd-language',s.lang)}catch{}
}
let lang
try{lang=localStorage.getItem('dd-language')}catch{}
all('[data-lang]').forEach(b=>b.onclick=()=>language(b.dataset.lang))
function menu(open=false){
  $('#list').hidden=!open
  for(const b of all('#projectMenu,#mobileMenu'))b.setAttribute('aria-expanded',String(open))
}
document.addEventListener('click',e=>menu(e.target.closest('#projectMenu,#mobileMenu')&&$('#list').hidden))
$('header').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('header').contains(e.relatedTarget))menu()})
function go(index){
  if(s.mode||dialog.open)return
  pages[(index+5)%5].scrollIntoView({behavior:s.calm?'instant':'smooth'})
  menu()
}
$('#prev').onclick=()=>go(s.index-1)
$('#next').onclick=()=>go(s.index+1)
all('[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault()
  go(ids.indexOf(a.hash.slice(1)))
}))
const drive={run:0,x:0,aim:0,roll:0,zoom:0,zones:[],passed:0,hits:0,speed:24,complete:false}
const ship={city:0,lon:75,lat:34,progress:0,state:0}
let press=null,linger=0,over=false,paused=false,prior
const held=new Set()
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(v,hi))
const ease=(v,to,f,dt)=>v+(to-v)*(1-Math.exp(-dt*f))
gallery($,s)
const visualsFrame=visuals($,s)
language(lang)

function sendState(){
  const route=ship.city
  const {delivered,transit,ready,reset,replay,send}=s.copy
  const status=ship.state===2?delivered:ship.state===1?transit:ready
  $('#shipping').textContent=status+' · '+Math.round(ship.progress*100)+'%'
  $('#dispatch').textContent=ship.state===1?reset:ship.state===2?replay:send
  for(const b of all('[data-city]'))b.setAttribute('aria-pressed',String(+b.dataset.city===route))
}
function choose(city){
  Object.assign(ship,{city,lon:city?67:84,lat:city?41:29,progress:0,state:0})
  sendState()
}
all('[data-city]').forEach(b=>b.onclick=()=>choose(+b.dataset.city))
$('#dispatch').onclick=()=>{
  const running=ship.state===1
  choose(ship.city)
  if(!running)ship.state=1
  sendState()
}
function resetDrive(){
  Object.assign(drive,{aim:0,x:0,roll:0,passed:0,hits:0,speed:26,start:drive.run,complete:false})
  $('#result').hidden=true
  $('#challenge').hidden=$('#drivePanel').hidden=false
  $('#score').textContent='0 / 10'
}
$('#retry').onclick=resetDrive
for(const b of all('#left,#right')){
  b.onpointerdown=e=>{held.add(b.id);b.setPointerCapture(e.pointerId)}
  b.onlostpointercapture=()=>held.delete(b.id)
  b.onclick=e=>{if(!e.detail)drive.aim=clamp(drive.aim+(b.id==='left'?-3.6:3.6),-4.2,4.2)}
}
function sim(dt){
  const live=s.mode==='drive', playing=s.mode==='reel'
  const data=drive
  const zoom=live?1:playing?clamp((s.reel-6.4)*.82):0
  data.zoom=playing?zoom:ease(data.zoom,zoom,s.calm?90:4.8,dt)
  data.zones=[]
  if(!live){
    data.aim=playing?2.8*Math.sin(2.1*s.reel)*zoom:0
    data.speed=playing?37:s.calm?0:15
  }else if(!data.complete){
    if(held.size){
      const dir=Number(held.has('right'))-Number(held.has('left'))
      data.aim=clamp(data.aim+dt*dir*9,-4.35,4.35)
    }
    data.speed=26+data.passed*1.5
    const route=[0,-3.6,0,3.6,0,-3.6,3.6,0,3.6,-3.6]
    for(let i=data.passed;i<10;i++){
      const dz=data.run-data.start-(85+67*i)
      if(dz>0){
        if(Math.abs(data.x-route[i])<1.43)data.hits++
        data.passed++
        $('#score').textContent=data.hits+' / 10'
        if(i===9){
          data.complete=true
          $('#challenge').hidden=$('#drivePanel').hidden=true
          $('#result').hidden=false;$('#total').textContent=data.hits+' / 10'
          $('#retry').focus()
        }
      }else if(dz>-230)data.zones.push({x:route[i],z:dz})
    }
    $('#km').textContent=Math.round(data.speed*3.6)
  }else data.speed=ease(data.speed,0,2,dt)
  data.run+=dt*data.speed
  data.roll=ease(data.roll,clamp(data.aim-data.x,-1,1),8,dt)
  data.x=ease(data.x,data.aim,7.5,dt)
}
function reelClock(t){
  s.reel=clamp(t,0,24)
  $('#scrub').value=s.reel
  $('#timecode').textContent='00:'+String(Math.floor(s.reel)).padStart(2,'0')
}
function pause(){
  paused=!paused
  $('#pauseReel use').setAttribute('href',paused?'#play':'#pause')
}
$('#pauseReel').onclick=pause
$('#scrub').oninput=e=>reelClock(+e.target.value)
function enter(mode){
  prior=document.activeElement
  menu();s.mode=mode;ui.hidden=false
  root.classList.add('busy')
  document.body.classList.toggle('editing',mode==='edit')
  document.body.classList.toggle('playing',mode==='reel')
  $('#reelSound').hidden=mode!=='reel'
  for(const part of all('main,header,footer'))part.inert=true
  const block={drive:'highway',ship:'logistics',edit:'editor',reel:'cinema'}[mode]
  for(const el of all('#experience>div:not(.top)'))el.hidden=el.id!==block
  $('#mode').textContent={drive:'SERRA   /   '+s.copy.testDrive,ship:'Baraka',edit:'TÄZETECH',reel:'DD    /    '+s.copy.showreel}[mode]
  held.clear()
  if(mode==='drive')resetDrive()
  if(mode==='ship')choose(0)
  if(mode==='reel'){paused=true;pause();reelClock(0)}
  $('#exit').focus({preventScroll:true})
}
function exit(){
  if(!s.mode)return
  held.clear()
  s.mode='';ui.hidden=true
  for(const part of all('main,header,footer'))part.inert=false
  document.body.classList.remove('playing','editing')
  root.classList.remove('busy')
  pages[s.index].scrollIntoView({behavior:'instant'})
  prior?.focus({preventScroll:true})
}
$('#exit').onclick=exit
$('#drive').onclick=()=>enter('drive')
$('#route').onclick=()=>enter('ship')
$('#design').onclick=()=>enter('edit')
$('#reel').onclick=()=>enter('reel')

function region(e){
  const box=s.box
  if(!box)return false
  const u=(e.clientX-box.x)/box.w,v=(e.clientY-box.y)/box.h
  return u>.534&&u<.99&&v>.08&&v<.99
}
function locationInput(e){
  if(!e.isPrimary)return
  s.x=e.clientX;s.y=e.clientY
  over=e.pointerType==='mouse'&&region(e)&&!e.target.closest('a,button')
  if(s.mode==='drive'&&!e.target.closest('button,a')&&!drive.complete&&!held.size)
    drive.aim=clamp((s.x/s.w-.5)*11,-4.35,4.35)
  if(press?.kind==='planet'){
    ship.lon=press.lon-(s.x-press.x)*.22
    ship.lat=clamp(press.lat+(s.y-press.y)*.19,-80,80)
  }
}
addEventListener('pointermove',locationInput)
addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||dialog.open||e.target.closest('a,button:not(#sensor),input,header,footer,.workstation'))return
  locationInput(e)
  if(s.index===2&&(!s.mode||s.mode==='ship')){
    press={kind:'planet',x:s.x,y:s.y,lon:ship.lon,lat:ship.lat};return
  }
  if(!s.mode&&((s.index===0&&region(e))||s.index===4)){
    press={kind:'dust',when:performance.now()}
    if(s.index===0)s.center=[(s.x-s.box.x)/s.box.w,(s.y-s.box.y)/s.box.h]
  }
})
function release(){
  if(press?.kind==='dust'&&performance.now()-press.when<240)linger=performance.now()+1600
  press=null;held.clear()
}
addEventListener('pointerup',release)
addEventListener('pointercancel',release)
addEventListener('blur',()=>{release();over=false})
$('#sensor').onclick=e=>{if(e.detail===0){s.center=[.84,.42];linger=performance.now()+1500}}
addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape'){
    if(s.mode)exit()
    else menu()
    return
  }
  if(s.mode){
    if(e.key==='Tab'){
      const nodes=all('#experience button,#experience input,#experience a').filter(el=>el.offsetWidth&&!el.disabled)
      const i=nodes.indexOf(document.activeElement)
      e.preventDefault();nodes[(i+(e.shiftKey?-1:1)+nodes.length)%nodes.length]?.focus();return
    }
    if(s.mode==='drive'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
      e.preventDefault();held.add(['ArrowLeft','KeyA'].includes(e.code)?'left':'right')
    }
    if(s.mode==='reel'&&e.code==='Space'&&document.activeElement.id!=='pauseReel'){e.preventDefault();pause()}
    return
  }
  if(e.repeat)return
  if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();go(s.index+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
  }
})
addEventListener('keyup',e=>{if(['ArrowRight','KeyD'].includes(e.code))held.delete('right');if(['ArrowLeft','KeyA'].includes(e.code))held.delete('left')})
media.onchange=()=>s.calm=media.matches

let last=0,lastScroll=-1
function render(now){
  const dt=Math.min(.066,(now-last)*.001)||.016
  last=now
  if(dialog.open)return
  if((!s.calm||s.mode)&&!paused)s.clock+=dt
  if(s.mode!=='reel')paused=false
  const position=clamp(scrollY/pages[0].offsetHeight,0,4)
  const index=Math.round(position)
  if(index!==s.index&&!s.mode){
    s.index=index
    $('#count').textContent='0'+(index+1)
    rail.forEach((el,i)=>i===index?el.setAttribute('aria-current','location'):el.removeAttribute('aria-current'))
    all('nav>*').forEach((el,i)=>i===(index===0?0:index===4?2:1)?el.setAttribute('aria-current','location'):el.removeAttribute('aria-current'))
    press=null;linger=0
  }
  if(lastScroll!==scrollY||s.sizeChange){
    pages.forEach((p,i)=>{
      const d=clamp(i-position,-1,1)
      p.inert=Math.abs(d)>.49
      p.firstElementChild.style.visibility=Math.abs(d)>.49?'hidden':''
      p.firstElementChild.style.opacity=clamp(1-Math.abs(d)*2.4)
      p.firstElementChild.style.transform=s.calm?'':'translateY('+(-d*s.h*.74)+'px)'
    })
    lastScroll=scrollY;s.sizeChange=false
  }
  let idx=s.index,burst=s.mode?0:Math.pow(Math.abs(position-index)*2,1.6)
  const reel=s.mode==='reel'
  let step=dt
  if(reel){
    if(!paused)reelClock(s.reel+dt)
    else step=0
    const times=[0,5,10,15,20,24],t=s.reel
    idx=times.findLastIndex(v=>v<=t)
    if(idx===5){exit();return}
    const a=t-times[idx],b=times[idx+1]-t
    burst=clamp(1-Math.min(a,b)*2.7)
    const label=$('.reel-name')
    const text=['DOWLETMYRAT\nDURDYMYRADOW','SERRA','BARAKA','TÄZETECH','DD.'][idx]
    if(label.textContent!==text)label.textContent=text
    label.style.fontSize=idx===0?'min(10vw,14svh)':''
    label.style.transform='translateY('+(burst*22)+'px)'
    label.style.opacity=1-burst
    ship.progress=clamp(a/4.6)
  }
  if(s.mode==='drive')idx=1
  if(s.mode==='ship')idx=2
  if(s.mode==='edit')idx=3
  if(idx===2){
    if(s.mode==='ship'&&ship.state===1){
      ship.progress=clamp(ship.progress+dt/4.4)
      if(ship.progress===1)ship.state=2
      sendState()
    }
    if(!s.mode)ship.progress=s.calm?.66:(s.clock*.14)%1
  }
  if(idx===1)sim(step)
  if(reel||idx===0||idx===4){
    const active=press?.kind==='dust'||now<linger
    const power=reel?(idx===0?clamp((s.reel-2.35)*.74):idx===4?clamp(1-(s.reel-20)*.6):0):active?1:burst
    s.pressure=reel?power:ease(s.pressure,power,active?3.55:3.6,dt)
    s.over=ease(s.over,over&&!s.calm&&!reel?.9:0,10,dt)
  }else s.pressure=burst
  visualsFrame(idx,s.calm&&!reel?0:burst,drive,ship)
}
function loop(now){
  render(now)
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
