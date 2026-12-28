import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {parse} from 'node-html-parser'
const page=path=>parse(readFileSync(new URL('../../'+path+'index.html',import.meta.url),'utf8'))
const modulePath='script[src="/i18n/i18n.js"]'
test('Source pages keep fragments without downloading translation modules',()=>{
 for(const path of ['','pte/','pte/guide/','faq/','points/','anzsco/','anzsco/511111/','anzsco/511112/','anzsco/241111/','anzsco/261312-vs-261313/']){
  const doc=page(path)
  assert.ok(!doc.querySelector(modulePath))
  assert.ok(page('en/'+path).querySelector(modulePath))
  const target=new URL(doc.querySelector('a[data-language]').getAttribute('href'),'https://reway.com.au')
  const hooks={},location={hash:'#first'}
  const window={addEventListener:(name,fn)=>{hooks[name]=fn}}
  const document={...window,querySelectorAll:s=>s==='a[data-language]'?[target]:[]}
  const handler=doc.querySelectorAll('script').find(n=>n.rawText.includes('a[data-language]'))
  runInNewContext(handler.rawText,{document,window,location})
  hooks.DOMContentLoaded()
  assert.equal(target.href,'https://reway.com.au/en/'+path+'#first')
  location.hash='#second'
  hooks.hashchange()
  assert.equal(target.hash,'#second')
  location.hash=''
  hooks.click({target:{closest:()=>target}})
  assert.equal(target.hash,'')
 }
 for(const path of ['pr/','migration/'])assert.ok(page(path).querySelector(modulePath))
})
