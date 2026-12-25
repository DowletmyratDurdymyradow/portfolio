import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname } from 'node:path';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const mime = {'.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const images = {};
const assets = {};
const files = ['index.html','style.css','portfolio.js','orbit.js','assets/dd.svg'];
for (const group of ['scene','work','fonts']) {
  for (const file of await readdir('assets/'+group)) {
    if (/\.(webp|woff2|txt)$/.test(file)) files.push('assets/'+group+'/'+file);
  }
}
for (const file of files) {
  const dest = 'dist/'+file;
  await mkdir(dest.slice(0,dest.lastIndexOf('/')), {recursive:true});
  await copyFile(file,dest);
  const type = mime[extname(file)];
  if (!type) continue;
  const data = 'data:'+type+';base64,'+(await readFile(file)).toString('base64');
  if(/^assets\/work\/.+-\d+\.webp$/.test(file)) images['./'+file] = data;
  assets[file] = data;
}

// The portable edition keeps all artwork, gallery shots, fonts and scripts in a single file.
let page = await readFile('index.html','utf8');
let css = await readFile('style.css','utf8');
const license = await readFile('assets/fonts/onest-LICENSE.txt','utf8');
page=page.replace(/^  <link rel="preload".*\n/gm,'');
for(const [file,url] of Object.entries(assets)) {
  css=css.replaceAll('url('+file+')','url('+url+')');
  page=page.replaceAll('"./'+file+'"','"'+url+'"');
}
page=page.replace('  <link rel="stylesheet" href="./style.css">',()=>'<style>\n/* '+license+' */\n'+css+'\n</style>');
let scripts='window.embeddedImages='+JSON.stringify(images)+';\n';
for(const file of ['portfolio.js','orbit.js']) {
  const tag='  <script src="./'+file+'" defer></script>';
  if(!page.includes(tag)) throw new Error('Missing script tag for '+file);
  page=page.replace(tag,'');
  scripts+=await readFile(file,'utf8')+'\n';
}
page=page.replace('</body>',()=>'<script>\n'+scripts+'</script>\n</body>');
await writeFile('Portfolio.html',page);
console.log('dist/ and Portfolio.html ready ('+(Buffer.byteLength(page)/1e6).toFixed(2)+' MB standalone)');
