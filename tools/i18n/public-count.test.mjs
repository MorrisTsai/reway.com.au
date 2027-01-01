import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
const source=fs.readFileSync(new URL('../../public-count.js',import.meta.url),'utf8')
function simulate(settings,search='?from=reading-trial'){
 const actions=[],listeners={}
 const document={addEventListener:(name,fn)=>(listeners[name]??=[]).push(fn)}
 const fetch=(url,options)=>{actions.push({url,options});return Promise.resolve()}
 const location={origin:'https://reway.com.au',search}
 vm.runInNewContext(source,{document,fetch,navigator:settings,location,URLSearchParams})
 for(const name of ['reway-trial-finish','reway-trial-finish','reway-verified','reway-contact-sent']){
  for(const fn of listeners[name]||[])fn()
 }
 return actions
}
test('Reject tracking preferences and browser automation',()=>{
 for(const flags of [{doNotTrack:'1'},{globalPrivacyControl:true},{webdriver:true}])assert.equal(simulate(flags).length,0)
})
test('Count each success once without credentials, query data or payload',()=>{
 const events=simulate({})
 assert.deepEqual(events.map(a=>a.url),['/_count/trial-complete','/_count/trial-signup','/_count/contact-sent'])
 for(const {options} of events){
  assert.equal(options.credentials,'omit')
  assert.equal(options.referrerPolicy,'origin')
  assert.equal(options.method,'POST')
  assert.equal(options.body,undefined)
 }
 assert.equal(simulate({},'?from=anything')[1].url,'/_count/signup')
})
