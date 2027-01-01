import {pages as landings,tasks} from './pte-pages.mjs'
// Run after build.mjs. Pass --live to compare each public URL with its built page.
import fs from 'node:fs'
import {grantChart} from './grant-chart.mjs'
import {revision} from './page-revision.mjs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {parse} from 'node-html-parser'
import {languages,pages} from '../../i18n/languages.js'

import {checkCsvDownload,checkCrawlPolicy,checkIndexPolicy,splitResponse} from './index-policy.mjs'

const responseHeaders=new Map()
const root=fileURLToPath(new URL('../../',import.meta.url))
const origin='https://reway.com.au'
const live=process.argv.includes('--live')
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replaceAll('\r\n','\n')
const load=name=>{
  const body=read(name.endsWith('/')?name+'index.html':name)
  if(live){
    const raw=execFileSync('curl',['--include','--compressed','--max-time','30','--fail','--silent','--show-error',origin+name],{encoding:'utf8',maxBuffer:4*1024*1024}).replaceAll('\r\n','\n')
    const {body:remote,headers}=splitResponse(raw,name)
    responseHeaders.set(name,headers)
    assert.ok(remote===body,'Published file differs: '+name)
  }
  if(name.endsWith('.csv'))checkCsvDownload(body,responseHeaders.get(name),name)
  return body
}
const map=load('/sitemap.xml'),robots=load('/robots.txt'),directory=load('/llms.txt')
checkCrawlPolicy(robots)
assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'))
const urls=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
assert.equal(new Set(urls).size,urls.length,'Repeated sitemap URL')
const revisions=JSON.parse(read('/tools/i18n/page-revisions.json'))
assert.deepEqual(new Set(Object.keys(revisions)),new Set(urls))
assert.equal(map.match(/<lastmod>/g)?.length,urls.length)
const seen=new Set(),titles=new Set(),descriptions=new Set(),links=new Map(),anchors=new Map()
const excluded=['/account/','/account/report.html','/privacy.html','/terms.html']
for(const {path:prefix} of languages)for(const p of pages){
  const route=prefix+p,url=origin+route,source=load(route),html=parse(source)
  const content=key=>html.querySelector('meta[name="'+key+'"]')?.getAttribute('content')
  const hidden=excluded.includes(p)
  checkIndexPolicy(html,responseHeaders.get(route)||'',url,hidden)
  for(const link of html.querySelectorAll('a[href]')){
    assert.ok(!new URL(link.getAttribute('href'),url).pathname.endsWith('/index.html'),'Link to canonical directory on '+url)
  }
  if(hidden)continue
  if(p==='/pr/'){
    assert.ok(html.querySelector('span#snapshot[data-nosnippet]'))
    for(const id of ['grant-load-error','finder-error'])
      assert.ok(html.querySelector('div[data-nosnippet] #'+id))
    assert.ok(html.querySelector('#occupation-intro').text.includes('ANZSCO'))
    assert.deepEqual(html.querySelectorAll('#occupation-examples a').map(a=>a.getAttribute('href')),
      [prefix+'/anzsco/241111/',prefix+'/anzsco/261312-vs-261313/'])
    assert.ok(!html.querySelector('[data-nosnippet] #occupation-intro,[data-nosnippet] #occupation-examples'))
  }
  seen.add(url)
  assert.deepEqual(revision(html,revisions[url]),revisions[url],'Outdated revision for '+url)
  assert.ok(map.includes('<loc>'+url+'</loc><lastmod>'+revisions[url].date+'</lastmod>'),'Wrong lastmod for '+url)
  assert.ok(directory.includes('('+url+')'),url+' missing in llms.txt')
  const title=html.querySelector('title').text,desc=content('description')
  assert.ok(title&&!titles.has(title),url+' missing or duplicate title')
  assert.ok(desc&&!descriptions.has(desc),url+' missing or duplicate description')
  assert.ok(directory.includes('('+url+'): '+desc.replaceAll('&amp;','&').trim()),'Outdated directory description '+url)
  for(const a of html.querySelectorAll('a[download]')){
    const href=new URL(a.getAttribute('href'),url)
    if(href.origin===origin&&href.pathname.endsWith('.csv'))assert.ok(directory.includes('('+href.href+')'))
  }
  // Bing URL Inspection flagged the previous English software guide title.
  assert.ok([...title.trim()].length<70,url+' review long search title')
  titles.add(title);descriptions.add(desc)
  assert.equal(html.querySelector('link[rel=canonical]').getAttribute('href'),url)
  for(const img of html.querySelectorAll('img'))assert.ok(img.hasAttribute('alt'),url+' missing image alternative')
  const schema=JSON.parse(html.querySelector('script[type="application/ld+json"]').rawText)['@graph']
  const site=schema.find(x=>x['@type']==='WebSite')
  const organization=schema.find(x=>x['@type']==='Organization')
  assert.equal(site.name,'Reway')
  assert.equal(site.publisher['@id'],organization['@id'])
  assert.deepEqual(site.alternateName,organization.alternateName)
  if(p==='/'){
    const wechat=html.querySelector('#contact .wechat-id').text.trim()
    assert.ok(wechat && html.querySelector('#contact form'))
    assert.equal(organization.description,desc.replaceAll('&amp;','&'))
    assert.equal(organization.contactPoint.url,url+'#contact')
    assert.equal(organization.contactPoint.name,'Reway · WeChat '+wechat)
    const brand=html.querySelector('meta[property="og:site_name"]').getAttribute('content').replaceAll('&amp;','&')
    assert.ok(site.alternateName.includes(brand)&&title.startsWith(brand)&&desc.startsWith(brand),'Homepage brand mismatch '+url)
  }
  const page=schema.find(x=>x['@id']===url+'#page')
  assert.equal(page.name,title);assert.equal(page.description,desc)
  if(p.startsWith('/anzsco/')&&p!=='/anzsco/'){
    const article=schema.find(x=>x['@type']==='Article')
    const label=p.includes('-vs-')?'software':p.split('/')[2]
    const src='/assets/190-'+label+(prefix?'-en':'-zh')+'.svg'
    assert.equal(html.querySelector('img.grant-chart').getAttribute('src'),src)
    assert.equal(article.image,origin+src)
    assert.match(article.datePublished,/T\d\d:\d\d:\d\d[+-]\d\d:\d\d$/)
    assert.ok(Number.isFinite(Date.parse(article.datePublished)))
    const table=html.querySelector(label==='software'||label==='241111'?'#national-grants':'article table')
    assert.equal(load(src),grantChart(table,label,!!prefix))
  }
  if(/^\/(anzsco|189-grants|190-grants|491-grants|points|faq|pte\/guide|pte\/exam)\//.test(p)){
    const nav=html.querySelector('nav.breadcrumbs'),crumbs=nav.querySelectorAll('li')
    const parent=p==='/pte/guide/'||p==='/pte/exam/'?'/pte/':p.includes('-grants/')||p.startsWith('/anzsco/')&&p!=='/anzsco/'?'/anzsco/':null
    const expected=['/',...(parent?[parent]:[]),p].map(path=>origin+prefix+path)
    assert.equal(crumbs.length,expected.length)
    assert.equal(crumbs.at(-1).getAttribute('aria-current'),'page')
    const trail=schema.find(item=>item['@type']==='BreadcrumbList')
    assert.equal(page.breadcrumb['@id'],url+'#breadcrumb')
    assert.equal(trail['@id'],page.breadcrumb['@id'])
    assert.deepEqual(trail.itemListElement,crumbs.map((node,i)=>{
      const name=node.text.trim()
      assert.ok(name)
      if(i<crumbs.length-1)assert.equal(new URL(node.querySelector('a').getAttribute('href'),url).href.split('#')[0],expected[i])
      return {'@type':'ListItem',position:i+1,name,item:expected[i]}
    }))
  }
  // DA 25/10/00483 pp. 12–13 are scanned. Page 1 identifies the primary lodgement columns.
  // Independent transcription of DA 26/07/00368 pp. 4–5, 15, 21, 25.
  const occupationTables={
    '/anzsco/511111/':[['511111','8 <5 7 13 5 <5 <5 - -','6 10 10 9 10 <5 <5 - -']],
    '/anzsco/511112/':[['511112','16 <5 12 10 8 <5 6 - -','9 28 <5 6 10 - <5 - -']],
    '/anzsco/261312-vs-261313/':[
      ['491','<5 73 8 9 9 11 15 18 -','14 132 39 25 10 15 26 21 -'],
      ['189','<5 21 - - <5 - 15 <5 <5','<5 41 - <5 <5 - 28 - -']
    ]
  }
  for(const [id,left,right] of occupationTables[p]||[]){
    const table=html.querySelector('#fy26-'+id)
    const regions=['ACT','NSW','NT','QLD','SA','TAS','VIC','WA',prefix?'Not specified':'未注明']
    const columns=id.length===6?[[190,id],[491,id]]:[[id,261312],[id,261313]]
    assert.deepEqual(table.querySelectorAll('thead a').map(a=>a.getAttribute('href')),
      columns.map(([visa,code])=>prefix+'/'+visa+'-grants/2025-26/#code-'+code))
    assert.deepEqual(table.querySelectorAll('tbody tr').map(tr=>tr.querySelectorAll('th,td').map(n=>n.text)),
      regions.map((region,i)=>[region,left.split(' ')[i],right.split(' ')[i]]))
    const citations=schema.find(x=>x['@type']==='Article').citation
    for(const n of id.length===6?[15,25,26]:[4,5,21,26])assert.ok(citations.includes('https://www.homeaffairs.gov.au/foi/files/data-request-2026/da-260700368-document-released.PDF#page='+n))
  }
  if(p==='/anzsco/241111/'){
    const national=JSON.parse(read('/pr/grants.json'))
    const article=schema.find(x=>x['@type']==='Article')
    const annual='https://www.homeaffairs.gov.au/research-and-stats/files/report-migration-program-2025-26.pdf'
    assert.ok(html.querySelector('#teacher-or-carer'))
    assert.ok(html.querySelector('article a[href="'+prefix+'/pr/#find/421111"]'))
    const rows=id=>html.querySelectorAll('#'+id+' tbody tr').map(row=>row.querySelectorAll('th,td').map(n=>n.text))
    const regions=['ACT','NSW','NT','QLD','SA','TAS','VIC','WA',prefix?'Unspecified':'未注明']
    const visas=[189,190,491]
    const data=['189','grants','491'].map(key=>JSON.parse(read('/tools/i18n/state-'+key+'.json')))
    const records=data.map((d,i)=>d.grants['241111'][visas[i]])
    const history=visas.map(v=>v===491?national.regional.grants['241111']:national.grants['241111'][v])
    assert.deepEqual(rows('teacher-regions'),regions.map((name,i)=>[name,...records.map(r=>r.values[i])]))
    assert.deepEqual(rows('national-grants'),national.years.map((year,i)=>[year,...history.map(r=>r.values[i])]))
    assert.deepEqual(html.querySelectorAll('#teacher-regions thead a').map(a=>a.getAttribute('href')),visas.map(v=>prefix+'/'+v+'-grants/2025-26/#code-241111'))
    assert.deepEqual(article.citation,[...records.map(r=>data[0].url+'#page='+r.page),...history.map(r=>national.url+'#page='+r.page),annual+'#page=41',annual+'#page=7'])
    assert.deepEqual(rows('teacher-outcomes'),[["2022–23","1,741","155"],["2023–24","1,429","197"],["2024–25","1,507","185"],["2025–26","1,605","228"]])
    assert.ok(html.querySelector('.legal-hero h1 + p').text.includes(String(Number(records[0].values[6])-Number(records[0].values[1]))))
  }
  if(p==='/anzsco/511111/'||p==='/anzsco/511112/'){
    const code=p.split('/')[2],contract=code==='511111'
    const lodged=contract?['6','28','94','29','38']:['25','51','224','41','46']
    const data=JSON.parse(read('/pr/grants.json')),record=data.grants[code][190]
    const rows=html.querySelector('article table').querySelectorAll('tbody tr').map(tr=>tr.querySelectorAll('th,td').map(n=>n.text))
    assert.deepEqual(rows,data.years.map((year,i)=>[year,lodged[i],record.values[i]]))
    const citations=schema.find(x=>x['@type']==='Article').citation
    for(const number of [contract?12:13,record.page])assert.ok(citations.includes(data.url+'#page='+number))
  }
  if(p==='/anzsco/261312-vs-261313/'){
    const article=schema.find(x=>x['@type']==='Article')
    const sources=['https://www.acs.org.au/msa/information-for-applicants/occupations-anzsco-codes/information-technology.html']
    const national=JSON.parse(read('/pr/grants.json'))
    for(const [id,data,visa] of [
      ['state-grants',JSON.parse(read('/tools/i18n/state-grants.json')),190],
      ['national-grants',national,190],
      ['grants-189',national,189],
      ['grants-491',national.regional,491]
    ]){
      const table=html.querySelector('#'+id)
      const pair=['261312','261313']
      assert.deepEqual(table.querySelectorAll('thead th').slice(1).map(n=>n.text),pair)
      const keys=data.years||data.states.slice(0,8)
      const records=pair.map(code=>visa===491?data.grants[code]:data.grants[code][visa])
      if(data.states)assert.ok(records.every(record=>record.values.at(-1)==='-'))
      assert.equal(records[0].page,records[1].page)
      sources.push(data.url+'#page='+records[0].page)
      const rows=table.querySelectorAll('tbody tr').map(row=>row.querySelectorAll('th,td').map(n=>n.text))
      assert.deepEqual(rows,keys.map((key,i)=>[key,...records.map(row=>row.values[i])]))
    }
    const totals=[1,2].map(col=>html.querySelectorAll('#state-grants tbody tr').reduce((n,row)=>n+Number(row.querySelectorAll('th,td')[col].text),0))
    assert.deepEqual(html.querySelectorAll('#state-grants tfoot td').map(cell=>Number(cell.text)),totals)
    assert.ok(html.querySelector('#unit-group-2613').text.includes('3,498'))
    for(const page of [38,39,7])sources.push('https://www.homeaffairs.gov.au/research-and-stats/files/report-migration-program-2025-26.pdf#page='+page)
    const summary=html.querySelectorAll('#primary-2024-25 tbody tr')
    assert.equal(summary.length,3)
    const pdf=visa=>national.url+'#page='+({'189':24,'190':28,'491':34})[visa]
    for(const [i,visa] of [189,190,491].entries()){
      const values=['261312','261313'].map(code=>(visa===491?national.regional.grants[code]:national.grants[code][visa]).values[4])
      assert.deepEqual(summary[i].querySelectorAll('th,td').slice(0,3).map(n=>n.text),[String(visa),...values])
      assert.equal(summary[i].querySelector('a').getAttribute('href'),pdf(visa))
    }
    const report='https://www.homeaffairs.gov.au/research-and-stats/files/report-migration-program-2024-25.pdf#page=7'
    sources.push(report,...[4,5,21,26].map(n=>'https://www.homeaffairs.gov.au/foi/files/data-request-2026/da-260700368-document-released.PDF#page='+n))
    for(const n of [7,15,23,29,32])sources.push('https://www.homeaffairs.gov.au/foi/files/data-request-2026/da-260800483-document-released.PDF#page='+n)
    assert.deepEqual([...article.citation].sort(),[...sources].sort())
    assert.ok(sources.every(source=>html.querySelector('article').querySelectorAll('a').some(a=>a.getAttribute('href')===source)))
  }
  if(p==='/anzsco/'){
    const src='/assets/190-project-'+(prefix?'en':'zh')+'.svg'
    const table=html.querySelector('#project-grants'),data=JSON.parse(read('/pr/grants.json'))
    const pair=['511112','511111']
    const regional=html.querySelector('#regional-grants')
    assert.deepEqual(regional.querySelectorAll('thead th').slice(1).map(n=>n.text),pair)
    assert.deepEqual(regional.querySelectorAll('tbody tr').map(tr=>tr.querySelectorAll('th,td').map(n=>n.text)),
      data.regional.years.map((year,i)=>[year,...pair.map(code=>data.regional.grants[code].values[i])]))
    assert.ok(schema.find(x=>x['@type']==='Article').citation.includes(data.regional.url+'#page=36'))
    assert.deepEqual(table.querySelectorAll('thead th').slice(1).map(n=>n.text),pair)
    assert.deepEqual(table.querySelectorAll('tbody tr').map(tr=>tr.querySelectorAll('th,td').map(n=>n.text)),data.years.map((year,i)=>[year,...pair.map(code=>data.grants[code][190].values[i])]))
    assert.equal(html.querySelector('img.grant-chart').getAttribute('src'),src)
    assert.equal(schema.find(x=>x['@type']==='Article').image,origin+src)
    assert.equal(load(src),grantChart(table,'project',!!prefix))
    const labels=JSON.parse(read('/pr/labels.json'))
    const index=JSON.parse(read('/pr/search-index.json'))
    const rows=html.querySelectorAll('#occupation-list li')
    assert.equal(rows.length,labels.length)
    rows.forEach((row,i)=>{
      const {text,tw,name}=labels[i]
      assert.equal(row.querySelector('span').text,prefix?name:text.split(' ')[0]+' · '+name)
      const aliases=new Set(row.getAttribute('data-alias').split('|'))
      for(const term of [...text.split(' '),...tw.split(' '),...index[i].aliases]){
        if(term)assert.ok(aliases.has(term),name+' missing '+term)
      }
      assert.ok(row.querySelector('a[href="'+prefix+'/pr/#find/'+index[i].code+'"]'))
    })
  }
  if(['/', '/pte/', '/pte/guide/', '/faq/'].includes(p)){
    const area=p==='/'||p==='/pte/'?'.pte-feature ':p==='/faq/'?'#english ':''
    assert.ok(html.querySelector(area+'a[href="'+prefix+'/points/#pte-check"]')?.text.includes('189'),url)
  }
  if(p==='/pte/guide/'||p==='/faq/'){
    const container=p==='/faq/'?html.querySelector('#english'):html
    assert.ok(container.querySelector('a[href="'+prefix+'/points/#pte-academic"]'))
    if(p==='/faq/')assert.ok(html.querySelector('#invitation a[href="'+prefix+'/points/#rounds"]'))
  }
  if(p==='/points/'){
    const links=html.querySelectorAll('#grants-and-invitations a')
    assert.equal(links.length,4)
    for(const [i,v] of [189,190,491].entries()){
      const source=JSON.parse(read('/tools/i18n/state-'+(v===190?'grants':v)+'.json'))
      const vic=source.grants['241111'][v].values[source.states.indexOf('VIC')]
      assert.equal(links[i].getAttribute('href'),prefix+'/'+v+'-grants/2025-26/#code-241111')
      assert.ok(links[i].text.includes(vic+' '))
    }
    assert.equal(links[3].getAttribute('href'),prefix+'/anzsco/241111/')
    const english=html.querySelector('#pte-academic')
    assert.ok(english.querySelector('#pte-check')&&html.querySelector('script[src="/points/pte.js"]'))
    assert.equal(english.querySelectorAll('#pte-calculator label input').length,4)
    assert.ok(english.querySelector('#pte-result[data-nosnippet]'))
    const scores=english.querySelectorAll('tbody tr').map(row=>row.querySelectorAll('th,td').map(n=>n.text))
    assert.deepEqual(scores,[
      ['Competent','47','48','51','54','0'],
      ['Proficient','58','59','69','76','10'],
      ['Superior','69','70','85','88','20']
    ])
    const article=schema.find(item=>item['@type']==='Article')
    for(const [level] of scores){
      const source='https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/english-language/'+level.toLowerCase()+'-english'
      assert.ok(article.citation.includes(source))
      assert.ok(english.querySelector('a[href="'+source+'"]'))
    }
    assert.ok(english.querySelector('a[href="'+prefix+'/pte/guide/"]'))
    for(const skill of ['listening','reading','writing','speaking']){
      assert.ok(english.querySelector('a[href="'+prefix+'/pte/guide/#'+skill+'"]')?.text.trim(),skill)
    }
  }
  if(p==='/points/'||p==='/faq/'){
    const reform=html.querySelector('#reform-2027')
    const law='https://www.legislation.gov.au/F2026L01742/asmade/2026-12-15/text/original/epub/OEBPS/document_1/document_1.html'
    assert.ok(reform.querySelectorAll('a').some(a=>a.getAttribute('href')===law))
    assert.ok(reform.querySelector('p').text.includes('17401(3)'))
    assert.ok(html.querySelector('a[href="#reform-2027"]'))
    if(p==='/faq/'){
      const answer=page.mainEntity.find(x=>x['@id']===url+'#reform-2027').acceptedAnswer
      assert.equal(answer.text,reform.querySelector('p').text)
      assert.equal(answer.citation,law)
      const regional=html.querySelector('#state-grants')
      const faq=page.mainEntity.find(x=>x['@id']===url+'#state-grants')
      assert.equal(faq.name,regional.querySelector('h2').text)
      assert.equal(faq.acceptedAnswer.text,regional.querySelector('p').text)
      const reports=['state-189','state-grants','state-491'].map(name=>JSON.parse(read('/tools/i18n/'+name+'.json')))
      const visas=[189,190,491]
      const entries=reports.map((r,i)=>r.grants['351311'][visas[i]])
      const values=entries.map((entry,i)=>Number(entry.values[reports[i].states.indexOf('QLD')]))
      assert.deepEqual(faq.acceptedAnswer.citation,[26,...entries.map(e=>e.page)].map(n=>reports[0].url+'#page='+n))
      assert.deepEqual(regional.querySelectorAll('.actions a').map(a=>a.getAttribute('href')),visas.map(v=>prefix+'/'+v+'-grants/2025-26/#code-351311'))
      assert.deepEqual(faq.acceptedAnswer.text.match(/[0-9]+/g).sort(),['2025','26','351311',...visas.map(String),...values.map(String),String(values[1]+values[2]),'189'].sort())
    }else{
      const article=schema.find(item=>item['@type']==='Article')
      const src='/assets/points-2027-'+(prefix?'en':'zh')+'.svg'
      assert.equal(article.image,origin+src)
      assert.ok(article.citation.includes(law))
      assert.equal(reform.querySelector('img').getAttribute('src'),src)
      const rows=reform.querySelectorAll('tbody tr').map(row=>row.querySelectorAll('th,td').map(x=>Number(x.text)))
      assert.deepEqual(rows,[[1,5,5],[2,10,10],[3,15,15],[4,20,20],[5,25,25]])
      const chart=parse(load(src))
      assert.deepEqual(chart.querySelectorAll('text').map(n=>n.text).filter(v=>/^\d+$/.test(v)).map(Number),rows.map(row=>row[1]))
    }
  }
  if(url.endsWith('/migration/')){
    const docs=JSON.parse(read('/migration/data/catalog.json'))
    const guides=html.querySelectorAll('#main .library-intro .study-links a')
    assert.deepEqual(guides.map(a=>a.getAttribute('href')),['/anzsco/#directory','/points/','/faq/#english'].map(path=>prefix+path))
    assert.ok(guides.every(a=>a.text.trim()&&(!prefix||!/[一-龥]/.test(a.text))))
    const sources=html.querySelectorAll('.official-sources a').map(a=>a.getAttribute('href'))
    assert.deepEqual(sources,[...new Set(docs.map(doc=>doc.sourceUrl))])
    assert.deepEqual(page.citation.map(doc=>doc.url),sources)
    for(const doc of docs)assert.ok(html.querySelector('.official-sources').text.includes(doc.version))
  }
  const visa=url.endsWith('/189-grants/2025-26/')?189:url.endsWith('/491-grants/2025-26/')?491:190
  const byState=visa!==190||url.endsWith('/190-grants/2025-26/')
  if(byState||url.endsWith('/190-grants/')){
    const data=JSON.parse(read(visa===189?'/tools/i18n/state-189.json':visa===491?'/tools/i18n/state-491.json':byState?'/tools/i18n/state-grants.json':'/pr/grants.json'))
    const {grants,url:pdf}=data,dimensions=byState?data.states:data.years
    if(byState){
      const leaders=html.querySelectorAll('#by-state details')
      assert.deepEqual(leaders.map(el=>el.getAttribute('data-state')),dimensions.slice(0,8))
      for(const [i,el] of leaders.entries()){
        const entries=Object.keys(grants).map(code=>[code,Number(grants[code][visa].values[i])]).filter(([,v])=>v>=5)
        const values=entries.map(([,v])=>v).sort((a,b)=>b-a)
        const top=entries.filter(([,v])=>v>=(values[4]??5)).sort((a,b)=>b[1]-a[1])
        assert.ok(el.querySelector('summary').text.includes(dimensions[i]))
        assert.equal(Number(el.querySelector('summary').text.match(/\d+/g).at(-1)),values[0])
        assert.equal(el.id,'state-'+dimensions[i])
        const items=el.querySelectorAll('li')
        assert.equal(items.length,top.length)
        for(const [j,item] of items.entries()){
          const [code,count]=top[j],page=grants[code][visa].page
          const rank=values.indexOf(count)+1
          assert.equal(/Joint|并列/.test(item.text),values.lastIndexOf(count)!==rank-1)
          const [occupation,original]=item.querySelectorAll('a')
          assert.equal(occupation.getAttribute('href'),'#code-'+code)
          assert.equal(original.getAttribute('href'),pdf+'#page='+page)
          assert.deepEqual(item.text.match(/\d+/g),[String(rank),code,String(count),String(page)])
        }
      }
    }
    if(!byState){
      assert.ok(html.querySelector('script[src="/190-grants/compare.js?v=aliases2"]'))
      assert.deepEqual(html.querySelectorAll('#visa-matrix thead th').slice(1).map(el=>el.text),['189','190','491'])
      assert.ok(html.querySelector('#visa-picker select'))
      const combined=schema.find(x=>x['@id']===url+'#combined-data')
      const path=html.querySelector('#compare-visas a[download]').getAttribute('href')
      assert.equal(combined['@type'],'Dataset')
      assert.equal(combined.distribution.contentUrl,origin+path)
      assert.equal(combined.isBasedOn,pdf)
      assert.equal(combined.url,url+'#compare-visas')
      const data=JSON.parse(read('/pr/grants.json'))
      const lines=load(path).trim().split('\n')
      assert.equal(lines.length,1024)
      assert.ok(data.years.every(y=>lines[0].includes('Primary_grants_'+y.replace('–','_'))))
      const codes=new Set(),pairs=new Set()
      for(const line of lines.slice(1)){
        const fields=Array.from(line.matchAll(/"((?:[^"]|"")*)"(?=,|$)/g),m=>m[1])
        assert.equal(fields.length,10)
        const [code,en,zh,visa]=fields
        assert.ok(en&&zh&&['189','190','491'].includes(visa))
        assert.ok(!pairs.has(code+visa))
        pairs.add(code+visa)
        codes.add(code)
        const row=visa==='491'?data.regional.grants[code]:data.grants[code][visa]
        assert.deepEqual(fields.slice(4,9),row.values)
        assert.equal(fields[9],pdf+'#page='+row.page)
      }
      assert.equal(codes.size,481)
      // The CSV and the static tables must expose exactly the same visa/occupation pairs.
      const linked=new Set(html.querySelectorAll('#lookup a[href^="#other-"]').map(a=>a.getAttribute('href').slice(7)))
      const seenCodes=new Set()
      for(const tr of html.querySelectorAll('#lookup .scroll-table tbody tr, #compare-visas details tbody tr')){
        const national=tr.id.startsWith('code-')
        const [code,visa]=national?[tr.id.slice(5),'190']:tr.querySelector('th').text.split(/[^0-9]+/)
        assert.ok(pairs.delete(code+visa),'Duplicate or unexpected '+code+' '+visa)
        const row=visa==='491'?data.regional.grants[code]:data.grants[code][visa]
        const cells=tr.querySelectorAll('td')
        assert.deepEqual(cells.slice(0,-1).map(td=>td.text),row.values)
        assert.equal(cells.at(-1).querySelector('a').getAttribute('href'),pdf+'#page='+row.page)
        if(!national&&!seenCodes.has(code)){
          assert.equal(tr.id,'other-'+code)
          assert.equal(linked.delete(code),Boolean(data.grants[code]?.[190]))
          seenCodes.add(code)
        }
      }
      assert.equal(pairs.size,0)
      assert.equal(linked.size,0)
    }
    const dataset=schema.find(x=>x['@type']==='Dataset')
    if(!byState){
      assert.equal(dataset.name,html.querySelector('#grant-caption').text)
      assert.ok(dataset.description.includes('386')&&!dataset.description.includes('481'))
    }
    const datasets=schema.filter(x=>x['@type']==='Dataset')
    assert.equal(datasets.length,byState?1:2)
    for(const item of datasets){
      assert.ok(item.description.length>=50&&item.description.length<=5000)
      assert.ok(!item.name.endsWith(' | Reway'))
      assert.equal(item.inLanguage,page.inLanguage)
      assert.deepEqual(item.distribution.inLanguage,['zh-CN','en'])
      const {name,contentUrl}=item.distribution
      assert.equal(name,html.querySelector('a[download][href="'+new URL(contentUrl).pathname+'"]')?.text.trim())
      assert.ok(name.includes(item.temporalCoverage.startsWith('2025')?'2025–26':'2020–21'))
      assert.ok(directory.split('\n').some(line=>line.includes(name)&&line.includes(contentUrl)))
      for(const id of ['189','190','491'])if(item.variableMeasured.includes(id))assert.ok(name.includes(id))
      assert.ok(load(new URL(item.distribution.contentUrl).pathname).split('\n')[0].includes('"Occupation_EN","Occupation_ZH"'))
      assert.ok(item.variableMeasured.includes('ANZSCO')&&item.variableMeasured.includes(String(visa)))
      const dimension=byState?(visa===189?['预计居住州或领地','intended state']:['担保州或领地','sponsoring state']):['澳洲财年','Australian financial year']
      assert.ok(item.variableMeasured.includes(dimension[prefix?1:0]))
    }
    if(visa===189){
      assert.ok(dataset.description.includes('189')&&dataset.description.includes('167'))
      assert.ok(!html.querySelector('#state-comparison,a[data-peer],a.counterpart'))
      assert.equal(html.querySelectorAll('#state-TAS li').length,1)
      assert.equal(html.querySelectorAll('#state-NT li').length,4)
      assert.deepEqual(grants['241111'][189].values,['7','204','7','42','33','<5','437','23','16'])
      assert.deepEqual(grants['221214'][189].values,['-','<5','-','-','-','-','<5','-','<5'])
      assert.equal(html.querySelector('#example').getAttribute('data-pair'),'241111, 254499')
    }
    if(visa===491){
      assert.ok(dataset.citation.includes('16–26'))
      assert.ok(html.querySelector('article').text.includes(prefix?'pages 16–25':'第 16 至 25 页'))
      assert.ok(html.querySelector('#state-ACT summary').text.includes(prefix?'3 occupations tied':'3 个职业并列'))
      assert.deepEqual(grants['342413'][491].values,['-','-','-','<5','-','-','-','-','-'])
      assert.deepEqual(grants['351311'][491].values,['24','263','61','85','123','99','169','113','-'])
      assert.deepEqual(grants['221111'][491].values,['29','66','133','58','105','254','105','53','-'])
      assert.deepEqual(grants['132211'][491].values,['14','<5','-','7','9','5','<5','24','-'])
    }
    assert.equal(dataset.isBasedOn,pdf)
    assert.equal(dataset.license.url,url+'#reuse')
    const reuse=html.querySelector('#reuse')
    assert.ok(reuse.text.includes(dataset.creator.name))
    assert.deepEqual(reuse.querySelectorAll('a').map(a=>a.getAttribute('href')),['https://www.homeaffairs.gov.au/access-and-accountability/using-our-website/copyright-and-disclaimer','https://creativecommons.org/licenses/by/3.0/au/',prefix+'/terms.html'])
    const download=html.querySelector('a[download]').getAttribute('href')
    assert.equal(dataset.distribution.contentUrl,origin+download)
    assert.equal(dataset.distribution.encodingFormat,'text/csv')
    const csv=load(download).replace(/^\uFEFF/,'').trimEnd().split('\n')
    assert.equal(csv.length,visa===189?168:visa===491?347:byState?330:387)
    assert.ok(dimensions.every(year=>csv[0].includes('Primary_'+visa+(visa===189?'_Intended_residence_':'_')+year.replace('–','_'))))
    const exported=new Set()
    for(const line of csv.slice(1)){
      const fields=Array.from(line.matchAll(/"((?:[^"]|"")*)"(?=,|$)/g),m=>m[1])
      assert.equal(fields.length,dimensions.length+4)
      const [code,en,zh]=fields,record=grants[code][visa]
      assert.ok(en&&zh&&!exported.has(code))
      assert.ok(!/\s/.test(zh),'Unexpected search terms in CSV label '+code)
      exported.add(code)
      assert.deepEqual(fields.slice(3,-1),record.values)
      assert.equal(fields.at(-1),pdf+'#page='+record.page)
    }
    assert.deepEqual(html.querySelectorAll('#lookup .scroll-table thead th').slice(1,-1).map(n=>n.text),dimensions)
    const related=byState?(visa===189?[190,491]:[189]).map(v=>({
      v,rows:JSON.parse(read('/tools/i18n/state-'+(v===190?'grants':v)+'.json')).grants
    })):[]
    const opposite=visa===491?190:491
    const pairs=byState&&visa!==189?JSON.parse(read(visa===491?'/tools/i18n/state-grants.json':'/tools/i18n/state-491.json')).grants:null
    if(pairs){
      assert.equal(html.querySelectorAll('a.counterpart').length,277)
      assert.deepEqual(html.querySelectorAll('#state-comparison thead th').slice(1).map(n=>n.text),['190','491'])
    }
    const expected=new Set(Object.keys(grants).filter(code=>grants[code][visa]))
    for(const row of html.querySelectorAll('#lookup .scroll-table tbody tr')){
      const code=row.querySelector('th').text.slice(0,6)
      assert.ok(expected.delete(code),'Unknown or repeated code '+code)
      const {values,page}=grants[code][visa]
      assert.deepEqual(row.querySelectorAll('td').slice(0,-1).map(n=>n.text),values)
      assert.equal(row.getAttribute('id'),'code-'+code)
      assert.equal(row.querySelector('th a').getAttribute('href'),'#code-'+code)
      assert.equal(row.querySelector('td a').getAttribute('href'),pdf+'#page='+page)
      const regions=row.querySelectorAll('a.region-link')
      assert.deepEqual(regions.map(a=>a.getAttribute('href')),related.filter(({v,rows})=>rows[code]?.[v])
        .map(({v})=>prefix+'/'+v+'-grants/2025-26/#code-'+code))
      for(const a of regions){
        const dimension=visa===189?(prefix?'Sponsoring state or territory':'担保州或领地'):(prefix?'Intended residence':'预计居住地')
        assert.equal(a.getAttribute('aria-label'),code+' · '+a.text+' · '+dimension)
      }
      if(pairs){
        const other=pairs[code]?.[opposite]
        const link=row.querySelector('a.counterpart')
        if(other){
          assert.equal(link.getAttribute('href'),prefix+'/'+opposite+'-grants/2025-26/#code-'+code)
          assert.equal(Number(link.getAttribute('data-page')),other.page)
          assert.deepEqual(link.getAttribute('data-values').replaceAll('&lt;','<').split('|'),other.values)
        }else{
          assert.ok(!link)
          assert.ok(row.querySelector('.unlisted').text.includes(String(opposite)))
        }
      }
    }
    assert.equal(expected.size,0,'Missing grant records')
  }
  // Include wrappers the lightweight parser can discard around form controls.
  anchors.set(url,new Set(Array.from(source.matchAll(/<[a-z][^>]*?\sid=["']([^"']+)["']/ig),m=>m[1])))
  links.set(url,html.querySelectorAll('a[href]').map(a=>new URL(a.getAttribute('href'),url)).filter(a=>a.origin===origin))
}
const practiceRoute='/pte/practice/',practiceURL=origin+practiceRoute
const practice=parse(load(practiceRoute))
checkIndexPolicy(practice,responseHeaders.get(practiceRoute)||'',practiceURL,false)
assert.equal(practice.querySelector('link[rel=canonical]').getAttribute('href'),practiceURL)
assert.equal(practice.querySelectorAll('main h1').length,1)
assert.deepEqual(revision(practice,revisions[practiceURL]),revisions[practiceURL])
seen.add(practiceURL)
// The studio routes these fragments in JavaScript after member sign-in.
anchors.set(practiceURL,new Set(['speaking','writing','reading','listening','mock','review','history','pack','plan','stars','flash','words','templates','goals']))
links.set(practiceURL,practice.querySelectorAll('main a[href],.practice-guide a[href]').map(a=>new URL(a.getAttribute('href'),practiceURL)))
assert.equal(tasks.length,22)
assert.equal(landings.length,27)
for(const {url,key,t} of landings){
 const base=origin+url,doc=parse(load(url))
 checkIndexPolicy(doc,responseHeaders.get(url)||'',base,false)
 assert.equal(doc.querySelector('link[rel=canonical]').getAttribute('href'),base)
 assert.equal(doc.querySelectorAll('main h1').length,1)
 assert.deepEqual(revision(doc,revisions[base]),revisions[base])
 for(const [set,text] of [[titles,doc.querySelector('title').text],[descriptions,doc.querySelector('meta[name=description]').getAttribute('content')]]){
  assert.ok(text&&!set.has(text),base)
  set.add(text)
 }
 assert.equal(doc.querySelector('a.begin').getAttribute('href'),practiceRoute+'#'+key)
 if(t){
  assert.ok(doc.querySelector('article .prompt')?.text.trim())
  anchors.get(practiceURL).add(key)
 }
 seen.add(base)
 anchors.set(base,new Set(['top']))
 links.set(base,doc.querySelectorAll('main a[href]').map(a=>new URL(a.getAttribute('href'),base)))
}
assert.deepEqual(new Set(urls),seen,'Sitemap differs from public pages')
const sitePages=Array.from(directory.matchAll(/\]\((https:\/\/reway\.com\.au\/[^)]+|https:\/\/reway\.com\.au\/)\)/g),m=>m[1]).filter(link=>!link.endsWith('.csv'))
assert.deepEqual(sitePages.sort(),[...seen].sort(),'Unexpected or duplicate text directory URL')
const codes=new Set(JSON.parse(read('/pr/catalog.json')).occupations.flatMap(row=>Object.values(row.codes)))
const listed=new Map()
const reachable=new Set([origin+'/'])
for(const url of reachable)for(const link of links.get(url)||[]){
  const base=link.origin+link.pathname
  if(!seen.has(base))continue
  reachable.add(base)
  assert.ok(!link.searchParams.has('occupation'),'Use a finder fragment instead: '+link.href)
  if(link.hash.startsWith('#find/')){
    const code=link.hash.slice(6)
    assert.ok(base===origin+(url.startsWith(origin+'/en/')?'/en':'')+'/pr/'&&anchors.get(base).has('find')&&codes.has(code),'Invalid occupation link: '+link.href)
    if(!listed.has(url))listed.set(url,new Set())
    listed.get(url).add(code)
    continue
  }
  if(link.hash&&!link.hash.startsWith('#/')&&!anchors.get(base).has(decodeURIComponent(link.hash.slice(1))))
    throw Error('Missing anchor on '+url+' linking to '+link.href)
}
for(const l of languages)assert.deepEqual(listed.get(origin+l.path+'/anzsco/'),codes,'Incomplete occupation directory: '+l.path)
for(const l of languages){
 const base=origin+l.path
 assert.ok(links.get(base+'/').some(link=>link.href===base+'/190-grants/2025-26/'),'Missing homepage state dataset link')
 assert.ok(links.get(base+'/').some(link=>link.href===base+'/190-grants/'),'Missing homepage dataset link')
 for(const code of ['511111','511112']){
  assert.ok(links.get(base+'/anzsco/'+code+'/').some(link=>link.href===base+'/190-grants/#compare'),'Missing comparison for '+code)
 }
}
assert.deepEqual(reachable,seen,'Public URLs missing navigation from the homepage')
// The production server issues HTTP redirects. Keep static-host fallbacks in sync.
for(const [alias,target] of [['/pte.html','/pte/'],['/pte-guide.html','/pte/guide/']]){
  const fallback=parse(read(alias))
  assert.equal(fallback.querySelector('link[rel=canonical]').getAttribute('href'),origin+target)
  assert.equal(fallback.querySelector('meta[http-equiv=refresh]').getAttribute('content'),'0;url='+target)
  assert.equal(fallback.querySelector('a').getAttribute('href'),target)
  assert.ok(seen.has(origin+target))
  assert.ok(!seen.has(origin+alias))
  if(live){
    const suffix='?example=a%2Fb&language=zh'
    for(const path of [alias,alias.slice(0,-5)]){
      const response=await fetch(origin+path+suffix,{redirect:'manual',signal:AbortSignal.timeout(15000)})
      assert.equal(response.status,308,path)
      assert.equal(response.headers.get('location'),origin+target+suffix,path)
      await response.body?.cancel()
    }
  }
}
const missing=read('/404.html')
const recovery=parse(missing)
assert.equal(recovery.querySelector('h1 [lang=en]').text,'Page not found')
assert.ok(recovery.querySelector('h1').text.includes('找不到此页面'))
assert.ok(recovery.querySelector('div[lang=en] p').text.includes('out of date'))
assert.match(recovery.querySelector('meta[name="robots"]').getAttribute('content'),/noindex/)
for(const {path:prefix} of languages){
  for(const destination of ['/','/anzsco/#directory','/points/','/pte/guide/','/migration/']){
    const target=new URL(prefix+destination,origin)
    assert.ok(recovery.querySelector('main a[href="'+prefix+destination+'"]'))
    assert.ok(seen.has(origin+target.pathname))
    if(target.hash)assert.ok(anchors.get(origin+target.pathname).has(target.hash.slice(1)))
  }
  if(live)for(const path of ['/404','/404.html','/missing-page-seo-check']){
    const response=await fetch(origin+prefix+path,{redirect:'manual',signal:AbortSignal.timeout(15000)})
    assert.equal(response.status,404)
    assert.ok((await response.text()).replaceAll('\r\n','\n')===missing,'Wrong recovery page for '+prefix+path)
  }
}
console.log(live?'Production':'Local',urls.length,'unique reachable public pages,',languages.length*excluded.length,'excluded pages')
