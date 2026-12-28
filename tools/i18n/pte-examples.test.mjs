import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse} from 'node-html-parser'

test('PTE examples remain readable without JS and share prompts and answers across languages',()=>{
 const guide=prefix=>parse(readFileSync(new URL('../../'+prefix+'pte/guide/index.html',import.meta.url),'utf8'))
 const cn=guide(''),en=guide('en/')
 const topics=cn.querySelectorAll('details[data-exam]')
 assert.equal(topics.length,23)
 assert.equal(en.querySelectorAll('.worked-example').length,topics.length)
 for(const topic of topics){
  const translated=en.querySelector('#'+topic.id)
  assert.equal(translated.getAttribute('data-exam'),topic.getAttribute('data-exam'))
  const example=translated.querySelector('.worked-example')
  assert.ok(example,topic.id)
  assert.doesNotMatch(example.text,/\p{Script=Han}/u)
  const rows=node=>node.querySelectorAll('.example-row')
  assert.equal(rows(example).length,rows(topic).length)
  assert.ok(rows(example).length>=2)
  for(const p of topic.querySelectorAll('.example-text')){
   if(!/\p{Script=Han}/u.test(p.text))assert.ok(example.text.includes(p.text),topic.id)
  }
 }
})

test('PTE coaching links resolve to the intended Academic examples in the same language',()=>{
 for(const prefix of ['/','/en/']){
  const page=path=>parse(readFileSync(new URL('../..'+prefix+'pte/'+path+'index.html',import.meta.url),'utf8'))
  const course=page(''),guide=page('guide/')
  const targets=course.querySelectorAll('.choices a.textlink').map(a=>{
   const url=new URL(a.getAttribute('href'),'https://reway.com.au')
   assert.equal(url.origin+url.pathname,'https://reway.com.au'+prefix+'pte/guide/')
   const topic=guide.querySelector(url.hash)
   assert.ok(topic.querySelector('.worked-example'))
   assert.ok(['both','academic'].includes(topic.getAttribute('data-exam')))
   return topic.querySelector('summary').text.trim()
  })
  assert.deepEqual(targets,['Write from Dictation','Repeat Sentence','Write Essay Academic'])
 }
})
