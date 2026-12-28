import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {parse} from 'node-html-parser'

const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8')
const source=JSON.parse(read('pr/grants.json'))
for(const prefix of ['','en/'])test('Compare all occupations and source pages in '+prefix+'190-grants/',async()=>{
 const page=parse(read(prefix+'190-grants/index.html'))
 const bp=JSON.parse(read('tools/i18n/bp0068-2025.json'))
 const groups=page.querySelectorAll('#outcome-check tbody')
 assert.equal(groups.length,4)
 assert.deepEqual(page.querySelectorAll('#outcome-check thead th').slice(1).map(n=>Number(n.text)),bp.subclasses)
 const checkedCodes=new Set()
 for(const body of groups){
  const [title,grants,outcomes]=body.querySelectorAll('tr')
  const code=title.text.slice(0,6)
  checkedCodes.add(code)
  assert.equal(title.querySelector('a').getAttribute('href'),'#code-'+code)
  const entries=bp.subclasses.map(visa=>visa===491?source.regional.grants[code]:source.grants[code][visa])
  assert.deepEqual(grants.querySelectorAll('td').map(n=>n.text),entries.map(e=>e.values.at(-1)))
  assert.deepEqual(grants.querySelectorAll('a').map(n=>n.getAttribute('href')),entries.map(e=>source.url+'#page='+e.page))
  assert.deepEqual(outcomes.querySelectorAll('td').map(n=>Number(n.text)),bp.primaryOutcomes[code])
 }
 assert.deepEqual([...checkedCodes].sort(),Object.keys(bp.primaryOutcomes).sort())
 const chef=page.querySelector('#chef')
 const chefRows=[source.grants['351311'][189],source.grants['351311'][190],source.regional.grants['351311']]
 assert.deepEqual(chef.querySelectorAll('a').map(a=>a.getAttribute('href')),[...chefRows.map(r=>source.url+'#page='+r.page),'#code-351311','#other-351311'])
 const numbers=chef.querySelector('p').text.match(/[0-9]+/g)
 assert.deepEqual(numbers.sort(),['25','10','00483','2024','25','351311','189','190','491',...chefRows.map(r=>r.values.at(-1))].sort())
 assert.ok(page.querySelector('#compare-visas p').text.includes(source.release))
 const example=page.querySelector('#painter')
 const painter=source.grants['332211'][190]
 assert.deepEqual(painter.values,['<5','<5','95','83','116'])
 assert.deepEqual(example.querySelector('p').text.match(/[0-9]+/g).sort(),['25','10','00483',String(painter.page),'332211','190',...source.years.flatMap(year=>year.split('–')),'5',...painter.values.slice(2)].sort())
 assert.deepEqual(example.querySelectorAll('a').map(a=>a.getAttribute('href')),[source.url+'#page='+painter.page,'#code-332211','/'+prefix+'190-grants/2025-26/#code-332211'])
 const ids={},events={}
 const aliases=new Map(page.querySelectorAll('tr[data-alias]').map(row=>[row.id,{dataset:{alias:row.getAttribute('data-alias')}}]))
 assert.equal(aliases.size,481)
 const extra=page.querySelectorAll('#compare-visas div[aria-labelledby="other-caption"] tbody tr')
 assert.equal(extra.length,100)
 const extraCodes=new Set(extra.map(row=>row.querySelector('th').text.slice(0,6)))
 assert.equal(extraCodes.size,95)
 const title=page.querySelector('#compare-visas details summary').text
 assert.deepEqual(title.match(/[0-9]+/g).filter(n=>!['189','190','491'].includes(n)),[String(extraCodes.size)])
 const seen=new Set()
 for(const tr of extra){
  const [code,visa]=tr.querySelector('th').text.match(/[0-9]+/g)
  assert.ok(!source.grants[code]?.[190])
  assert.ok(aliases.has('other-'+code))
  const key=code+'-'+visa
  assert.ok(!seen.has(key))
  seen.add(key)
  const data=visa==='491'?source.regional.grants[code]:source.grants[code][visa]
  assert.deepEqual(tr.querySelectorAll('td').slice(0,5).map(n=>n.text),data.values)
  assert.equal(tr.querySelector('a').getAttribute('href'),source.url+'#page='+data.page)
 }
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
  if(/^(code|other)-/.test(id))return aliases.get(id)??null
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
 for(const term of ['水产养殖户','水產養殖戶','Oyster Farmer']){
  ids['visa-term'].value=term
  events.input()
  assert.equal(select.value,'121111')
  check('121111')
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
