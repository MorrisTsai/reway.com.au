import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {parse} from 'node-html-parser'

const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8')
const source=JSON.parse(read('pr/grants.json'))
for(const prefix of ['','en/'])test('Compare all occupations and source pages in '+prefix+'190-grants/',async()=>{
 const page=parse(read(prefix+'190-grants/index.html'))
 const ids={},events={}
 function control(){return {value:'',addEventListener(name,fn){events[name]=fn}}}
 const cell=()=>({toggleAttribute(){},replaceChildren(){delete this.link},append(link){this.link=link}})
 const rows=page.querySelectorAll('#visa-matrix tbody tr').map(tr=>({
  cells:tr.querySelectorAll('th,td').map(n=>({...cell(),textContent:n.text}))
 }))
 const foot={cells:Array.from({length:4},cell)}
 ids['visa-matrix']={tBodies:[{rows}],tFoot:{rows:[foot]}}
 ids['visa-term']=control()
 ids['not-listed']={textContent:page.querySelector('#not-listed').text}
 ids['visa-options']={...control(),replaceChildren(...items){this.items=items;this.value=items[0]?.value||''}}
 const language={},location={hash:'#visas-121111'}
 const history={replaceState(state,title,hash){location.hash=hash}}
 ids['compare-visas']={scrollIntoView(){}}
 ids['visa-picker']={hidden:true}
 const document={documentElement:{lang:prefix?'en':'zh-CN'},getElementById(id){
  if(id.startsWith('code-'))return null
  return ids[id]??={}
 },querySelector:s=>s==='a[data-language]'?language:({href:page.querySelector(s).getAttribute('href')}),createElement:()=>({})}
 const check=code=>{
  for(const [i,v] of [189,190,491].entries()){
   const data=v===491?source.regional.grants[code]:source.grants[code]?.[v]
   assert.deepEqual(rows.map(r=>r.cells[i+1].textContent),data?.values??Array(5).fill(ids['not-listed'].textContent))
   assert.equal(foot.cells[i+1].link?.href,data?source.url+'#page='+data.page:undefined)
  }
 }
 for(const [i,a] of page.querySelectorAll('#visa-matrix tfoot a').entries())foot.cells[i+1].link={href:a.getAttribute('href')}
 check('261313')
 await runInNewContext(read('190-grants/compare.js'),{
  window:{addEventListener(k,v){events[k]=v}},location,history,document,Option:function(text,value){this.value=value},fetch:async path=>({ok:true,text:async()=>read(path.slice(1))})
 })
 const select=ids['visa-options']
 assert.equal(select.items.length,481)
 assert.equal(select.value,'121111')
 assert.equal(language.hash,'#visas-121111')
 check('121111')
 for(const option of select.items){
  select.value=option.value
  events.change()
  assert.equal(language.hash,'#visas-'+option.value)
  assert.equal(location.hash,language.hash)
  check(select.value)
 }
 ids['visa-term'].value='no such occupation'
 events.input()
 assert.ok(ids['visa-results'].hidden)
 assert.equal(location.hash,'#compare-visas')
 assert.equal(language.hash,'#compare-visas')
 location.hash='#visas-261313'
 events.hashchange()
 check('261313')
 location.hash='#visas-999999'
 events.hashchange()
 assert.ok(ids['visa-results'].hidden)
 assert.equal(location.hash,'#compare-visas')
 ids['visa-term'].value='２６１３１２'
 events.input()
 assert.equal(select.value,'261312')
 check('261312')
})
