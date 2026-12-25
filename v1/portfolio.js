(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const en = {
    navigation:'Navigation', home:'Home', projects:'Projects', about:'About me', menu:'Menu',
    line1:'I build web apps and games.', line2:'I tell stories about tech in Turkmen.',
    work:'My projects', flight:'Flight mode', scroll:'Scroll down', prev:'Previous scene', next:'Next scene',
    exit:'Exit', how:'Collect stars using your mouse, touch or arrow keys', complete:'Flight complete',
    collected:'15 out of 15 stars', again:'Fly again', serra:'Browser game', baraka:'Shopping and shipping from China',
    tazetech:'Technology in Turkmen', top:'Back to top', close:'Close', back:'Previous image', nextShot:'Next image',
    bio:'I’m Dowletmyrat. I love figuring out how things work and then building something of my own.',
    more:'With Baraka, I want each step from pasting a product link to picking up a package to feel clear. In SERRA, I can spend an evening tuning the way light hits wet asphalt. And at TÄZETECH, I show how technology works in everyday life.'
  };
  const header = $('#header');
  const menu = $('#menu');
  const dialog = $('#detail');
  const translations = $$('[data-i],[data-label]').map(el => {
    const key = el.dataset.i || el.dataset.label;
    return {el, key, ru:el.dataset.i ? el.textContent : el.getAttribute('aria-label')};
  });
  function language(lang) {
    lang = lang === 'en' ? 'en' : 'ru';
    document.documentElement.lang = lang;
    for (const {el, key, ru} of translations) {
      const text = lang === 'en' ? en[key] : ru;
      if (el.dataset.i) el.textContent = text;
      else el.setAttribute('aria-label', text);
    }
    $$('[data-lang]').forEach(el => el.setAttribute('aria-pressed', el.dataset.lang === lang));
    document.dispatchEvent(new Event('languagechange'));
    try { localStorage.setItem('dd-language', lang); } catch {}
  }
  $$('[data-lang]').forEach(el => el.onclick = () => language(el.dataset.lang));
  let saved;
  try { saved = localStorage.getItem('dd-language'); } catch {}
  language(saved);
  $('#year').textContent = new Date().getFullYear();

  function toggleMenu(open) {
    header.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
  }
  menu.onclick = () => toggleMenu(!header.classList.contains('open'));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) toggleMenu(false);
  });
  const sections = $$('main>section');
  const links = $$('nav a');
  function updateNav() {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const current = atEnd ? sections.at(-1) : sections.findLast(s => s.getBoundingClientRect().top <= innerHeight * .37);
    header.classList.toggle('stuck', scrollY > 30);
    for (const link of links) {
      if (link.hash === '#' + current?.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll', updateNav, {passive:true});
  addEventListener('resize', updateNav);
  updateNav();

  const projects = {
    serra: {
      title: 'SERRA', href:'https://serra-drive.epiccacao128.chatgpt.site/',
      stack: 'JavaScript · Three.js · WebGL',
      ru: {
        copy:'Игра для тех, кто любит просто ехать. Выбирай машину и отправляйся по горным дорогам или по ночному городу. Можно включить автопилот и наблюдать, как меняются погода и свет.',
        cta:'Играть в браузере', shots:['Дорога к маяку', 'Ночной дождь', 'Вид на седан']
      },
      en: {
        copy:'A game for the joy of driving. Pick a car, follow mountain roads or cruise through a city after dark. Turn on autopilot to watch the changing weather and light.',
        cta:'Play in browser', shots:['Road to the lighthouse','Rain at night','Sedan view']
      }
    },
    baraka: {
      title:'Baraka', href:'https://barakabiz.com/', stack:'Angular · TypeScript · Firebase',
      ru: {
        copy:'Сервис для покупок в Китае с доставкой в Туркменистан и Беларусь. Можно выбрать вещь в каталоге или вставить ссылку с китайской площадки, рассчитать стоимость и следить за заказом.',
        cta:'Открыть сайт',shots:['Иллюстрация Baraka','Главная страница','Каталог товаров']
      },
      en: {
        copy:'A shopping service that ships goods from China to Turkmenistan and Belarus. Pick an item from the catalog or paste a marketplace link, estimate the cost and track your order.',
        cta:'Visit website', shots:['Baraka artwork', 'Homepage', 'Product catalog']
      }
    },
    tazetech: {
      title:'TÄZETECH', href:'https://t.me/tazetech', stack:'Blender · HTML · FFmpeg',
      ru: {
        copy:'Мой канал о технологиях и ИИ на туркменском языке. В коротких видео показываю, как подключиться к Wi-Fi через NFC, тестирую нейросети и разбираю новости. Сам готовлю сценарии, графику и монтаж.',
        cta:'Открыть Telegram',shots:['Знак канала','Айдентика и обложки','Баннер канала']
      },
      en: {
        copy:'My Turkmen-language channel about tech and AI. In short videos I show how to join Wi-Fi using NFC, try AI tools and cover tech news. I write the scripts, prepare the visuals and edit the videos.',
        cta:'Open Telegram',shots:['Channel icon','Identity and covers','Channel banner']
      }
    }
  };
  let active, shot, cover;
  function showShot(step) {
    const captions = projects[active][document.documentElement.lang].shots;
    shot = (shot + step + captions.length) % captions.length;
    const img = $('#frame img');
    const file = './assets/work/' + active + (shot ? '-' + shot : '') + '.webp';
    img.src = shot === 0 ? cover : (window.embeddedImages?.[file] || file);
    img.alt = captions[shot];
    $('#caption').textContent = '0' + (shot+1) + ' / 03  ·  ' + captions[shot];
    if (!calm.matches) img.animate([{opacity:.5,transform:'scale(1.035)'},{opacity:1,transform:'none'}], {duration:360,easing:'ease-out'});
  }
  function openProject(card) {
    active = card.dataset.project;
    shot = 0;
    cover = card.querySelector('img').src;
    const project = projects[active];
    const content = project[document.documentElement.lang];
    $('#category').textContent = card.querySelector('[data-i]').textContent;
    $('#project-name').textContent = project.title;
    $('#description').textContent = content.copy;
    $('#stack').textContent = project.stack;
    $('#visit').href = project.href;
    $('#visit span').textContent = content.cta;
    showShot(0);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  for (const card of $$('.project')) {
    card.onclick = () => openProject(card);
    card.onpointermove = e => {
      if (calm.matches || e.pointerType !== 'mouse') return;
      const b = card.getBoundingClientRect();
      card.style.setProperty('--rx', (0.5 - (e.clientY-b.y)/b.height) * 9 + 'deg');
      card.style.setProperty('--ry', ((e.clientX-b.x)/b.width - 0.5) * 11 + 'deg');
    };
    card.onpointerleave = () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    };
  }
  $('#previous-shot').onclick = () => showShot(-1);
  $('#next-shot').onclick = () => showShot(1);
  $('#dismiss').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  let swipe;
  $('#frame').addEventListener('touchstart', e => {swipe = e.touches[0].clientX;}, {passive:true});
  $('#frame').addEventListener('touchend', e => {
    const delta = swipe - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) showShot(Math.sign(delta));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      toggleMenu(false); menu.focus();
    }
    if (dialog.open && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      showShot(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  // A rotating cloud of points assembled from the two D contours.
  const canvas = $('#signature');
  const ctx = canvas.getContext('2d');
  const points = [];
  const mark = new Path2D('M0 0H13a16 16 0 0 1 0 32H0zm8 8v16h5a8 8 0 0 0 0-16zM25 0h9a16 16 0 0 1 0 32h-9c2.8-2.2 4.6-4.8 5.8-8H34a8 8 0 0 0 0-16h-3.2A20 20 0 0 0 25 0');
  for (let u=0;u<61;u+=.54) for(let v=0;v<33;v+=.54) {
    const dot = Math.hypot(u-56.5,v-28) < 4.1;
    if (!dot && !ctx.isPointInPath(mark, u, v, 'evenodd')) continue;
    points.push({x:u-28-(v-16)*.21, y:v-16, z:Math.random()*5-2.5,dot});
  }
  let visible=false, pointer=null, spin=0, t=0;
  canvas.onpointermove = e => {pointer = {x:e.offsetX, y:e.offsetY};};
  canvas.onpointerleave = () => {pointer=null;};
  canvas.onclick = () => {spin = 2*Math.PI;};
  function sign() {
    if (!visible) return;
    const w=canvas.clientWidth, h=canvas.clientHeight, d=Math.min(devicePixelRatio,2);
    if (canvas.width !== Math.round(w*d) || canvas.height !== Math.round(h*d)) {
      canvas.width = Math.round(w*d); canvas.height = Math.round(h*d);
    }
    ctx.setTransform(d,0,0,d,0,0);
    ctx.clearRect(0,0,w,h);
    t = calm.matches ? 0 : performance.now()*.001;
    spin = calm.matches ? 0 : spin*.956;
    const yaw = Math.sin(t*.9)*.32 + spin;
    const size = Math.min(w/79,h/52);
    for (const p of points) {
      const z = p.x*Math.sin(yaw) + p.z*Math.cos(yaw);
      const depth = 126/(126+z);
      let x = w/2 + size*depth*(p.x*Math.cos(yaw)-p.z*Math.sin(yaw));
      let y = h/2 + size*depth*(p.y + Math.sin(p.x*.16+t*1.75)*.52 + z*.11);
      if (pointer && !calm.matches) {
        const dx=x-pointer.x, dy=y-pointer.y;
        const strength = Math.exp(-(dx*dx+dy*dy)/(size*size*36));
        x+=dx*strength*1.5; y+=dy*strength*1.5;
      }
      ctx.fillStyle=p.dot?'#ff5e26':'#eeeef6';
      ctx.globalAlpha=.7+.3*Math.sin(.17*p.x+.15*p.y+2*t+p.z);
      const r = .29*size*depth;
      ctx.fillRect(x,y,r,r);
    }
    if (!calm.matches) requestAnimationFrame(sign);
  }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === visible) return;
    visible=e.isIntersecting;
    if (visible) sign();
  }).observe(canvas);
  addEventListener('resize', () => { if (calm.matches) sign(); });
  calm.addEventListener('change', () => { if (!calm.matches) sign(); });
})();
