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
  assert.match(file.pathname,/^\/assets\/[\w-]+\.(png|webp|jpg)$/)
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
   assert.deepEqual(size,image.endsWith('pte-hero-coaching.webp')?[1200,569]:[1536,1024])
  }
 }
 assert.equal(charts.size,10)
})
