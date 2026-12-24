import {visaNames,visaSummary,issueText} from './report-copy.js'
import {specialLabel} from './special-routes.js'
import {updateLedger,currentLedger,appendLedger,clearRecord} from './record-ui.js'
import {ruleVersion} from './rules.js'
import {enrich} from './discover.js'
import {buildFinder} from './search.js'
import {setupReview,updateReview,showReport,ready,initialiseProfiles,evidence} from './review.js'
import {normalizeProfile,verifyCatalog,catalogId,expired,version,pathway,routes} from './engine.js?v=1.4.2'
import {source,list,directory,home,vet} from './sources.js'
import {charge,accountLink,keep} from './tokens.js'
const $=s=>document.querySelector(s),form=$('#profile'),out=$('#result'),select=$('#occupation')
setupReview(form)
const visa='https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/'
const questions={aus:'有澳洲学历吗？',sponsor:'有雇主愿意担保吗？',regional:'愿意去指定偏远地区吗？',family:'有可能符合担保条件的偏远地区亲属吗？'}
const months={total:'累计月数',ten:'近十年月数',recent:'近五年月数',work:'近五年学历后月数'}
const notes={visa:'签证及所在地',english:'英语与配偶',study:'学历',duties:'工作记录',other:'注册和签证记录'}
for(const [key,label] of Object.entries(questions)){
 $('#questions').insertAdjacentHTML('beforeend','<label>'+label+'<select name="'+key+'"><option value="">待确认</option><option value="yes">是</option><option value="no">否</option></select></label>')
}
for(const [key,label] of Object.entries(months)){
 const max={total:960,ten:120,recent:60,work:60}[key]
 $('#experience').insertAdjacentHTML('beforeend','<label>'+label+'<input type="number" min="0" max="'+max+'" name="'+key+'"></label>')
}
function add(tag,text,parent=out,css=''){
 const e=document.createElement(tag)
 e.className=css
 e.textContent=text
 parent.append(e)
 return e
}
function link(title,url,parent=out){
 const a=add('a',title+' ↗',parent)
 a.href=url
 a.target='_blank'
 a.rel='noopener noreferrer'
}
function warn(text){add('p',text,out,'warn')}
let data,selected,stale,search
function filter(){
 const term=$('#query').value.trim().toLowerCase()
 select.replaceChildren(new Option('选择职业',''))
 search(term).forEach(({row:x})=>{const i=x.i
  const codes=[...new Set(Object.values(x.codes))].join(' / ')
  select.add(new Option(x.cn+' · '+x.name+' · '+codes,i))
 })
 if(select.length===2)select.selectedIndex=1
 preview()
}
function intro(x){
 out.replaceChildren()
 add('p','Skills assessment  /  职业评估',out,'label')
 add('h2',x.name)
 add('p','ANZSCO '+Object.entries(x.codes).map(([year,code])=>year+' · '+code).join('　')+'　'+x.lists.join(' / '))
 if(x.visas.some(k=>!x.codes[['482','186'].includes(k)?'2022':'2013']))warn('部分签证缺少对应版本的代码，须向内政部核对。')
 if(x.conflict)warn('官方版本标注有冲突，暂停自动比对。请人工核对：'+x.conflict)
 for(const a of x.authorities)if(!form.elements.authority?.value||form.elements.authority.value===a)link(a,source(a))
 if(!x.authorities.length)warn('此记录未列评估机构，不能据此判断豁免。')
 link('内政部职业清单',list+'?srckeyword='+encodeURIComponent(x.name))
 add('p','资料快照 '+data.date+' · 规则 '+ruleVersion+' · 引擎 v'+version+' · 数据 '+catalogId.slice(0,12))
 add('small','同样的已确认资料与版本会使用同一套规则。申请前请核对最新原文。')
 if(stale)warn('快照已超过 30 天或系统时间异常，暂停个人条件比对。请查官方页面。')
}
function preview(){
 selected=data.occupations[select.value]
 $('#error').textContent=''
 $('#match').textContent=selected?selected.authorities.join(' / ')||specialLabel(selected):'匹配 '+(select.length-1)+' 条记录，请选择具体职业。'
 updateReview(selected,form)
 const authority=form.elements.authority?.value
 if(authority)$('#match').textContent=authority
 const showVet=!authority||authority.startsWith('VETASSESS')
 updateLedger(selected,form)
 $('#extra').hidden=!showVet||!selected?.pages.length
 out.replaceChildren()
 if(selected){
  intro(selected)
  if(!selected.authorities.length)warn(specialLabel(selected))
  if(showVet)for(const page of selected.pages)link('职业要求与职责原文',vet+page.slug)
  add('p','填写左侧或上方资料后生成报告。留空的条件将标记为待核对。',out,'box')
 }else{
  add('p','How it works',out,'label')
  add('h2','先找职业，再看路径')
  for(const [title,body] of [
   ['01　按职责核对职业代码','同一职位可能对应不同职业。输入职责、中英文职位或六位代码，核对提名职业与实际工作的差异。'],
   ['02　比较职业评估要求','按机构核对适用分支、量化条件和材料清单。学历等值、工作相关性和证明材料都要由机构确认。'],
   ['03　整理 PR 路径','对照 189、190、491、186、482 和 494 的指定分支，区分直接永居与后续转签。可打印或保存 PDF。']
  ]){add('h3',title);add('p',body)}
  link('内政部职业清单',list);link('评估机构名录',directory)
 }
}
function report(x,p){
 out.replaceChildren()
 const ledger=currentLedger(x,p)
 const fold=(title,cls='')=>{
  const d=add('details','',out,'report-fold '+cls)
  add('summary',title,d)
  return d
 }
 const lead=add('div','',out,'report-lead')
 add('h2',x.name,lead)
 const step=(number,title)=>{
  const section=add('div','',out,'report-step')
  const heading=add('h3','',section)
  add('span',number,heading);heading.append(title)
  return section
 }
 const fit=step('1','我的经历适合这个职业吗？')
 fit.classList.add('report-match')
 const assess=step('2','职业评估还缺什么？')
 const assessment=fold('查看'+(x.authorities.join(' / ')||'评估机构')+'的具体要求')
 const groups=showReport(assessment,x,p,ledger)||[]
 const todo=add('div','',assess,'report-todo')
 const tasks=[...new Set(groups.flatMap(g=>g.issues.filter(t=>!t.includes('是否已有邀请日期')).map(issueText)))]
 if(tasks.length){
  if(groups.length>1)add('p','你可以选择不同的评估机构。以下先列出需要确认的事项，各机构的要求请分别查看。',todo)
  const steps=add('ul','',todo)
  for(const task of tasks.slice(0,3))add('li',task,steps)
 }else add('p','请先确认适用的评估机构和申请类别。仅凭已提交的资料，还不能确定能否通过评估。',todo)
 const candidates=pathway(x,p)
 assess.append(assessment)
 if(ledger)appendLedger(fold('查看课程、学分和工作年限的计算过程','report-record'),x,p,ledger)
 const record=out.querySelector('.report-record')
 if(record)assess.append(record)
 const paths=step('3','可以考虑哪些签证？')
 const routesExtra=[...out.querySelectorAll(':scope > .report-fold')]
 const directNames=candidates.filter(r=>['189','190','186'].includes(r.k)).map(r=>visaNames[r.k])
 if(directNames.length)add('p','这个职业列在'+directNames.join('、')+'的职业清单中。能否申请，还要看下面的个人条件。',paths)
 if(!candidates.length)add('p','现有职业清单中没有找到本工具涵盖的签证类别。',paths)
 for(const [title,direct] of [['直接申请永居',true],['先申请临时签证',false]]){
  const list=candidates.filter(r=>['189','190','186'].includes(r.k)===direct)
  if(!list.length)continue
  const listBox=add('details','',paths,'report-fold')
  add('summary',title+'　'+[...new Set(list.map(r=>r.k.replace(/[SF]$/,'')))].join('、'),listBox)
  for(const r of list){
   const line=add('div','',listBox,'report-row')
   link(visaNames[r.k],visa+routes[r.k][1],line)
   const body=add('div','',line)
   for(const t of visaSummary(r,p))add('p',t,body)
  }
 }
 const more=add('details','',paths,'report-fold')
 add('summary','转永居需要什么条件？',more)
 if(candidates.some(r=>r.k.startsWith('49')))link('191 永居签证条件',visa+'skilled-regional-191/regional-provisional',more)
 if(x.visas.includes('482'))link('186 临时居留转永居条件',visa+'employer-nomination-scheme-186/temporary-residence-transition-stream',more)
 if(!more.querySelector('a'))more.remove()
 paths.append(...routesExtra)
 const history=fold('查看各年度和近期数据','report-history')
 const context=step('4','这个职业过去有多少人获批？')
 context.classList.add('report-stats')
 context.append(history)
 const reference=fold('本次使用的资料和官方来源')
 const summary=[p.age&&p.age+' 岁',p.state&&'意向地区 '+p.state,p.degree,...Object.entries(months).map(([k,v])=>p[k]&&v+' '+p[k])].filter(Boolean)
 if(summary.length)add('p',summary.join(' · '),reference)
 if(x.authorities.some(a=>a.split(' (')[0]==='TRA')&&p.traPath==='msa')add('p','累计工作 '+(p.fte||'未填')+' 个月，近三年 '+(p.currency||'未填')+' 个月',reference)
 for(const [k,label] of Object.entries(questions))if(p[k])add('p',label+(p[k]==='yes'?'是':'否'),reference)
 for(const [k,v] of Object.entries(notes))if(p[k]){
  const detail=add('details','',reference)
  add('summary',v,detail);add('p',p[k],detail,'note')
 }
 add('p','职业资料日期 '+data.date+' · 规则版本 '+ruleVersion,reference)
 for(const a of x.authorities)if(source(a))link(a,source(a),reference)
 link('职业清单',list,reference)
 link('提交移民意向书',home+'skillselect/expression-of-interest/',reference)
 link('签证类别总览',visa,reference)
 document.dispatchEvent(new CustomEvent('report-ready',{detail:+select.value}))
 if(!history.querySelector('table,details,p'))history.remove()
 add('small','这是根据现有资料做的初步判断。是否通过职业评估、获得邀请或签证，由相应机构决定。')
 const print=add('button','打印 / 保存 PDF')
 print.onclick=()=>window.print()
 out.focus()
 out.scrollIntoView()
}
const paid=new Map()
form.onsubmit=async e=>{
 e.preventDefault()
 // Set by the finder when the report belongs to an upload assessment that was already charged.
 let chargeId=form.dataset.included
 delete form.dataset.included
 if(!selected||form.inert)return
 stale=expired(data.date,Date.now())
 const p=normalizeProfile(Object.fromEntries(new FormData(form)))
 for(const k of Object.keys(months))p[k]??=''
 if(!$('#trade').hidden&&p.traPath!=='msa'&&p.fte&&+p.currency>+p.fte){
  $('#error').textContent='近期全职等值月数不能超过累计月数。'
  return
 }
 const known=['total','ten','recent','work'].filter(k=>p[k]!=='')
 if(known.some((k,i)=>i&&+p[k]>+p[known[i-1]])){
  $('#error').textContent='月数不一致，请核对累计 ≥ 近十年 ≥ 近五年 ≥ 近五年学历后。'
  return
 }
 if(p.age&&p.total&&+p.total>+p.age*12){$('#error').textContent='工作月数超过年龄，请核对。';return}
  for(const [small,big] of [['centreRecent','centre'],['leaderRecent','leaderWork'],['ite','higher'],['gate_AIMS_recent','gate_AIMS_all'],['welfareRole','welfareTotal'],['qld9','qld12']]){
  if(p[big]&&p[small]&&+p[small]>+p[big]){$('#error').textContent='分项月数不能超过对应的总月数。';return}
 }
 if(p.aus==='no'&&[p.studyPoints,p.specialist].includes('yes')){$('#error').textContent='澳洲学历与积分选项不一致，请核对。';return}
 if(p.regionStudy==='yes'&&p.studyPoints!=='yes'){$('#error').textContent='计入地区学习前须先确认满足澳洲学习要求。';return}
 if((+p.domestic||0)+(+p.overseas||0)>120){$('#error').textContent='十年内的可计分月数不能超过 120 个月。';return}
 if(selected.conflict||stale){intro(selected);out.scrollIntoView();return}
 const x=selected,key=JSON.stringify([select.value,p])
 chargeId||=paid.get(key)
 if(!chargeId){
  form.inert=true
  $('#error').textContent='正在确认代币…'
  try{chargeId=(await charge('check')).id}
  catch(e){
   $('#error').textContent=e.message+' '
   if(e.account)accountLink($('#error'))
   return
  }finally{form.inert=false}
  $('#error').textContent=''
  paid.set(key,chargeId)
 }
 report(x,p)
 keep(chargeId,'report',select.selectedOptions[0]?.text.split(' · ').filter((s,i)=>i!==1).join(' · ')||x.name,out)
}
try{
 await ready
 const res=await fetch(new URL('./catalog.json',import.meta.url),{cache:'no-cache'})
 if(!res.ok)throw Error()
 data=await res.json()
 if(!(data.occupations?.length>=700)||!Number.isFinite(Date.parse(data.date)))throw Error()
 if(version!=='1.4.2'||!await verifyCatalog(data))throw Error('Version mismatch')
 const [labels,index]=await Promise.all(['labels','search-index'].map(async f=>(await fetch(new URL(f+'.json',import.meta.url),{cache:'no-cache'})).json()))
 const enriched=data.occupations.map((x,i)=>enrich(x,labels[i],i))
 initialiseProfiles(enriched,index)
 search=buildFinder(enriched,index,evidence)
 stale=expired(data.date,Date.now())
 $('#snapshot').textContent=data.date+' 快照 · '+data.occupations.length+' 条职业记录 · 文件在本机读取，提交匹配时才发送遮蔽后的文字'
 select.disabled=$('#query').disabled=$('button[type=submit]').disabled=false
 $('#query').oninput=filter
 form.oninput=e=>{if(e.target!==$('#query')&&!e.target.closest('#ledger'))preview()}
 select.onchange=preview
 form.onreset=()=>{clearRecord();setTimeout(filter)}
 document.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>{$('#query').value=b.dataset.code;filter()})
 filter()
}catch{
 $('#snapshot').textContent='职业资料未通过加载或版本校验，已暂停生成报告。请刷新重试。'
 link('直接查看官方清单',list)
}
