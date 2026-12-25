(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const hero = $('#home');
  const pilot = $('#pilot');
  const space = $('#space');
  const skies = $('#skies');
  const backgrounds = $$('#skies img');
  const stars = $('#stars').getContext('2d');
  const cable = $('#cable').getContext('2d');
  const fx = $('#fx').getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ui = $('.flight-ui');
  const done = $('.success');
  const exit = $('#leave');
  const timer = $('#timer');
  const score = $('#score');
  const places = {
    ru:['Орбита Земли','Кольца Сатурна','Туманность'],
    en:['Earth orbit','Rings of Saturn','Nebula']
  };
  const {sin, cos, min, max, abs, random, hypot, PI} = Math;
  const clamp = (v,lo,hi) => max(lo,min(v,hi));
  const smooth = (speed, dt) => 1-Math.exp(-speed*dt);
  const keyset = new Set();
  const flight = {active:false, end:false, count:0, round:0, time:0, wait:0};
  const body = {x:0,y:0,vx:0,vy:0,tilt:0,size:1};
  const target = {x:0,y:0};
  const cursor = {x:0,y:0};
  const focus = {x:0,y:0};
  const dust = [], sparks = [], goals = [];
  const view = {x:0,y:0,offsetY:0,height:0,scale:1};
  let w=0,h=0,scene=0,begin=0,warp=0,clock=0,drag=null;
  let last=0,frame=0,visible=true,dirty=true;
  let meteor=null, nextMeteor=4;
  let currentY=0;

  function resize() {
    w=space.clientWidth; h=space.clientHeight;
    const d=min(window.devicePixelRatio || 1,2);
    for (const c of [stars,cable,fx]) {
      c.canvas.width=Math.round(w*d);
      c.canvas.height=Math.round(h*d);
      c.setTransform(d,0,0,d,0,0);
    }
    view.x=pilot.offsetLeft;
    view.y=pilot.offsetTop;
    view.offsetY=view.y;
    view.height=pilot.offsetHeight;
    view.scale=1;
    if (getComputedStyle($('.scroll')).display==='none' && view.y > h*.6) {
      const top=$('.calls').getBoundingClientRect().bottom-hero.getBoundingClientRect().top;
      const bottom=$('.dock').offsetTop;
      view.y=(top+bottom)*.5;
      view.scale=clamp((bottom-top-19)/view.height,.46,1.09);
    }
    if (flight.active) {
      target.x=body.x=w/2;
      target.y=body.y=h/2;
    } else {
      body.x=view.x;
      body.y=view.y;
      body.size=view.scale;
    }
    dust.length=0;
    for(let i=0;i<min(w*h/1650,980);i++) {
      dust.push({x:random(),y:random(),z:random()*.92+.08,a:random()*6.28,r:.3+random()**4*1.05});
    }
    dirty=true;
    wake();
  }
  function translate() {
    $('#number').textContent='0'+(scene+1);
    const label=places[root.lang][scene];
    $('#place').textContent=label;
    $('#sector').textContent='0'+(flight.round+1)+' / 03  ·  '+label;
  }
  document.addEventListener('languagechange', translate);
  translate();
  function loadSky(img) { if(!img.getAttribute('src')) img.src=img.dataset.src; }
  addEventListener('load', () => {
    if (!navigator.connection?.saveData) setTimeout(()=>backgrounds.forEach(loadSky),900);
  });
  function travel(i) {
    scene=(i+backgrounds.length)%backgrounds.length;
    loadSky(backgrounds[scene]);
    backgrounds.forEach((img,index)=>img.classList.toggle('active',index===scene));
    translate();
    if(!calm.matches) warp=1;
    dirty=true;
    wake();
  }
  $('#prev').onclick=()=>travel(scene-1);
  $('#next').onclick=()=>travel(scene+1);

  function capture(e) {
    if(!e.isPrimary || e.button!==0 || flight.active) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:body.x,dy:body.y};
    pilot.setPointerCapture(e.pointerId);
    pilot.classList.add('grab');
    target.x=body.x;target.y=body.y;
    wake();
  }
  pilot.addEventListener('pointerdown',capture);
  pilot.addEventListener('lostpointercapture', () => {
    drag=null;
    pilot.classList.remove('grab');
    body.vx=clamp(body.vx,-790,790);body.vy=clamp(body.vy,-790,790);
    wake();
  });
  function direct(e) {
    if (!e.isPrimary) return;
    if(flight.active) {
      if (flight.end || e.target.closest('.flight-ui')) return;
      target.x=e.clientX;target.y=e.clientY;
    } else if (drag) {
      target.x=drag.dx+e.clientX-drag.x;
      target.y=drag.dy+e.clientY-drag.y;
    } else if(e.pointerType==='mouse') {
      focus.x=e.clientX/w-.5;
      focus.y=e.clientY/h-.5;
    }
  }
  hero.addEventListener('pointermove',direct);
  hero.addEventListener('pointerdown',direct);
  hero.addEventListener('pointerleave',()=>{focus.x=focus.y=0;});
  window.addEventListener('scroll',()=>{currentY=scrollY;}, {passive:true});

  // A damped spring keeps momentum from a drag and eases back to a resting orbit.
  function integrate(dt,boost) {
    const free=flight.active || !!drag;
    const scale=flight.active ? clamp(min(w,h)*.2,84,190)/view.height : view.scale;
    const size=view.height*scale;
    const range=flight.active ? size*.28 : size*.17;
    const motion=calm.matches ? 0:1;
    cursor.x+=(focus.x-cursor.x)*smooth(3,dt);
    cursor.y+=(focus.y-cursor.y)*smooth(3,dt);
    const parallax=motion*min(1,currentY/h);
    const tx=free ? clamp(target.x,range,w-range) :
      view.x+size*motion*(.017*sin(clock*.62)+.06*cursor.x);
    const ty=free ? clamp(target.y,range,h-range) :
      view.y+size*motion*(.023*sin(clock*.91)-.042*cursor.y)-parallax*size*.13;
    if (calm.matches && !flight.active) {
      body.x=tx;body.y=ty;body.vx=body.vy=0;
    } else {
      const k=drag?410:flight.active?95:13;
      const damping=drag?36:flight.active?16:4.6;
      const steps=Math.ceil(dt*120);
      for(let i=0;i<steps;i++) {
        const t=dt/steps;
        body.vx+=((tx-body.x)*k-body.vx*damping)*t;
        body.vy+=((ty-body.y)*k-body.vy*damping)*t;
        body.x+=body.vx*t;body.y+=body.vy*t;
      }
    }
    body.size+=(scale*(1-boost*.145)-body.size)*smooth(flight.active?9:5,dt);
    const tilt=motion*(sin(clock*.65)*.042+.065*cursor.x+clamp(body.vx*.00047,-.45,.45));
    body.tilt+=(tilt-body.tilt)*smooth(6,dt);
    const dx=body.x-view.x, dy=body.y-view.offsetY;
    pilot.style.transform='translate(-50%,-50%) translate3d('+dx+'px,'+dy+'px,0) rotate('+body.tilt+'rad) scale('+body.size+')';
    const depth=motion*(parallax*33-cursor.y*12);
    skies.style.transform='translate3d('+(-cursor.x*motion*14)+'px,'+depth+'px,0) scale('+(1+boost*.14)+')';
  }

  // The two attachment points move independently. Draw a ribbed hose with a lit edge.
  function drawCable() {
    cable.clearRect(0,0,w,h);
    if(flight.active) return;
    const length=view.height*body.size;
    const x=body.x+length*(-.03*cos(body.tilt)+.325*sin(body.tilt));
    const y=body.y+length*(-.03*sin(body.tilt)-.325*cos(body.tilt));
    const reach=w-x;
    const swing=length*.035*sin(clock*.8)-body.vy*.035;
    const tip=h*(view.y>h*.6 ? .5 : .245);
    const line=new Path2D();
    line.moveTo(x,y);
    line.bezierCurveTo(x+reach*.36,y-length*.22+swing,
                       x+reach*.64,tip+length*.273+swing,w+32,tip);
    const width=clamp(length*.017,4,14);
    const stroke=(color,size,offset,dash=[]) => {
      cable.save();
      cable.translate(0,offset*width);
      cable.lineWidth=width*size;
      cable.strokeStyle=color;
      cable.setLineDash(dash);
      cable.stroke(line);
      cable.restore();
    };
    stroke('#090d12',1.27,.08);
    stroke('#4a4b50',1,0);
    stroke('#9f958b',.65,-.16);
    stroke('#cf5727',1,0,[width*3,width*14]);
    stroke('#fae1c5',.12,-.39);
    stroke('#17191f99',1,0,[.8,2]);
  }

  function drawSpace(t,boost) {
    stars.clearRect(0,0,w,h);
    const cx=w*(flight.active ? .5 : .63),cy=h*.48;
    const motion=calm.matches?0:1;
    for (const s of dust) {
      const depth=1-s.z;
      const stretch=boost*depth*1.5;
      const x=s.x*w+(s.x*w-cx)*stretch+motion*depth*(cursor.x*35+sin(t*.16+s.a)*8);
      const y=s.y*h+(s.y*h-cy)*stretch+motion*depth*(cursor.y*32+cos(t*.13+s.a)*6);
      const brightness=.5+.2*sin(s.a+t*1.3);
      stars.globalAlpha=(.23+depth*.73)*brightness;
      stars.fillStyle=s.a<2?'#accfff':s.a<5?'#fff':'#ffe2c6';
      if(boost>.01) {
        stars.strokeStyle=stars.fillStyle;
        stars.lineWidth=s.r;
        stars.beginPath();
        stars.moveTo(x,y);
        stars.lineTo(x+(x-cx)*boost*depth*.6,y+(y-cy)*boost*depth*.6);
        stars.stroke();
      } else {
        stars.fillRect(x,y,s.r*1.43,s.r*1.43);
        if (s.r>1.26 && depth>.6) {
          stars.globalAlpha*=.6;
          stars.fillRect(x-3,y+.6,8,.65);
          stars.fillRect(x+.6,y-3,.65,8);
        }
      }
    }
    stars.globalAlpha=1;
    if(t>nextMeteor && !flight.active && !calm.matches) {
      meteor={x:w*(.32+random()*.56),y:h*random()*.14,start:t};
      nextMeteor=t+6+random()*10;
    }
    if(meteor) {
      const age=t-meteor.start;
      if (age>=1) {meteor=null;return;}
      const x=meteor.x-age*260,y=meteor.y+age*143;
      const grad=stars.createLinearGradient(x,y,x+108,y-60);
      grad.addColorStop(0,'#fff');grad.addColorStop(.06,'#bfddff80');grad.addColorStop(1,'#a4caff00');
      stars.strokeStyle=grad;stars.lineWidth=1;stars.globalAlpha=sin(PI*age)*.9;
      stars.beginPath();stars.moveTo(x,y);stars.lineTo(x+108,y-60);stars.stroke();
      stars.globalAlpha=1;
    }
  }

  // Flight mode uses the same scene and pilot. Target locations are in viewport fractions.
  function round() {
    flight.wait=0;
    $$('.beacons i').forEach(el=>el.classList.remove('lit'));
    const path=[
      [[.18,.33],[.4,.22],[.78,.36],[.66,.71],[.27,.65]],
      [[.15,.56],[.27,.23],[.68,.28],[.85,.63],[.46,.73]],
      [[.16,.27],[.36,.64],[.6,.23],[.86,.5],[.68,.73]]
    ][flight.round];
    goals.length=0;
    for (const [x,y] of path) goals.push({x,y,phase:random()*PI*2,taken:false});
    translate();
  }
  function start() {
    if(!flight.active) {
      begin=scene;
      root.classList.add('flying');
      window.scrollTo({top:0,behavior:'instant'});
      ui.hidden=false;
      for(const part of $$('#header,.intro,.dock,.chapter,footer')) part.inert=true;
      ui.addEventListener('focusout',trapFocus);
    }
    Object.assign(flight,{active:true,end:false,round:0,count:0,time:0,wait:0});
    score.textContent='0 / 15';
    timer.textContent='0.0';
    exit.focus({preventScroll:true});
    done.hidden=true; $('.mission').hidden=false;
    keyset.clear();
    sparks.length=0;
    resize();
    round();
    travel(begin);
  }
  function trapFocus(e) {
    if(flight.active && e.relatedTarget && !ui.contains(e.relatedTarget)) exit.focus();
  }
  function leave() {
    if(!flight.active) return;
    flight.active=false;
    ui.removeEventListener('focusout',trapFocus);
    root.classList.remove('flying');
    ui.hidden=true;
    for(const part of $$('#header,.intro,.dock,.chapter,footer')) part.inert=false;
    keyset.clear();
    sparks.length=0;
    body.tilt=body.vx=body.vy=0;
    resize();
    travel(begin);
    $('#fly').focus({preventScroll:true});
  }
  $('#fly').onclick=start;
  $('#again').onclick=start;
  exit.onclick=leave;
  $('#landing').onclick=leave;
  addEventListener('hashchange',leave);
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || $('#detail').open) return;
    const arrows=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
    if (!flight.active) {
      if (scrollY<h*.4 && arrows.slice(2).includes(e.key) && !e.repeat) {
        e.preventDefault();
        travel(scene+(e.key==='ArrowRight'?1:-1));
      }
      return;
    }
    if(e.key==='Escape') leave();
    else if (arrows.includes(e.key)) {
      e.preventDefault();keyset.add(e.key);
    } else if (e.key==='Tab') {
      const items=flight.end?[exit,$('#again'),$('#landing')]:[exit];
      e.preventDefault();
      const i=items.indexOf(document.activeElement);
      items[(i+items.length+(e.shiftKey?-1:1))%items.length].focus();
    }
  });
  document.addEventListener('keyup',e=>keyset.delete(e.key));
  addEventListener('blur',()=>keyset.clear());
  function finish() {
    flight.end=true;
    $('.mission').hidden=true;
    done.hidden=false;
    const ru = root.lang==='ru';
    const format = t => ru ? t.toFixed(1).replace('.',',')+' с' : t.toFixed(1)+' s';
    let summary = (ru?'Время полёта — ':'Flight time — ')+format(flight.time);
    try {
      const previous=Number(localStorage.getItem('dd-flight-'+(calm.matches?'still':'moving')));
      if (previous>0) summary+='\n'+(flight.time<previous ? (ru?'Новый рекорд!':'New personal best!') :
        (ru?'Лучшее время — ':'Personal best — ')+format(previous));
      if(!previous || flight.time<previous) localStorage.setItem('dd-flight-'+(calm.matches?'still':'moving'),flight.time);
    } catch {}
    $('#time').textContent=summary;
    $('#again').focus({preventScroll:true});
  }

  function burst(x,y) {
    if(calm.matches) return;
    for (let i=0;i<26;i++) {
      const a=i/26*2*PI,s=25+random()*150;
      sparks.push({x,y,dx:cos(a)*s,dy:sin(a)*s,life:.35+random()*.45});
    }
  }
  function collect(goal,x,y) {
    goal.taken=true;
    burst(x,y);
    $$('.beacons i')[flight.count%5].classList.add('lit');
    flight.count++;
    score.textContent=flight.count+' / 15';
    if(flight.count%5===0) flight.wait=.65;
  }
  function drawGoal(x,y,a) {
    fx.save();
    fx.translate(x,y);
    const pulse=calm.matches ? 0 : sin(clock*3+a);
    const glow=fx.createRadialGradient(0,0,0,0,0,40+pulse*6);
    glow.addColorStop(0,'#fffce7');glow.addColorStop(.18,'#ffaf4d');glow.addColorStop(.4,'#ff602e87');glow.addColorStop(1,'#ff632300');
    fx.fillStyle=glow;fx.fillRect(-46,-46,92,92);
    fx.strokeStyle='#ffca92';fx.lineWidth=1;
    fx.beginPath();fx.arc(0,0,20+pulse*3,0,2*PI);fx.stroke();
    fx.fillStyle='#fff';
    fx.rotate(pulse*.22);
    fx.beginPath();
    for(let i=0;i<8;i++) {
      const radius=i%2===0?15:5;
      fx.lineTo(cos(PI*i/4)*radius,sin(PI*i/4)*radius);
    }
    fx.closePath();fx.fill();
    fx.restore();
  }
  function play(dt,elapsed) {
    if (flight.end) return;
    if(flight.count<15) {
      flight.time+=elapsed;
      const value=flight.time.toFixed(1);
      if(timer.textContent!==value) timer.textContent=value;
    }
    const axis=(plus,minus)=>Number(keyset.has(plus))-Number(keyset.has(minus));
    target.x=clamp(target.x+axis('ArrowRight','ArrowLeft')*dt*w*.62,0,w);
    target.y=clamp(target.y+axis('ArrowDown','ArrowUp')*dt*h*.62,0,h);
    if (flight.wait>0) {
      flight.wait-=dt;
      if(flight.wait<=0) {
        if(flight.count===15) finish();
        else {
          flight.round++;
          round();
          travel(scene+1);
        }
      }
    }
    if(!calm.matches) {
      const trail=fx.createLinearGradient(body.x,body.y,body.x-body.vx*.18,body.y-body.vy*.18);
      trail.addColorStop(0,'#fff1c8');trail.addColorStop(1,'#ff782200');
      fx.lineWidth=5;fx.strokeStyle=trail;
      fx.beginPath();fx.moveTo(body.x,body.y);fx.lineTo(body.x-body.vx*.18,body.y-body.vy*.18);fx.stroke();
    }
    for (const goal of goals) {
      if(goal.taken) continue;
      const swing=calm.matches ? 0 : (flight.round+1)*min(w,h)*.014;
      const x=w*goal.x+swing*sin(clock*1.1+goal.phase);
      const y=h*goal.y+swing*cos(clock*.94+goal.phase);
      drawGoal(x,y,goal.phase);
      if(hypot(x-body.x,y-body.y)<max(38,view.height*body.size*.34)) collect(goal,x,y);
    }
    for(let i=sparks.length-1;i>=0;i--) {
      const p=sparks[i];p.life-=dt;
      if (p.life<=0) {sparks.splice(i,1);continue;}
      p.x+=dt*p.dx;p.y+=dt*p.dy;
      fx.fillStyle=i%2?'#ff762d':'#fff5bf';
      fx.globalAlpha=min(1,p.life*2);
      fx.fillRect(p.x,p.y,3,3);
    }
    fx.globalAlpha=1;
  }

  function wake() {
    if(frame || !visible || document.hidden || $('#detail').open) return;
    last=performance.now()-16;
    frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if (!visible || document.hidden || $('#detail').open) return;
    const elapsed=max(0,(now-last)*.001);
    const dt=clamp(elapsed,.001,.05);
    last=now;
    if (!calm.matches) clock+=dt;
    warp=max(0,warp-dt*1.18);
    const boost=calm.matches?0:sin(warp*PI)**2;
    integrate(dt,boost);
    drawSpace(clock,boost);
    drawCable();
    if(flight.active || dirty) fx.clearRect(0,0,w,h);
    if(flight.active) play(dt,elapsed);
    dirty=false;
    if(!calm.matches || drag || flight.active && !flight.end) frame=requestAnimationFrame(tick);
  }
  resize();
  new ResizeObserver(resize).observe(space);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) wake();
  }).observe(hero);
  document.addEventListener('visibilitychange',wake);
  $('#detail').addEventListener('close',wake);
  document.fonts.ready.then(resize);
  document.addEventListener('languagechange', resize);
  calm.addEventListener('change',wake);
})();
