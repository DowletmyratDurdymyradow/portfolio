import globe from '../assets/cinema/globe.webp'
import wifi from '../assets/cinema/wireless.webp'
import key from '../assets/cinema/key.webp'
import radar from '../assets/cinema/radar.webp'
import battery from '../assets/cinema/battery.webp'
import mark from '../assets/cinema/mark.svg'
const titles=['IT we AI habarlary','Wi-Fi nähili işleýär?','Haýsy AI gerek?','Ortaça tizlik','80% ýa 100%?']
const art=[globe,wifi,key,radar,battery]
const palette=['#334eaa','#13585a','#181f31','#f9af37','#fbf7ee']
export function covers($,s) {
  const canvas=$('#cover'),ctx=canvas.getContext('2d'),poster=$('.print'),float=$('#floating')
  const images=[...art,mark].map(url=>{const img=new Image();img.src=url;return img})
  const title=$('#headline')
  let topic=0,scheme=0,changed=false,rendered=-1,prevMode
  const choices=(list,id,fn)=>list.map((item,i)=>{
    const el=document.createElement('button')
    if(id==='objects')el.innerHTML='<img src="'+item+'" alt="">'
    else el.style.background=item
    el.setAttribute('aria-label',id==='objects'?titles[i]:item)
    el.onclick=()=>{fn(i);update()}
    $('#'+id).append(el)
    return el
  })
  const themes=choices(palette,'themes',i=>scheme=i)
  const objects=choices(art,'objects',i=>{
    topic=i
    if(!changed)title.value=titles[i]
  })
  title.oninput=()=>{changed=!!title.value.trim();update()}
  function update(){
    themes.forEach((b,i)=>b.setAttribute('aria-pressed',i===scheme))
    objects.forEach((b,i)=>b.setAttribute('aria-pressed',i===topic))
    rendered=-1
  }
  function draw(n,color,text){
    const dark=color>=3,ink=dark?'#131d2b':'#fff9f1'
    ctx.fillStyle=palette[color];ctx.fillRect(0,0,1080,1920)
    ctx.strokeStyle=dark?'#10244355':'#ffffff55';ctx.lineWidth=2
    for(let i=0;i<4;i++){
      ctx.beginPath();ctx.ellipse(520,670,850,185+i*44,-.38,0,Math.PI*2);ctx.stroke()
    }
    ctx.save()
    if(dark)ctx.filter='brightness(.18)'
    ctx.drawImage(images.at(-1),64,90,115,113)
    ctx.restore()
    ctx.fillStyle=ink;ctx.font='780 40px Onest';ctx.textAlign='right'
    ctx.fillText('TÄZETECH',1010,161);ctx.textAlign='left'
    const img=images[n],k=940/Math.max(img.width,img.height)
    ctx.drawImage(img,(1080-k*img.width)/2,663-img.height*k/2,img.width*k,img.height*k)
    let size=171, lines=[]
    for(;size>44;size-=4){
      ctx.font='850 '+size+'px Onest'
      lines=['']
      for(const word of text.split(/\s+/)){
        const next=(lines.at(-1)+' '+word).trim()
        if(ctx.measureText(next).width<=946 || !lines.at(-1))lines[lines.length-1]=next
        else lines.push(word)
      }
      if(lines.length<=3&&lines.every(l=>ctx.measureText(l).width<=946))break
    }
    lines.forEach((l,i)=>{
      ctx.fillStyle=i===lines.length-1&&lines.length>1?(dark?'#e14c2c':'#ffb645'):ink
      ctx.fillText(l,60,1440+size*.98*(i-(lines.length-1)/2),955)
    })
    ctx.fillStyle=ink;ctx.font='640 36px Onest';ctx.fillText('@taze_tech',65,1835)
    ctx.textAlign='right';ctx.fillText('IT WE AI TÜRKMENÇE',1010,1835)
  }
  $('#download').onclick=async()=>{
    await Promise.all(images.map(img=>img.decode()))
    draw(topic,scheme,title.value.trim()||titles[topic])
    canvas.toBlob(blob=>{
      if(!blob)return
      const a=document.createElement('a')
      a.download='TAZETECH-cover.png';a.href=URL.createObjectURL(blob)
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
    })
  }
  document.fonts.ready.then(update)
  update()
  return ()=>{
    const playing=s.mode==='reel',editing=s.mode==='edit',t=s.clock
    const n=playing?Math.floor(Math.max(0,s.reel-15)/1.45)%5:topic
    if(!images.every(img=>img.complete&&img.naturalWidth))return
    if(rendered!==n||prevMode!==s.mode){
      draw(n,playing?n:scheme,playing?titles[n]:(title.value.trim()||titles[n]))
      float.src=art[(n+1)%art.length]
      rendered=n;prevMode=s.mode
    }
    const x=s.x/s.w-.5,y=s.y/s.h-.5
    const turn=playing?Math.pow(1-(Math.max(0,s.reel-15)%1.45)/1.45,4)*80:0
    poster.style.transform=editing?'none':'rotateY('+(-17+14*x+turn)+'deg) rotateX('+(6-10*y)+'deg) rotateZ('+(7+Math.sin(t)*2)+'deg) translateY('+(Math.sin(t)*1.5)+'%)'
    float.style.transform='translate('+(-x*26)+'px,'+(Math.sin(t*1.7)*14-18*y)+'px) rotate('+(Math.sin(t)*8+8)+'deg)'
  }
}
