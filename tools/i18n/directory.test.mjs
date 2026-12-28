import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {parse} from 'node-html-parser'

const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8')
for(const prefix of ['','en/'])test('Directory titles and aliases in /'+prefix+'anzsco/',()=>{
  const html=parse(read(prefix+'anzsco/index.html'))
  const children=html.querySelectorAll('#occupation-list li').map(el=>({
    textContent:el.text,dataset:{alias:el.getAttribute('data-alias')},
    querySelector(){return {textContent:el.querySelector('span').text,append:node=>{this.hint=node}}},
    querySelectorAll:s=>el.querySelectorAll(s)
  }))
  const events={},filter={value:'',addEventListener(k,v){events[k]=v}}
  const nodes={'#occupation-filter':filter,'#occupation-list':{children},'#occupation-count':{}}
  const document={querySelector:k=>nodes[k],createElement:()=>({})}
  runInNewContext(read('anzsco/directory.js'),{document,window:{addEventListener(k,v){events[k]=v}}})
  events.pageshow()
  for(const [term,code] of [['幼师','241111'],['幼師','241111'],['幼稚園老師','241111'],['学前教师','241111'],['幼儿园老师','241111'],['项目管理员','511112'],['專案協調員','511112'],['Project Coordinator','511112'],
    ['合約管理員','511111'],['contract officer','511111'],['Software Architect','261313'],['261312','261312']]){
    filter.value=term
    events.input()
    const row=children.find(r=>r.textContent.includes(code))
    assert.equal(row.hidden,false,term)
    if(!row.textContent.toLowerCase().includes(term.toLowerCase()))assert.ok(row.hint.textContent.toLowerCase().includes(term.toLowerCase()))
  }
  filter.value='２６１３１３'
  events.input()
  assert.equal(children.filter(r=>!r.hidden).length,1)
  assert.ok(children.find(r=>!r.hidden).textContent.includes('261313'))
  filter.value='no-such-job-000000'
  events.input()
  assert.ok(children.every(row=>row.hidden))
  filter.value=''
  events.input()
  assert.ok(children.every(row=>!row.hidden&&!row.hint?.textContent))
})

for(const prefix of ['','en/'])test('Direct grant links by code and classification year in /'+prefix+'anzsco/',()=>{
  const directory=parse(read(prefix+'anzsco/index.html'))
  const report=parse(read(prefix+'190-grants/index.html'))
  const targets=new Map(report.querySelectorAll('tr[data-alias]').map(row=>[row.id.slice(-6),row]))
  assert.equal(targets.size,481)
  const linked=new Set()
  for(const item of directory.querySelectorAll('#occupation-list li')){
    const expected=[]
    for(const link of item.querySelectorAll('a')){
      const href=link.getAttribute('href')
      if(!href.includes('/pr/#find/'))continue
      const code=href.slice(-6)
      const row=targets.get(code)
      if(!row)continue
      expected.push('/'+prefix+'190-grants/#'+row.id)
      linked.add(code)
      const terms=new Set(row.getAttribute('data-alias').split('|'))
      for(const label of item.getAttribute('data-alias').split('|'))assert.ok(terms.has(label),code+' '+label)
    }
    const actual=item.querySelectorAll('a').map(a=>a.getAttribute('href')).filter(h=>h.includes('/190-grants/#'))
    assert.deepEqual(actual,expected)
  }
  assert.equal(linked.size,targets.size)
})

for(const prefix of ['','en/'])test('Each current grant link resolves to the correct code in /'+prefix+'anzsco/',()=>{
  const directory=parse(read(prefix+'anzsco/index.html'))
  for(const [visa,count] of [[189,167],[190,329],[491,346]]){
    const path=prefix+visa+'-grants/2025-26/'
    const report=parse(read(path+'index.html'))
    const codes=new Set(report.querySelectorAll('tr[data-alias]').map(row=>row.id.slice(-6)))
    assert.equal(codes.size,count)
    const linked=new Set()
    for(const item of directory.querySelectorAll('#occupation-list li')){
      const links=item.querySelectorAll('a').map(a=>a.getAttribute('href'))
      const expected=links.filter(h=>h.includes('/pr/#find/')).map(h=>h.slice(-6)).filter(code=>codes.has(code))
      assert.deepEqual(links.filter(h=>h.startsWith('/'+path)),expected.map(code=>'/'+path+'#code-'+code))
      for(const code of expected)linked.add(code)
    }
    assert.deepEqual(linked,codes)
  }
})

for(const prefix of ['','en/'])test('Guide links on home, directory and grant rows in /'+prefix,()=>{
  const destinations=['511111','511112','261312-vs-261313','241111'].map(slug=>'/'+prefix+'anzsco/'+slug+'/')
  const href=a=>a.getAttribute('href')
  const home=parse(read(prefix+'index.html'))
  assert.deepEqual(home.querySelectorAll('#occupation-guides a').map(href).sort(),destinations.slice().sort())
  const directory=parse(read(prefix+'anzsco/index.html'))
  const rows=directory.querySelectorAll('#occupation-list li')
  const guides=[['511111',0],['511112',1],['261312',2],['261313',2],['241111',3]]
  for(const [code,i] of guides){
    const matches=rows.filter(row=>row.querySelector('a[href="/'+prefix+'pr/#find/'+code+'"]'))
    assert.equal(matches.length,1)
    assert.equal(href(matches[0].querySelector('span a')),destinations[i])
  }
  for(const [path,fragment] of [['190-grants/',''],['189-grants/2025-26/','#grants-2025-26'],['190-grants/2025-26/','#lodgements-2025-26'],['491-grants/2025-26/','#lodgements-2025-26']]){
    const report=parse(read(prefix+path+'index.html'))
    for(const [code,i] of guides){
      if(path.startsWith('189')&&i<2)continue
      const row=report.querySelector('#code-'+code)
      assert.equal(href(row.querySelector('th a')),'#code-'+code)
      assert.equal(href(row.querySelector('th small a')),destinations[i]+(code==='241111'&&fragment?'#grants-2025-26':fragment))
    }
  }
})
