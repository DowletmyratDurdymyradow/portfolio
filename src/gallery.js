export const projects = {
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
      },
      tk: {
        copy:'Ulag sürmegi halaýanlar üçin oýun. Ulagy saýla-da, dag ýollaryndan sür ýa-da gijeki şäheri aýlan. Howanyň we ýagtylygyň üýtgeýşini synlamak üçin awtopiloty aç.',
        cta:'Brauzerde oýna', shots:['Maýaga barýan ýol','Gijeki ýagyş','Sedanyň görnüşi']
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
      },
      tk: {
        copy:'Hytaýdan Türkmenistana we Belarusa haryt sargyt etmek we eltip bermek hyzmaty. Katalogdan haryt saýla ýa-da Hytaýyň söwda saýtyndaky salgyny giriz, bahasyny hasapla we sargydyňy yzarla.',
        cta:'Saýty aç', shots:['Barakanyň şekili','Baş sahypa','Harytlaryň katalogy']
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
      },
      tk: {
        copy:'Tehnologiýalar we emeli aň barada türkmençe kanalym. Gysga wideolarda NFC arkaly Wi-Fi-a birikmegi görkezýärin, emeli aň gurallaryny synap görýärin we tehnologiýa habarlaryny düşündirýärin. Ssenarileri, grafikany we montažy özüm taýýarlaýaryn.',
        cta:'Telegramy aç', shots:['Kanalyň nyşany','Stil we sahaplar','Kanalyň banneri']
      }
    }
  };

export function gallery($,s){
  const dialog=$('#details')
  let active,shot
  function display(offset){
    shot=(shot+offset+3)%3
    const file='./assets/work/'+active+(shot?'-'+shot:'')+'.webp'
    const title=projects[active][s.lang].shots[shot]
    $('#caption').textContent='0'+(shot+1)+' / 03 · '+title
    const img=$('#image')
    img.src=window.pictures?.[file]||file;img.alt=title
    if(!s.calm)img.animate([{opacity:.32},{opacity:1}],{duration:380})
  }
  for(const btn of document.querySelectorAll('.page button.more')){
    btn.onclick=()=>{
      active=btn.closest('.page').id
      const p=projects[active]
      $('#stack').textContent=p.stack
      $('#name').textContent=p.title
      $('#description').textContent=p[s.lang].copy
      $('#visit').href=p.href
      $('#visit span').textContent=p[s.lang].cta
      shot=active==='tazetech'?1:0
      display(0);dialog.showModal()
      dialog.scrollTop=0
    }
  }
  $('#less').onclick=()=>display(-1)
  $('#plus').onclick=()=>display(1)
  $('#dismiss').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.onkeydown=e=>{if(e.key==='ArrowRight')display(1);if(e.key==='ArrowLeft')display(-1)}
  let start=0
  dialog.ontouchstart=e=>{start=e.touches[0].clientX}
  dialog.ontouchend=e=>{let d=e.changedTouches[0].clientX-start;if(Math.abs(d)>49)display(-Math.sign(d))}
}
