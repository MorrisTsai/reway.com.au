import {dayIndex} from './acs-days.js'
import {shifted} from './practice.js'
import {readExam} from './english-report.js'
const valid=d=>dayIndex(d)!==null,iso=n=>new Date(n*86400000).toISOString().slice(0,10)
const countryNames='Australia|Canada|New Zealand|Republic of Ireland|The United Kingdom|The United States of America|Anguilla|Antigua and Barbuda|Ascension and Tristan da Cunha|Barbados|Belize|Bermuda|British Indian Ocean Territory|Cayman Islands|Dominica|Falkland Islands|Gibraltar|Grenada|Guernsey|Guyana|Jamaica|Jersey|Malta|Saint Helena|St Kitts and Nevis|St Lucia|St Vincent and the Grenadines|The Bahamas|The Isle of Man|Trinidad and Tobago|US Virgin Islands'.split('|')
export const countries=Object.fromEntries(countryNames.map(v=>[v,v]))
const choices={...countries,other:'不在认可名单'}
const labels=['听力','阅读','写作','口语']
const split='2026-04-23'
const scale=(overall,target,floor)=>({overall,target,floor:Array.isArray(floor)?floor:Array(4).fill(floor)})
const cam=scale(185,[185,185,176,185],176),ielts=scale(7,[7,7,6.5,7],6.5)
// Ahpra and OTC tables 1–4. Skill order is listening, reading, writing, speaking.
export const tables={
 c1:['Cambridge C1 Advanced',210,1,cam,scale(178,[175,179,180,194],[168,168,180,187])],
 c2:['Cambridge C2 Proficiency',230,1,cam,cam],
 ielts:['IELTS Academic',9,0.5,ielts,ielts],
 oet:['OET',500,10,scale(null,[350,350,300,350],300),scale(null,[350,360,350,360],[320,340,350,350])],
 pte:['PTE Academic',90,1,scale(66,[66,66,56,66],56),scale(63,[58,59,60,76],[53,54,60,66])],
 toefl:['TOEFL iBT',30,1,scale(94,[24,24,24,23],[20,19,24,20]),scale(91,[22,22,23,24],[19,19,23,22])]
}
export function ahpraExam(org,choicesForWork=choices){
 const k='gate_'+org+'_',test=p=>p[k+'path']==='test',pair=p=>test(p)&&p[k+'sittings']==='pair',exam=p=>p[k+'method']
const dates=p=>(pair(p)?['','B']:['']).map(s=>p[k+'taken'+s])
const expired=p=>test(p)&&valid(p[k+'submission'])&&dates(p).some(v=>valid(v)&&shifted(v,2)<p[k+'submission'])
const extension=(p,v)=>expired(p)&&p[k+'extend']===v
const working=p=>extension(p,'ot')||extension(p,'health')
const extraStudy=p=>extension(p,'study')
function examRows(p){
 const method=exam(p)
 if(!test(p)||!Object.hasOwn(tables,method))return []
 return dates(p).map((date,i)=>{
  const suffix=i?'B':'',modern=date>=split
  const [name,max,step,old,current]=tables[method]
  const {overall,target,floor}=modern?current:old
  const total=pair(p)&&method.startsWith('c')?null:overall
  const number=key=>p[k+key+suffix]==null||p[k+key+suffix]===''?null:Number(p[k+key+suffix])
  const scores=labels.map((_,j)=>number(method+j))
  return {name,date,table:valid(date)?(modern?2:1)+(pair(p)?2:0):null,scores,target,floor:pair(p)?floor:target,total,actual:total?number(method+'Total'):null,max,step}
 })
}
function fields({choose,date,min,yes}){
 choose('method',org+' 考试类别',Object.fromEntries(Object.entries(tables).map(([id,v])=>[id,v[0]])),test)
 choose('sittings','使用的考试场次',{one:'一场',pair:'两场同一考试'},test)
 yes('centre','已核考点现场考试、官方成绩单、每场完整四项及相同考试类别',test)
 for(const [s,n] of [['',1],['B',2]]){
  const show=s?pair:test,label=org+' 第 '+n+' 场 · '
  date('taken'+s,label+'考试日',show)
  for(const [method,[name,max,step]] of Object.entries(tables)){
   const when=p=>show(p)&&exam(p)===method
   labels.forEach((v,i)=>min(method+i+s,label+name+' '+v,0,'分',when,max,step))
   if(method!=='oet'&&!(s&&method.startsWith('c')))min(method+'Total'+s,label+name+' 总分',0,'分',p=>when(p)&&!(pair(p)&&method.startsWith('c')),method==='toefl'?120:max,step)
  }
 }
 choose('extend','成绩超过两年的延用依据',{ot:org==='APC'?'连续注册物理治疗执业':'连续注册职能治疗执业',health:'连续相关健康、残障或老年服务',study:org==='APC'?'连续就读理事会认可课程':'连续就读 OTBA 认可课程',pending:'没有适用依据'},expired)
 date('begin','延用依据开始日',p=>working(p)||extraStudy(p))
 date('finish','延用依据结束日（持续工作填至递交日）',p=>working(p)||extraStudy(p))
 choose('workCountry','延用工作所在国家或地区',choicesForWork,working)
 yes('continuous','已核全段在认可国家连续任职，主要执业语言为英语',working)
 yes('licensed',org==='APC'?'全段持有效物理治疗注册':'全段持有效职能治疗注册',p=>extension(p,'ot'))
 yes('four','相关工作要求听说读写英语，已核岗位及持续性',p=>extension(p,'health'))
 yes('programProof',(org==='APC'?'Physio Board':'OTBA')+' 认可课程已完成，每学期通过科目，除校历规定假期外无中断',extraStudy)
}
function checks(p,get,issues,details){
 const date=get('submission'),award=get('award'),order=(a,b,msg)=>{if(valid(a)&&valid(b)&&a>b)issues.push(msg)}
 const rows=examRows(p)
 for(const [i,r] of rows.entries()){
  if(!r.table)continue
  const label='第 '+(i+1)+' 场 · '+r.name+' 表 '+r.table+' · '
  order(r.date,date,label+'考试日晚于递交日')
  details.push(label+'听读写说目标 '+r.target.join('/')+(pair(p)?' · 本场底线 '+r.floor.join('/'):'')+(r.total?' · 总分至少 '+r.total:''))
  if(r.total&&r.actual!==null&&r.actual<r.total)issues.push(label+'总分尚差 '+(r.total-r.actual))
  if([...r.scores,r.actual].some(n=>n!==null&&!Number.isInteger(n/r.step)))issues.push(label+'分数间隔不符')
  if(r.scores.every(n=>n!==null)&&r.actual!==null){
   const sum=r.scores.reduce((a,b)=>a+b,0)
   if(exam(p)==='toefl'&&sum!==r.actual||exam(p)==='ielts'&&Math.round(sum/2)/2!==r.actual)issues.push(label+'总分与分项不符，请核原成绩单')
  }
  r.scores.forEach((n,j)=>{if(n!==null&&n<r.floor[j])issues.push(label+labels[j]+' 尚差 '+(r.floor[j]-n)+'分')})
 }
 if(pair(p)&&rows.length===2&&rows.every(r=>r.table)){
  const [a,b]=rows
  if(b.date<=a.date)issues.push('请按先后填写两个不同的考试日')
  order(b.date,shifted(a.date,1),'两场考试相隔超过十二个月')
  labels.forEach((name,j)=>{
   const found=rows.flatMap((r,i)=>r.scores[j]!==null&&r.scores[j]>=r.target[j]?[i+1]:[])
   if(!found.length)issues.push('两场均未确认达到各自的'+name+'目标')
   else details.push(name+' 达标来源 · 第 '+found.join('、')+' 场')
  })
 }
 if(working(p)||extraStudy(p)){
  const begin=get('begin'),finish=get('finish')
  order(begin,finish,'延用依据日期倒置')
  order(finish,date,'延用期间超过递交日')
  order(date,shifted(finish,1),'递交距延用依据结束超过十二个月')
  const first=dates(p).filter(valid).sort()[0]
  order(first,finish,'所填依据在考试前已结束')
  if(extension(p,'health')){
   order(begin,first,'相关健康工作未覆盖自考试以来的连续期间，须核 '+org+' 认定')
  }else{
   order(begin,shifted(first,1),'开始时间距首场考试超过十二个月')
   order(first,begin,'所填开始时间早于首场考试，须向 '+org+' 核实')
  }
  if(extension(p,'ot'))order(award,begin,'注册执业延用开始日早于专业资格完成日')
  if(working(p)&&get('workCountry')==='other')issues.push('延用工作地点不在认可名单')
 }
}
function analyse(p,inputs,issues,rows){
 if(p.english&&test(p)){
  const exams=p.english.split(/\s+·\s+(?=IELTS Academic|Academic IELTS|OET|PTE Academic|TOEFL iBT|Cambridge C[12])/i).map(v=>readExam([v],true))
  const method=exams[0]?.method
  if(exams.length<=2&&Object.hasOwn(tables,method)&&exams.every(t=>t?.method===method)&&(!exam(p)||exam(p)===method)){
   inputs[k+'method']=method
   if(!p[k+'sittings']||pair(p)===(exams.length===2)){
    inputs[k+'sittings']=exams.length===2?'pair':'one'
    exams.sort((a,b)=>a.date.localeCompare(b.date))
    for(const [i,t] of exams.entries()){
     const suffix=i?'B':''
     inputs[k+'taken'+suffix]=t.date
     for(const [id,v] of Object.entries(t.scores))inputs[k+method+id+suffix]=v
     if(t.overall)inputs[k+method+'Total'+suffix]=t.overall
    }
   }
  }
 }
 const ranges=rows.filter(r=>r.language&&working(p)&&r.role===p[k+'extend']&&r.country===p[k+'workCountry'])
 const timeline=[],bounds=new Set()
 for(const r of ranges){bounds.add(r.start);bounds.add(r.to+1)}
 const sorted=[...bounds].sort((a,b)=>a-b)
 for(let i=1;i<sorted.length;i++){
  const from=sorted[i-1],to=sorted[i]-1
  const ids=ranges.filter(v=>v.start<=from&&v.to>=to).map(v=>v.id)
  timeline.push({from:iso(from),to:iso(to),days:to-from+1,ids})
 }
 const gap=timeline.reduce((n,r)=>n+(r.ids.length?0:r.days),0)
 if(timeline.length&&!gap){
  inputs[k+'begin']=timeline[0].from
  inputs[k+'finish']=timeline.at(-1).to
 }
 if(test(p)&&p.english){
  for(const [name,value] of Object.entries(inputs))if(/^(?:taken|ielts|c1|c2|pte|oet|toefl)/.test(name.slice(k.length))&&p[name]&&String(p[name])!==value&&(!name.includes('Total')||!pair(p)||!exam(p)?.startsWith('c')))issues.push('已填英语成绩或日期与所选原文不同 · '+name.slice(k.length))
 }
 if(working(p)&&rows.length&&org!=='APC'){
  const start=p[k+'begin'],end=p[k+'finish']
  if(!ranges.length)issues.push('未核实与英语延用依据、所在国相符的连续工作')
  else if(valid(start)&&valid(end)){
   const a=dayIndex(start),b=dayIndex(end)-(end===p[k+'submission']?1:0)
   const covered=timeline.reduce((n,r)=>n+(r.ids.length?Math.max(0,Math.min(b,dayIndex(r.to))-Math.max(a,dayIndex(r.from))+1):0),0)
   if(b-a+1>covered)issues.push('英语延用依据缺少 '+(b-a+1-covered)+' 天连续证明')
  }else if(gap)issues.push('英语延用记录中间缺 '+gap+' 天，须选择连续区间并核实')
 }
 return {timeline,gap,exams:examRows(p)}
}
return {fields,checks,analyse,examRows,working}
}
