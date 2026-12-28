import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {parse} from 'node-html-parser'

const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8')
for(const prefix of ['','en/'])for(const report of ['190-grants/','190-grants/2025-26/','491-grants/2025-26/','189-grants/2025-26/']){
 const independent=report.startsWith('189-')
 const period=!independent&&report.endsWith('2025-26/')
 const path=prefix+report
 test('Shareable selections and private free text in '+path,()=>{
  const html=parse(read(path+'index.html'))
  const rows=html.querySelectorAll('#lookup .scroll-table tbody tr').map(row=>({
   id:row.getAttribute('id'),dataset:{alias:row.getAttribute('data-alias')},
   cells:[{querySelector:()=>({textContent:row.querySelector('th small').text}),append(){}}]
  }))
  assert.ok(!html.querySelector('script[src="/i18n/i18n.js"]'))
  const languageLink={},peer={},periodLink={},visaJump={},visaIntro={}
  const is190=report.startsWith('190-')
  const ids={},events={},location={hash:'#software'}
  const history={replaceState(state,title,hash){location.hash=hash}}
  let scans=0
  const document={
   querySelectorAll:()=>{scans++;return rows},querySelector:selector=>
    report==='190-grants/'&&selector==='#lookup a[href="#compare-visas"]'?visaJump:
    report==='190-grants/'&&selector==='.legal-hero a[href="#compare-visas"]'?visaIntro:
    selector==='a[data-language]'?languageLink:selector==='a[data-peer]'&&period?peer:selector==='a[data-period]'&&is190?periodLink:selector==='.scroll-table'?{}:null,createElement:()=>({}),
   getElementById(id){
    if(id.startsWith('code-'))return html.querySelector('#'+id)
    assert.ok(html.querySelector('#'+id))
    return ids[id]??={dataset:{pair:html.querySelector('#'+id).getAttribute('data-pair')},value:'',scrollIntoView(){},focus(){},addEventListener(k,v){events[k]=v}}
   }
  }
  location.hash=''
  runInNewContext(read('190-grants/filter.js'),{document,location,history,window:{addEventListener(){}}})
  assert.equal(scans,0)
  location.hash='#software'
  runInNewContext(read('190-grants/filter.js'),{document,location,history,window:{addEventListener(k,v){events[k]=v}}})
  assert.equal(languageLink.hash,'#software')
  if(period)assert.equal(peer.hash,'#software')
  if(is190)assert.equal(periodLink.hash,'#software')
  const visible=()=>rows.filter(row=>!row.hidden).map(row=>row.id)
  assert.deepEqual(visible(),['code-261312','code-261313'])
  for(const [term,code] of [['軟體工程師','261313'],['軟件工程師','261313'],['软件工程师','261313'],['開發程式員','261312']]){
   ids.query.value=term
   events.input()
   assert.ok(visible().includes('code-'+code))
   assert.equal(location.hash,'#lookup')
  }
  ids.query.value='２６１３１２，２６１３１３'
  events.input()
  assert.equal(location.hash,'#software')
  assert.deepEqual(visible(),['code-261312','code-261313'])
  ids.query.value='２６１３１３'
  events.input()
  assert.equal(location.hash,'#code-261313')
  assert.deepEqual(visible(),['code-261313'])
  ids.query.value='261313'
  events.input()
  assert.equal(location.hash,'#code-261313')
  assert.equal(languageLink.hash,'#code-261313')
  if(report==='190-grants/'){
   assert.equal(visaJump.hash,'#visas-261313')
   ids.query.value='351311'
   events.input()
   assert.equal(visaJump.hash,'#visas-351311')
   assert.equal(visaIntro.hash,visaJump.hash)
   ids.query.value='351311,261313'
   events.input()
   assert.equal(visaJump.hash,'#compare-visas')
   ids.query.value='no match here'
   events.input()
   assert.equal(visaIntro.hash,'#compare-visas')
   ids.query.value='261313'
   events.input()
  }
  if(is190){
   assert.equal(periodLink.hash,'#code-261313')
   ids.query.value=rows.find(r=>!html.querySelector('#'+r.id+' .period-link')).id.slice(5)
   events.input()
   assert.equal(periodLink.hash,'')
   ids.query.value='261313'
   events.input()
  }
  if(period){
   assert.equal(peer.hash,'#code-261313')
   ids.query.value=report.startsWith('491')?'121111':'121212'
   events.input()
   assert.equal(peer.hash,'')
   ids.query.value='261313'
   events.input()
  }
  assert.deepEqual(visible(),['code-261313'])
  location.hash='#code-261312'
  events.hashchange()
  assert.deepEqual(visible(),['code-261312'])
  ids.example.onclick()
  assert.equal(location.hash,'#compare')
  assert.deepEqual(visible(),independent?['code-241111','code-254499']:['code-511111','code-511112'])
  ids.clear.onclick()
  assert.equal(visible().length,rows.length)
  ids.query.value='999999'
  events.input()
  assert.equal(location.hash,'#lookup')
  assert.equal(visible().length,0)
  assert.equal(languageLink.hash,'#lookup')
  location.hash=period||independent?'#by-state':'#compare-visas'
  events.hashchange()
  assert.equal(languageLink.hash,location.hash)
  location.hash='#not-public'
  events.hashchange()
  assert.equal(languageLink.hash,'')
  assert.equal(scans,1)
 })
}

for(const prefix of ['/','/en/'])test('190 links join only rows present in both reports '+prefix,()=>{
 const base=prefix+'190-grants/'
 const reports=[base,base+'2025-26/'].map(path=>{
  const page=parse(read(path.slice(1)+'index.html'))
  const rows=page.querySelectorAll('#lookup .scroll-table tbody tr')
  return {path,page,rows:new Map(rows.map(row=>[row.id,row]))}
 })
 for(const report of reports){
  const other=reports.find(r=>r!==report)
  assert.equal(report.page.querySelector('a[data-period]').getAttribute('href'),other.path)
  for(const [id,row] of report.rows){
   const links=row.querySelectorAll('a.period-link')
   assert.deepEqual(links.map(a=>a.getAttribute('href')),other.rows.has(id)?[other.path+'#'+id]:[],id)
  }
 }
})
