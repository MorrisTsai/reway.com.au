import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {parse} from 'node-html-parser'
import {previewPath} from './preview.mjs'

const read=path=>fs.readFileSync(new URL('../..'+path,import.meta.url))
const urls=[...read('/sitemap.xml').toString().matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]))
test('One localized preview per public page, linked to current chart data',()=>{
 const charts=new Set()
 for(const {pathname,origin} of urls){
  const html=parse(read(pathname+'index.html').toString())
  const meta=key=>{
   const nodes=html.querySelectorAll('meta['+(key.startsWith('og:')?'property':'name')+'="'+key+'"]')
   assert.equal(nodes.length,1,pathname+' '+key)
   return nodes[0].getAttribute('content')
  }
  const image=meta('og:image'),alt=meta('og:image:alt')
  assert.equal(meta('twitter:card'),'summary_large_image')
  assert.equal(meta('twitter:image'),image)
  assert.equal(meta('twitter:image:alt'),alt)
  assert.ok(alt.length>5)
  assert.equal(/[\u4e00-\u9fff]/.test(alt),!pathname.startsWith('/en/'))
  const file=new URL(image)
  assert.equal(file.origin,origin)
  assert.match(file.pathname,/^\/assets\/(paper\/)?[\w-]+\.(png|webp|jpg)$/)
  const data=read(file.pathname)
  assert.ok(data.length>1000&&data.length<5000000)
  const size=['width','height'].map(key=>Number(meta('og:image:'+key)))
  const chart=html.querySelector('img.grant-chart,img.points-chart')
  if(chart){
   const src=chart.getAttribute('src')
   assert.equal(file.pathname,previewPath(src,read(src).toString()))
   assert.equal(meta('og:image:type'),'image/png')
   assert.equal(data.toString('ascii',1,4),'PNG')
   assert.deepEqual(size,[data.readUInt32BE(16),data.readUInt32BE(20)])
   assert.equal(size[0],1200)
   charts.add(image)
  }else{
   assert.equal(meta('og:image:type'),image.endsWith('.jpg')?'image/jpeg':'image/webp')
   assert.deepEqual(size,[1200,600])
  }
 }
 assert.equal(charts.size,12)
})

test('Sitemap lists visible editorial images and primary images match their source',()=>{
 const xml=read('/sitemap.xml').toString()
 assert.ok(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'))
 const entries=[...xml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/gs)]
 assert.equal(entries.length,urls.length)
 for(const [,url,entry] of entries){
  const {origin,pathname}=new URL(url)
  const html=parse(read(pathname+'index.html').toString())
  const editorial=html.querySelectorAll('main img').filter(img=>img.getAttribute('alt')?.trim())
  const expected=editorial.map(img=>new URL(img.getAttribute('src'),url).href).filter(h=>!h.includes('wechat-qr'))
  const listed=[...entry.matchAll(/<image:image><image:loc>([^<]+)<\/image:loc><\/image:image>/g)].map(m=>m[1])
  assert.deepEqual(listed,expected,pathname)
  const page=JSON.parse(html.querySelector('script[type="application/ld+json"]').rawText)['@graph'].find(n=>n['@id']===url+'#page')
  const primary=page.primaryImageOfPage
  if(!listed.length){assert.equal(primary,undefined);continue}
  assert.equal(primary.contentUrl,listed[0])
  assert.equal(primary['@type'],'ImageObject')
  const image=editorial[0]
  for(const dim of ['width','height'])assert.equal(primary[dim],Number(image.getAttribute(dim)))
  if(primary.contentUrl.endsWith('.svg')){
   assert.equal(primary.encodingFormat,'image/svg+xml')
   const link=html.querySelector('main a[download]')
   assert.equal(origin+link.getAttribute('href'),primary.thumbnailUrl)
   assert.equal(primary.thumbnailUrl,html.querySelector('meta[property="og:image"]').getAttribute('content'))
   assert.equal(link.text,pathname.startsWith('/en/')?'Download chart (PNG)':'下载图表（PNG）')
  }
 }
})
