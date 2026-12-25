import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'

const errors=[]
await mkdir('checks',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
async function visit(path,width,height,mobile=false) {
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
  page.on('pageerror',e=>errors.push(String(e.stack)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  page.on('requestfailed',r=>errors.push('Failed request: '+r.url().slice(0,95)))
  page.setDefaultTimeout(6000)
  if(!path.startsWith('http'))await page.context().setOffline(true)
  await page.goto(path.startsWith('http')?path:pathToFileURL(path).href)
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(920)
  return page
}
async function selected(p,i){
  await p.waitForFunction(i=>document.querySelector('#count').textContent==='0'+i &&
    Math.abs(document.querySelectorAll('.page')[i-1].getBoundingClientRect().top)<2,i)
  await p.waitForTimeout(200)
}
async function shot(p,n){await p.screenshot({path:'checks/'+n+'.jpg',quality:93})}
async function archive(page,id){
  await page.click('#'+id+' .more')
  await page.waitForSelector('dialog[open]')
  const urls={baraka:'barakabiz.com',serra:'serra-drive.epiccacao128.chatgpt.site',tazetech:'t.me'}
  assert.equal(new URL(await page.getAttribute('#visit','href')).hostname,urls[id])
  const images=new Set()
  for(let i=0;i<3;i++){
    await page.locator('#image').evaluate(img=>img.decode())
    images.add(await page.getAttribute('#image','alt'))
    await page.click('#plus')
  }
  assert.equal(images.size,3)
  await page.click('#dismiss')
}
async function cover(page,tag){
  await page.click('#design')
  await page.click('#themes button:nth-child(4)')
  await page.click('#objects button:nth-child(3)')
  await page.fill('#headline','Şu gün AI we IT')
  await shot(page,tag+'-studio')
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('#download')])
  const meta=await sharp(await download.path()).metadata()
  assert.deepEqual([meta.format,meta.width,meta.height],['png',1080,1920])
  await download.saveAs('checks/cover-'+tag+'.png')
  await page.click('#exit')
}

try {
  const p=await visit('Portfolio.html',1440,900)
  await selected(p,1)
  await shot(p,'new-home')
  assert.equal(await p.getAttribute('header .git','href'),'https://github.com/DowletmyratDurdymyradow')
  await p.click('#sound')
  await p.waitForFunction(()=>document.querySelector('audio').currentTime>.1)
  await p.click('#sound')
  await p.click('[data-lang=en]')
  await p.reload();await p.waitForSelector('html[lang="en"]')
  await p.click('[data-lang=tk]')
  await p.reload();await p.waitForSelector('html[lang="tk"]')
  assert.equal(await p.locator('[data-lang=tk]').getAttribute('aria-pressed'),'true')
  assert.equal(await p.textContent('#soundState'),'Ses öçük')
  await p.click('[data-lang=ru]')
  const sensor=await p.locator('#sensor').boundingBox()
  await p.mouse.move(sensor.x+sensor.width*.5,sensor.y+sensor.height*.5)
  await p.mouse.down();await p.waitForTimeout(1630);await shot(p,'new-secret');await p.mouse.up()
  await p.click('#reel')
  await p.waitForFunction(()=>document.querySelector('#scrub').value>0.5)
  await p.click('#pauseReel')
  const t=await p.inputValue('#scrub')
  await p.waitForTimeout(160)
  assert.equal(t,await p.inputValue('#scrub'))
  await p.locator('#scrub').focus();await p.keyboard.press('End')
  await p.waitForSelector('#experience[hidden]',{state:'attached'})
  console.log('Pass: standalone offline, language, contact, sound and reel controls')
  await p.click('.intro .action');await selected(p,2)
  await shot(p,'new-serra')
  await archive(p,'serra')
  await p.click('#drive');await p.waitForTimeout(1100);await shot(p,'new-drive')
  await p.keyboard.down('ArrowLeft');await p.waitForTimeout(380);await p.keyboard.up('ArrowLeft')
  await p.mouse.move(685,550)
  await p.waitForSelector('#result:not([hidden])',{timeout:55000})
  assert.ok(parseInt(await p.textContent('#total'))>0)
  await p.click('#retry')
  assert.equal(await p.textContent('#score'),'0 / 10')
  await p.keyboard.press('Escape')
  console.log('Pass: 10 driving gates, scoring and restart')
  await p.click('#next');await selected(p,3);await shot(p,'new-baraka')
  await archive(p,'baraka')
  await p.click('#route');await p.click('[data-city="1"]');await p.click('#dispatch')
  await p.waitForFunction(()=>document.querySelector('#shipping').textContent.endsWith('100%'),{},{timeout:13000})
  await p.click('[data-city="0"]')
  assert.ok((await p.textContent('#shipping')).includes('Готово'))
  await p.click('#exit')
  await p.keyboard.press('ArrowRight');await selected(p,4)
  await shot(p,'new-taze');await archive(p,'tazetech')
  await cover(p,'desktop')
  await p.click('nav a[href="#about"]');await selected(p,5);await shot(p,'new-about')
  await p.click('#about .more');await selected(p,1)
  await p.close()
  console.log('Pass: galleries, delivery, cover export and navigation')

  const phone=await visit('dist/index.html',390,844,true)
  await phone.tap('[data-lang=tk]')
  await shot(phone,'new-phone')
  await phone.tap('#mobileMenu');await phone.tap('#list a[href="#tazetech"]');await selected(phone,4)
  await phone.tap('#tazetech .more')
  assert.equal(await phone.textContent('#visit span'),'Telegramy aç')
  await phone.tap('#dismiss')
  await cover(phone,'phone')
  await phone.tap('#mobileMenu');await phone.tap('#list a[href="#serra"]');await selected(phone,2)
  await phone.tap('#drive');await phone.tap('#left');await phone.tap('#right')
  assert.match(await phone.textContent('#mode'),/Synag sürüşi/)
  await phone.tap('#exit')
  await phone.tap('#next');await selected(phone,3)
  await phone.tap('#route')
  assert.equal(await phone.textContent('[data-city="0"]'),'Aşgabat')
  assert.equal(await phone.textContent('#dispatch'),'Bukjany iber')
  await phone.tap('#dispatch')
  assert.match(await phone.textContent('#shipping'),/^Ýolda/)
  await phone.close()
  console.log('Pass: touch menu, navigation, steering buttons and PNG 1080x1920')
  const sample=await visit(process.env.PREVIEW_URL||'index.html',1440,900)
  await sample.emulateMedia({reducedMotion:'reduce'})
  for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[600,760],[768,1024],[844,390],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080],[2560,1080]]){
    await sample.setViewportSize({width,height});await sample.waitForTimeout(120)
    const issues=await sample.evaluate(()=>{
      const box=s=>document.querySelector(s).getBoundingClientRect()
      const fail=[]
      if(document.documentElement.scrollWidth>innerWidth)fail.push('overflow')
      if(box('h1').right>innerWidth || box('.ctas').right>innerWidth)fail.push('right')
      if(box('.ctas').bottom>=box('footer').top || box('h1').top<box('header').bottom)fail.push('overlap')
      if(box('#sensor').top<box('h1').bottom&&box('#sensor').left<=box('h1').right)fail.push('sensor')
      return fail
    })
    assert.deepEqual(issues,[],width+'x'+height+' '+issues)
  }
  console.log('Pass: 13 viewport sizes')
  assert.deepEqual(errors,[])
  console.log('No page or resource errors')
}finally{await browser.close()}
