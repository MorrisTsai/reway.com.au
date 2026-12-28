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
    querySelector(){return {append:node=>{this.hint=node}}}
  }))
  const events={},filter={value:'',addEventListener(k,v){events[k]=v}}
  const nodes={'#occupation-filter':filter,'#occupation-list':{children},'#occupation-count':{}}
  const document={querySelector:k=>nodes[k],createElement:()=>({})}
  runInNewContext(read('anzsco/directory.js'),{document,window:{addEventListener(k,v){events[k]=v}}})
  events.pageshow()
  for(const [term,code] of [['项目管理员','511112'],['專案協調員','511112'],['Project Coordinator','511112'],
    ['合約管理員','511111'],['contract officer','511111'],['Software Architect','261313'],['261312','261312']]){
    filter.value=term
    events.input()
    const row=children.find(r=>r.textContent.includes(code))
    assert.equal(row.hidden,false,term)
    if(!row.textContent.toLowerCase().includes(term.toLowerCase()))assert.ok(row.hint.textContent.toLowerCase().includes(term.toLowerCase()))
  }
  filter.value='no-such-job-000000'
  events.input()
  assert.ok(children.every(row=>row.hidden))
  filter.value=''
  events.input()
  assert.ok(children.every(row=>!row.hidden&&!row.hint?.textContent))
})
