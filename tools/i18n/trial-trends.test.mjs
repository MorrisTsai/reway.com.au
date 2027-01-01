import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {parse} from 'node-html-parser'
import {trends} from './grant-trends.mjs'
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8')
test('Guest practice does not offer a client-side answer key',()=>{
 const studio=read('pte/practice/studio.mjs')
 assert.ok(studio.includes('practice=target&&!timed()&&!guest'))
 const submit=studio.slice(studio.indexOf('async function submit('),studio.indexOf('function pendingSubmission('))
 assert.match(submit,/if\(guest\)\{[^]*?return advance\(\)\s*\}[^]*?return sendTimed/)
 assert.ok(studio.includes('guest?null:restore()'))
 const html=read('pte/practice/index.html')
 assert.doesNotMatch(html,/trial.mjs|free-reading/)
 assert.match(html,/免登录浏览题库/)
 assert.match(read('pte/practice/member.mjs'),/guest\/question/)
})
test('Both languages match all 21 historical rows, PDF pages and annual differences',()=>{
 const csv=read('190-grants/primary-189-190-491-2020-2025.csv').trim().split(/\r?\n/).map(line=>line.slice(1,-1).split('","'))
 for(const lang of ['','en/']){
  const doc=parse(read(lang+'190-grants/index.html'))
  const cards=doc.querySelectorAll('#trends details')
  assert.equal(cards.length,7)
  for(const card of cards){
   const code=card.id.slice(6)
   const rows=card.querySelectorAll('tbody tr')
   assert.equal(rows.length,3)
   for(const row of rows){
    const link=row.querySelector('a')
    const source=csv.find(r=>r[0]===code&&r[3]===link.text.slice(0,3))
    assert.equal(link.getAttribute('href'),source[9])
    assert.deepEqual(row.querySelectorAll('td').map(n=>Number(n.text.replace('−','-'))),[+source[7],+source[8],source[8]-source[7]])
   }
  }
 }
 const data=JSON.parse(read('pr/grants.json'))
 data.grants['241111']['189'].values[4]='<5'
 assert.throws(()=>trends(data,true),/suppressed/)
})
