import {readExam} from './english-report.js'
import {dayIndex} from './acs-days.js'
const prefix='gate_Engineers_'
const names=['听力','阅读','写作','口语']
const starts=/(?:\s*·\s*|\r?\n)(?=\s*(?:IELTS|Academic IELTS|PTE Academic|TOEFL iBT|Cambridge|CELPIP|Michigan English Test|MET|LANGUAGECERT Academic|OET)\b)/i
const mapping={ielts:'ielts',general:'ielts',toefl:'toefl',pte:'pte',c1:'cam',lc:'cert',met:'met',celpip:'celpip'}
export function eaDate(date,submitted){
 if(dayIndex(date)===null||dayIndex(submitted)===null)return ''
 const third=String(+date.slice(0,4)+3)+date.slice(4)
 const limit=dayIndex(third)!==null?third:third.slice(0,8)+'28'
 if(submitted<date)return '考试日晚于递交日'
 if(submitted>limit)return '递交时考试已超过三年'
 if(submitted===limit)return '正好三年，请核实截止时点和验证有效性'
 return ''
}
export function eaEnglish(p,exams){
 const input=p.english?.trim(),route=p[prefix+'language']
 if(!input||['passport','study','pending'].includes(route))return null
 const issues=[],rows=[],inputs={},retained={}
 const parts=input.split(starts)
 for(const [i,text] of parts.entries()){
  const parsed=readExam([text.trim()],'quantity')
  const key=mapping[parsed?.method],spec=exams[key]
  if(!spec){issues.push('第 '+(i+1)+' 份英语记录的考试类型、日期或四项成绩不完整或不适用，请核对原件。');continue}
  const {method,date,scores}=parsed
  if(key==='toefl'&&date>='2026-01-21'){issues.push('新版 TOEFL 计分须另核，不按旧制折算。');continue}
  const cuts=spec[date<'2025-08-07'?1:2]
  if(!cuts){issues.push(spec[0]+' 在 '+date+' 未列入适用表');continue}
  const label=key==='ielts'?(method==='general'?'IELTS General':'IELTS Academic'):spec[0]
  rows.push({key,method,date,label,original:i+1,warning:eaDate(date,p[prefix+'submission']),bands:names.map((name,n)=>({name,value:Number(scores[n]),cut:cuts[n],gap:Math.max(0,cuts[n]-Number(scores[n]))}))})
 }
 rows.sort((a,b)=>a.date.localeCompare(b.date))
 if(new Set(rows.map(r=>r.method)).size>1)issues.push('考试类别或版本不同，请分开核实，不合并试算。')
 if(new Set(rows.map(r=>r.date)).size!==rows.length)issues.push('同日多份成绩，须核实重复记录或单项重考后的正式成绩单。')
 const coverage=[]
 if(!issues.length){
  const single=rows.length===1,first=rows[0]
  const language=single?first.key:'combined'
  if(route&&route!==language)issues.push('英语材料与所选考试分支不同，请核对使用哪份成绩。')
  else{
   retained[prefix+'language']=language
   if(single){
    retained[prefix+'testDate']=first.date
    first.bands.forEach((b,i)=>{retained[prefix+'band'+i]=String(b.value)})
    for(const [k,v] of Object.entries(retained)){
     if(p[k]&&p[k]!==v&&!(k.includes('_band')&&+p[k]===+v))issues.push('英语表单与成绩单不符 · '+(k.endsWith('Date')?'考试日期':names[+k.at(-1)]))
    }
   }else{
    for(const [i,name] of names.entries()){
     const dates=rows.filter(r=>!r.warning&&r.bands[i].gap===0).map(r=>r.date)
     coverage.push({name,dates})
    }
   }
   if(!issues.length)Object.assign(inputs,retained)
  }
 }
 for(const r of rows)if(r.warning)issues.push(r.date+' · '+r.warning)
 if(coverage.length){
  if(dayIndex(p[prefix+'submission'])===null)issues.push('缺递交日，尚未核对三年期限。')
  for(const c of coverage)if(!c.dates.length)issues.push(c.name+'暂未找到满足当次门槛且无日期冲突的记录')
 }
 return {inputs,retained,issues,rows,coverage}
}
export function eaView(box,exam,make){
 if(!exam)return
 make(box,'strong','英语成绩 · 依各场考试日核对')
 for(const r of exam.rows)make(box,'p',r.label+' · '+r.date+' · '+r.bands.map(b=>b.name+' '+b.value+'/'+b.cut+(b.gap?'（差 '+b.gap+'）':'')).join('、'))
 if(exam.coverage.length){
  make(box,'small','以下只列各项达标场次，合并仍需 Engineers Australia 个案审核。')
  for(const c of exam.coverage)make(box,'p',c.name+' · '+(c.dates.join('、')||'待核'))
 }
 for(const t of exam.issues)make(box,'p',t,'warn')
}
