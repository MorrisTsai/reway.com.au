import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {parse} from 'node-html-parser'
const page=path=>parse(readFileSync(new URL('../../'+path+'index.html',import.meta.url),'utf8'))
const modulePath='script[src="/i18n/i18n.js"]'
test('Source pages keep fragments without downloading translation modules',()=>{
 for(const path of ['','visa/','study/','graduate/','contact/','pte/','pte/guide/','faq/','points/','anzsco/','anzsco/511111/','anzsco/511112/','anzsco/241111/','anzsco/261312-vs-261313/']){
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

test('Reading room language links follow public routes and omit private parameters',()=>{
 const js=readFileSync(new URL('../../i18n/i18n.js',import.meta.url),'utf8')
 const sync=js.slice(js.indexOf('// Sync before translation'),js.indexOf('const attributes='))
 for(const path of ['','/en']){
  const target=new URL('https://reway.com.au'+(path?'':'/en')+'/migration/')
  const hooks={},location={pathname:path+'/migration/',hash:'#/find'}
  const window={addEventListener:(name,fn)=>{hooks[name]=fn}}
  const document={...window,querySelectorAll:s=>s==='a[data-language]'?[target]:[]}
  runInNewContext(sync,{window,document,location,language:{path},translated:!!path,URLSearchParams})
  assert.equal(target.hash,'#/find')
  for(const [hash,expected] of [
   ['#/book/migration-act','#/book/migration-act'],
   ['#/read/migration-act/sec-5?sub=(1)&q=private','#/read/migration-act/sec-5?sub=%281%29'],
   ['#/ask?question=private','#/ask'],['#access_token=private',''],['#/library','#/library'],['','']
  ]){
   location.hash=hash
   hooks.hashchange()
   assert.equal(target.hash,expected)
   hooks.click({target:{closest:()=>target}})
   assert.equal(target.hash,expected)
  }
 }
})

test('Consultation links carry only the selected public topic across languages',()=>{
 const js=readFileSync(new URL('../../script.js',import.meta.url),'utf8')
 const setup=js.slice(js.indexOf('function syncContactTopic'),js.indexOf('  contactForm.addEventListener("submit"'))+'\n}'
 for(const prefix of ['','en/']){
  const doc=page(prefix)
  const options=doc.querySelectorAll('select[name=service] option').map(o=>({dataset:{topic:o.getAttribute('data-topic')},value:o.getAttribute('value')??o.text}))
  const peer=new URL(doc.querySelector('a[data-language]').getAttribute('href'),'https://reway.com.au')
  const hooks={}
  const window={addEventListener:(name,fn)=>{hooks[name]=fn}}
  const service={options,...window,value:'',get selectedOptions(){return options.filter(o=>o.value===this.value)}}
  const document={querySelectorAll:()=>[peer]}
  const location={hash:'#contact',pathname:'/',search:'?service=pte&unrelated=discard'}
  runInNewContext(setup,{contactForm:{elements:{service}},window,document,location,URLSearchParams})
  assert.equal(service.value,'PTE 一对一培训')
  assert.equal(peer.search,'?service=pte')
  service.value='移民规划咨询'
  hooks.change()
  assert.equal(peer.search,'?service=migration')
  for(const path of ['faq/','points/']){
   assert.ok(page(prefix+path).querySelector('main a[href="/'+prefix+'contact/?service=migration"]'))
  }
  location.hash='#visa'
  hooks.hashchange()
  assert.equal(peer.search,'')
  // The contact page needs no fragment.
  location.pathname='/'+prefix+'contact/'
  location.hash=''
  hooks.hashchange()
  assert.equal(peer.search,'?service=migration')
 }
})
