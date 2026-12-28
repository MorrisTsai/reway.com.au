import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {parse} from 'node-html-parser'

// DA 26/08/00483, grouped by PDF page, in printed occupation order.
const pages=[
 [7,23,190,'261312','<5 30 7 5 <5 7 58 <5 -','- <5 <5 - - - 8 - -'],
 [7,23,190,'261313','14 46 13 22 5 11 119 <5 -','<5 7 <5 <5 - - 27 - -'],
 [10,25,190,'511111','6 - <5 - <5 - <5 - -','- - <5 - - - - - -'],
 [10,25,190,'511112','<5 - <5 - 5 <5 <5 - -','- - <5 <5 - <5 - - -'],
 [15,29,491,'261312','<5 9 <5 <5 17 <5 <5 6 -','- 16 5 - - - - - -'],
 [15,29,491,'261313','<5 17 <5 <5 25 5 <5 7 -','- 31 10 - <5 - - - -'],
 [18,32,491,'511111','10 - 6 <5 14 - - - -','- - <5 - - - - - -'],
 [18,32,491,'511112','<5 <5 8 - 15 <5 <5 - -','- - <5 - - - - - -']
]
for(const lang of ['','en/'])test('FY26 application locations, metadata and source pages in /'+lang+'anzsco/',()=>{
 const base='https://www.homeaffairs.gov.au/foi/files/data-request-2026/da-260800483-document-released.PDF#page='
 for(const path of ['511111','511112','261312-vs-261313']){
  const html=parse(readFileSync(new URL('../../'+lang+'anzsco/'+path+'/index.html',import.meta.url),'utf8'))
  const article=JSON.parse(html.querySelector('script[type="application/ld+json"]').innerHTML)['@graph'].find(n=>n['@type']==='Article')
  const description=html.querySelector('meta[name=description]').getAttribute('content')
  assert.equal(html.querySelector('meta[property="og:description"]').getAttribute('content'),description)
  for(const term of ['2025–26','190','491',lang?'lodgements':'递交',lang?'grants':'核签'])assert.ok(description.includes(term),term)
  const matches=pages.filter(row=>path.includes(row[3]))
  assert.equal(html.querySelectorAll('details[id^=lodged-]').length,matches.length)
  for(const [p,q,visa,code,on,off] of matches){
   const panel=html.querySelector('#lodged-'+code+'-'+visa)
   assert.deepEqual(panel.querySelectorAll('thead th').map(n=>n.text),lang?['Region','Onshore','Offshore','Grants']:['地区','境内递交','境外递交','核签'])
   const data=JSON.parse(readFileSync(new URL(visa===190?'state-grants.json':'state-491.json',import.meta.url),'utf8'))
   const {values,page}=data.grants[code][visa]
   assert.ok(html.querySelector('header a[href="#lodgements-2025-26"]'))
   if(code==='261313'&&visa===190){
    assert.ok(panel.hasAttribute('open'))
    assert.deepEqual(panel.querySelectorAll('tbody tr')[6].querySelectorAll('th,td').map(n=>n.text),['VIC','119','27','325'])
   }
   const regions=['ACT','NSW','NT','QLD','SA','TAS','VIC','WA',lang?'Not specified':'未注明']
   assert.deepEqual(panel.querySelectorAll('tbody tr').map(r=>r.querySelectorAll('th,td').map(n=>n.text)),regions.map((r,i)=>[r,on.split(' ')[i],off.split(' ')[i],values[i]]))
   assert.deepEqual(panel.querySelectorAll('a').map(n=>n.getAttribute('href')),[base+p,base+q,data.url+"#page="+page])
   for(const n of [p,q,32])assert.ok(article.citation.includes(base+n))
  }
 }
})
