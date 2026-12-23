import {readExam} from './english-report.js'
const prefix='gate_ANMAC_'
const names={ielts:'IELTS Academic',oet:'OET 护理（数值）',pte:'PTE Academic',toefl:'TOEFL iBT（120 分制）',c1:'Cambridge C1 Advanced',c2:'Cambridge C2 Proficiency'}
const examStart=/(?:\s*·\s*|\r?\n)(?=\s*(?:IELTS Academic|Academic IELTS|PTE Academic|OET|TOEFL iBT|Cambridge C[12])\b)/i
function report(text){
 const data=readExam([text.trim().replace(/^OET\s+(?:Nursing|for nurses)\b/i,'OET')],true)
 if(!data||!Object.hasOwn(names,data.method))return null
 if(data.method!=='oet'&&!data.overall)return null
 if(data.method==='toefl'&&(data.date>='2026-01-21'||+data.overall<=6))return null
 return data
}
export function nurseExam(p){
 if(p.nurse!=='other'||!p.english?.trim())return null
 const attempts=p.english.trim().split(examStart).map(report)
 const issues=[],inputs={}
 if(attempts.length>2)issues.push('超过两份成绩，请先选定需要核对的考试。')
 if(attempts.some(a=>!a))issues.push('英语记录不完整或计分制待核。须有考试名、明确日期、四项分数及适用总分。新版 TOEFL 另核。')
 if(issues.length)return {issues,inputs,rows:[]}
 const rows=attempts.sort((a,b)=>a.date.localeCompare(b.date))
 const method=rows[0].method
 if(rows.some(a=>a.method!==method))issues.push('不同考试不合并，请选同一考试的成绩。')
 if(rows.length===2&&rows[0].date===rows[1].date)issues.push('考试日期重复，请先核对重复件或单项重考成绩。')
 if(issues.length)return {issues,inputs,rows}
 const proposed={language:({oet:'oetNumber',c1:'cam',c2:'cam2'})[method]||method,sittings:rows.length===2?'two':'one'}
 for(const [i,a] of rows.entries()){
  proposed['test'+(i+1)]=a.date
  if(a.overall)proposed['overall'+(i+1)]=a.overall
  for(const [j,v] of Object.entries(a.scores))proposed['score'+(i+1)+j]=v
 }
 for(const [k,v] of Object.entries(proposed)){
  const val=p[prefix+k]
  if(val!=null&&String(val).trim()!==''&&String(val)!==v&&!(typeof v==='string'&&/^\d/.test(v)&&Number.isFinite(+v)&&+v===+val))issues.push('英语表单与材料不一致 · '+(k==='language'?'考试类型':k==='sittings'?'考试次数':'第 '+k.match(/\d/)[0]+' 次'+(k.startsWith('test')?'日期':k.startsWith('overall')?'总分':['听力','阅读','写作','口语'][+k.at(-1)])))
 }
 const retained={}
 if((!p[prefix+'language']||p[prefix+'language']===proposed.language)&&(!p[prefix+'sittings']||p[prefix+'sittings']===proposed.sittings)){
  for(const [key,v] of Object.entries(proposed))retained[prefix+key]=v
  if(!issues.length)Object.assign(inputs,retained)
 }
 return {rows,issues,inputs,retained}
}
export function nurseExamView(box,test,make){
 if(!test)return
 make(box,'strong','Full · 英语成绩核对')
 for(const r of test.rows)make(box,'p',names[r.method]+' · '+r.date+' · 听、读、写、说 '+Object.values(r.scores).join(' / ')+(r.overall?' · 总分 '+r.overall:''))
 for(const t of test.issues)make(box,'p',t,'warn')
 make(box,'small','请确认原始分数、考场与成绩核验权限。日期和门槛按提交的表单核对。')
}
