// Sample world-atlas to an equal-area latitude grid of land dots.
import {feature} from 'topojson-client'
import {readFileSync,writeFileSync} from 'node:fs'
import sharp from 'sharp'
const land=JSON.parse(readFileSync('node_modules/world-atlas/land-50m.json'))
const polygons=feature(land,land.objects.land).features[0].geometry.coordinates
const p=polygons.map(poly=>'<path d="'+poly.map(ring=>'M'+ring.map(([x,y])=>[(x+180)*4,(90-y)*4].join(',')).join(' ')+'Z').join(' ')+'"/>').join('')
const mask=await sharp(Buffer.from('<svg width="1440" height="720">'+p+'</svg>')).ensureAlpha().extractChannel(3).raw().toBuffer()
const packed=[]
for (let i=0;i<233;i++) {
  const lat=(i+.5)*180/233-90
  const n=Math.round(Math.cos(lat*Math.PI/180)*466)
  for (let j=0;j<n;j++) {
    const lng=(j+.5)*360/n-180
    if(mask[Math.floor((90-lat)*4)*1440+Math.floor((lng+180)*4)]>110) packed.push((i<<9)+j)
  }
}
writeFileSync('src/land.js',"export default '"+Buffer.from(new Uint32Array(packed).buffer).toString('base64')+"'\n")
console.log(packed.length)
