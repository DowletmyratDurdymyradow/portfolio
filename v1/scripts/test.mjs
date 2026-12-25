import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

await mkdir('checks',{recursive:true});
const browser = await chromium.launch({channel:'chrome'});
const errors = [];
const work = ['serra','baraka','tazetech'];
const log = s => console.log('✓',s);
async function load(file,width,height,options={}) {
  const page=await browser.newPage({viewport:{width,height},...options});
  page.setDefaultTimeout(6000);
  page.on('pageerror',error=>errors.push(String(error)));
  page.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text());});
  page.on('requestfailed',req=>errors.push('Failed '+req.url().slice(0,120)));
  if(!file.startsWith('http')) await page.context().setOffline(true);
  await page.goto(file.startsWith('http')?file:pathToFileURL(file).href);
  await page.evaluate(()=>document.fonts.ready);
  return page;
}

async function gallery(page) {
  const domains=['serra-drive.epiccacao128.chatgpt.site','barakabiz.com','t.me'];
  for(const [index,id] of work.entries()) {
    await page.locator('[data-project="'+id+'"]').click();
    await page.waitForSelector('dialog[open]');
    assert.equal(new URL(await page.locator('#visit').getAttribute('href')).hostname,domains[index]);
    for(let i=0;i<3;i++) {
      await page.locator('#frame img').evaluate(el=>el.decode());
      assert.equal(await page.locator('#frame img').evaluate(el=>el.clientHeight<=el.parentNode.clientHeight+1),true);
      assert.ok((await page.locator('#caption').textContent()).startsWith('0'+(i+1)));
      if(i===0 && id==='tazetech') await page.screenshot({path:'checks/dialog-'+page.viewportSize().width+'.png'});
      await page.keyboard.press('ArrowRight');
    }
    await page.click('#previous-shot');
    assert.match(await page.locator('#caption').textContent(),/^03/);
    await page.click('#next-shot');
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog',{state:'hidden'});
  }
  log('9 images and project destinations at '+page.viewportSize().width+'px');
}
async function collectAll(page,touch) {
  // Follow the middle of each star's orbit. No access to the simulation state.
  const rounds=[
    [[.18,.33],[.4,.22],[.78,.36],[.66,.71],[.27,.65]],
    [[.15,.56],[.27,.23],[.68,.28],[.85,.63],[.46,.73]],
    [[.16,.27],[.36,.64],[.6,.23],[.86,.5],[.68,.73]]
  ];
  const {width,height}=page.viewportSize();
  for (const [r,route] of rounds.entries()) {
    await page.waitForFunction(num=>document.querySelector('#sector').textContent.startsWith('0'+num),r+1);
    for(const [x,y] of route) {
      if(touch) await page.touchscreen.tap(x*width,y*height);
      else await page.mouse.move(x*width,y*height);
      await page.waitForTimeout(560);
    }
    await page.waitForFunction(num=>parseInt(document.querySelector('#score').textContent)>=num,(r+1)*5);
  }
  await page.waitForSelector('.success:not([hidden])');
  assert.equal(await page.locator('#score').textContent(),'15 / 15');
  await page.screenshot({path:'checks/won-'+width+'.png'});
  log((touch?'Touch':'Mouse')+' flight complete');
}

try {
  const page=await load('Portfolio.html',1440,900);
  await page.waitForTimeout(1450);
  await page.screenshot({path:'checks/desktop.png'});
  assert.equal(await page.locator('.actions .social').getAttribute('href'),'https://github.com/DowletmyratDurdymyradow');
  await page.click('[data-lang="en"]');
  assert.equal(await page.locator('#fly').textContent(),'Flight mode');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  await page.click('#next');
  assert.equal(await page.locator('#place').textContent(),'Rings of Saturn');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#place').textContent(),'Nebula');
  await page.keyboard.press('ArrowRight');
  await page.click('[data-lang="ru"]');
  await page.waitForTimeout(1200);
  const actor=page.locator('#pilot');
  const b=await actor.boundingBox();
  await page.mouse.move(b.x+b.width*.35,b.y+b.height*.3);
  await page.mouse.down();
  await page.mouse.move(b.x-110,b.y+150,{steps:7});
  await page.waitForTimeout(260);
  assert.ok((await actor.boundingBox()).x<b.x-110,'Pilot should follow drag');
  await page.mouse.up();
  log('Language persistence, scenes, pointer drag');
  await page.click('#fly');
  await page.waitForTimeout(600);
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(420);
  await page.keyboard.up('ArrowLeft');
  assert.ok((await actor.boundingBox()).x < 540);
  await collectAll(page,false);
  await page.click('#again');
  assert.equal(await page.locator('#score').textContent(),'0 / 15');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.flight-ui').isVisible(),false);
  await page.click('.copy .primary');
  await page.waitForTimeout(950);
  assert.equal(await page.locator('nav a[aria-current]').getAttribute('href'),'#projects');
  await page.screenshot({path:'checks/projects.png'});
  await gallery(page);
  await page.click('nav a[href="#about"]');
  await page.waitForTimeout(950);
  assert.equal(await page.locator('nav a[aria-current]').getAttribute('href'),'#about');
  await page.close();

  const phone=await load('dist/index.html',390,844,{hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  await phone.waitForTimeout(400);
  await phone.screenshot({path:'checks/phone.png'});
  await phone.tap('#fly');
  await collectAll(phone,true);
  await phone.tap('#landing');
  await phone.waitForFunction(()=>location.hash==='#projects'&&scrollY>350);
  await gallery(phone);
  await phone.tap('#menu');
  await phone.tap('nav a[href="#home"]');
  await phone.waitForFunction(()=>scrollY===0);
  await phone.tap('#prev');
  assert.equal(await phone.locator('#number').textContent(),'03');
  await phone.tap('[data-lang="en"]');
  await phone.screenshot({path:'checks/phone-en.png'});
  await phone.close();

  const sample=await load(process.env.PREVIEW_URL || 'index.html',1366,768,{reducedMotion:'reduce'});
  for (const [width,height] of [[320,568],[360,640],[375,667],[390,844],[430,932],[667,375],[768,1024],[820,880],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1080]]) {
    await sample.setViewportSize({width,height});
    await sample.waitForTimeout(130);
    const metrics=await sample.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect();
      const pieces=['h1','.copy p','.copy .calls','.dock','#pilot img','nav','.brand','#menu'];
      const inside=pieces.every(s=>rect(s).left>=-1 && rect(s).right<=innerWidth+1);
      return {inside,overflow:document.documentElement.scrollWidth>innerWidth,
        collision:rect('#pilot img').left<rect('h1').right && rect('#pilot img').top<rect('h1').bottom,
        access:rect('.calls').bottom<innerHeight && rect('.calls').top>rect('header').bottom};
    });
    assert.deepEqual(metrics,{inside:true,overflow:false,collision:false,access:true},width+'x'+height+' '+JSON.stringify(metrics));
  }
  log('13 screen sizes');
  assert.deepEqual(errors,[]);
  log('No JavaScript or resource errors');
} finally {
  await browser.close();
}
