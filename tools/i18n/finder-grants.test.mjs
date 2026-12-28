import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {parse} from 'node-html-parser'
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8')
const occupations=JSON.parse(read('pr/catalog.json')).occupations
const finder=read('pr/finder.js')
for(const prefix of ['','en/'])test('FY26 finder filters and row links in /'+prefix+'pr/',()=>{
 const page=parse(read(prefix+'pr/index.html'))
 const links=page.querySelectorAll('#grant-reports a')
 assert.equal(links.length,3)
 const targets=new Map()
 for(const visa of ['189','190','491']){
  const path='/'+prefix+visa+'-grants/2025-26/'
  const codes=parse(read(path.slice(1)+'index.html')).querySelectorAll('tr[data-alias]').map(r=>r.id.slice(-6))
  targets.set(visa,new Set(codes))
  const link=links.find(a=>a.getAttribute('data-report')===visa)
  assert.equal(link.getAttribute('href'),path)
  assert.deepEqual(link.getAttribute('data-codes').split(' '),codes)
 }
 const context={
  document:{querySelectorAll:s=>page.querySelectorAll(s).map(a=>({
   dataset:{report:a.getAttribute('data-report'),codes:a.getAttribute('data-codes')},
   getAttribute:key=>a.getAttribute(key),textContent:a.text
  }))},
  $:s=>({textContent:page.querySelector(s).text}),
  el:(parent,tag,text)=>{const node={tag,text};parent.push(node);return tag==='div'?parent:node}
 }
 runInNewContext(finder.slice(finder.indexOf('const reports=Array.from'),finder.indexOf('function grantTable(')),context)
 for(const row of [...occupations,{codes:{2013:'261313'},conflict:true}]){
  const codes=row.conflict?[]:[...new Set(Object.values(row.codes))]
  const actual=[],expected=[]
  context.reportLinks(actual,row)
  for(const [visa,set] of targets){
   assert.equal(context.matchesHistory(row,'fy26-'+visa),codes.some(c=>set.has(c)))
   for(const c of codes)if(set.has(c))expected.push('/'+prefix+visa+'-grants/2025-26/#code-'+c)
  }
  assert.deepEqual(actual.filter(x=>x.tag==='a').map(x=>x.href).sort(),expected.sort())
 }
})
