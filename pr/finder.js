import {occupationData,yieldForInput,runSteps} from './occupation-data.js?v=3'
import {t,translated} from '../i18n/i18n.js'
import {issueText} from './report-copy.js'
import {suggestionPrompt} from './recommendation-signals.js'
import {matchSources} from './intake-transfer.js'
import {setupIntake} from './intake.js'
import {popular,focus as roleFocus} from './occupation-guide.js'
import {flow} from './semantic-ui.js'
import {verdict} from './semantic.js'
import {keep} from './tokens.js'
import {targetFit,submittedRank,supportLines,submittedEvidence,majorChoices} from './submitted.js'
import {documentBreak} from './course-ledger.js'
import {surveyorSummary} from './maritime.js'
import {specialtyQuestions} from './role-cues.js'
import {careerLabel} from './career.js'
import {lastClosed} from './assessment-record.js'
import {specialLabel,training} from './special-routes.js'
import {setRanking} from './report-audit.js'
import {setupDraft} from './draft.js'
import {initialiseProfiles,ready,evidence as assessmentEvidence,showRequirements,invitationTable,coverage,hasInvitation} from './review.js'
import {buildFinder,clean} from './search.js'
let search
import {msaGuide} from './msa.js'
import {enrich,grantRows,interimRows,regionalRows,grantNumbers,norm} from './discover.js'
import {source,vet,list} from './sources.js'
import {vetChecks,routes,verifyCatalog,pathway,normalizeProfile} from './engine.js?v=1.4.2'
import {extract} from './read-doc.js'
const $=s=>document.querySelector(s)
const el=(parent,tag,text='',cls='')=>{
 const e=document.createElement(tag)
 e.textContent=text;e.className=cls;parent.append(e);return e
}
const button=(p,text,action,cls='quiet')=>{const b=el(p,'button',text,cls);b.onclick=action;return b}
const link=(p,text,url)=>{const a=el(p,'a',text+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
let rows,stats,page=0
const intake=setupIntake({extract,el,button,changed:invalidateMatches,loaded:()=>!!rows})
let transferNotes=[]
let lastSubmission=null,semantic,paidSubmission=null,openReport=false
const reportMatches=new Map()
const {reset:resetDraft,transfer,prepareAI,reviewed}=setupDraft(()=>intake.state().usable.map(v=>v.text),()=>intake.state().usable.map(v=>v.part),clearMatches,intake.background)
const rankingInputs=()=>intake.state().usable.filter(v=>v.part!=='proof')
const chosen=new Set(),filters={}
// Keep directory lookups on a single crawlable URL per language.
// Old links with ?occupation=...#find still open the same search.
function openOccupation(){
 if(!search)return
 const url=new URL(location.href)
 const code=url.hash==='#find'?url.searchParams.get('occupation'):/^#find\/(\d{6})$/.exec(url.hash)?.[1]
 if(!/^\d{6}$/.test(code)||!rows.some(row=>Object.values(row.codes).includes(code)))return
 if(url.searchParams.has('occupation')){
  url.searchParams.delete('occupation')
  url.hash='find/'+code
  history.replaceState(history.state,'',url)
 }
 $('#lookup').value=code
 page=0
 render()
}
function switchTab(){
 const tab=location.hash.startsWith('#find/')?'#find':['#find','#assess'].includes(location.hash)?location.hash:'#upload'
 for(const a of document.querySelectorAll('.tabs a')){
  const active=a.hash===tab
  $(a.hash).hidden=!active
  a.setAttribute('aria-current',active?'page':'false')
 }
 $('#restartFind').hidden=tab!=='#find'
 $('.tool-top h1').textContent={'#find':'探索澳洲职业','#upload':'澳洲 PR 路径评估','#assess':'个人条件核对'}[tab]
 if(tab==='#assess'&&$('#assess').classList.contains('report-only'))$('#result').scrollIntoView({block:'start'})
 else if(tab==='#upload'&&$('#upload').classList.contains('results-open'))$('#suggestions').scrollIntoView({block:'start'})
 else window.scrollTo(0,0)
}
window.addEventListener('hashchange',()=>{switchTab();openOccupation()})
switchTab()
window.addEventListener('load',()=>requestAnimationFrame(switchTab),{once:true})
const toggle=$('.menu-toggle')
function menu(open){
 $('#site-nav').classList.toggle('is-open',open)
 toggle.setAttribute('aria-expanded',String(open))
}
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
$('#site-nav').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function assess(x,authority){
 $('#detail').close()
 const q=$('#query')
 q.value=x.name
 q.dispatchEvent(new Event('input',{bubbles:true}))
 const select=$('#occupation')
 select.value=String(x.i)
 select.dispatchEvent(new Event('change'))
 const picker=$('#authorityReview select[name="authority"]')
 if(authority&&picker){
  picker.value=authority
  picker.dispatchEvent(new Event('input',{bubbles:true}))
  picker.dispatchEvent(new Event('change',{bubbles:true}))
 }
 const panel=$('#assess')
 panel.classList.remove('report-only')
 const form=$('#profile')
 if(lastSubmission&&select.value){
  if(paidSubmission)form.dataset.included=paidSubmission
  openReport=true
  form.requestSubmit()
 }
 location.hash='assess'
 switchTab()
}
const interimLabel=()=>stats.interim.start+' 至 '+stats.interim.end
const interimVisa=v=>v==='491'?'491 临时签证':v+' PR'
function grantSummary(x){
 if(!stats)return $('#grant-load-error').textContent
 const records=grantRows(x,stats)
 if(!records.length)return '2020–21 至 2024–25 财年的全澳永居核签表未匹配到此职业。'
 const shared=Object.values(x.codes).some(c=>rows.some(o=>o!==x&&Object.values(o.codes).includes(c)))
 const values=records.map(r=>{
  const n=r.values.at(-1)
  return r.visa+' 签证'+(shared?'（'+r.code+'）':'')+' '+(n==='<5'?'少于 5 人':/^\d+$/.test(n)?n+' 人':'未公布具体人数')
 })
 return stats.years.at(-1)+' 财年，获批永居的主申请人中，'+values.join('，')+'。'+(shared?'多个职业共用代码，人数无法分开统计。':'')
}
// Link only to codes published in the corresponding table. No eligibility inference.
const reports=Array.from(document.querySelectorAll('#grant-reports a[data-report]'),a=>({
 visa:a.dataset.report,codes:new Set(a.dataset.codes.split(' ')),url:a.getAttribute('href'),label:a.textContent
}))
function matchingCodes(row,report){
 return row.conflict?[]:[...new Set(Object.values(row.codes))].filter(code=>report.codes.has(code))
}
function reportLinks(parent,row){
 for(const code of new Set(Object.values(row.codes))){
  const matches=reports.filter(r=>matchingCodes(row,r).includes(code))
  if(!matches.length)continue
  const line=el(parent,'div','','fy-grants')
  el(line,'strong',$('#grant-reports summary').textContent+' · '+code)
  for(const r of matches){
   const a=el(line,'a',r.label)
   a.href=r.url+'#code-'+code
  }
 }
}
function matchesHistory(x,value){
 if(!value)return true
 const report=reports.find(r=>value==='fy26-'+r.visa)
 if(report)return matchingCodes(x,report).length>0
 if(value==='annual491')return regionalRows(x,stats).length>0
 if(value==='partial'||value==='regional')return interimRows(x,stats).some(r=>(r.visa==='491')===(value==='regional'))
 return (grantRows(x,stats).length>0)===(value==='yes')
}
function grantTable(p,x){
 reportLinks(p,x)
 invitationTable(p,x)
 if(!stats)return
 const partial=interimRows(x,stats)
 if(partial.length){
  el(p,'h3','2025 年 7 月至 2026 年 5 月的核签记录')
  el(p,'small',interimLabel()+'，仅统计主申请人。这段时间不足一个财年，不能直接和全年比较。491 是临时签证。')
  const t=el(el(p,'div','','tablewrap'),'table')
  const head=t.insertRow()
  for(const title of ['签证','职业代码','获批人数','数据来源'])el(head,'th',title)
  for(const r of partial){
   const tr=t.insertRow()
   for(const value of [interimVisa(r.visa),r.code,r.value])tr.insertCell().textContent=value
   link(tr.insertCell(),'第 '+r.page+' 页',stats.interim.url+'#page='+r.page)
  }
  link(p,'内政部 '+stats.interim.release,stats.interim.url)
  el(p,'small','<5 表示少于 5 件。该表没有 186 签证核签数。未列不等于零。')
 }
 const regional=regionalRows(x,stats)
 if(regional.length){
  el(p,'h3','491 临时签证每年有多少人获批？')
  el(p,'small','主申请人 · 按历史代码列示，单独统计，不计入 PR。')
  annualTable(p,regional,stats.regional)
  link(p,'内政部 '+stats.regional.release,stats.regional.url)
 }
 el(p,'h3','每年有多少主申请人获批永居？')
 el(p,'small','截至 '+stats.years.at(-1)+' 财年 · 人工更新 · 非实时数据')
 const records=grantRows(x,stats)
 if(!records.length)el(p,'p','未匹配到可展示的统计，不能视为零。')
 else annualTable(p,records,stats)
 if(Object.values(x.codes).some(c=>rows.some(y=>y.i!==x.i&&Object.values(y.codes).includes(c))))el(p,'p','此代码有多个职业名称或版本，共用数据，无法细分。','warn')
 el(p,'small','186 包含所有申请类别。<5 表示少于 5 人，横线沿用官方原表。这些数字是获批人数，不能用来计算你的获批概率。')
 link(p,'内政部 '+stats.release,stats.url)
}
function annualTable(p,records,source){
 const t=el(el(p,'div','','tablewrap'),'table')
 const h=t.insertRow()
 for(const label of ['签证',...source.years])el(h,'th',label)
 for(const r of records){
  const tr=t.insertRow()
  link(tr.insertCell(),r.visa+' · '+r.code,source.url+'#page='+r.page)
  for(const n of r.values)tr.insertCell().textContent=n
 }
}
function summary(x){
 const p=x.pages[0]
 if(x.conflict)return '代码标注冲突，需人工复核'
 if(p)return (p.group?'Group '+p.group+' · ':'')+p.paths.length+' 个分支 · '+[...new Set(p.paths.filter(r=>!r.manual).map(r=>r.degree))].join(' / ')
 if(x.kind==='TRA · MSA')return '先确认适用项目，再核对全职等值经验'
 if(x.kind==='ACS · IT')return '核对 IT 课程占比、专业相关性与带薪年资'
 if(popular(x))return roleFocus(x)||'比较课程、英语与相关工作要求'
 return x.authorities.length?'查看机构核对清单与所需证明':'不能据此推定豁免'
}
function detail(p,x){
 el(p,'h2',x.cn)
 if(x.cn!==x.name)el(p,'p',x.name)
 el(p,'p',Object.entries(x.codes).map(([v,c])=>v+' · '+c).join(' / ')+'　'+x.lists.join(' · '))
 let selected
 const action=button(p,lastSubmission?'查看完整报告':'用此职业核对个人条件',()=>assess(x,selected),'')
 const grouped=!x.conflict&&x.authorities.length
 if(grouped){
  if(roleFocus(x))el(p,'p',roleFocus(x))
  const preview=lastSubmission?submittedEvidence([x],lastSubmission,lastSubmission.asOf)[0]:null
  showRequirements(p,x,preview,(body,r,label)=>{
   if(x.authorities.length>1){
    selected=r.name
    action.textContent=lastSubmission?'查看 '+label+' 完整报告':'按 '+label+' 核对个人条件'
   }
   if(r.name.startsWith('VETASSESS'))for(const page of x.pages){
    el(body,'h4','以下申请途径选符合自己情况的一项')
    link(body,'查看该职业的官方要求',vet+page.slug)
    el(body,'p','相关带薪工作按每周至少 20 小时核对，学历等值与工作相关性由机构评定。')
    for(const route of vetChecks(page,{}))el(body,'p',route.title.replace('Pathway ','途径 ')+'　'+route.requirement,'rule')
    if(page.paths.some(t=>t.manual))el(body,'p','这个职业有特殊申请条件，系统无法自动判断所有途径。请查看上面的具体要求。','warn')
    link(body,'VETASSESS 职业专页',vet+page.slug)
   }
  })
  const sources=el(p,'details','','guide-sources')
  el(sources,'summary','职业定义与分类来源')
  for(const [i,url] of x.urls.entries())link(sources,'澳洲统计局职业定义 '+(i+1),url)
 }else{
 el(p,'h3','先核对实际职责')
 el(p,'p','检索提示：'+x.groups.join('、')+'。中文名称仅方便查找。请对照职业定义、工作内容与排除项。')
 for(const [i,url] of x.urls.entries())link(p,'澳洲统计局职业定义 '+(i+1),url)
 el(p,'h3','评估机构与申请条件')
 if(!x.authorities.length)el(p,'p','内政部此条记录未列评估机构，不能据此判定豁免。')
 for(const a of x.authorities)link(p,a,source(a))
 el(p,'p',summary(x))
 showRequirements(p,x)
 if(x.authorities.length>1)el(p,'p','不同专业方向或工作内容可能对应不同机构，请先确认适用范围。')
 }
 el(p,'h3','职业清单列出的签证类别')
 for(const v of x.visas)el(p,'p',routes[v][0])
 if(training(x))el(p,'p','407 · 职业技能提升培训（不属于永居路径）')
 if(!x.visas.length&&!training(x))el(p,'p',specialLabel(x))
 if(x.caveat)el(p,'p','有附加限制提示，需查适用条款。','warn')
 link(p,'内政部职业清单',list+'?srckeyword='+x.code)
 grantTable(p,x)
}
function show(items){
 const body=$('#detailBody')
 body.replaceChildren()
 body.style.setProperty('--cols',items.length)
 items.forEach(x=>detail(el(body,'section'),x))
 $('#detail').showModal()
 $('#detail').scrollTop=0
}
$('#close').onclick=()=>$('#detail').close()
function choose(x,b){
 b.setAttribute('aria-pressed',String(chosen.has(x)))
 b.textContent=chosen.has(x)?'移出比较':'＋ 比较'
 b.disabled=!chosen.has(x)&&chosen.size>=3
}
function evidence(parent,x,hits,subject){
 if(!hits.length&&subject?.choice){el(parent,'strong','资格匹配 · '+subject.code);return}
 if(!hits.length&&subject){el(parent,'strong','课程匹配 · 同一学历有 '+subject.courses.length+' 门相关课程');return}
 const form=$('#profile').elements
 const unit=[]
 if(form.study.value.trim())unit.push(['个人条件 · 学历与课程',form.study.value])
 if(form.outlines.value.trim())unit.push(['个人条件 · 课程大纲',form.outlines.value])
 if(!reviewed())for(const v of rankingInputs()){
  if(v.part==='study'&&!form.study.value.trim()||v.part==='duties'&&!form.duties.value.trim())unit.push([v.title,v.text])
 }
 if($('#profile').elements.duties.value.trim()&&!unit.some(([,t])=>t===$('#profile').elements.duties.value))unit.push(['个人条件 · 工作记录',$('#profile').elements.duties.value])
 const exact=hits.includes(clean(x.name))||hits.includes(x.code)||hits.includes(norm(x.cn))
 const label=!hits.length?'未命中职业用词':exact?'找到职业名称或代码':hits.length>=2?'多项词语匹配':'仅有单项线索'
 el(parent,'strong','文本匹配 · '+label)
 if(!hits.length)return
 const d=el(parent,'details')
 el(d,'summary','核对匹配来源')
 for(const [title,raw] of unit){
  const text=clean(raw)
  const relevant=hits.filter(h=>text.includes(clean(h)))
  if(relevant.length)el(d,'p',title+' · '+relevant.join('、'))
 }
 el(d,'small','匹配强度仅描述用词。工作时长、学历和职责仍须单独核对。')
}
function card(p,x,hits=[],compare=false,subject=null){
 const c=el(p,'section','','job')
 const meta=el(c,'div','','job-meta')
 el(meta,'b',x.code)
 el(meta,'span',x.authorities.join(' / ')||'未列一般机构')
 el(c,'h3',x.cn)
 if(x.cn!==x.name)el(c,'p',x.name,'english')
 if(x.name==='Hydrographer')el(c,'p','311415 · 水流、水质和水资源监测。专业水文测量也可比较 232212 Surveyor 的 C 途径。')
 if(x.name==='Surveyor')el(c,'p','232212 · 土地或专业水文测量。以水资源监测为主时也请比较 311415 Hydrographer。')
 if(!compare)evidence(c,x,hits,subject)
 if(hits.length)el(c,'p','匹配词：'+hits.slice(0,6).join('、'),'hit')
 el(c,'p',x.coverage+' · '+summary(x))
 const chips=el(c,'div','','visas')
 chips.setAttribute('aria-label','签证分支')
 for(const v of x.visas)el(chips,'span',v)
 if(training(x))el(chips,'span','407 培训')
 if(!x.visas.length&&!training(x))el(chips,'small',specialLabel(x))
 const buttons=el(c,'div','','commands')
 button(buttons,'查看要求 ↗',()=>show([x]))
 if(compare){
  const b=button(buttons,'',()=>{
   chosen.has(x)?chosen.delete(x):chosen.add(x)
   render()
  })
  choose(x,b)
 }else button(buttons,'查看完整报告',()=>assess(x))
 return c
}
function dropdown(key,title,values){
 const label=el($(key==='sort'?'#sortbox':'#filters'),'label',title)
 const s=el(label,'select')
 filters[key]=s
 for(const v of values)s.add(new Option(Array.isArray(v)?v[1]:v,Array.isArray(v)?v[0]:v))
 s.onchange=()=>{page=0;render()}
}
function initFilters(){
 const all=[['','全部']]
 const terms=k=>[...new Set(rows.flatMap(x=>x[k]))].sort()
 dropdown('groups','工作领域',[...all,...terms('groups')])
 dropdown('visas','签证分支',[...all,['407','407 · 职业技能提升培训'],...Object.entries(routes).map(([k,v])=>[k,v[0]])])
 dropdown('authorities','评估机构',[...all,...terms('authorities')])
 dropdown('lists','职业清单',[...all,...terms('lists')])
 dropdown('kind','规则类型',[...all,...terms('kind')])
 dropdown('coverage','核对方式',[...all,...terms('coverage')])
 dropdown('invitation','历史邀请分',[...all,...terms('invitation')])
 dropdown('degree','VETASSESS 学历门槛',[...all,'Bachelor','Diploma','Certificate IV','Certificate III','Certificate II'])
 dropdown('years','VETASSESS 分支年资',[...all,...[1,2,3,4,5,6].map(n=>[n,n+' 年'])])
 dropdown('history','核签数据',[...all,...reports.map(r=>['fy26-'+r.visa,'2025–26 · '+r.label]),...(stats?[['yes','2020–25 有全澳 PR 记录'],['no','2020–25 未匹配全澳 PR'],['partial','2025.07–2026.05 有 189 或 190 记录'],['regional','2025.07–2026.05 有 491 记录'],['annual491','2020–25 有全澳 491 记录']]:[])])
 dropdown('sort','排序',[['rank','相关性'],['name','英文 A–Z'],['reverse','英文 Z–A'],['code','职业代码'],['count','清单分支数 ↓'],['years','VET 最短分支年资 ↑'],...(stats?[...['189','190','491'].map(v=>[v+'-partial',interimVisa(v)+' 核签数 ↓ '+interimLabel()]),['491','491 临时签证核签数 ↓ '+stats.regional.years.at(-1)],...['189','190','186'].map(v=>[v,v+' 核签数 ↓ '+stats.years.at(-1)])]:[])])
}
// The example buttons are translated; searching one gives the same result in every language.
const examples=new Map()
function render(){
 const f=Object.fromEntries(Object.entries(filters).map(([k,s])=>[k,s.value]))
 const paths=x=>x.pages.flatMap(p=>p.paths).filter(r=>!r.manual&&(!f.degree||r.degree===f.degree)&&(!f.years||r.years===+f.years))
 const count=Object.keys(f).filter(k=>k!=='sort'&&f[k]).length
 $('.filterpanel summary').textContent='筛选条件'+(count?' · '+count:'')
 const items=search(examples.get($('#lookup').value)||$('#lookup').value).filter(({row:x})=>
  ['groups','visas','authorities','lists','kind','coverage','invitation'].every(k=>k==='visas'&&f[k]==='407'?training(x):!f[k]||x[k].includes(f[k]))&&
  ((!f.degree&&!f.years)||(!x.conflict&&paths(x).length))&&
  matchesHistory(x,f.history))
 const value=x=>{
  if(f.sort==='name')return x.i
  if(f.sort==='reverse')return -x.i
  if(f.sort==='code')return +x.code
  if(f.sort==='count')return -x.visas.length-Number(training(x))
  if(f.sort==='years')return x.conflict?99:Math.min(99,...paths(x).map(r=>r.years))
  const nums=grantNumbers(x,stats,f.sort)
  return nums.length===1&&/^\d+$/.test(nums[0])?-Number(nums[0]):Infinity
 }
 if(f.sort!=='rank')items.sort((a,b)=>value(a.row)-value(b.row)||a.row.i-b.row.i)
 $('#count').textContent=items.length+' 个职业 · 已选 '+[...chosen].map(x=>x.cn).join('、')+(chosen.size?'':'0')+(/^\d/.test(f.sort)?' · 仅按明确数字排序，其余置后':'')
 $('#compare').textContent='比较职业 ('+chosen.size+'/3)'
 $('#compare').disabled=!chosen.size
 $('#cards').replaceChildren()
 if(!items.length)el($('#cards'),'p','无匹配结果。尝试缩短搜索词或清除筛选。')
 for(const {row,hits,reason,examples} of items.slice(page*12,page*12+12)){
  const c=card($('#cards'),row,hits,true)
  reportLinks(c,row)
  if(reason)el(c,'small','主要依据 · '+reason+(examples?.length&&!translated?'　相关词：'+examples.join('、'):''))
  if(/^\d/.test(f.sort))el(c,'small','核签记录 '+(grantNumbers(row,stats,f.sort).join(' / ')||'未列'))
 }
 const pager=$('#pager')
 pager.replaceChildren()
 const go=n=>{page=n;render();$('#count').scrollIntoView()}
 button(pager,'上一页',()=>go(page-1)).disabled=!page
 el(pager,'span',(page+1)+' / '+Math.max(1,Math.ceil(items.length/12)))
 button(pager,'下一页',()=>go(page+1)).disabled=(page+1)*12>=items.length
}
function reset(){
 $('#lookup').value=''
 for(const s of Object.values(filters))s.selectedIndex=0
 page=0;render()
}
// Keep only public catalog codes in shareable links, never free-form queries.
function syncLookupLink(){
 if(!/^#find(?:\/|$)/.test(location.hash))return
 const code=$('#lookup').value.trim()
 const known=/^\d{6}$/.test(code)&&rows?.some(row=>Object.values(row.codes).includes(code))
 const hash=known?'#find/'+code:'#find'
 if(location.hash!==hash)history.replaceState(history.state,'',hash)
}
$('#lookup').oninput=()=>{syncLookupLink();page=0;render()}
$('#compare').onclick=()=>show([...chosen])
$('#resetList').onclick=$('#restartFind').onclick=()=>{
 chosen.clear();reset();syncLookupLink()
 $('#lookup').focus({preventScroll:true})
}
for(const text of ['写代码','做账','广告投放','护理','烘焙','土木工程','幼教','数据分析']){
 button($('#popular'),text,()=>{reset();syncLookupLink();examples.set(t(text),text);$('#lookup').value=t(text);render()})
}
function explanation(){
 const box=$('#suggestions')
 $('#upload').classList.remove('results-open')
 box.dataset.submitted='no'
 box.replaceChildren($('#start-guide').content.cloneNode(true))
}
function suggest(){
 if(!intake.state().ready)return
 $('#suggestions').dataset.submitted='yes'
 const box=$('#suggestions')
 box.replaceChildren()
 const q=$('#desire').value.trim()
 const form=$('#profile')
 transferNotes=transfer()

 const inputs=reviewed()?[]:rankingInputs()
 const {work}=matchSources(inputs,false,form.elements.duties.value)
 const study=form.elements.study.value.trim()||inputs.filter(v=>v.part==='study').map(v=>v.text).join('\n'+documentBreak+'\n')
 const outlines=form.elements.outlines.value
 if(!study&&!work.length&&!q){
  el(box,'p','请先上传可读取的文件、补充工作内容或填写目标职业。','warn')
  box.focus()
  return
 }
 const prompt=suggestionPrompt(clean([...work,study].join(' ')))
 const options=q?search(q,false,false,false):[]
 const snapshot={study,work,outlines,asOf:lastClosed()}
 const results=submittedRank(rows,search,assessmentEvidence,{...snapshot,targets:options.map(m=>m.row)},snapshot.asOf)
 if(q&&!options.length){
  el(box,'p','没有找到该目标职业。请修改名称或代码后重新提交。','warn')
  if(!results.length){el(box,'p',prompt);box.focus();return}
 }else if(options.length>1&&(options[0].score<2000||options[0].score===options[1].score)){
  el(box,'h2','请确认你想评估的职业')
  const choice=el(box,'select')
  choice.setAttribute('aria-label','确认目标职业')
  for(const {row} of options)choice.add(new Option(row.cn+' · '+row.name+' · '+row.code,row.i))
  button(box,'查看匹配结果',()=>showMatches(rows[choice.value],results,snapshot,false,prompt),'')
  box.focus()
  return
 }
 showMatches(options[0]?.row,results,snapshot,!options.length&&!!q,prompt)
}
function workSpanText(span){
 const period=span.start===span.end?span.start:span.start+' 至 '+span.end
 const reason={
  used:span.fraction===1?'暂计':'按工时折算，暂计 '+Number((span.count*span.fraction).toFixed(2))+' 个月',
  overlap:'与第 '+span.other+' 段重叠，本段不重复计入',
  leave:'涉及休假，完整月试算中暂不计入',
  leaveCheck:'休假日期待核，暂不计入',
  combined:'多段合并计算',
  held:'未计入，须核对本段条件'
 }[span.kind]
 return period+'（'+span.count+' 个月） · '+reason
}
function legalPanel(parent,l){
 el(parent,'p','法律准入 · 按学历分别核对课程线索，尚未确认课程认可或执业资格。')
 for(const p of l.programs)el(parent,'p','学历 '+p.number+' · '+p.matched.length+' / '+l.topics.length+' 项有课程线索'+(p.hold?' · 学历归属待核':'')+(p.matched.length?' · '+p.matched.join('、'):''))
 const details=el(parent,'details')
 el(details,'summary','逐项查看法律课程及待补内容')
 for(const t of l.topics){
  el(details,'p',t.name+' · '+(t.combinedOnly?'仅跨学历合并才有完整线索，需另核':!t.programs.length?'缺已通过且有学分的课程或大纲':t.programs.map(p=>'学历 '+p.program+(p.complete?' 有线索':' 部分线索')+(p.hours!==null?' · 已列 '+p.hours+' 小时':'')+(p.unknown?' · 另有 '+p.unknown+' 门课时待核':'')).join('、'))+(t.codes.length?' · '+t.codes.join('、'):''))
 }
 el(parent,'small','实务训练（PLT） · '+(l.plt.length?l.plt.map(r=>'学历 '+r.program+' '+r.code+(r.status==='passed'?' 有通过记录':' 成绩待核')).join('、')+'，另核完成证明或豁免。':'请补充完成证明或豁免。'))
}
function voyagePanel(parent,v){
 el(parent,'p','船上服务 · 相关履历中有明确起止日且不重叠的区间共 '+v.days+' 天'+(v.overlap?'，另有 '+v.overlap+' 天重叠已剔除':'')+'。实际上下船日与合资格海龄待核。')
 const d=el(parent,'details')
 el(d,'summary','对照各发证途径的海龄要求（天）')
 const ranks={master:'船长',chief:'大副',deck:'甲板值班',engineer:'一级轮机',second:'二级轮机',watch:'轮机值班'}
 for(const p of v.paths)el(d,'p',ranks[p.rank]+' · '+p.title+' · '+p.needs.map(n=>n.label+' '+n.need).join('、'))
}
function practicePanel(parent,b){
 const p=b.practice
 el(parent,'p','执业记录 · 履历去重后 '+b.calendar+' 个完整月，另按实际小时核对。')
 if(p.hours!=null)el(parent,'p','有直接线索且期间不重叠的原文时数合计 '+p.hours+' 小时。尚未核实执业范围、证明与注册窗口。')
 else el(parent,'small','未取得可合计的实际执业时数，不能从每周工时推算。')
 if(!b.rotation)return
 const r=b.rotation
 el(parent,'strong','澳洲监督执业 · 仅供标准或主管机构路径核对')
 if(r.issues.length){
  el(parent,'small','部分日期或轮转待核，暂停合计。'+r.issues.join(' '))
 }else{
  el(parent,'p','按所列轮转试算 '+r.total+' 全职等值周，扣除休假 '+r.absent+' 天。')
  el(parent,'small','内科 '+r.parts.medicine+' 周 · 外科 '+r.parts.surgery+' 周 · 急诊 '+r.parts.emergency+' 周 · 其他 '+r.parts.other+' 周')
 }
 el(parent,'small','另核 12 个月监督期、至少 47 全职等值周、岗位批准、报告及注册路径。不能直接当作移民加分年资。')
 link(parent,'Medical Board · Standard pathway','https://www.medicalboard.gov.au/Registration/International-Medical-Graduates/Standard-Pathway.aspx')
}
function tradePanel(parent,b){
 const t=b.trade
 el(parent,'p','技职工作 · 履历去重后 '+b.calendar+' 个完整月，相关职责线索 '+b.relatedMonths+' 个月。')
 if(!t.available){
  el(parent,'small',t.issues[0]+'。本次未按 MSA 折算年资。')
 }else if(t.recent){
  el(parent,'strong','假设适用 TRA MSA · 工时试算')
  el(parent,'small','按每周 38 小时折算，兼职按比例，同期只取最高一份。累计试算仅适用于澳洲工作采用此基准的情况。')
  const detail=el(parent,'details')
  el(detail,'summary','查看折算期间和重叠来源')
  for(const [label,result] of [['累计',t.total],['近三年',t.recent]]){
   if(!result){el(parent,'p','累计 · 请先核对工作地区及当地全职基准。');continue}
   el(parent,'p',label+' · '+result.months+' 个月，参考门槛 '+result.need+' 个月'+(result.missing?'，按已读记录尚差 '+result.missing+' 个月':'，仍须核实证据'))
   if(result.dependsOnPartial)el(parent,'small','达到参考月数依赖不完整月份，请核对实际工作日。')
   for(const r of result.rows)el(detail,'p',label+' · '+r.from+' 至 '+r.to+' · 第 '+r.job+' 段 · '+Number((r.fraction*100).toFixed(2))+'%'+(r.sources.length>1?' ｜ 重叠段 '+r.sources.join('、'):''))
  }
  el(parent,'small','近期窗口 '+t.from+' 至 '+t.until+'。以最后完整月为截止，实际按递交日重算。须另核签证、护照、资格、职责及薪酬证明。')
 }else el(parent,'small','选择适用的 TRA 评估路径后，再核对本段职责、地区、日期及带薪工时。')
 link(parent,'TRA · MSA 指南第 8–10 页',msaGuide+'#page=8')
}
function evidencePanel(c,preview){
 if(preview.special){el(c,'p','此记录须另核专项或历史路径，未推算一般职业评估。','warn');return}
 const panel=el(c,'div','','short-evidence')
 const ratio=(n,d,value)=>n+' / '+d+' 学分'+(value==null?'':'（'+value+'%）')
 for(const b of preview.branches){
  const parent=preview.branches.length===1?panel:el(panel,'details')
  if(parent!==panel)el(parent,'summary',b.authority+' · '+b.signal)
  else el(parent,'strong',b.signal)
  el(parent,'p','建议先核对 · '+b.gaps[0])
  if(b.gaps.length>1){
   const d=el(parent,'details')
   el(d,'summary','其他待核线索（'+(b.gaps.length-1)+'）')
   for(const gap of b.gaps.slice(1))el(d,'p',gap)
  }
  for(const t of b.trainingRows){
   el(parent,'p',t.name+(t.tally?' · '+t.tally:' · 核对资格原件'))
   for(const message of t.conflicts)el(parent,'p',message,'warn')
   if(t.notes.length||t.passed.length){
    const detail=el(parent,'details')
    el(detail,'summary','核对单元、版本及待补资料')
    for(const note of t.notes)el(detail,'p',note)
    if(t.passed.length)el(detail,'small','有通过标记 · '+t.passed.join('、'))
   }
  }
  if(!b.programs.length&&!b.trainingRows.length)el(parent,'p','课程 · 暂未读到可逐科核算的成绩单。')
  for(const s of b.programs){
   if(s.titleOnly){
    el(parent,'p','学历 '+s.number+' · '+s.title+' · '+(s.awardDates?.exact||s.awardDates?.completion||'日期待核')+' · 缺少逐科明细')
    continue
   }
   if(b.trainingRows.length&&!s.total)continue
   const title=b.programs.length>1?'学历 '+s.number:'课程'
   el(parent,'p',title+' · '+(s.total?('相关线索 '+ratio(s.relevant,s.total,s.share)):'未读到可用学分')+(s.uncertain?' · 资料不全或有冲突，待核':''))
   if(s.creditIssues?.length){
    for(const issue of s.creditIssues)el(parent,'small',issue)
    el(parent,'small','比例仅涵盖所列课程，暂不据此判定学历。')
   }
   if(s.subjects.length)el(parent,'small','其中专业主题 '+s.subjectCredits+' 学分，可能含基础课。与直接线索重叠的学分只计一次，仍需核对大纲。')
   if(s.ict&&s.total&&!s.creditIssues?.length){
    const t=s.ict
    el(parent,'p','ICT 占比 · '+ratio(t.credits,s.total,t.share))
    if(t.credits)el(parent,'p','ICT 中与职业相关 · '+ratio(t.matching,t.credits,t.related))
    if(t.possible||t.undecided)el(parent,'small',[t.possible?'待核 ICT 归类 '+t.possible+' 学分':'',t.undecided?'待核职业相关性 '+t.undecided+' 学分':''].filter(Boolean).join('，')+'。')
   }
  }
  if(b.marineSurvey){
   el(parent,'p','船舶检验师 · 按适用学位后的相关专业经验试算，另核证明、休假及兼职折算。')
   for(const c of b.marineSurvey.cases)el(parent,'p','学历 '+c.number+' · '+surveyorSummary(c))
  }
  else if(b.ea){
   el(parent,'p','工程工作 · 各学历独立试算，须确认所选学历适用于提名职业。未核实的时段不计入已确认年资。')
   for(const c of b.ea.cases){
    const label='学历 '+c.number+' · '
    if(c.issue){el(parent,'p',label+c.issue);continue}
    el(parent,'p',label+(c.exact?'完成日 '+c.exact:'完成月 '+c.completion+'，按次月起算')+' · 核算范围 '+c.from+' 至 '+c.until)
    if(!c.manager)el(parent,'small',(c.approximate?'日期含估算 · ':'')+'去重后 '+c.days+' 天，折算完整月 '+c.months+' 个月。'+(!c.days?'请查看逐段依据。':''))
   }
  }
  else if(b.legal)legalPanel(parent,b.legal)
  else if(b.voyages)voyagePanel(parent,b.voyages)
  else if(b.practice&&b.jobs.length)practicePanel(parent,b)
  else if(b.trade)tradePanel(parent,b)
  else if(b.nursing&&b.jobs.length){
   el(parent,'p','护理工作 · 履历去重后 '+b.calendar+' 个完整月。评估年资待核，不能按每周工时推算实际带薪总时数。')
   for(const [i,r] of b.nursing.entries())if(b.jobs[i].related)el(parent,'small','第 '+(i+1)+' 段 · '+(r.paidHours?'原文列明带薪总工时 '+r.paidHours+' 小时，待核':'请补充实际带薪总工时')+'。')
  }
  else if(!b.calendar)el(parent,'p','工作 · 暂无可计算的完整月份。')
  else{
   el(parent,'p','工作 · 去重后 '+b.calendar+' 个月，其中有相关职责线索 '+b.relatedMonths+' 个月。'+(b.months?'按当前条件暂计 '+b.months+' 个月。':'暂未计入，请核对职责、薪资和工时。'))
   if(b.months&&!b.checked)el(parent,'small','暂计月份尚未核实，需在个人条件中确认材料及适用路径。')
  }
  if(b.jobs.length||b.programs.some(s=>s.codes.length||s.subjects.length)){
   const d=el(parent,'details')
   el(d,'summary','查看课程代码与逐段工作依据')
   for(const s of b.programs)if(s.codes.length)el(d,'p','学历 '+s.number+' · 已通过且有直接线索的课程 '+s.codes.join('、'))
   for(const s of b.programs)for(const c of s.subjects)el(d,'p','学历 '+s.number+' · '+c.code+' · '+c.credit+' 学分 · '+c.labels.join('、'))
   for(const j of b.jobs){
    if(b.marineSurvey){
     for(const c of b.marineSurvey.cases){
      const r=c.rows[j.number-1]
      el(d,'p','学历 '+c.number+' · 工作第 '+j.number+' 段 · '+(r.issues.join('、')||r.from+' 至 '+r.to+' · 证明待核'))
     }
     if(!b.marineSurvey.cases.length)el(d,'p','第 '+j.number+' 段 · 请先提供适用学位与授予日期。')
     continue
    }
    if(b.ea){
     const cases=b.ea.cases.filter(c=>c.rows)
     if(!cases.length)el(d,'p','第 '+j.number+' 段 · '+(j.related?'有相关职责线索':'职责待核')+'，先核对工程资格完成日期。')
     for(const c of cases){
      const r=c.rows[j.number-1]
      el(d,'p','学历 '+c.number+' · 工作第 '+j.number+' 段 · '+(r.issues.join('、')||'去重前区间 '+r.periods.map(p=>p.from+' 至 '+p.to).join('、')))
     }
     continue
    }
    if(b.legal){
     el(d,'p','第 '+j.number+' 段 · '+(j.related?'有法律工作线索':'相关性待核')+' · 先确认准入途径、执业授权及督导情况，再核对经验。')
     continue
    }
    if(b.voyages){
     const r=b.voyages.rows[j.number-1],h=r.hints
     el(d,'p',['第 '+j.number+' 段',r.dated?'日历 '+r.days+' 天':'日期或职责待核',r.overlap&&'重叠 '+r.overlap+' 天',h.gt&&h.gt+' GT',h.kw&&h.kw+' kW',h.daily&&'每天 '+h.daily+' 小时',h.voyage&&'航程 '+h.voyage+' 小时',...r.issues].filter(Boolean).join(' · '))
     continue
    }
    if(b.practice){
     const rows=b.practice.rows.filter(r=>r.job===j.number)
     const rot=b.rotation?.rows[j.number-1]
     el(d,'p','第 '+j.number+' 段 · '+(j.related?'有直接线索':'请核对执业范围'))
     for(const r of rows)el(d,'small',(r.start||'起日待核')+' 至 '+(r.end||'止日待核')+(r.hours?' · 原文 '+r.hours+' 小时':'')+(r.issues.length?' · '+r.issues.join('、'):''))
     if(rot)el(d,'small','监督执业 · '+(rot.reasons.length?rot.reasons.join('、'):rot.type==='leave'?'休假期间':rot.used+' 天 · 全职比例 '+rot.percent+'%'))
     continue
    }
    if(b.trade){
     const issue=b.trade.pending.find(r=>r.job===j.number)?.issue
     const status=b.trade.included.includes(j.number)?'已用于条件试算':'未用于条件试算'
     el(d,'p','第 '+j.number+' 段 · '+(j.months==null?'日期待核':j.months+' 个完整月')+' · '+(j.hours?j.hours+' 小时/周 · ':'')+status+' · '+(issue||(!j.related?'职责相关性待核':'核对所选评估路径与证明')))
     continue
    }
    if(b.nursing){
     const reasons=[...new Set([...b.nursing[j.number-1].reasons,...j.issues])]
     el(d,'p','第 '+j.number+' 段 · '+(j.related?'有直接线索':'相关性待核')+' · '+reasons.join('、'))
     for(const s of j.spans)el(d,'small',s.start+' 至 '+s.end+' · '+(s.kind==='overlap'?'与第 '+s.other+' 段重叠，请拆分并剔除重复工时':'履历期间，未核实护理年资'))
     continue
    }
    el(d,'p','第 '+j.number+' 段 · '+(j.months==null?'日期待核':j.months+' 个月')+' · '+(j.related?'有直接线索':'相关性待核')+' · 暂计 '+j.used+' 个月'+(j.issues.length?'。'+j.issues.join('、'):''))
    for(const span of j.spans)el(d,'small',workSpanText(span))
   }
  }
 }
 el(panel,'small','截至 '+preview.asOf+'，仅按已读资料试算。学分仅按各学历已读到的科目计算，月份未经本人核实，不能直接用于移民加分。')
 c.querySelector('.commands').before(panel)
}
function aiProof(card,ai,run){
 if(!ai||!run)return
 const check=run.assessments.find(x=>x.id===ai.id)
 const d=el(card,'details','','semantic-proof')
 el(d,'summary','查看 AI 比对依据 · '+ai.source)
 for(const [k,label] of [['work','实际工作'],['study','课程'],['check','需核对的原文']]){
  if(!ai[k].length)continue
  el(d,'strong',label)
  for(const i of ai[k])el(d,'p',i+' · '+run.lines[i-1])
 }
 card.querySelector('.commands').before(d)
 for(const b of check?.branches||[]){
  const review=el(card,'details','','semantic-proof')
  el(review,'summary',({CAANZ:'CA ANZ',CPAA:'CPA Australia'}[b.authority]||b.authority)+' · 评估核对')
  for(const issue of b.issues.slice(0,3))el(review,'p',issue)
  if(!b.issues.length)el(review,'p','请进入个人条件核对，确认材料与申请途径。')
  el(review,'small','仅按已填资料初筛。未确认的项目不会视为已满足。')
  card.querySelector('.commands').before(review)
 }
}
function resultCard(card,match,preview,run,profile){
 const {row,ai}=match
 const grid=el(card,'div','','fit-grid')
 const column=(name,title)=>{
  const node=el(grid,'div','',name)
  el(node,'strong',title)
  return node
 }
 const yes=column('fit-yes','1　哪里匹配？')
 const no=column('fit-no','2　哪里不匹配？')
 const missing=column('fit-check','3　还缺什么？')

 const branches=preview?.branches||[]
 const evidence=run?.assessments.find(a=>a.id===row.i)?.branches||[]
 const paths=pathway(row,profile)
 const gaps=new Set(),diff=new Set(),positive=new Set()
 const reason=ai?.reason||''
 const split=reason.split(/[，。；,]\s*(?=但|不过|然而|未见|缺少|缺乏|尚未|没有)/)
 if(ai?.fit==='mismatch')diff.add(reason||'主要职责与该职业不符')
 else if(ai?.fit==='unknown')gaps.add(reason||'未能确认主要职责')
 else if(ai){
  if(split.length>1){
   positive.add(split.shift())
   for(const clause of split){
    const rest=clause.replace(/^(但|不过|然而)[，,]?/,'')
    if(/未见|缺少|缺乏|尚未|没有|不明|未体现|未提供|待核|不清楚|不足以/.test(rest))gaps.add(rest)
    else diff.add(rest)
   }
  }else if(ai.fit==='partial'&&/未见|缺少|缺乏|尚未|不明|未提供/.test(reason))gaps.add(reason)
  else if(reason)positive.add(reason)

  if(!ai.work.length)gaps.add('未找到可支持该职业的工作职责记录')
  if(!ai.study.length)gaps.add('尚未确认与该职业相关的课程')
 }else{
  if(match?.hits?.length)positive.add('资料中出现 · '+match.hits.slice(0,5).join('、'))
  for(const t of match?supportLines(match):[])positive.add(t)
 }
 for(const b of branches){
  const prefix=branches.length>1?b.authority+' · ':''
  for(const p of b.programs||[])if(p.relevant>0&&p.total)positive.add(prefix+(b.programs.length>1?'第 '+p.number+' 份学历中，':'')+'共 '+p.total+' 学分，其中 '+p.relevant+' 学分与这个职业相关。')
  if(!ai)for(const gap of b.gaps||[])if(gap)gaps.add(prefix+gap)
 }
 for(const b of evidence){
  for(const issue of b.issues){
   if(/^(不符合|未达到|未满足|不满足|不通过)/.test(issue))diff.add(b.authority+' · '+issue)
   else if(!/邀请日期|身份证明/.test(issue)){
    const label=issueText(issue)
    gaps.add(evidence.length===1||label.includes(b.authority)?label:b.authority+' · '+label)
   }
  }
 }
 if(paths.some(p=>p.gaps.includes('与地区偏好不符')))diff.add('你不愿到偏远地区，地区签证路径与偏好不符。')
 const show=(values,write,empty)=>{
  const writeLine=t=>el(write,'p',t)
  if(!values.size)return writeLine(empty)
  const items=[...values]
  items.slice(0,2).forEach(writeLine)
  if(items.length>2){
   const d=el(write,'details')
   el(d,'summary','另有 '+(items.length-2)+' 项')
   for(const t of items.slice(2))el(d,'p',t)
  }
 }
 show(positive,yes,'现有资料未能确认直接匹配项。')
 show(diff,no,'暂未发现明确冲突，不代表已满足全部要求。')
 show(gaps,missing,'仍需由评估机构确认学历与工作证明。')
 card.querySelector('.english').after(grid)
 const actions=card.querySelector('.commands')
 const proof=document.createDocumentFragment()
 for(const node of [...card.children]){
  if(node===grid||node===actions||node.matches('.job-meta,h3,.english'))continue
  proof.append(node)
 }
 const record=el(card,'div','','grant-summary')
 el(record,'strong','4　过去有多少人获批？')
 el(record,'p',grantSummary(row))
 reportLinks(record,row)
 actions.firstChild.textContent='查看职业要求'
 actions.lastChild.textContent='查看完整报告 →'
 actions.lastChild.className=''
 card.append(actions)
 if(reportMatches.has(row.i))reportMatches.get(row.i).proof=proof
}
function showMatches(target,results,snapshot,keepNotice=false,prompt='',run=null){
 results=results.filter(m=>m.row===target||!m.requestedOnly&&(!m.support?.gap||m.career))
 const alternatives=results.filter(m=>m.row!==target).slice(0,run?9:4)
 const visible=[target,...alternatives.map(m=>m.row)].filter(Boolean)
 const previews=run?.previews||submittedEvidence(visible,snapshot,snapshot.asOf,new Map(results.map(m=>[m.row.i,m.support])))
 const byId=new Map(previews.map(v=>[v.id,v]))
 const aiTarget=results.find(m=>m.row===target)?.ai
 const fit=target&&(aiTarget&&!$('#readStatus .warn')?verdict(aiTarget):targetFit(target,results,previews,!!$('#readStatus .warn')))
 reportMatches.clear()
 for(const m of results)reportMatches.set(m.row.i,{ai:m.ai})
 lastSubmission=snapshot
 setRanking(target,results,previews)
 const box=$('#suggestions')
 if(!keepNotice)box.replaceChildren()
 const profile=normalizeProfile(Object.fromEntries(new FormData($('#profile'))))
 const top=el(box,'div','','fit-top')
 const title=el(top,'div')
 el(title,'h2','职业匹配结果')
 el(title,'p','从 '+rows.length+' 个职业中匹配'+(run?' · 智能版':' · 普通版'))
 button(top,'← 修改上传资料',()=>{explanation();$('#upload').scrollIntoView({block:'start'})})
 el(box,'p','先看每个职业和你经历的差异。选定职业后，打开完整报告查看评估要求和签证选择。')
 const info=el(box,'details','','fit-info')
 el(info,'summary','资料摘要与分析版本'+(run?.review.length?' · '+run.review.length+' 行原文待核对':''))
 for(const id of run?.review||[])el(info,'p',run.lines[id-1])
 if(run)el(info,'p',run.model+' · '+run.version+' · 规则 '+run.ruleVersion)
 for(const [i,note] of transferNotes.entries())el(info,'p',note,i?'warn':'box')
 if(!snapshot.work.length)el(box,'p','未提供工作记录，本次先按学历初筛。工作年资待补充。','box')
 for(const t of run?.warnings||[])el(box,'p',t,'warn')
 if($('#readStatus .warn'))el(box,'p','有文件未读入，以下仅基于已读取文字。','warn')
 const cards=new Map()
 for(const {query,message} of specialtyQuestions(snapshot.work,visible)){
  el(box,'p',message,'box')
  button(box,'找职业 · 查看「'+query+'」相关职业',()=>{
   reset();$('#lookup').value=query;render();location.hash='#find'
  },'quiet')
 }
 for(const {term,count,query} of majorChoices(results,visible,search)){
  button(box,'找职业 · 查看「'+term+'」的 '+count+' 个相关职业',()=>{
   reset();$('#lookup').value=query;render();location.hash='#find'
  },'quiet')
 }

 if(target){
  el(box,'h2','你的目标职业')
  const match=results.find(m=>m.row===target)
  const hits=match?.hits||[]
  const targetCard=card(box,target,hits,false,match?.tradeSupport||match?.subjectSupport)
  const badge=el(targetCard.querySelector('.job-meta'),'span',fit.label,'target-fit '+fit.state)
  badge.setAttribute('aria-label','目标职业初筛 · '+fit.label)
  if(!aiTarget)targetCard.querySelector('.english').after(el(targetCard,'p',fit.reason,'fit-reason'))
  aiProof(targetCard,aiTarget,run)
  cards.set(target.i,targetCard)
  if(!fit.holdWork&&!run?.warnings.length)evidencePanel(targetCard,byId.get(target.i))
  for(const line of supportLines(match))el(targetCard,'p',line,'hit')
  const career=match?.career
  if(career)el(targetCard,'p',careerLabel(career))
  const hasEvidence=byId.get(target.i)?.branches?.some(b=>b.trainingRows.length||b.programs.some(s=>s.direct||s.subjects.length)||b.jobs.some(j=>j.related))
  if(!run&&fit.state==='related')el(box,'p',match?.support?.gap?'目前只有部分工作依据，请先核对上方缺项。':hasEvidence?'可展开逐段依据，核对课程内容、工时和带薪证明。':hits.length?'找到相关用词。请确认这些内容属于实际工作，再核对专业和年资。':'当前文字缺乏直接匹配依据，请补充职责和证明。不能据此判定不符合。','box')

 }
 if(!run&&alternatives.length)el(box,'h2',target?'其他可考虑的职业':'与你的资料相关的职业')
 let previousFit
 if(!alternatives.length&&!results.some(m=>m.career||m.subjectSupport||m.tradeSupport||m.support?.pairs.length||m.support?.degrees.length))el(box,'p',prompt,'box')
 if(!alternatives.length)el(box,'p',target?'暂无其他有足够依据的职业。可补充工作内容或使用「找职业」。':'尚无足够的文字线索。请补充具体工作任务或使用「找职业」。')
 for(const match of alternatives){
  if(run&&match.ai.fit!==previousFit){
   previousFit=match.ai.fit
   el(box,'h2',previousFit==='related'?'优先匹配的职业':'部分相关 · 仍需核对')
   if(previousFit==='partial')el(box,'p','仅有部分课程或工作内容相近。请先看差异，不能据此认定相关年资。')
  }
  const {row,hits,career}=match
  const c=card(box,row,hits,false,match.tradeSupport||match.subjectSupport)
  cards.set(row.i,c)
  if(match.ai){
   const v=verdict(match.ai)
   el(c.querySelector('.job-meta'),'span',v.label,'target-fit '+v.state)

   aiProof(c,match.ai,run)
  }
  if(!match.ai||match.ai.fit==='related'&&!verdict(match.ai).holdWork&&!run?.warnings.length)evidencePanel(c,byId.get(row.i))
  for(const line of supportLines(match))el(c,'p',line,'hit')
  if(career)el(c,'p',careerLabel(career))

 }
 for(const x of visible)resultCard(cards.get(x.i),results.find(m=>m.row===x)||{row:x},byId.get(x.i),run,profile)
 $('#upload').classList.add('results-open')
 box.append(info)
 if(run)el(box,'small','AI 判断职业方向，固定规则按本次提交的材料试算。结果不代表机构认可、移民加分或获签概率。')
 else el(box,'small','优先显示有日期的职称，先看是否在职及最近月份，再看课程与职责对照、去重月数、专业示例和文字匹配。背景及目标职业不计入工作记录。月份不代表可认列年资。未核实工作真实性、经历与职业的实质相关性或签证资格。')
 box.focus({preventScroll:true})
 box.scrollIntoView({block:'start'})
}
semantic=flow({el,button,host:$('#semanticFlow'),prepareAI,transfer,context:()=>({rows,search,evidence:assessmentEvidence}),
 finish(target,results,snapshot,run){
  transferNotes=run.notes
  paidSubmission=run.charge
  $('#suggestions').dataset.submitted='yes'
  showMatches(target,results,snapshot,false,'请补充具体职责或修改目标职业。',run)
  const best=target||results[0]?.row
  if(!run.reused)keep(run.charge,'match',best?'职业匹配 · '+best.cn:'职业匹配结果',$('#suggestions'))
 }
})
$('#localSubmit')?.addEventListener('click',()=>$('#localMatch').click())
$('#localMatch').onclick=()=>{
 if(!intake.state().ready||!rows)return intake.resolveNext()
 semantic.forget();paidSubmission=null;suggest()
}
$('#suggest').onclick=()=>{
 if(!intake.state().ready||!rows)return intake.resolveNext()
 if(reviewed()){paidSubmission=null;return suggest()}
 if($('#suggestions').dataset.submitted==='yes')explanation()
 semantic.start($('#desire').value.trim(),!intake.state().filled('duties'))
}
function invalidateMatches(){resetDraft()}
function clearMatches(){
 semantic?.forget()
 lastSubmission=null
 paidSubmission=null;openReport=false
 reportMatches.clear()
 $('#assess').classList.remove('report-only')
 $('#result .report-actions')?.remove()
 setRanking(null,[])
 if($('#suggestions').dataset.submitted==='yes')explanation()
}
$('#desire').oninput=clearMatches
$('#clearDocs').onclick=()=>{
 for(const id of ['#desire','#maskTerms'])$(id).value=''
 intake.clear()
 $('#profile').reset()
 explanation()
}
try{
 await ready
 const get=async file=>(await fetch(new URL(file+'.json',import.meta.url),{cache:'no-cache'})).json()
 const [[catalog,labels,index],history]=await Promise.all([occupationData(),get('grants').catch(()=>null)])
 if(!await verifyCatalog(catalog)||catalog.occupations.some((x,i)=>x.name!==labels[i]?.name))throw Error()
 if(history&&(!/^https:\/\/www\.homeaffairs\.gov\.au\/foi\/files\/data-request-\d{4}\/da-\d+-document-released\.pdf$/i.test(history.interim?.url)||!/^https:\/\/www\.homeaffairs\.gov\.au\/foi\/files\//.test(history.url)))throw Error()
 stats=history
 if(!stats){
  $('#grant-load-error').hidden=false
  $('#grant-reports').open=true
 }
 rows=catalog.occupations.map((x,i)=>enrich(x,labels[i],i))
 for(const r of rows){r.coverage=coverage(r);if(r.kind==='人工核对')r.kind=r.authorities.length?'其他机构':'未列机构';r.invitation=hasInvitation(r)?'有收录':'未匹配'}
 await yieldForInput()
 await initialiseProfiles(rows,index,runSteps)
 await yieldForInput()
 search=await buildFinder(rows,index,assessmentEvidence,runSteps)
 await yieldForInput()
 document.addEventListener('report-ready',e=>{
  const x=rows[e.detail]
  const history=$('#result .report-history')
  const lead=$('#result .report-lead')
  const match=reportMatches.get(e.detail)
  if(x&&history&&lead){
   lead.querySelector('h2').textContent=x.cn
   const desc=el(lead,'small',x.name+' · '+x.code)
   lead.querySelector('h2').after(desc)
   const intro=el($('#result .report-match'),'div','','report-fit')
   if(match?.ai){
    el(intro,'strong',({related:'你的经历与这个职业相关',partial:'你的经历与这个职业部分匹配',unknown:'目前还无法判断是否匹配',mismatch:'现有经历与这个职业不匹配'})[match.ai.fit])
    el(intro,'p',match.ai.reason)
    const refs=match.proof?.querySelector('.semantic-proof')
    if(refs){
     const section=el($('#result'),'details','','report-fold')
     el(section,'summary','履历和成绩单里哪些内容支持这个判断？')
     for(const node of Array.from(refs.children).slice(1))section.append(node.cloneNode(true))
     intro.after(section)
    }
   }else el(intro,'p','已根据你填写的条件整理评估要求。现有资料还不足以确定工作职责是否匹配。')
   const breakdown=match?.proof?.querySelector('.short-evidence')
   if(breakdown){
    const more=el($('#result .report-match'),'details','','report-fold')
    el(more,'summary','逐项查看课程与工作经历的匹配依据')
    more.append(breakdown.cloneNode(true))
   }
   history.before(el($('#result .report-stats'),'p',grantSummary(x)))
   grantTable(history,x)
  }
  if(lastSubmission){
   const controls=el($('#result'),'div','','commands report-actions')
   button(controls,'← 返回匹配结果',()=>{location.hash='upload'})
   button(controls,'补充或修改条件',()=>{
    $('#assess').classList.remove('report-only')
    $('#profile').scrollIntoView({block:'start'})
   })
   $('#result').prepend(controls)
   if(openReport)$('#assess').classList.add('report-only')
   openReport=false
  }
 })
 const compact=matchMedia('(max-width: 820px)')
 const adapt=()=>{$('.filterpanel').open=!compact.matches}
 compact.addEventListener('change',adapt)
 adapt()
 initFilters();reset();explanation()
 openOccupation()
 $('#restartFind').disabled=false
 intake.refresh()
}catch{
 // Keep server-rendered guides and grant tables available even if a snapshot fails.
 document.documentElement.setAttribute('data-finder-error','')
 $('#grant-load-error').hidden=true
 $('#grant-reports').open=true
}
