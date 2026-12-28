import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parse} from 'node-html-parser'
import {revision} from './page-revision.mjs'

const page='<title>Title</title><link rel="stylesheet" href="a.css"><main><a href="/one/">Read</a><img src="photo.jpg" alt="Street"></main><footer>2025</footer><script type="application/ld+json">{"name":"Dataset"}</script>'
const previous=revision(parse(page),undefined,'2025-01-01')
const next=(html,prior=previous)=>revision(parse(html),prior,'2025-01-02')
test('No date churn on rebuilds, styling and footer changes',()=>{
 assert.deepEqual(next(page),previous)
 assert.deepEqual(next(page.replace('a.css','b.css').replace('2025','2026')),previous)
})
test('Content, destination and schema changes advance only the changed page',()=>{
 for(const term of ['Title','Read','/one/','photo.jpg','Street','Dataset']){
  const updated=next(page.replace(term,term+'2'))
  assert.equal(updated.date,'2025-01-02')
  assert.notEqual(updated.hash,previous.hash)
 }
 assert.equal(next(page).date,'2025-01-01')
})
test('Reject impossible and future dates',()=>{
 for(const date of ['2024-02-31','2025-01-03','2025-1-1'])assert.throws(()=>next(page,{...previous,date}))
})
