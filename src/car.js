// SERRA 6.2. Geometry from game car/src/car.js with the portfolio rendering material.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const TAU=2*Math.PI
const {sin,cos}=Math
const V=(...p)=>new T.Vector3(...p)
let bodyMat
export function buildSport(material){
  bodyMat=material
  const root=new T.Group(), frame=new T.Group(), wheels=[]
  root.add(frame)
  bodywork(frame,root,{key:'sport',radius:.35,length:4.56,height:1.22,width:1.98,base:2.64},wheels)
  return {root,frame,wheels}
}
const dark=0x131a20, black=0x060912,metal=0xaeb7be
function parts(){
  const pos=[],norm=[],mat=[],cols=[]
  function add(g,c=0,id=0){
    if(g.index){const tmp=g.toNonIndexed();g.dispose();g=tmp}
    const a=g.attributes.position.array,n=g.attributes.normal.array
    for(let i=0;i<a.length;i+=3){
      pos.push(a[i],a[i+1],a[i+2]);norm.push(n[i],n[i+1],n[i+2])
      cols.push(c>>16,(c>>8)&255,c&255);mat.push(id)
    }
    g.dispose()
  }
  function box(x,y,z,w,h,d,c=0,id=0,r=.008,rz=0,rx=0,ry=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
    g.rotateZ(rz);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z)
    add(g,c,id)
  }
  function tube(p,r,c=0,id=0){
    add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a))),Math.max(4,p.length*2),r,7,false),c,id)
  }
  function skin(rows,c=0,id=0){
    const geo=new T.BufferGeometry(),v=[],ix=[],m=rows[0].length
    rows.forEach((row,i)=>row.forEach((p,j)=>{
      const k=i*m+j
      v.push(...p)
      if(i&&j)ix.push(k-m-1,k-1,k,k-m-1,k,k-m)
    }))
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setIndex(ix);geo.computeVertexNormals();add(geo,c,id)
  }
  function mesh(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    g.setAttribute('materialId',new T.Float32BufferAttribute(mat,1))
    g.setAttribute('color',new T.Uint8BufferAttribute(cols,3,true))
    return new T.Mesh(g,bodyMat)
  }
  return {add,box,tube,skin,mesh}
}
// Lathed tyre, ventilated rotor, machined rim and model-specific spoke pattern.
// All static pieces of one wheel are packed into the same draw call.
function wheel(key='hatch'){
  const {add,box,skin,mesh}=parts()
  const utility=['pickup','suv','truck','medic'].includes(key)
  const sport=['sport','hyper','bike'].includes(key)
  const rim=sport?.264:utility?.205:.232
  const disk=(r,w,c,id,x,n=36)=>add(new T.CylinderGeometry(r,r,w,n).rotateZ(Math.PI*.5).translate(x,0,0),c,id)
  const lathe=(profile,c,id)=>skin(profile.map(([x,r])=>Array.from({length:49},(_,i)=>{
    const angle=TAU*i/48
    return [x,r*cos(angle),r*sin(angle)]
  })),c,id)
  lathe([[-.136,rim],[-.14,.279],[-.126,.323],[-.101,.338],[-.086,.342],
    [.086,.342],[.108,.338],[.13,.32],[.144,.28],[.146,rim+.013],[.138,rim-.005]],0x242528,8)
  disk(rim,.21,0x11131a,2,-.02)
  lathe([[.08,rim-.014],[.146,rim-.014],[.15,rim-.01],[.15,rim],[.145,rim+.004],[.134,rim+.004]],0xb1b3b6,3)
  disk(rim*.81,.013,0x686869,9,.107)
  disk(.078,.024,0x232630,2,.113)
  const count=key==='hyper'?10:utility?6:key==='ev'?5:key==='bike'?7:5
  for(let i=0;i<count;i++){
    const a=TAU*i/count
    const spoke=(d,r,angle,w)=>[d,r*cos(a+angle)-w*sin(a+angle),r*sin(a+angle)+w*cos(a+angle)]
    const fork=sport||utility||key==='sedan'||key==='police'
    for(const j of fork?[-1,1]:[1]){
      const profile=[[.043,0,.031,.143],[.087,.024*j,.022,.154],[rim*.79,fork?.15*j:.13,key==='ev'?.067:.015,.159],[rim-.007,fork?.205*j:.165,key==='ev'?.084:.017,.15]]
      const edge=profile.map(([r,ang,w,x])=>[spoke(x-.023,r,ang,-w),spoke(x-.004,r,ang,-w),
        spoke(x,r,ang,-w*.75),spoke(x,r,ang,w*.69),spoke(x-.005,r,ang,w),spoke(x-.022,r,ang,w)])
      skin(edge,key==='hyper'||key==='police'||utility?0x45464d:0x9da2a4,3)
    }
  }
  disk(.062,.025,0x696b70,3,.147)
  for(let i=0;i<(utility?6:5);i++){
    const a=TAU*i/(utility?6:5)
    add(new T.CylinderGeometry(.009,.009,.013,6).rotateZ(Math.PI*.5).translate(.162,.046*cos(a),.046*sin(a)),0x303033,3)
  }
  disk(.032,.018,0x13141b,2,.158,20)
  disk(.014,.005,0x919599,3,.167,6)
  return mesh()
}
function plate(){
  const el=document.createElement('canvas');el.width=384;el.height=96
  const g=el.getContext('2d')
  g.fillStyle='#191d25';g.fillRect(0,0,384,96)
  g.lineWidth=3;g.strokeStyle='#ccc9ad';g.strokeRect(4,4,376,88)
  g.fillStyle='#fff1c2';g.font='bold 70px Arial';g.textAlign='center'
  g.fillText('S E R R A',192,74)
  const tex=new T.CanvasTexture(el)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(.469,.109),new T.MeshBasicMaterial({map:tex}))
  m.position.set(0,.611,2.031)
  return m
}
const pearl=0xf8f7ef,ruby=0xf21911,orange=0xfa550a
const steelColor=0x383945
function bodywork(frame,root,car,wheels){
  const {box,tube,skin,add,mesh}=parts()
  const {key,height:H,radius:R}=car,L=car.length/2,W=car.width/2,A=car.base/2
  const suv=key==='suv',pickup=key==='pickup',off=suv||pickup,truck=key==='truck'
  const medic=key==='medic',police=key==='police',ev=key==='ev',van=key==='van'
  const sedan=key==='sedan'||police
  const hyper=key==='hyper',sport=hyper||key==='sport',heavy=truck||medic
  const sill=off?.39:heavy?.31:sport?.112:.177
  const waist=truck?1.34:medic?1.26:off?1.29:van?1.04:sport?.82:.94
  const cab=truck?2.27:H
  const end=truck?-L+2.36:pickup?.73:L
  const passenger=sedan||ev
  const cross=[-1,-.985,-.95,-.89,-.8,-.73,-.68,-.62,-.54,-.47,-.38,-.32,-.24,0,.24,.32,.38,.47,.54,.62,.68,.73,.8,.89,.95,.985,1]
  const shape=(z)=>{
    const t=(z+L)/(L+end),nose=Math.exp(-t*10),tail=Math.exp((t-1)*12)
    const fender=Math.exp(-((Math.abs(z)-A)**2)/.23)
    const curve=passenger?(.112*nose-.084*tail):0
    const w=W*(.986-.068*nose-.054*tail+(sport?.027:.017)*fender)
    const h=waist-(sport?.39:heavy?.17:.152)*nose-.038*tail+.034*t
    return {w,h,fender,curve}
  }
  const row=Array.from({length:133},(_,i)=>-L+(end+L)*i/132)
  const roofline=(z,f)=>{
    const {w,h,fender,curve}=shape(z)
    const ridge=passenger?.023*Math.exp(-((Math.abs(f)-.71)**2)/.004)*Math.min(1,Math.max(0,(-z-.87)*3)):0
    return [w*f,h-.041*f*f-.062*f**10+(sport?.16:.041)*fender*f**4+ridge,z+curve*f**6]
  }
  skin(row.map(z=>cross.map(f=>roofline(z,f))))
  box(0,sill+.16,0,1.58*W,.32,2*L-.2,black,2,.08)
  // Cross sections include the shoulder, two pressed door creases and a
  // folded sill. The closing panels use exactly the same section at each end.
  const profile=[[0,1,0],[.045,1.007,.018],[.13,1.014,.027],[.154,1.013,.028],
    [.19,1.006,.02],[.38,.998,.017],[.51,.995,.02],[.586,.997,.025],
    [.632,1.002,.059],[.68,1.005,.073],[.792,1.003,.069],[.868,.994,.058],[.932,.985,.025],[1,.967,0]]
  const flank=(j,z,t,width)=>{
    const [x,y,Z]=roofline(z,j),dz=Math.abs(z)-A
    const bottom=Math.abs(dz)<R+.049?minY(y,R+Math.sqrt((R+.049)**2-dz**2)):sill
    return [x*width,mixZ(y,bottom,t),Z]
  }
  for(const j of [-1,1]){
    skin(row.map(z=>profile.map(([t,w])=>flank(j,z,t,w))))
    for(const z of [-A,A]){
      const tyre=wheel(key)
      tyre.scale.set(heavy?1.28:off?1.14:sport?1:.84,R/.342,R/.342)
      tyre.position.set(j*(W-(heavy?.19:off?.155:.135)),R,z)
      wheels.push(tyre);root.add(tyre)
      const pts=Array.from({length:31},(_,i)=>{
        const a=i*Math.PI/30,Z=z+(R+.049)*cos(a)
        return [j*((truck||pickup)&&z>0?W*.98:shape(Z).w*.986),R+(R+.049)*sin(a),Z]
      })
      for(const i of [0,30])pts[i][1]=sill
      tube(pts,off?.056:.021,0x11131b,2)
      if(!off&&!heavy)tube(pts.map(([x,y,z])=>[x+j*.011,y+.015,z]),.013)
      if(!heavy||z<0){
        skin(pts.map(([x,y,z])=>[[x,y,z],[x-j*.204,y-.022,z]]),black,2)
        box(j*(W-.052),R+.034,z+.119,.048,.182,.083,sport?0xb71809:0x5e5752,2,.019)
      }
    }
    box(j*W*.965,sill+.026,0,.065,.085,2*A-2*R-.1,dark,2,.022)
    if(!heavy&&!sport)tube([[-A+R+.04,.046],[0,.069],[A-R-.056,.088]].map(([z,h])=>[j*W*.996,sill+h,z]),.01,metal,3)
  }
  for(const z of [-L,end]){
    const s=z<0?-1:1
    skin(profile.map(([t,width,bump])=>cross.map(f=>{
      const [x,y,Z]=roofline(z,f)
      const recess=sedan&&s>0?.053*Math.max(0,Math.min(1,(.55-Math.abs(f))*6))*Math.min(1,Math.max(0,(t-.235)*9),Math.max(0,(.594-t)*13)):0
      return [x*width,mixZ(y,sill,t),Z+s*bump*(1-f**4)-recess]
    })))
    if(!passenger)box(0,sill+.073,z,1.83*shape(z).w,.158,.088,dark,2,.038)
  }
  // Rounded glasshouse with independent bonnet length, rake, pillars and tailgate.
  const front=truck?-L+.79:medic?-L+.91:off?-1.39:sport?-1.49:ev?-1.34:-1.11
  const rear=truck||pickup?end-.02:suv||van||medic?L-.04:ev?L-.17:sport?L-.37:L-.62
  root.userData.cabin=[waist,cab,front,rear]
  const first=front+(truck?.33:medic?.47:off?.48:sport?1.13:.86)
  const last=rear-(off||heavy?.12:van?.26:sport?1.14:ev?.74:.78)
  const topW=W*(heavy?.93:off?.89:sport?.705:.795)
  const bottomW=W*(heavy?.935:.925)
  const roof=[[front,waist-.017,bottomW],[mixZ(front,first,.69),cab-.13,topW*1.03],
    [first,cab-.042,topW],[first+.159,cab,topW],[last-.16,cab,topW],[last,cab-.043,topW],
    [mixZ(last,rear,.42),mixZ(cab,waist,.31),topW*1.043],[rear,waist+.012,bottomW]]
  const top=([z,y,w],f)=>[w*f,y-.062*f*f-.035*f**10,z+(z>last?.118:z<first?-.099:0)*(1-f*f)]
  for(const [a,b,id] of [[0,2,1],[2,5,ev?1:0],[5,7,heavy?0:1]])
    skin(roof.slice(a,b+1).map(p=>cross.map(f=>top(p,f))),0,id)
  for(const j of [-1,1]){
    const foot=([z])=>[j*bottomW,waist-.081,z]
    skin(roof.map(r=>[foot(r),top(r,j)]),0,1)
    tube(roof.map(r=>top(r,j)),.032)
    tube(roof.map(foot),.018,off?dark:metal,off?2:3)
    if(!passenger)tube([top(roof[5],j),foot(roof[5])],.069)
    if(!sport&&!truck){
      const post=first+(pickup?.76:.71)
      const pillar=(z,b,w)=>skin([-.5,.5].map(k=>[
        [j*(topW+.008),cab-.073,z+k*w],[j*(bottomW+.013),waist-.052,b+k*w]]),0x10141a,2)
      pillar(post,post+.071,.114)
      if(van||suv)pillar(last-.68,last-.68,.109)
      if(passenger){
        // Sail panel, quarter light and brightwork follow the sweep of the glass.
        const pc=roof.slice(5).map((r,k)=>{
          const a=top(r,j)
          return [a,[a[0]+.013*j,a[1]-.032,a[2]-.035],
            [a[0]+.016*j,mixZ(a[1],waist-.065,.44),a[2]-.089],
            [j*(bottomW+.012),waist-.058,k===0?last-.114:k===1?rear-.217:rear]]
        })
        skin(pc)
        tube(pc.map(a=>a[2]),.012,metal,3)
        pillar(last-.112,last+.045,.053)
        tube(roof.slice(1,6).map(([z,y,w])=>[j*(w+.012),y-.123,z]),.009,metal,3)
      }
      for(const z of [post-.16,passenger?last+.086:last-.247]){
        const x=shape(z).w*1.011
        box(j*x,waist-.186,z,.022,.064,.197,0x37363a,2,.026)
        box(j*(x+.016),waist-.182,z,.031,.032,.207,ev?dark:metal,ev?2:3,.013)
      }
      const seam=(x,z,y)=>[j*(shape(z).w*x+.003),y,z]
      for(const z of [front+.18,post+.07]){
        tube([seam(.997,z,waist-.089),seam(1.014,z,waist-.156),seam(1.002,z-.007,waist-.297),
          seam(.996,z-.025,sill+.31),seam(1.005,z-.039,sill+.177),seam(1,z+.015,sill+.104)],.0048,0x282a32,2)
      }
      if(passenger){
        tube([seam(.999,last+.299,waist-.066),seam(1.012,last+.285,waist-.146),
          seam(1.003,A-R-.076,waist-.331),seam(1.003,A-R-.126,sill+.144),
          seam(.999,A-R-.268,sill+.106),seam(.998,.1,sill+.097),seam(.998,front+.19,sill+.1)],.005,0x242631,2)
        tube([-.91,-1.26,-1.83,-2.14,-L].map(z=>roofline(z,j*.644)),.005,steelColor,2)
      }
    }
    const z=front+.18
    tube([[j*bottomW,waist,z],[j*(W+.102),waist+.113,z]],.028,dark,2)
    box(j*(W+.101),waist+.117,z,.23,heavy?.316:.087,.146,black,2,.046)
    box(j*(W+.11),waist+.162,z,.225,heavy?.32:.102,.155,0,0,.049)
    box(j*(W+.112),waist+.152,z+.074,.185,heavy?.27:.09,.014,0x727e8b,3,.015)
    if(!heavy)box(j*(W+.128),waist+.139,z-.071,.153,.012,.019,0xd9e6e6,3,.005)
    if(sport){
      skin([[[j*W,.61,.3],[j*W*1.012,.78,1.05]],[[j*W,.18,.53],[j*W,.29,.96]]],black,2)
      tube([[j*W,.21,-.95],[j*(W+.03),.16,.16],[j*W,.21,.81]],.044,black,2)
    }
    if(police){
      skin(Array.from({length:27},(_,i)=>{
        const Z=-.91+1.82*i/26
        return profile.slice(1,-1).map(([t,f])=>flank(j,Z,t,f+.003))
      }),pearl,10)
      tube([[j*W*.994,.264,-.888],[j*W*1.009,.47,-.91],[j*W*1.007,.837,-.91]],.007,black,2)
      tube([[j*W*.993,.274,.431],[j*W*.994,.604,.526],[j*W*1.006,.858,.48]],.006,black,2)
    }
  }
  for(const i of [0,2,5,7])tube(cross.map(f=>top(roof[i],f)),.019,black,2)
  if(off||van){
    for(const j of [-1,1])tube([[j*topW*.84,cab-.028,first],[j*topW*.84,cab+.078,first+.24],
      [j*topW*.84,cab+.078,last-.24],[j*topW*.84,cab-.028,last]],.036,black,2)
    if(off)for(let i=0;i<6;i++)box(0,cab+.11,mixZ(first+.21,last-.2,i/5),1.55,.057,.067,black,2)
    if(suv){
      for(const j of [-1,1]){
        box(j*.845,cab+.192,.631,.044,.094,1.87,black,2)
        box(j*.829,cab+.172,-.44,.056,.133,1.27,steelColor,2)
        box(j*(W+.027),.352,0,.136,.093,1.86,dark,2,.025)
        tube([[j*W*.974,.7,L+.043],[j*W*.963,1.27,L+.046],[j*W*.82,1.346,L+.041]],.032,steelColor,2)
      }
      box(0,cab+.26,.62,1.22,.31,1.42,steelColor,2,.069)
      for(const j of [-1,1])box(j*.4,cab+.27,.62,.077,.335,1.438,black,2)
    }
  }
  if(pickup||truck){
    const start=end+.055,mid=(start+L)/2,d=L-start
    box(0,2*R+.08,mid,2*W,.17,d,black,2)
    if(pickup){
      for(const j of [-1,1]){
        box(j*(W-.079),1.154,mid,.164,.445,d,0,0,.044)
        box(j*(W-.078),1.368,mid,.172,.046,d,black,2,.02)
        skin(Array.from({length:58},(_,i)=>{
          const z=start+i*d/57,u=Math.abs(z-A)
          const y=u<R+.054?R+Math.sqrt((R+.054)**2-u*u):sill
          return [[j*W,1.121,z],[j*W,y,z]]
        }))
        box(j*W*.957,.4,.28,.113,.073,2,metal,3)
        tube([[j*.83,1.4,start+.15],[j*.76,1.95,start+.32],[j*.7,1.96,start+.62],[j*.81,1.39,start+.92]],.064,steelColor,2)
      }
      box(0,1.965,start+.422,1.54,.116,.126,black,2,.04)
      for(let k=-2;k<=2;k++)box(k*.249,1.968,start+.488,.196,.064,.036,0xfef8dc,3)
      box(0,.876,L-.048,2*W,.979,.144,0,0,.052)
      box(0,1.16,L+.028,.42,.077,.032,dark,2)
      for(let i=-5;i<=5;i++)box(.15*i,1.082,mid,.063,.038,d-.14,dark,2)
    }
  }
  if(heavy){
    const start=truck?end+.12:-L+2.29,h=truck?1.12:.44,d=L-start
    const floor=truck?h:.938
    box(0,(floor+H)/2,(L+start)/2,2*W,H-floor,d,0,0,truck?.046:.106)
    const panel=(j,x,y,z,w,h,id)=>skin([-1,1].map(k=>[-1,1].map(s=>[j*x,y+k*h/2,z+s*w/2])),pearl,id)
    for(const j of [-1,1]){
      if(truck){
        panel(j,W+.014,2.26,1.225,3.96,.99,12)
        for(let k=0;k<8;k++){
          const z=start+.1+k*(d-.2)/7
          box(j*W,1.215,z,.034,.11,.14,0xff8022,5)
          box(j*W,3.269,z,.023,.06,.094,orange,4)
        }
        box(j*.978,.837,1.338,.112,.158,4.33,metal,3)
        for(const y of [1.45,2.71])box(j*.589,y,L+.118,.467,.038,.027,metal,3)
      }else{
        panel(j,W+.015,1.93,1.15,2.56,.64,11)
        for(const z of [-.437,2.82])box(j*(W+.015),1.83,z,.047,1.405,.017,steelColor,2)
        box(j*(W+.031),1.632,.047,.068,.212,.062,dark,2)
      }
    }
    for(const j of [-1,1]){
      box(j*W*.465,(H+h)/2,L+.006,W*.907,H-h-.12,.051,steelColor,2,.036)
      box(j*W*.465,(H+h)/2,L+.039,W*.872,H-h-.17,.045,0,0,.027)
      if(truck){
        box(j*.367,(H+h)/2,L+.097,.044,H-h-.16,.06,metal,3)
        for(const y of [1.41,2.87])box(j*.93,y,L+.086,.28,.078,.071,metal,3)
      }else{
        box(j*.49,1.88,L+.074,.76,.69,.057,0,1,.027)
        box(j*W,1.23,(L+start)/2,.025,.27,d-.13,ruby,2)
        box(j*W,2.42,(L+start)/2,.028,.083,d-.21,ruby,2)
        box(j*.47,1.29,L+.078,.93,.23,.042,ruby,2)
        box(j*.46,.873,L+.082,.38,.114,.026,ruby,2)
        box(j*.46,.873,L+.085,.114,.38,.026,ruby,2)
      }
    }
  }
  if(police||medic){
    const z=medic?-.66:.18
    box(0,H+.043,z,1.34,.091,.32,black,2,.02)
    for(const j of [-1,1]){
      box(j*.38,H+.14,z,.56,.112,.28,j>0?ruby:0x267bff,5,.035)
      for(let k=1;k<=7;k++)box(j*(.03+k*.081),H+.14,z+.141,.019,.079,.009,j>0?0x9e2331:0x233e9e,2,.002)
      box(j*.38,H+.202,z,.57,.015,.291,0x6c7883,3,.006)
      if(medic)box(j*.77,H-.14,L+.065,.38,.135,.058,j>0?ruby:0x267bff,5)
    }
  }
  if(sport){
    for(const j of [-1,1]){
      box(j*.56,.962,L-.23,.059,.37,.185,black,2,.02,0,.39)
      box(j*.94,1.148,L-.17,.041,.19,.37,dark,2,.021)
    }
    box(0,1.138,L-.182,1.9,.063,.32,black,2,.027,0,-.12)
    if(hyper)box(0,1.211,L-.124,1.74,.038,.128,0,0,.016)
    box(0,.293,L+.013,1.71,.27,.082,black,2,.046)
    for(let i=-4;i<=4;i++)box(i*.157,.184,L+.055,.029,.17,.169,dark,2)
  }
  // Nose, brake ducts, sill trim and model-specific lighting.
  const nose=shape(-L).h
  if(off||heavy){
    box(0,nose-.214,-L-.033,W*1.09,.371,.087,black,2,.042)
    for(let i=0;i<5;i++)box(0,nose-.356+i*.067,-L-.084,W*1.03,.021,.015,off?steelColor:metal,off?2:3)
    box(0,sill+.063,-L-.116,1.94*W,.192,.232,dark,2,.066)
    for(const j of [-1,1]){
      box(j*W*.733,nose-.18,-L-.073,.296,.225,.094,steelColor,2,.046)
      box(j*W*.733,nose-.19,-L-.135,.183,.151,.023,0xffebc4,5,.049)
      box(j*.47,sill+.061,-L-.244,.097,.106,.059,ruby,2)
      if(off)tube([[j*.83,sill+.074,-L-.25],[j*.64,nose+.045,-L-.236],[0,nose+.05,-L-.232]],.044,dark,2)
      if(truck)box(j*W,2.154,.44,.015,.042,6.12,metal,3,.004)
    }
  }else if(sport){
    for(const j of [-1,1]){
      box(j*.672,.225,-L-.037,.359,.131,.055,black,2,.051)
      tube([[j*.49,.39,-L-.048],[j*.74,.449,-L-.053],[j*.844,.559,-L+.16],[j*.869,.72,-L+.467]],.033,black,2)
      tube([[j*.497,.403,-L-.069],[j*.741,.459,-L-.079],[j*.859,.571,-L+.161],[j*.876,.742,-L+.477]],.013,0xdfffff,5)
      tube([[j*.52,.49,-L+.086],[j*.418,.723,-L+.48],[j*.285,.799,-L+.82]],.011,hyper?black:steelColor,2)
      box(j*.41,.814,L-.381,.33,.043,.4,black,2,.02)
      if(hyper)for(let i=0;i<3;i++)box(j*.4,.847,L-.46+.08*i,.29,.02,.037,steelColor,2)
    }
    box(0,.109,-L-.062,1.92*W,.06,.19,black,2,.029)
  }else if(ev){
    tube([[-.785,.677,-L-.094],[0,.633,-L-.078],[.785,.677,-L-.094]],.018,0x92e7ff,5)
    box(0,.26,-L-.041,1.27,.094,.062,black,2,.034)
  }else{
    // Arched headlight lenses, projector bowls, twin bright ribs and a lower apron.
    const grill=(w,y,z)=>[-1,-.91,-.72,-.4,0,.4,.72,.91,1].map(f=>[w*f,y+.036*f*f,-L-z+.019*f*f])
    skin([grill(.492,.677,.046),grill(.445,.531,.06),grill(.361,.473,.068)],black,2)
    for(const [w,y] of [[.493,.68],[.458,.591],[.383,.484]])tube(grill(w,y,.067),.013,metal,3)
    for(let i=0;i<4;i++)tube(grill(.414+i*.011,.525+i*.035,.054),.006,0x39414b,2)
    skin([grill(.494,.373,.079),grill(.51,.25,.069),grill(.459,.21,.061)],black,2)
    for(let i=0;i<3;i++)tube(grill(.481,.27+i*.036,.078),.009,0x333740,2)
    for(const j of [-1,1]){
      const lens=(k,v)=>[[.435,.686,.571,-.047],[.544,.707,.576,-.057],[.698,.735,.59,-.031],
        [.788,.739,.614,.022],[.829,.74,.64,.093],[.886,.779,.715,.369]].map(([x,y,t,z])=>[j*(x+v*.64),mixZ(y,t,k),-L+z-v])
      skin([lens(-.11,0),lens(1.12,0)],black,2)
      skin([lens(.02,.006),lens(.94,.006)],0x516479,3)
      tube(lens(.078,.018),.011,0xf7f4e9,5)
      tube(lens(.915,.016),.009,metal,3)
      for(const [x,y,z,r] of [[.544,.636,-.079,.049],[.672,.66,-.055,.052],[.755,.67,-.026,.037]]){
        add(new T.TorusGeometry(r,.008,5,18).translate(j*x,y,-L+z),0xdfe4eb,3)
        add(new T.SphereGeometry(r*.8,14,8).scale(1,1,.42).translate(j*x,y,-L+z),0xfff6da,5)
      }
      tube([[j*.581,.369,-L-.064],[j*.719,.386,-L-.045],[j*.76,.321,-L-.022],[j*.724,.261,-L-.036],[j*.556,.252,-L-.064]],.015,steelColor,2)
      box(j*.659,.315,-L-.052,.217,.114,.052,dark,2,.035,0,0,-j*.17)
      add(new T.TorusGeometry(.035,.008,6,20).translate(j*.7,.32,-L-.091),metal,3)
      box(j*.699,.321,-L-.089,.046,.046,.019,pearl,3,.017)
      if(police)box(j*.339,.468,-L-.158,.069,.64,.135,dark,2,.039)
    }
    box(0,.599,-L-.092,.077,.078,.026,metal,3,.024)
  }
  const tailY=truck?.883:medic?.94:pickup?1.01:off?1.05:sport?.642:waist-.194
  for(const j of [-1,1]){
    const x=j*W*.706
    if(!ev){
      if(!sedan)box(0,sill+.174,-L-.021,W*1.05,off||heavy?.33:.137,.069,dark,2,.033)
      const tx=j*W*(sport?.56:.675)
      add(new T.CylinderGeometry(.073,.078,.17,28).rotateX(Math.PI*.5).scale(1,.78,1).translate(tx,sill+.077,L+.026),0x0b0e11,2)
      add(new T.TorusGeometry(.077,.009,7,32).scale(1,.78,1).translate(tx,sill+.077,L+.112),metal,3)
    }
    if(ev)box(x,shape(-L).h-.129,-L-.032,.37,.123,.079,black,2,.036)
    if(ev)box(x,shape(-L).h-.099,-L-.078,.331,.052,.028,0xfff8dd,5,.019)
    if(sport||ev){
      const band=(x,h)=>[j*x,tailY+h,L+.067]
      const line=ev?[band(0,.048),band(.51*W,.048),band(.898*W,.076),band(.814*W,-.062)]:hyper?[band(0,-.045),band(.502*W,-.02),band(.897*W,.097),band(.813*W,-.083)]:[band(0,0),band(.43*W,-.022),band(.863*W,.041),band(.803*W,-.064),band(.48*W,-.069)]
      tube(line,.058,black,2)
      tube(line.map(([x,y,z])=>[x,y,z+.042]),hyper?.017:.026,ruby,4)
    }else if(sedan){
      // Split lenses wrap around the corners of the quarter panels.
      const lens=[[.34,.764,.745,.041],[.419,.778,.616,.048],[.558,.801,.608,.044],
        [.705,.832,.61,.025],[.792,.847,.626,-.004],[.849,.845,.641,-.064],[.874,.857,.681,-.142],[.899,.866,.809,-.315]]
      const band=(t,d)=>lens.map(([x,a,b,z])=>[j*(x+Math.max(0,x-.64)*d*4),mixZ(a,b,t),L+z+d])
      const strip=(u,v,d,c,id)=>skin([band(u,d),band(v,d)],c,id)
      strip(-.071,1.067,0,0x23141c,2)
      strip(0,1,.006,0xa61018,4)
      strip(.02,.293,.009,0xbec5c9,3)
      strip(.305,.37,.014,0x670e0e,4)
      strip(.4,.449,.013,0xf27352,4)
      strip(.857,.921,.013,0xf23323,4)
      for(let i=0;i<3;i++)strip(.071+.055*i,.088+.055*i,.012,0x656268,2)
      tube([[j*.715,.902,L-.043],[j*.64,.82,L+.049],[j*.557,.612,L+.063],
        [j*.493,.521,L+.041],[j*.354,.498,L+.036],[0,.497,L+.035]],.0053,0x161921,2)
      tube([[0,.763,L+.058],[j*.15,.762,L+.057],[j*.381,.774,L+.055]],.012,metal,3)
      tube([[0,sill+.121,L+.076],[j*.387,sill+.131,L+.071],[j*.716,sill+.172,L+.009]],.009,metal,3)
    }else{
      const tall=medic||off||van,xx=tall?j*W*.846:x
      const w=tall?.151:W*.445,h=tall?.41:.155
      box(xx,tailY,L+.048,w+.04,h+.039,.096,0x300b14,2,.035)
      box(xx,tailY,L+.097,w,h,.036,ruby,4,.026)
      box(xx,tailY-.015,L+.122,w*.81,.032,.016,pearl,6)
      box(xx,tailY+h*.26,L+.12,w*.8,.016,.015,0xff6337,4)
    }
    if(!truck&&!medic&&!pickup){
      if(!sedan)tube([[0,tailY+.094,L+.041],[j*.082,tailY+.128,L+.041]],.012,metal,3)
      if(!sport&&!ev&&!sedan)tube([[0,tailY-.108,L+.041],[j*.68,tailY-.11,L+.041]],.012,metal,3)
    }
  }
  if(sedan){
    box(0,.63,L+.006,.495,.136,.036,dark,2,.018)
    box(0,.71,L+.033,.467,.019,.038,metal,3,.009)
    box(0,.812,L+.033,.116,.083,.018,black,2,.025)
    for(const j of [-1,1]){
      tube([[0,.847,L+.051],[j*.048,.783,L+.051],[j*.015,.796,L+.053]],.008,metal,3)
      tube([[j*.057,.845,L+.045],[j*.058,.788,L+.046],[0,.773,L+.045]],.006,metal,3)
    }
    box(0,H-.004,last-.211,.058,.046,.167,0,0,.022)
    tube([[0,H+.002,last-.28],[0,H+.059,last-.174],[0,H+.008,last-.132]],.017)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.298
      add(new T.TorusGeometry(.012,.002,4,10).translate(x,.404,L+.074*(1-(x/.86)**4)),0x48494c,2)
    }
    box(0,.987,rear+.093,.352,.029,.051,ruby,4,.014)
    tube(cross.map(f=>[f*W*.88,.943-.042*f*f,L-.019-.046*f**4]),.016)
  }
  if(!heavy&&!pickup&&!sport){
    box(0,sill+.116,L+.044,W*1.644,.112,.067,dark,2,.026)
    for(const j of [-1,1])box(j*W*.671,sill+.149,L+.079,.181,.021,.019,0xb3100c,4)
    if(suv||van||ev)box(0,H-.058,rear-.14,W*1.55,.067,.31,black,2,.029)
  }
  frame.add(mesh())
  const number=plate()
  number.position.set(0,sedan?.63:truck?.74:medic?.57:off?.76:sport?.474:.51,L+(sedan?.028:.139))
  frame.add(number)
}
function minY(y,h){return Math.min(y-.012,h)}
function mixZ(a,b,f){return a+(b-a)*f}
