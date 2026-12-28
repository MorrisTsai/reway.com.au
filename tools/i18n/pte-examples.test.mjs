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
