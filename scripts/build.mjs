import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {extname} from 'node:path'
import {build} from 'esbuild'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const config={entryPoints:['src/main.js'],bundle:true,write:false,target:'es2022',minify:true,loader:{'.svg':'dataurl','.webp':'dataurl'},legalComments:'none'}
const modules=await build(config)
let code=modules.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
for (const name of ['three','world-atlas']){
  code+='\n/* '+name+'\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')+' */\n'
}
await writeFile('bundle.js',code)
const files=['index.html','bundle.js','style.css','assets/dd.svg','assets/cinema/visor.webp','assets/cinema/transit.mp3']
const assets={},photos={}
for (const dir of ['assets/work','assets/fonts']){
  for (const file of await readdir(dir)) files.push(dir+'/'+file)
}
let html=await readFile('index.html','utf8')
let css=await readFile('style.css','utf8')
const mime={'.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2'}
html=html.replace(/^  <link rel="preload".*$/gm,'')
for (const file of files){
  const dest='dist/'+file
  await mkdir(dest.slice(0,dest.lastIndexOf('/')),{recursive:true})
  await copyFile(file,dest)
  if (file.endsWith('.txt'))css+='\n/*'+await readFile(file,'utf8')+'*/'
  const type=mime[extname(file)]
  if(!type)continue
  const url='data:'+type+';base64,'+(await readFile(file)).toString('base64')
  if(file.startsWith('assets/work/'))photos['./'+file]=url
  css=css.replaceAll('url('+file+')','url('+url+')')
  html=html.replaceAll('"./'+file+'"','"'+url+'"')
}
html=html.replace('  <link rel="stylesheet" href="./style.css">',()=>'<style>'+css+'</style>')
html=html.replace('  <script defer src="./bundle.js"></script>','')
html=html.replace('</body>',()=>'<script>window.pictures='+JSON.stringify(photos)+';'+code+'</script></body>')
await writeFile('Portfolio.html',html)
console.log('Built dist/ and Portfolio.html ('+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB)')
