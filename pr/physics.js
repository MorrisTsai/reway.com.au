import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {readExam} from './english-report.js'
export const physicsSources={
 "https://www.acpsem.org.au/Our-Professions/Skills-Assessment-for-General-Skilled-Migration-Purposes": "ACPSEM · 申请",
 "https://www.acpsem.org.au/as_agentcs.p?TenID=ACPSEM&cmd=Document_AnywhereDoc%28C0000020%2C00000004%2C28bc083533e923d70aa8b8f2b462c7b0d7731aee%29": "GSM · 学历与工作组合",
 "https://www.acpsem.org.au/as_agentcs.p?TenID=ACPSEM&cmd=Document_AnywhereDoc%28C0000020%2C00050764%2Cba6ffc32e968f7dba97e78e0251ed18331be054b%29": "英语 · 表一与附录 A",
 "https://www.vetassess.com.au/check-my-occupation/professional-occupations/physicist": "VETASSESS · 普通物理",
 "https://www.acpsem.org.au/ccms.r?TenID=ACPSEM&pageid=10133": "ACPSEM · 续期"
}
const k='gate_ACPSEM_',is=(key,...v)=>p=>v.includes(p[k+key])
const countries={au:'澳大利亚',nz:'新西兰',uk:'英国',ie:'爱尔兰',ca:'加拿大',us:'美国'}
const pathways={medical:'四年医学物理荣誉学位',honours:'四年物理荣誉学位',higher:'四年物理荣誉学位 + 医学物理硕士或博士',three:'三年物理学位',masters:'三年物理学位或四年非荣誉物理学位 + 医学物理硕士',phd:'三年物理学位 + 医学物理博士'}
const months={medical:0,honours:12,higher:0,three:18,masters:6,phd:0}
const tests={ielts:'IELTS Academic',pte:'PTE Academic',toefl:'TOEFL iBT',c1:'Cambridge English Advanced'}
const table={ielts:[[7,7,7,7],[7,7,7,7],9],pte:[[65,65,65,65],[58,59,69,76],90],toefl:[[24,24,27,23],[22,22,26,24],30],c1:[[185,185,185,185],[175,179,193,194],210]}
const skills=['听力','阅读','写作','口语']
const valid=v=>dayIndex(v)!==null
export function physicsFields({field,choose,min,yes,notes,links}){
 links.push(...Object.keys(physicsSources))
 notes.push('医学物理须直接将物理应用于患者照护。生物医学工程、放射技师、核医学技师与放疗师另核职业。移民评估不授予注册、TEAP 资格或专科认证。','在线递交并缴费。官网与指南的纸本递送说明不同，请先确认收件方式。收齐后目标约八周。')
 field('submission','ACPSEM 递交日',{date:true})
 field('award','基础物理学位完成日',{date:true})
 choose('study','医学物理学历组合',{...pathways,pending:'其他组合或学制待确认'})
 for(const [id,n] of Object.entries(months))if(n)min(id,'医学物理师全职经验 · '+n+' 个月分支',n,'个月',is('study',id))
 yes('degree','已核学制、学位证、完整成绩单及 CEP 可比性或个案评估')
 yes('abstract','已附医学物理硕士或博士各项目摘要',is('study','masters','phd','higher'))
 yes('clinical','任职证明和主管推荐信覆盖带薪全职临床物理职责与期间',is('study','honours','three','masters'))
 choose('method','英语证明',{...tests,school:'全部中学教育在指定国家',degree:'专业学历全程在当地居住就读',work:'过去五年在指定国家有两年相关工作',pending:'待确认'})
 choose('country','英语依据所在国家',{...countries,pending:'其他或待核'},is('method','school','degree','work'))
 yes('basis','已核全程教育、居住或带联系人及抬头的相关工作证明，机构仍可要求考试',is('method','school','degree','work'))
 min('englishMonths','过去五年相关工作',24,'个月',is('method','work'),60)
 const test=is('method',...Object.keys(tests))
 choose('sittings','同一考试场数',{one:'单场',pair:'两场合并'},test)
 for(const s of ['','B']){
  const show=p=>test(p)&&(!s||is('sittings','pair')(p))
  field('taken'+s,(s?'第二':'第一')+'场日期',{date:true},show)
  for(const [id,label] of Object.entries(tests)){
   const active=p=>show(p)&&is('method',id)(p)
   skills.forEach((name,i)=>min(id+i+s,label+' '+(s?'②':'①')+name,0,'分',active,table[id][2],id==='ielts'?0.5:1))
   if(['ielts','toefl'].includes(id))min(id+'Total'+s,label+' '+(s?'②':'①')+'总分',id==='ielts'?7:90,'分',p=>active(p)&&is('sittings','pair')(p),id==='ielts'?9:120,id==='ielts'?0.5:1)
  }
 }
 yes('result','机构可在线验证或已按要求寄送原始成绩报告',test)
 yes('identity','出生证明或有效护照、改名证明、已有注册证明及适用代理双方签字已核')
 yes('copies','逐页正面核证、签章及联系方式齐全，非亲属或代理。澳洲翻译用 NAATI，境外用当地认可译员')
 choose('stage','申请事项',{first:'首次',renew:'续期',appeal:'申诉'})
 field('original','原始申请日',{date:true},is('stage','renew'))
 yes('renewTest','如原用考试，已重新核实两年内有效成绩',is('stage','renew'))
 field('negative','负面结果信日期',{date:true},is('stage','appeal'))
 yes('appealProof','已备书面理由、证明及线上申诉费用',is('stage','appeal'))
}
function examRows(p){
 const get=id=>p[k+id],id=get('method')
 if(!Object.hasOwn(table,id))return []
 return (get('sittings')==='pair'?['','B']:['']).map(s=>{
  const date=get('taken'+s),epoch=!valid(date)||date==='2025-10-31'?null:Number(date>='2025-11-01')
  return {id,date,epoch,targets:table[id][epoch]||[],scores:skills.map((_,i)=>get(id+i+s)),total:get(id+'Total'+s)}
 })
}
function halfYear(date){
 const d=new Date(date+'T00:00:00Z'),t=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+7,0))
 t.setUTCDate(Math.min(t.getUTCDate(),d.getUTCDate()))
 return t.toISOString().slice(0,10)
}
export function physicsChecks(p,get,issues,details){
 const sub=get('submission'),study=get('study'),id=get('method'),rows=examRows(p)
 if(Object.hasOwn(months,study))details.push(pathways[study]+' · '+(months[study]?'全职要求 '+months[study]+' 个月':'未列额外工作月数'))
 if(valid(sub)){
  if(valid(get('award'))&&get('award')>sub)issues.push('递交日晚于或等于学位完成日才可采用')
  if(get('stage')==='renew'&&valid(get('original'))&&(sub<get('original')||sub>shifted(get('original'),3)))issues.push('续期超出原申请日起三年窗口')
  if(get('stage')==='appeal'&&valid(get('negative'))&&(sub<get('negative')||dayIndex(sub)-dayIndex(get('negative'))>84))issues.push('申诉超出结果信起十二周窗口')
 }
 if(!rows.length)return
 const pair=rows.length===2
 if(pair){
  const [a,b]=rows
  if(id==='c1')issues.push('Cambridge 仅列单场')
  if(valid(a.date)&&valid(b.date)&&(b.date<=a.date||b.date>halfYear(a.date)))issues.push('合并需要两个不同日期，依序且在六个月内')
  if(a.epoch!==b.epoch)issues.push('跨版本合并须向 ACPSEM 确认')
 }
 for(const [i,r] of rows.entries()){
  if(r.epoch===null){issues.push('第 '+(i+1)+' 场日期缺失或处于 2025-10-31 政策空档');continue}
  details.push(r.date+' 听读写说目标 '+r.targets.join('/'))
  if(valid(sub)&&(sub<r.date||sub>shifted(r.date,2)||!r.epoch&&sub>'2027-10-30'))issues.push('第 '+(i+1)+' 场不在两年有效期及版本窗口内')
  if(pair){
   const floors={ielts:[6.5,6.5,6.5,6.5],pte:[54,54,54,54],toefl:[18,18,22,18]}[id]
   floors?.forEach((n,j)=>{if(+r.scores[j]<n)issues.push('第 '+(i+1)+' 场'+skills[j]+'低于合并底线 '+n)})
   if(id==='toefl'&&r.scores.reduce((a,b)=>a+Number(b),0)!==+r.total)issues.push('TOEFL 总分和分项不符')
  }
 }
 skills.forEach((name,i)=>{
  if(!rows.some(r=>r.targets.length&&+r.scores[i]>=r.targets[i]))issues.push(name+(pair&&id==='pte'&&rows.some(r=>+r.scores[i]>=58)?'满足附录 A 但未满足表一，需机构确认':'未达到表一要求'))
 })
}
const areas={
 '基础物理':/quantum mechanics|electromagnetism|classical mechanics|量子力学|電磁學|电磁学/i,
 '医学物理':/medical physics|医学物理|醫學物理/i,
 '放疗物理':/radiation oncology|radiotherapy physics|treatment planning|放射治療物理|放疗物理/i,
 '剂量学':/dosimetry|dose calculation|剂量学|劑量學/i,
 '影像物理':/imaging physics|radiological physics|影像物理/i,
 '核医学物理':/nuclear medicine physics|核医学物理|核醫學物理/i,
 '辐射防护':/radiation (?:protection|safety)|辐射防护|輻射防護/i
}
const hits=s=>Object.keys(areas).filter(k=>areas[k].test(s))
export const medicalTitle=/\bmedical physicists?\b|医[学療]物理[师師]|醫學物理師/i
export function physicsJob(j,c,reasons){
 const why=[...reasons],s=j.body||'',start=dayIndex(j.startDay),end=j.current?c.last:dayIndex(j.endDay),award=dayIndex(c.award),date=dayIndex(c.date)
 const to=Math.min(c.last,end,date-1)
 if([start,end,date].includes(null)||start>to)why.push('核对起止日及递交日')
 if(/radiographer|nuclear medicine technologist|radiation therapist|biomedical engineer|placement|internship|not (?:a )?medical physicist|实习|實習/i.test(s))why.push('近邻职位、否定或实习须拆分')
 if(j.mpType!=='medical'||j.mpCare!=='yes'||j.relevant!=='yes')why.push('待核医学物理岗位与直接患者照护职责')
 if(j.paid!=='yes'||j.proof!=='yes'||j.mpRef!=='yes')why.push('待核带薪及主管证明')
 const confirmed=!why.length,from=Math.max(start,award+1)
 const points=confirmed&&award!==null&&from<=to&&+j.hours>=20&&+j.hours<=168&&['au','off'].includes(j.region)
 const full=confirmed&&j.mpFull==='yes'&&!/part[- ]time|兼职|兼職/i.test(s)
 const english=confirmed&&Object.hasOwn(countries,j.mpCountry)&&j.mpEnglish==='yes'&&!(j.region==='au'&&j.mpCountry!=='au'||j.region==='off'&&j.mpCountry==='au')
 return {why,title:medicalTitle.test(s),hits:hits(s),points,full,english,country:j.mpCountry,from:points?from:null,start:confirmed?start:null,to:confirmed?to:null,region:j.region}
}
function degree(text){
 const base=[],pg=new Set()
 for(const line of text.split(/\n|·/)){
  if(/incomplete|withdrawn|candidate|expected|not awarded|未完成|在读|在讀/i.test(line))continue
  const v=line.replace(/[-‐–]/g,' ')
  const medical=/medical physics|医[学療]物理|醫學物理/i.test(v)
  if(medical&&/master|msc\b|硕士|碩士/i.test(v))pg.add('masters')
  if(medical&&/ph\.?d\b|doctor of philosophy|博士/i.test(v))pg.add('phd')
  if(!/bachelor|bsc\b|学士|學士/i.test(v)||!/physics\b|物理/i.test(v)||/biophysics|astrophysics|engineering physics|applied physics/i.test(v))continue
  const four=/(?:four|4)\s*(?:years?|年)/i.test(v),three=/(?:three|3)\s*(?:years?|年)/i.test(v),no=/non\s*hon|without honours|非荣誉|非榮譽/i.test(v)
  if(four===three)continue
  if(four&&!no&&/honours?|hons\b|荣誉|榮譽/i.test(v))base.push(medical?'medical':'honours')
  else if(!medical&&(three||no))base.push(three?'three':'non')
 }
 if(base.length!==1||pg.size>1)return ''
 const b=base[0],g=[...pg][0]
 if(b==='non')return g==='masters'?g:''
 return g&&b==='honours'?'higher':g&&b==='three'?g:b
}
export function physicsTimeline(p,work,education,parsed,monthLabel){
 const rows=work.entries.map(e=>e.physics),inputs={},issues=[],sub=p[k+'submission'],award=dayIndex(p[k+'award'])
 const study=degree(parsed.study.join('\n'))
 if(study)inputs[k+'study']=study
 if(valid(parsed.exact))inputs[k+'award']=parsed.exact
 const branch=p[k+'study']||study
 if(study&&branch!==study)issues.push('申报组合与学位原文线索不同，须核对学制及专业')
 const courses=education.rows.map(r=>({program:r.program,code:r.code,title:r.title,status:r.status,grade:r.grade,credit:r.credit,related:r.related,hits:hits(r.title+' '+(r.usedOutline?r.outline.content:'')),include:r.status==='passed'&&+r.credit>0&&!['conflict','no'].includes(r.related)}))
 const subjects=education.summaries.flatMap(s=>{
  const list=courses.filter(r=>r.include&&String(r.program)===String(s.program))
  const sum=rs=>rs.reduce((a,r)=>a+Number(r.credit),0)
  return Object.keys(areas).map(name=>{
   const group=list.filter(r=>r.hits.includes(name))
   return {name,program:s.program,credits:sum(group),total:sum(list),codes:group.map(r=>r.code||r.title)}
  })
 })
 const country=p[k+'country'],cut=dayIndex(shifted(sub,-5)),days=new Map()
 rows.forEach((r,i)=>{
  if(!r.full&&!r.english)return
  for(let n=r.start;n<=r.to;n++){
   const d=days.get(n)||{full:[],english:[],regions:new Set()}
   d.regions.add(r.region)
   if(r.full)d.full.push(i+1)
   if(r.english&&r.country===country&&cut!==null&&n>=cut)d.english.push(i+1)
   days.set(n,d)
  }
 })
 const byMonth=new Map()
 for(const [n,d] of [...days].sort(([a],[b])=>a-b)){
  const dt=new Date(n*86400000),m=dt.getUTCFullYear()*12+dt.getUTCMonth()
  const row=byMonth.get(m)||{month:monthLabel(m),days:dayIndex(monthLabel(m+1)+'-01')-dayIndex(monthLabel(m)+'-01'),full:0,english:0,overlap:0,conflict:0,early:0,jobs:new Set()}
  for(const i of [...d.full,...d.english])row.jobs.add(i)
  if(d.regions.has('au')&&d.regions.has('off'))row.conflict++
  else{
   if(d.full.length>1||d.english.length>1)row.overlap++
   if(d.full.length){if(award===null||n<=award)row.early++;else row.full++}
   if(d.english.length)row.english++
  }
  byMonth.set(m,row)
 }
 const timeline=[...byMonth.values()].map(r=>({...r,jobs:[...r.jobs]}))
 const total=field=>timeline.filter(v=>v[field]===v.days).length
 const full=total('full'),english=total('english')
 if(months[branch]&&valid(sub)&&award!==null&&rows.length){
  inputs[k+branch]=String(full)
  if(+p[k+branch]>full)issues.push('申报全职月数超过逐段核实结果，须复核零散日、学位前记录及证明')
 }
 if(p[k+'method']==='work'&&valid(sub)&&country&&rows.length){
  inputs[k+'englishMonths']=String(english)
  if(+p[k+'englishMonths']>english)issues.push('英语工作依据超过核实月数')
 }
 if(timeline.some(r=>r.conflict))issues.push('同日境内外工作地点冲突，已暂扣重叠日期')
 if(p.english){
  const testsRead=p.english.split(/\s+·\s+(?=IELTS Academic|Academic IELTS|PTE Academic|TOEFL iBT|Cambridge C1)/i).map(v=>readExam([v],true))
  const id=testsRead[0]?.method,mode=testsRead.length===2?'pair':'one'
  if(testsRead.length<=2&&Object.hasOwn(table,id)&&testsRead.every(t=>t?.method===id)&&(!p[k+'method']||p[k+'method']===id)&&(!p[k+'sittings']||p[k+'sittings']===mode)){
   inputs[k+'method']=id;inputs[k+'sittings']=mode
   testsRead.sort((a,b)=>a.date.localeCompare(b.date)).forEach((t,i)=>{
    const s=i?'B':''
    inputs[k+'taken'+s]=t.date
    for(const [j,v] of Object.entries(t.scores))inputs[k+id+j+s]=v
    if(mode==='pair'&&t.overall&&['toefl','ielts'].includes(id))inputs[k+id+'Total'+s]=t.overall
   })
  }
 }
 return {rows,study,inputs,issues,courses,subjects,timeline,full,english,exams:examRows({...inputs,...Object.fromEntries(Object.entries(p).filter(([,v])=>v!==''))})}
}
export function physicsControls(d,o,j,periods,ongoing,{make,control,change}){
 make(d,'strong','医学物理 · 全职与签证工时分开核对')
 const add=(key,label,type={'':'待核',yes:'已核实',no:'否'})=>control(d,label,type,o[key],v=>change(o,key,v))
 const controls=[add('mpType','实际岗位',{'':'待核',medical:'医学物理师',other:'其他'}),add('mpCare','直接应用物理于患者照护'),add('mpFull','聘书确认全职'),add('mpCountry','英语依据 · 任职国家',{'':'未申报',...countries,other:'其他'}),add('mpEnglish','已核相关工作抬头证明及联系人')]
 const ref=add('mpRef','主管推荐信已核职责与期间')
 for(const f of [...controls,...Object.values(periods),ongoing].filter(Boolean))f.addEventListener(['number','textarea'].includes(f.type)?'input':'change',()=>{ref.value='';change(o,'mpRef','')})
}
export function physicsView(parent,r,{make,section}){
 const box=section(parent,'医学物理 · 学历、全职与英语',true)
 make(box,'p',r.study?pathways[r.study]+' · 全职门槛 '+months[r.study]+' 个月，须核原件':'未辨明完整学制及专业组合，请核原件')
 for(const a of r.subjects.filter(a=>a.codes.length))make(box,'p',a.name+' · '+a.credits+'/'+a.total+' 学分 · '+a.codes.join('、'))
 make(box,'p','课程主题按各学位分列，可重叠。ACPSEM 未列学分占比门槛。')
 r.rows.forEach((j,i)=>make(box,'p','经历 '+(i+1)+' · '+[j.title?'医学物理职称':'待核职称',...j.hits,...j.why,j.full?'全职':'未计全职',j.points?'签证工时初筛符合':'未计签证工时'].join(' · ')))
 make(box,'p','全职 '+r.full+' 个月 · 英语工作依据 '+r.english+' 个月。按完整日历月保守估计，学位前全职及零散日另核。')
 if(r.timeline.length){
  const panel=section(box,'逐月查看去重与扣除',false)
  for(const t of r.timeline)make(panel,'p',t.month+' 经历 '+t.jobs.join('/')+' · 全职 '+t.full+'/'+t.days+' 天 · 英语 '+t.english+' 天 · 重叠 '+t.overlap+' 天 · 地区冲突 '+t.conflict+' 天 · 学位日期待核 '+t.early+' 天')
 }
 for(const t of r.exams)make(box,'p',tests[t.id]+' '+(t.date||'待核日期')+' · 听读写说 '+t.scores.join('/')+' · 表一 '+(t.targets.join('/')||'待核'))
}
