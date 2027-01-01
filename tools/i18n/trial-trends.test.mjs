import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {parse} from 'node-html-parser'
import {items} from '../../pte/practice/trial.mjs'
import {trends} from './grant-trends.mjs'
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8')
test('Four original questions, unique options and feedback without membership',()=>{
 assert.equal(items.length,4)
 assert.deepEqual(items.map(q=>q.options[q.answer]),['minimise','A larger share of visits took place in the evening.','B → C → A','Nevertheless'])
 for(const q of items){
  assert.equal(new Set(q.options).size,4)
  assert.ok(q.why.length>20)
 }
 const trial=parse(read('pte/practice/index.html')).querySelector('#free-reading')
 assert.ok(trial.querySelector('button[data-retry]'))
 assert.doesNotMatch(read('pte/practice/trial.mjs'),/fetch\(|localStorage|sendBeacon|\/api\//)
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
