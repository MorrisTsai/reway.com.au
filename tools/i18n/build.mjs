import {pages as landings,buildPractice} from './pte-pages.mjs'
import {trends} from './grant-trends.mjs'
import {previewTags} from './preview.mjs'
import {lodgementTables} from './lodgements.mjs'
// Writes /<language>/… pages from the source pages and the files in i18n/<language>/.
//   node tools/i18n/build.mjs
import fs from 'node:fs'
import {grantChart} from './grant-chart.mjs'
import {revision} from './page-revision.mjs'
import path from 'node:path'
import {parse} from 'node-html-parser'
import {languages,pages} from '../../i18n/languages.js'
import {translator,spaced,inline,cjk} from '../../i18n/translate.js'
import {site,attrs,htmlOptions,sourceTemplate} from './extract.mjs'
const origin='https://reway.com.au'
const catalogs={'/visa/':'site','/study/':'site','/graduate/':'site','/contact/':'site','/anzsco/261312-vs-261313/':'site','/anzsco/511112/':'site','/anzsco/511111/':'site','/anzsco/241111/':'site','/pte/':'site pte','/pte/guide/':'site pte','/pte/exam/':'site pte','/faq/':'site','/190-grants/':'site','/190-grants/2025-26/':'site','/491-grants/2025-26/':'site','/189-grants/2025-26/':'site','/points/':'site','/anzsco/':'site','/':'site','/privacy.html':'site','/terms.html':'site','/account/':'site account services','/account/report.html':'site account pr data services','/pr/':'site pr data services','/migration/':'site library data cases services'}
const file=page=>page.endsWith('/')?page.slice(1)+'index.html':page.slice(1)
const load=code=>Object.assign({},...fs.readdirSync(path.join(site,'i18n',code)).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(site,'i18n',code,f),'utf8'))))
const block=(name,body)=>`<!-- ${name}:start -->${body}<!-- ${name}:end -->`
const between=name=>new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`)
const locale=(page,l)=>page==='/migration/'&&l===languages[0]?'zh-Hant':l.code
// Static source pages only need the language link to follow the current section.
function languageRuntime(page,current){
 if(page.includes('-grants/'))return ''
 if(current===languages[0]&&open.includes(page)&&page!=='/pr/'&&page!=='/migration/'){
  return `<script>(()=>{const sync=()=>{for(const link of document.querySelectorAll('a[data-language]'))link.hash=location.hash};document.addEventListener('DOMContentLoaded',sync);window.addEventListener('hashchange',sync);document.addEventListener('click',e=>{if(e.target.closest?.('a[data-language]'))sync()})})()</script>`
 }
 return '<script type="module" src="/i18n/i18n.js"></script>'
}
const alternates=(page,current)=>block('languages-head',`<meta name="i18n" content="${catalogs[page]}">${page.includes('account')?'':languages.map(l=>`<link rel="alternate" hreflang="${locale(page,l)}" href="${origin+l.path+page}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${origin+page}">`}${languageRuntime(page,current)}`)
const switcher=(page,current)=>block('languages',languages.filter(l=>l!==current).map(l=>`<a class="language-link" data-language href="${l.path+page}" hreflang="${locale(page,l)}" lang="${locale(page,l)}">${locale(page,l)==='zh-Hant'?'繁體中文':l.name}</a>`).join(''))
const mark=(html,page,l)=>{
 for(const name of ['languages-head','languages'])if(!between(name).test(html))throw Error(page+' needs <!-- '+name+':start --><!-- '+name+':end -->')
 return html.replace(between('languages-head'),()=>alternates(page,l)).replace(between('languages'),()=>switcher(page,l))
}
const enc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const marks=/[、，。；：（）「」]/
const open=pages.filter(p=>!p.includes('account')&&!/privacy|terms/.test(p))
// Derive structured data from the finished translation so each URL describes itself.
// The first term is the display label. Remaining terms are search synonyms.
const occupationLabel=label=>label.text.split(' ')[0]
function occupationAliases(label,entry,code){
 const alt=code==='241111'?'幼师 幼師 幼儿园老师 幼兒園老師 幼稚园老师 幼稚園老師 学前教师 學前教師 幼儿园教师 幼兒園教師 幼稚園教師 幼稚园教师':
  code==='511112'?'项目协调员 项目管理员 項目協調員 項目管理員 專案協調員 專案管理員':code==='511111'?'合約管理員 合约管理员':''
 return [...new Set([...label.text.split(' '),...label.tw.split(' '),...alt.split(' '),...entry.aliases].filter(Boolean))].join('|')
}
const occupationGuides=new Map([
 ['261312','261312-vs-261313'],['261313','261312-vs-261313'],
 ['241111','241111'],['511111','511111'],['511112','511112']
])
function guideTitle(l,code,title,section=''){
 const slug=occupationGuides.get(code)
 return slug?'<a href="'+l.path+'/anzsco/'+slug+'/'+section+'">'+enc(title)+'</a>':enc(title)
}
function directory(l){
 const read=name=>JSON.parse(fs.readFileSync(path.join(site,'pr',name+'.json'),'utf8'))
 const {date,occupations}=read('catalog'),labels=read('labels'),index=read('search-index')
 const {grants,regional}=read('grants')
 const rows=occupations.map(({name,codes},i)=>{
  if(labels[i]?.name!==name||!labels[i].text)throw Error('Missing occupation label: '+name)
  if(!Object.values(codes).includes(index[i].code))throw Error('Occupation index mismatch: '+name)
  const title=l===languages[0]?occupationLabel(labels[i])+' · '+name:name
  const links=[...new Set(Object.values(codes))].map(code=>{
   if(!/^\d{6}$/.test(code))throw Error('Invalid occupation code: '+code)
   const years=Object.keys(codes).filter(y=>codes[y]===code).join(' / ')
   const detail=`<a href="${l.path}/pr/#find/${code}">${code}</a> <small>(${years})</small>`
   const national=grants[code]?.[190]
   const zh=l===languages[0]
   const target=(national?'code-':'other-')+code
   const history=national||grants[code]?.[189]||regional.grants[code]
    ? ' · <a href="'+l.path+'/190-grants/#'+target+'" aria-label="'+code+(zh?' 2020–25 历年核签':' 2020–25 historical grants')+'">2020–25</a>' : ''
   const current=Object.entries(stateReports).filter(([visa,report])=>report.data.grants[code]?.[visa]).map(([visa])=>{
    const dimension=visa==='189'?(zh?'预计居住地':'intended residence'):(zh?'担保州或领地':'sponsoring state or territory')
    return '<a href="'+l.path+'/'+visa+'-grants/2025-26/#code-'+code+'" aria-label="'+code+' 2025–26 '+visa+' '+dimension+'">'+visa+'</a>'
   })
   return detail+history+(current.length?'<span class="grant-years">2025–26 '+current.join(' ')+'</span>':'')
  })
  return `<li data-alias="${enc(occupationAliases(labels[i],index[i],index[i].code)).replaceAll('"','&quot;')}"><span>${guideTitle(l,index[i].code,title)}</span><span>${links.join('<br>')}</span></li>`
 })
 return block('directory',`<p>Reway · ${date} · ${rows.length}</p><p>${l===languages[0]?"点击 2020–25 查看全澳各财年的主申请人核签数。2025–26 按签证类别查看，189 按预计居住地统计，190 和 491 按担保州或领地统计。没有链接表示该表未列出此代码。":"Follow 2020–25 for annual national primary grants. For 2025–26, choose 189 for intended residence or 190 and 491 for the sponsoring state or territory. A missing link means the table does not list that code."}</p><ul id="occupation-list">\n${rows.join('\n')}\n</ul>`)
}
const grantsDownload='/190-grants/primary-grants-2020-2025.csv'
const stateDownload='/190-grants/2025-26/primary-190-by-state-2025-26.csv'
const stateData=JSON.parse(fs.readFileSync(path.join(site,'tools/i18n/state-grants.json'),'utf8'))
const regionalStateData=JSON.parse(fs.readFileSync(path.join(site,'tools/i18n/state-491.json'),'utf8'))
const regionalStateDownload='/491-grants/2025-26/primary-491-by-state-2025-26.csv'
const stateReports={
 189:{data:JSON.parse(fs.readFileSync(path.join(site,'tools/i18n/state-189.json'),'utf8')),download:'/189-grants/2025-26/primary-189-intended-residence-2025-26.csv',count:167,start:1,end:6,pages:'1–6, 26'},
 190:{data:stateData,download:stateDownload,count:329,start:6,end:15,pages:'6–15, 26'},
 491:{data:regionalStateData,download:regionalStateDownload,count:346,start:16,end:25,pages:'6, 16–26'}
}
function bilingualDownload(root,path){
 const name=root.querySelector('a[download][href="'+path+'"]')?.text.trim()
 if(!name)throw Error('Missing download label '+path)
 return {'@type':'DataDownload',name,contentUrl:origin+path,encodingFormat:'text/csv',inLanguage:['zh-CN','en']}
}
function writeGrantsCsv(records,names,url,dimensions,download,visa){
 const columns=['ANZSCO','Occupation_EN','Occupation_ZH',...dimensions.map(y=>'Primary_'+visa+(visa===189?'_Intended_residence_':'_')+y.replace('–','_')),'Source_PDF']
 const rows=records.map(([code,v])=>{
  const {page,values}=v[visa]
  if(!/^\d{6}$/.test(code)||values.some(n=>!/^(?:\d+|<5|-)$/.test(n)))throw Error('Unexpected grant value '+code)
  return [code,...names.get(code),...values,url+'#page='+page]
 })
 writeCsv(columns,rows,download)
}
const combinedDownload='/190-grants/primary-189-190-491-2020-2025.csv'
function writeCombinedGrants(source,names){
 const {grants,regional,years,url}=source
 if(url!==regional.url||years.join()!==regional.years.join())throw Error('Incompatible release periods')
 const rows=[]
 const codes=new Set([...Object.keys(grants),...Object.keys(regional.grants)])
 for(const code of [...codes].sort())for(const visa of [189,190,491]){
  const record=visa===491?regional.grants[code]:grants[code]?.[visa]
  if(!record)continue
  if(!/^\d{6}$/.test(code)||record.values.length!==years.length||
     record.values.some(n=>!/^(?:\d+|<5|-)$/.test(n)))throw Error('Invalid grants for '+code)
  rows.push([code,...names.get(code),String(visa),...record.values,url+'#page='+record.page])
 }
 writeCsv(['ANZSCO','Occupation_EN','Occupation_ZH','Subclass',
  ...years.map(y=>'Primary_grants_'+y.replace('–','_')),'Source_PDF'],rows,combinedDownload)
}
function writeCsv(columns,rows,download){
 function quote(value){
  if(value!=='-'&&/^\s*[=+@-]/.test(value))throw Error('Unsafe spreadsheet value')
  return '"'+value.replaceAll('"','""')+'"'
 }
 // UTF-8 BOM keeps Chinese labels readable when opened directly in Excel.
 const body=[columns,...rows].map(row=>row.map(quote).join(',')).join('\r\n')
 fs.writeFileSync(path.join(site,download),'\ufeff'+body+'\r\n')
}
function otherGrants(source,names,aliases,zh){
 return block('other-grants',[false,true].map(shared=>grantSupplement(source,names,aliases,zh,shared)).join('\n'))
}
function grantSupplement(source,names,aliases,zh,shared){
 const {grants,regional,years,url}=source
 const codes=[...new Set([...Object.keys(grants),...Object.keys(regional.grants)])].filter(code=>Boolean(grants[code]?.[190])===shared&&(grants[code]?.[189]||regional.grants[code])).sort()
 const rows=[]
 for(const code of codes){
  let first=true
  for(const [visa,data] of [[189,grants[code]?.[189]],[491,regional.grants[code]]]){
   if(!data)continue
   let attrs=first?' id="other-'+code+'"':''
   if(first&&!shared)attrs+=' data-alias="'+enc(aliases.get(code)).replaceAll('"','&quot;')+'"'
   first=false
   rows.push('<tr'+attrs+'><th scope="row">'+code+' · '+visa+' <small>'+enc(names.get(code))+'</small></th>'+
    data.values.map(value=>'<td>'+enc(value)+'</td>').join('')+
    '<td><a href="'+url+'#page='+data.page+'">p. '+data.page+'</a></td></tr>')
  }
 }
 const captionId=shared?'shared-caption':'other-caption'
 const title=shared
  ? (zh?'已在 190 表中找到职业？查看其中 '+codes.length+' 个职业的 189 或 491 核签记录':'Found your occupation in the 190 table? Compare 189 or 491 grants for '+codes.length+' of those occupations')
  : zh?'190 表中查不到职业代码？查看另外 '+codes.length+' 个职业的 189 或 491 核签记录':'Missing a code in the 190 table? Check 189 or 491 grants for '+codes.length+' more occupations'
 const caption=shared
  ? (zh?'2020–21 至 2024–25 财年 · 190 表内职业的 189 和 491 签证主申请人核签数':'Primary 189 and 491 grants for occupations also in the 190 table, 2020–21 to 2024–25')
  : zh?'189 和 491 签证主申请人核签数（仅列 190 表未列出的职业）':'Primary 189 and 491 grants for occupations absent from the 190 table'
 return '<details><summary>'+title+'</summary><div class="scroll-table" tabindex="0" role="region" aria-labelledby="'+captionId+'">'+
  '<table class="national"><caption id="'+captionId+'">'+caption+'</caption><colgroup><col class="occupation"><col span="5"><col class="source"></colgroup><thead><tr><th scope="col">ANZSCO · '+(zh?'签证':'Visa')+'</th>'+
  years.map(year=>'<th scope="col">'+year+'</th>').join('')+'<th scope="col">PDF</th></tr></thead><tbody>\n'+rows.join('\n')+'\n</tbody></table></div></details>'
}
function stateLeaders(names,zh,source,visa){
 const {states,grants,url}=source
 const regions=zh?['澳大利亚首都领地','新南威尔士州','北领地','昆士兰州','南澳大利亚州','塔斯马尼亚州','维多利亚州','西澳大利亚州']:['Australian Capital Territory','New South Wales','Northern Territory','Queensland','South Australia','Tasmania','Victoria','Western Australia']
 const lists=states.slice(0,8).map((state,i)=>{
  const rows=Object.entries(grants).map(([code,data])=>({code,count:Number(data[visa].values[i]),page:data[visa].page}))
   .filter(row=>row.count>=5).sort((a,b)=>b.count-a.count||a.code.localeCompare(b.code))
  if(!rows.length||(visa!==189&&rows.length<5))throw Error('Insufficient published counts for '+state)
  const selected=rows.filter(row=>row.count>=(rows[4]?.count??5))
  const label=regions[i]+' ('+state+')'
  const items=selected.map(({code,count,page})=>{
   const rank=selected.findIndex(r=>r.count===count)+1
   const tie=selected.filter(r=>r.count===count).length>1
   const position=zh?(tie?'并列第 ':'第 ')+rank+' 名':(tie?'Joint ':'')+'#'+rank
   const title=names.get(code)[zh?1:0]
   return '<li><strong>'+position+'</strong> · <a href="#code-'+code+'">'+enc(title)+' ('+code+')</a> · '+count+(zh?' 人':' grants')+' · <a href="'+url+'#page='+page+'">PDF p. '+page+'</a></li>'
  })
  const leader=selected[0]
  const joint=selected.filter(r=>r.count===leader.count).length
  const first=joint>1?(zh?joint+' 个职业并列第一':joint+' occupations tied for first'):enc(names.get(leader.code)[zh?1:0])
  return '<details id="state-'+state+'" data-state="'+state+'"><summary><strong>'+label+'</strong> · '+first+' · '+leader.count+(zh?' 人':' grants')+'</summary><ul>'+items.join('\n')+'</ul><p><a href="#state-'+state+'">'+state+(zh?' 排名链接':' ranking link')+'</a></p></details>'
 })
 return block('leaders',lists.join('\n'))
}
// Keep intended residence separate from the two sponsored visa comparison columns.
function regionalLinks(code,visa,language){
 const zh=language===languages[0]
 const other=(visa===189?[190,491]:[189]).filter(v=>stateReports[v].data.grants[code]?.[v])
 if(!other.length)return ''
 const label=visa===189?(zh?'担保州或领地':'Sponsoring state or territory'):(zh?'预计居住地':'Intended residence')
 const links=other.map(v=>'<a class="region-link" href="'+language.path+'/'+v+'-grants/2025-26/#code-'+code+'" aria-label="'+code+' · '+v+' · '+label+'">'+v+'</a>')
 return '<small>'+label+' · '+links.join(' / ')+'</small>'
}
function stateCounterpart(code,visa,language){
 const target=visa===190?491:190
 const source=target===190?stateData:regionalStateData
 const entry=source.grants[code]?.[target]
 const zh=language===languages[0]
 if(!entry)return '<small class="unlisted">'+target+(zh?' 表未列':' not listed')+'</small>'
 const label=zh?'对照 '+target:'Compare '+target
 const link=language.path+'/'+target+'-grants/2025-26/#code-'+code
 return '<a class="counterpart" href="'+link+'" aria-label="'+label+' · '+code+'" data-values="'+enc(entry.values.join('|'))+'" data-page="'+entry.page+'">'+label+'</a>'
}
function grantsTable(l,byState,visa,part='directory'){
 const read=name=>JSON.parse(fs.readFileSync(path.join(site,'pr',name+'.json'),'utf8'))
 const source=byState?stateReports[visa].data:read('grants')
 const {grants,url}=source,csvNames=new Map()
 const dimensions=byState?source.states:source.years
 const labels=read('labels'),names=new Map(),aliases=new Map(),index=read('search-index')
 read('catalog').occupations.forEach(({codes,name},i)=>{
  if(labels[i].name!==name)throw Error('Catalog mismatch '+name)
  for(const code of Object.values(codes)){
   const namesBefore=csvNames.get(code)?.[0]
   names.set(code,l===languages[0]?occupationLabel(labels[i])+' · '+name:name)
   csvNames.set(code,[name,occupationLabel(labels[i])])
   const terms=occupationAliases(labels[i],index[i],code)
   // Some ANZSCO codes have different names across classification years.
   const previous=aliases.get(code)
   if(previous&&namesBefore!==name){
    aliases.set(code,[...new Set([...previous.split('|'),namesBefore,...terms.split('|')])].join('|'))
   }else if(!previous)aliases.set(code,terms)
  }
 })
 if(part==='leaders')return stateLeaders(csvNames,l===languages[0],source,visa)
 if(part==='other')return otherGrants(source,names,aliases,l===languages[0])
 const alternate190=visa===190?(byState?read('grants'):stateData).grants:null
 const periodPath=l.path+'/190-grants/'+(byState?'':'2025-26/')
 const periodLabel=l===languages[0]
  ?(byState?'全澳 · 2020–21 至 2024–25':'分州 · 2025–26')
  :(byState?'National · 2020–21 to 2024–25':'By state · 2025–26')
 const records=Object.entries(grants).filter(([,v])=>v[visa])
 const expected=byState?'ACT,NSW,NT,QLD,SA,TAS,VIC,WA,Not specified':'2020–21,2021–22,2022–23,2023–24,2024–25'
 if(records.length!==(byState?stateReports[visa].count:386)||dimensions.join()!==expected)throw Error('Review subclass '+visa+' source coverage')
 if(l===languages[0])writeGrantsCsv(records,csvNames,url,dimensions,byState?stateReports[visa].download:grantsDownload,visa)
 if(l===languages[0]&&!byState)writeCombinedGrants(source,csvNames)
 return block('directory',records.map(([code,v])=>{
  const {page,values}=v[visa]
  if(!names.has(code)||values.length!==dimensions.length||(byState?page<stateReports[visa].start||page>stateReports[visa].end:page<24||page>30))throw Error('Check visa grant record '+code)
  const label=l===languages[0]?'只看职业代码 ':'Show occupation code '
  const related=byState?[]:[grants[code]?.[189]&&189,source.regional.grants[code]&&491].filter(Boolean)
  const supplement=related.length?'<small><a href="#other-'+code+'">'+related.join(' / ')+(l===languages[0]?' 历年核签':' grant history')+'</a></small>':''
  const period=alternate190?.[code]?.[190]
   ? '<small><a class="period-link" href="'+periodPath+'#code-'+code+'" aria-label="'+code+' · 190 · '+periodLabel+'">'+periodLabel+'</a></small>':''
  const permalink='<a href="#code-'+code+'" aria-label="'+label+code+'">'+code+'</a>'
  return '<tr id="code-'+code+'" data-alias="'+enc(aliases.get(code)).replaceAll('"','&quot;')+'"><th scope="row">'+permalink+' <small>'+guideTitle(l,code,names.get(code),byState?(visa===189||code==='241111'?'#grants-2025-26':'#lodgements-2025-26'):'')+'</small>'+(byState?(visa===189?'':stateCounterpart(code,visa,l))+regionalLinks(code,visa,l):'')+supplement+period+'</th>'+values.map(x=>'<td>'+enc(x)+'</td>').join('')+'<td><a href="'+url+'#page='+page+'">p. '+page+'</a></td></tr>'
 }).join('\n'))
}
// The regulations and their endnotes share one Federal Register URL.
function sourceDocuments(){
 const docs=JSON.parse(fs.readFileSync(path.join(site,'migration/data/catalog.json'),'utf8'))
 const seen=new Set()
 return docs.filter(({sourceUrl})=>{
  if(!/^https:\/\/(?:www\.legislation|www\.mara|immi\.homeaffairs)\.gov\.au\//.test(sourceUrl))throw Error('Check library source '+sourceUrl)
  if(seen.has(sourceUrl))return false
  seen.add(sourceUrl)
  return true
 })
}
function occupationGrants(page,l){
 const zh=l===languages[0],code=page.split('/')[2],software=code==='261312-vs-261313'
 const heading=software
  ? (zh?'261312 和 261313 的 491 与 189 核签数如何分布？':'Where were 491 and 189 grants recorded for 261312 and 261313?')
  : (zh?code+' 各州担保的 190 和 491 签证获批人数':'190 and 491 grants by sponsoring jurisdiction for '+code)
 const detail=software
  ? (zh?'新州担保的 491 签证中，开发程序员有 73 人获批，软件工程师有 132 人获批。189 签证按预计居住地统计，计划住在新州的两类职业分别有 21 人和 41 人获批。':'NSW sponsored 73 Developer Programmers and 132 Software Engineers granted subclass 491 visas. For subclass 189, 21 Developer Programmers and 41 Software Engineers listed NSW as their intended residence.')
  : code==='511111'
  ? (zh?'昆州担保的合同管理员中，13 人获批 190，9 人获批 491。新州的 190 栏只公布了少于五人，无法据此算出两类签证的确切合计。':'Queensland sponsored 13 Contract Administrators granted a 190 visa and 9 granted a 491 visa. NSW reported fewer than five for subclass 190, so the exact NSW total across both visas is unavailable.')
  : (zh?'首都领地担保的项目管理员中，16 人获批 190，9 人获批 491。新州担保的 491 有 28 人获批，190 则少于五人。':'The ACT sponsored 16 Program or Project Administrators granted a 190 visa and 9 granted a 491 visa. NSW recorded 28 grants for subclass 491 and fewer than five for subclass 190.')
 const tables=(software?[491,189]:[null]).map(visa=>{
  const cols=(software?['261312','261313'].map(c=>[c,visa]):[[code,190],[code,491]]).map(([c,v])=>{
   const data=stateReports[v].data,record=data.grants[c][v]
   return {label:software?c:v,href:l.path+'/'+v+'-grants/2025-26/#code-'+c,record,data}
  })
  const dimension=visa===189?(zh?'预计居住地':'Intended residence'):(zh?'担保地区':'Sponsor')
  const caption=(visa||code)+(zh?' · 2025–26 财年主申请人核签数':' · 2025–26 primary visa grants')
  const head=cols.map(c=>'<th scope="col"><a href="'+c.href+'">'+c.label+'</a></th>').join('')
  const rows=cols[0].data.states.map((s,i)=>{
   if(cols.some(c=>c.data.states[i]!==s))throw Error('Mismatched grant jurisdictions')
   return '<tr><th scope="row">'+(zh&&s==='Not specified'?'未注明':s)+'</th>'+cols.map(c=>'<td>'+enc(c.record.values[i])+'</td>').join('')+'</tr>'
  })
  const refs=cols.map(c=>'<a href="'+c.data.url+'#page='+c.record.page+'">'+c.label+' · PDF p. '+c.record.page+'</a>')
  return '<table id="fy26-'+(visa||code)+'" style="width:100%;text-align:left;font-variant-numeric:tabular-nums"><caption>'+caption+'</caption><thead><tr><th scope="col">'+dimension+'</th>'+head+'</tr></thead><tbody>'+rows.join('\n')+'</tbody></table><p>'+cols[0].data.release+' · '+refs.join(' · ')+'</p>'
 })
 const note=zh?'仅统计主申请人。&lt;5 表示少于五人，横线沿用原表标记，不按零计算。核签人数不能用来推算获邀概率。':'Primary applicants only. &lt;5 means fewer than five. Dashes are reproduced as published and are not counted as zero. Grant counts do not predict invitation chances.'
 return block('occupation-grants','<h2 id="grants-2025-26">2025–26 · '+heading+'</h2><p>'+detail+'</p>'+tables.join('\n')+'<p>'+note+' <a href="'+stateData.url+'#page=26">Department of Home Affairs · PDF p. 26</a></p>'+lodgementTables(software?['261312','261313']:[code],zh,stateReports))
}
function structured(html,page,l){
 if(page==='/190-grants/'){
  const stats=JSON.parse(fs.readFileSync(path.join(site,'pr/grants.json'),'utf8'))
  html=html.replace(between('trends'),()=>block('trends',trends(stats,l.code==='zh-CN')))
 }
 if(html.includes('<!-- occupation-grants:start -->'))html=html.replace(between('occupation-grants'),()=>occupationGrants(page,l))
 if(page==='/migration/'){
  const rows=sourceDocuments().map(({title,shortTitle,version,sourceUrl})=>{
   const label=l===languages[0]?shortTitle+' · '+title:title
   return '<li><a href="'+enc(sourceUrl).replaceAll('"','&quot;')+'"><span>'+enc(label)+'</span><time datetime="'+enc(version)+'">'+enc(version)+'</time></a></li>'
  })
  html=html.replace(between('directory'),()=>block('directory',rows.join('\n')))
 }
 const byState=/^\/(189|190|491)-grants\/2025-26\/$/.test(page)
 const visa=byState?Number(page.slice(1,4)):190
 if(byState)html=html.replace(between('leaders'),()=>grantsTable(l,true,visa,'leaders'))
 if(byState||page==='/190-grants/')html=html.replace(between('directory'),()=>grantsTable(l,byState,visa))
 if(page==='/190-grants/')html=html.replace(between('other-grants'),()=>grantsTable(l,false,visa,'other'))
 if(page==='/pr/'){
  const zh=l===languages[0]
  const reports=Object.entries(stateReports).map(([visa,{data}])=>{
   const codes=Object.keys(data.grants).filter(code=>data.grants[code][visa])
   const label=visa==='189'?(zh?'预计居住地':'intended residence'):(zh?'担保州或领地':'sponsoring state or territory')
   return '<a class="textlink" data-report="'+visa+'" data-codes="'+codes.join(' ')+'" href="'+l.path+'/'+visa+'-grants/2025-26/">'+visa+' · '+label+'</a>'
  })
  const heading=zh?'2025–26 财年主申请人核签数':'2025–26 primary visa grants'
  html=html.replace(between('directory'),()=>block('directory','<details id="grant-reports"><summary>'+heading+'</summary>'+reports.join('')+'</details>'))
 }
 if(page==='/anzsco/')html=html.replace(between('directory'),()=>directory(l))
 if(!open.includes(page))return html
 const root=parse(html,htmlOptions),url=origin+l.path+page
 const chart=root.querySelector('img.grant-chart')
 if(chart){
  const src=chart.getAttribute('src'),id=src.match(/^\/assets\/190-(241111|511111|511112|software|project)-(?:zh|en)\.svg$/)?.[1]
  if(!id)throw Error('Unexpected chart path '+src)
  const table=root.querySelector(id==='project'?'#project-grants':id==='software'||id==='241111'?'#national-grants':'article table')
  fs.writeFileSync(path.join(site,src),grantChart(table,id,l.code==='en'))
 }
 const preview=previewTags(root,site,origin,l.code==='en')
 html=html.replace(/<meta property="og:image"[^>]*>/,()=>preview.tags)
 const organization={'@id':origin+'/#organization'}
 const website={'@id':origin+'/#website'}
 const brandNames=['Reway 留学移民','Reway Education & Migration']
 const graph=[
  {...organization,'@type':'Organization',name:'Reway',alternateName:brandNames,url:origin+'/',logo:origin+'/assets/reway-logo.png'},
  {...website,'@type':'WebSite',name:'Reway',alternateName:brandNames,url:origin+'/',publisher:organization},
  {'@type':page==='/migration/'?'CollectionPage':'WebPage','@id':url+'#page',url,
   name:root.querySelector('title').text,description:root.querySelector('meta[name="description"]').getAttribute('content'),
   inLanguage:locale(page,l),isPartOf:website,publisher:organization}
 ]
 const primary=root.querySelector('main img.grant-chart,main img.points-chart,main img.vista,main img.panel-art')
 if(primary){
  const contentUrl=new URL(primary.getAttribute('src'),url).href
  const vector=contentUrl.endsWith('.svg')
  if(!vector&&contentUrl!==preview.url)throw Error('Primary image differs from preview '+url)
  graph[2].primaryImageOfPage={'@type':'ImageObject',contentUrl,
   encodingFormat:vector?'image/svg+xml':'image/webp',description:preview.alt,
   width:Number(primary.getAttribute('width')),height:Number(primary.getAttribute('height')),
   ...(vector?{thumbnailUrl:preview.url,inLanguage:locale(page,l)}:{})}
  if(vector){
   const label=l.code==='en'?'Download chart (PNG)':'下载图表（PNG）'
   const link='<p><a download href="'+new URL(preview.url).pathname+'">'+label+'</a></p>'
   html=html.replace(between('chart-download'),()=>block('chart-download',link))
  }
 }
 if(page==='/'){
  const wechat=root.querySelector('#contact .wechat-id').text.trim()
  graph[0].description=graph[2].description
  graph[0].contactPoint={
   '@type':'ContactPoint',contactType:'Enquiries',url:url+'#contact',
   name:'Reway · WeChat '+wechat
  }
 }
 const crumbs=root.querySelectorAll('nav.breadcrumbs li')
 if(crumbs.length){
  const id=url+'#breadcrumb'
  graph[2].breadcrumb={'@id':id}
  const itemListElement=crumbs.map((node,i)=>{
   const href=node.querySelector('a')?.getAttribute('href')
   const item=new URL(href??url,url)
   item.hash=''
   return {'@type':'ListItem',position:i+1,name:node.text.trim(),item:item.href}
  })
  graph.push({'@type':'BreadcrumbList','@id':id,itemListElement})
 }
 if(page==='/migration/'){
  graph[2].citation=sourceDocuments().map(({title,sourceUrl})=>({'@type':'CreativeWork',name:title,url:sourceUrl}))
 }
 if(page.startsWith('/anzsco/')||page==='/points/')graph.push({'@type':'Article',mainEntityOfPage:{'@id':url+'#page'},
  ...(root.querySelector('article time')?{datePublished:root.querySelector('article time').getAttribute('datetime')}:{}),
  citation:[...new Set(root.querySelectorAll('article a[href]').map(n=>n.getAttribute('href')).filter(href=>href.startsWith('https://')))],
  image:origin+root.querySelector('img.grant-chart,img.points-chart').getAttribute('src'),
  headline:root.querySelector('h1').text,inLanguage:locale(page,l),author:organization,publisher:organization})
 if(byState||page==='/190-grants/'){
  const source=byState?stateReports[visa].data:JSON.parse(fs.readFileSync(path.join(site,'pr/grants.json'),'utf8'))
  graph.push({'@type':'Dataset','@id':url+'#data',
   name:byState?graph[2].name.replace(/ \| Reway$/,''):root.querySelector('#grant-caption').text,
   description:byState?graph[2].description:root.querySelector('.legal-hero h1 + p').text,
   url,mainEntityOfPage:{'@id':url+'#page'},inLanguage:locale(page,l),publisher:organization,
   creator:{'@type':'Organization',name:'Australian Government Department of Home Affairs'},isBasedOn:source.url,
   license:{'@type':'CreativeWork',name:root.querySelector('#reuse h2').text,url:url+'#reuse'},
   citation:source.release+(byState?' pp. '+stateReports[visa].pages:' pp. 22, 24–30'),temporalCoverage:byState?'2025-07-01/2026-06-30':'2020-07-01/2025-06-30',spatialCoverage:'Australia',
   distribution:bilingualDownload(root,byState?stateReports[visa].download:grantsDownload),
   variableMeasured:l===languages[0]
    ? visa+' 签证主申请人获批人数，按 ANZSCO 职业代码和'+(visa===189?'预计居住州或领地':byState?'担保州或领地':'澳洲财年')+'统计'
    : 'Subclass '+visa+' visa grants to primary applicants by ANZSCO code'+(visa===189?' and intended state or territory of residence':byState?' and sponsoring state or territory':' and Australian financial year')})
 }
 if(page==='/190-grants/'){
  const section=root.querySelector('#compare-visas')
  const {'@type':type,creator,isBasedOn,license,temporalCoverage,spatialCoverage}=graph.at(-1)
  graph.push({'@type':type,'@id':url+'#combined-data',name:section.querySelector('h2').text,
   description:section.querySelector('p').text,url:url+'#compare-visas',publisher:organization,
   creator,isBasedOn,license,temporalCoverage,spatialCoverage,citation:'DA 25/10/00483 pp. 22–36, 125',
   inLanguage:locale(page,l),distribution:bilingualDownload(root,combinedDownload),
   variableMeasured:l===languages[0]?'按 ANZSCO 职业代码、签证类别（189、190、491）和澳洲财年统计的主申请人获批人数':'Primary visa grants by ANZSCO occupation, subclass (189, 190 and 491) and Australian financial year'})
 }
 if(page==='/faq/'){
  const questions=root.querySelectorAll('main section[id]').map(section=>{
   const id=section.getAttribute('id'),name=section.querySelector('h2').text
   const text=section.querySelector('p').text
   const official=['https://immi.homeaffairs.gov.au/','https://www.legislation.gov.au/','https://www.homeaffairs.gov.au/foi/']
   const sources=section.querySelectorAll('a').map(a=>a.getAttribute('href')).filter(href=>official.some(prefix=>href.startsWith(prefix)))
   if(!text||!name||!sources.length)throw Error(url+' invalid FAQ '+id)
   const citation=sources.length===1?sources[0]:sources
   return {'@type':'Question','@id':url+'#'+id,name,acceptedAnswer:{'@type':'Answer',text,citation}}
  })
  if(!questions.length)throw Error(url+' missing answers')
  Object.assign(graph[2],{'@type':'FAQPage',mainEntity:questions})
 }
 const data=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')
 return html.replace('</head>',()=>block('schema','<script type="application/ld+json">'+data+'</script>')+'\n</head>')
}
let missing=0
for(const page of pages){
 const source=path.join(site,file(page)),before=fs.readFileSync(source,'utf8')
 const text=mark(sourceTemplate(before),page,languages[0])
 const original=structured(text,page,languages[0])
 if(original!==before)fs.writeFileSync(source,original)
 for(const l of languages.slice(1)){
  const entries=load(l.code),t=translator(entries,l.code)
  let input=mark(text,page,l)
  if(page==='/pte/guide/'){
   const tips=JSON.parse(fs.readFileSync(path.join(site,'tools/i18n',l.code+'-pte-tips.json'),'utf8'))
   const examples=JSON.parse(fs.readFileSync(path.join(site,'tools/i18n',l.code+'-pte-examples.json'),'utf8'))
   input=input.replace(/<!-- tip:([\w-]+) -->[\s\S]*?<!-- endtip -->/g,(section,id)=>{
    if(!tips[id])throw Error('Missing PTE tip '+id)
    const example=parse(section,htmlOptions).querySelector('.worked-example')
    if(!example)throw Error('Missing PTE example '+id)
    for(const p of example.querySelectorAll('p')){
     if(!cjk.test(p.text))continue
     if(!examples[p.text])throw Error('Missing PTE translation '+id+' '+p.text)
     p.set_content(enc(examples[p.text]))
    }
    return '<p>'+enc(tips[id])+'</p><h4>Worked example</h4>'+example.outerHTML
   })
  }
  const root=parse(input,htmlOptions)
  const tr=s=>{const r=t(s);if(cjk.test(r)&&!entries[s.replace(/\s+/g,' ').trim()]){missing++;console.log(l.code+' '+page+' missing: '+s.trim().slice(0,90))}return r}
  const edits=[]
  const near=n=>n&&(n.nodeType===3?n.text:n.tagName==='BR'?'x':n.nodeType===1&&inline.has(n.tagName)?n.text||'x':'')
  const side=(n,by)=>n.parentNode.childNodes[n.parentNode.childNodes.indexOf(n)+by]
  const url=v=>{
   if(!v||/^(#|[a-z]+:|\/\/)/i.test(v))return v
   const u=new URL(v,origin+page),p=u.pathname.replace(/index\.html$/,'')
   const own=path.join('i18n',l.code,path.basename(p))
   if(/\.txt$/.test(p)&&fs.existsSync(path.join(site,own)))return '/'+own.replaceAll('\\','/')
   return (pages.includes(p)?l.path+p:u.pathname)+u.search+u.hash
  }
  // Changes attributes inside one opening tag and leaves the rest of the page exactly as written.
  const change=(node,values)=>{
   const start=node.range[0],open=input.slice(start).match(/^<[^\s>]+(?:"[^"]*"|'[^']*'|[^'">])*>/)[0]
   let tag=open
   for(const [k,v] of Object.entries(values)){
    const q=enc(v).replace(/"/g,'&quot;'),re=new RegExp('(\\s'+k+'=)(?:"[^"]*"|\'[^\']*\')')
    tag=re.test(tag)?tag.replace(re,(_,x)=>x+'"'+q+'"'):tag.replace(/\s*\/?>$/,e=>' '+k+'="'+q+'"'+e)
   }
   if(tag!==open)edits.push([start,start+open.length,tag])
  }
  const inside=(node,s)=>{const [,open]=input.slice(node.range[0]).match(/^(<(?:"[^"]*"|[^">])*>)/),end=input.indexOf('</script>',node.range[0]);edits.push([node.range[0]+open.length,end,s])}
  const walk=(node,context='')=>{
   if(node.nodeType===3){if(cjk.test(node.text)||marks.test(node.text)){const own=entries[context+node.text.trim()];edits.push([...node.range,enc(spaced(node.text,context&&own||tr(node.text),near(side(node,-1)),near(side(node,1))))])}return}
   if(node.nodeType!==1)return
   if(node.tagName==='SCRIPT'){
    if(node.getAttribute('type')==='importmap')inside(node,node.text.replaceAll('"./','"'+page))
    if(node.getAttribute('type')==='application/ld+json')inside(node,JSON.stringify(JSON.parse(node.text),(k,v)=>typeof v==='string'&&cjk.test(v)?tr(v):v))
    if(node.hasAttribute('src'))change(node,{src:url(node.getAttribute('src'))})
    return
   }
   if(node.hasAttribute('data-language'))return
   const set={},get=k=>node.getAttribute(k)
   for(const a of [...attrs,...(node.tagName==='META'?['content']:[])])if(cjk.test(get(a)||''))set[a]=tr(get(a))
   if(node.tagName==='OPTION'){
    if(node.closest('datalist')&&cjk.test(get('value')||''))set.value=tr(get('value'))
    else if(!node.hasAttribute('value')&&cjk.test(node.text))set.value=node.text.trim()
   }
   if(get('rel')!=='alternate')for(const a of ['href','src','action'])if(node.hasAttribute(a)&&url(get(a))!==get(a))set[a]=url(get(a))
   if(l.code==='en')for(const attr of ['src','content']){
    if(/\/assets\/(?:190|points)-[\w-]+-zh\.svg$/.test(get(attr)))set[attr]=get(attr).replace('-zh.svg','-en.svg')
   }
   if(node.tagName==='HTML')set.lang=l.code
   if(get('rel')==='canonical')set.href=origin+l.path+page
   if(get('property')==='og:url')set.content=origin+l.path+page
   if(get('property')==='og:locale')set.content=l.og
   change(node,set)
   const next=node.hasAttribute('data-text')?get('data-text')+':':context
   node.childNodes.forEach(n=>walk(n,next))
  }
  root.childNodes.forEach(n=>walk(n))
  let output=input
  for(const [from,to,s] of edits.sort((a,b)=>b[0]-a[0]))output=output.slice(0,from)+s+output.slice(to)
  const target=path.join(site,l.path.slice(1),file(page))
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.writeFileSync(target,structured(output,page,l))
 }
}
const historyFile=path.join(site,'tools/i18n/page-revisions.json')
const previous=JSON.parse(fs.readFileSync(historyFile,'utf8')),revisions={}
// Keep the optional text directory aligned with indexable pages and their downloads.
const sitemapImages=new Map()
const resources=new Map(languages.map(l=>[l.code,[]]))
const downloads=new Map()
function resourceDirectory(){
 const sections=["# Reway 留学移民 | Reway Education & Migration\n\n> Reway provides Chinese and English resources for Australian study, occupation research and skilled migration planning. Estimates are for planning only. Check the current official requirements before applying."]
 for(const language of languages){
  const entries=resources.get(language.code)
  const heading=language.code==='en'?'## English resources':'## 中文资料'
  sections.push(heading+'\n\n'+entries.join('\n'))
 }
 sections.push('## CSV · 公开数据 / Public data\n\n主申请人核签数。每行的 Source_PDF 指向内政部原表页码。保留少于五人（<5）和横线（-）的标记，不将它们换算成零。\n\nThese counts cover grants to primary applicants. Source_PDF links each row to the original Home Affairs page. Preserve <5 (fewer than five) and the dash (-) as published. Do not treat either as zero.\n\n'+[...downloads].map(([href,label])=>'- ['+label+']('+href+')').join('\n'))
 sections.push("## Official references\n\n- [Home Affairs skilled occupation list](https://immi.homeaffairs.gov.au/visas/working-in-australia/skill-occupation-list)\n- [Home Affairs points calculator](https://immi.homeaffairs.gov.au/help-support/tools/points-calculator)\n- [Federal Register of Legislation](https://www.legislation.gov.au/)")
 return sections.join('\n\n')+'\n'
}
// Validate the actual output before advertising URLs in the sitemap.
for(const l of languages)for(const page of pages){
 const html=parse(fs.readFileSync(path.join(site,l.path.slice(1),file(page)),'utf8'))
 const url=origin+l.path+page
 const meta=name=>html.querySelector('meta[name="'+name+'"]')?.getAttribute('content')
 const blocked=/\b(noindex|none)\b/i.test(meta('robots')||'')
 if(blocked===open.includes(page))throw Error(url+' robots directive conflicts with sitemap')
 if(blocked)continue
 revisions[url]=revision(html,previous[url])
 const images=new Set()
 for(const img of html.querySelectorAll('main img[src]')){
  if(!img.getAttribute('alt')?.trim()||img.getAttribute('aria-hidden')==='true'||img.closest('#contact'))continue
  const asset=new URL(img.getAttribute('src'),url)
  if(asset.origin===origin&&asset.pathname.startsWith('/assets/'))images.add(asset.href)
 }
 sitemapImages.set(url,[...images].map(src=>'<image:image><image:loc>'+enc(src)+'</image:loc></image:image>').join(''))
 const title=html.querySelector('title').text.split(' | Reway')[0]
 const description=meta('description').replaceAll('&amp;','&').trim()
 resources.get(l.code).push('- ['+title+']('+url+'): '+description)
 for(const link of html.querySelectorAll('a[download]')){
  const href=new URL(link.getAttribute('href'),url)
  if(href.origin===origin&&href.pathname.endsWith('.csv')){
   const label=link.text.trim()
   downloads.set(href.href,downloads.has(href.href)?downloads.get(href.href)+' / '+label:label)
  }
 }
 const check=(selector,attr,value)=>{
  const nodes=html.querySelectorAll(selector)
  if(!value||nodes.length!==1||nodes[0].getAttribute(attr)!==value)throw Error(url+' invalid '+selector)
 }
 check('link[rel=canonical]','href',url)
 check('html','lang',locale(page,l))
 check('link[hreflang="x-default"]','href',origin+page)
 if(html.querySelectorAll('h1').length!==1)throw Error(url+' needs one main heading')
 for(const node of html.querySelectorAll('a[href],img[src],script[src],link[href],meta[property="og:image"]')){
  const target=new URL(node.getAttribute('href')||node.getAttribute('src')||node.getAttribute('content'),url)
  if(target.origin===origin&&!fs.existsSync(path.join(site,file(target.pathname))))throw Error(url+' missing '+target)
 }
 check('meta[property="og:url"]','content',url)
 check('meta[property="og:title"]','content',html.querySelector('title')?.text)
 check('meta[property="og:description"]','content',meta('description'))
 for(const alt of languages)check('link[hreflang="'+locale(page,alt)+'"]','href',origin+alt.path+page)
}
// Practice has one shared Chinese entry point and no translated app.
buildPractice(site)
const practiceURL=origin+'/pte/practice/'
const practice=parse(fs.readFileSync(path.join(site,'pte/practice/index.html'),'utf8'))
if(practice.querySelector('link[rel=canonical]')?.getAttribute('href')!==practiceURL ||
   /\b(noindex|none)\b/i.test(practice.querySelector('meta[name=robots]')?.getAttribute('content')))
 throw Error('Check practice indexing before publication')
revisions[practiceURL]=revision(practice,previous[practiceURL])
resources.get('zh-CN').push('- ['+practice.querySelector('h1').text+']('+practiceURL+'): '+practice.querySelector('meta[name=description]').getAttribute('content'))
for(const {url} of landings){
 const doc=parse(fs.readFileSync(path.join(site,url,'index.html'),'utf8'))
 const address=origin+url
 if(doc.querySelector('link[rel=canonical]').getAttribute('href')!==address)throw Error(address)
 revisions[address]=revision(doc,previous[address])
 resources.get('zh-CN').push('- ['+doc.querySelector('title').text.split(' | Reway')[0]+']('+address+'): '+doc.querySelector('meta[name=description]').getAttribute('content'))
}
if(missing===0){
fs.writeFileSync(path.join(site,'llms.txt'),resourceDirectory())
fs.writeFileSync(historyFile,JSON.stringify(revisions,null,1)+'\n')
fs.writeFileSync(path.join(site,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${languages.flatMap(l=>open.map(p=>`  <url><loc>${origin+l.path+p}</loc><lastmod>${revisions[origin+l.path+p].date}</lastmod>${sitemapImages.get(origin+l.path+p)}</url>`)).join('\n')}
  <url><loc>${practiceURL}</loc><lastmod>${revisions[practiceURL].date}</lastmod></url>
${landings.map(({url})=>'  <url><loc>'+origin+url+'</loc><lastmod>'+revisions[origin+url].date+'</lastmod></url>').join('\n')}
</urlset>
`)
}
console.log(`${pages.length} pages × ${languages.length-1} language(s), ${missing} missing`)
if(missing)process.exitCode=1
