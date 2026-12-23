import {dayIndex} from './acs-days.js'
const valid=v=>dayIndex(v)!==null
// A test report must identify all four skills within a single dated record.
// Keep unlabelled score strings and multiple attempts for manual review.
export const examName=/^(IELTS Academic|Academic IELTS|PTE Academic|OET|TOEFL iBT Australia)\b/i
const skill=/^(Listening|Reading|Writing|Speaking|听力|阅读|写作|口语|聽力|閱讀|寫作|口語)\s*[:：]?\s*(\d{1,3}(?:\.5)?)$/i
const testDay=/^(?:(?:test date|date of test|考试日期|考試日期)\s*[:：]?\s*)?(\d{4}-\d\d-\d\d|\d\d\/\d\d\/\d{4})$/i
const fields=['listening','reading','writing','speaking','听力','阅读','写作','口语','聽力','閱讀','寫作','口語']
export function readExam(lines,extended=false){
 const raw=lines.join(' | '),extra=extended==='quantity'&&/^(IELTS General(?: Training)?|CELPIP General|Michigan English Test|MET|LANGUAGECERT Academic(?: Test)?)\b/i.exec(raw),name=extra||examName.exec(raw)||(extended&&/^(TOEFL iBT|Cambridge C1 Advanced|Cambridge C2 Proficiency)\b/i.exec(raw))
 if(!name)return null
 const method=extra?({ielts:'general',celpip:'celpip',michigan:'met',met:'met',languagecert:'lc'})[extra[1].split(' ')[0].toLowerCase()]:name[1].toLowerCase().replace('academic ','').replace('cambridge ','').split(' ')[0]
 const [max,step]=({general:[9,0.5],celpip:[12,1],met:[80,1],lc:[100,1],ielts:[9,0.5],oet:[500,10],pte:[90,1],toefl:extended==='newToefl'?[6,0.5]:[30,1],c1:[210,1],c2:[230,1]})[method],scores={}
 let date='',overall=''
 const parts=raw.slice(name[0].length).split(/\s*[|｜,，;；·]\s*|\s+(?=listening|reading|speaking|writing|听力|阅读|写作|口语|聽力|閱讀|寫作|口語)/i)
 for(const src of parts){
  const v=src.trim()
  if(!v)continue
  const d=testDay.exec(v)
  if(d){
   if(date)return null
   const [a,b,c]=d[1].split('/')
   if(b&&+a<=12&&+b<=12&&a!==b)return null
   date=b?c+'-'+b+'-'+a:d[1]
   continue
  }
  const total=/^(?:Overall(?: (?:Band )?Score)?|Total(?: Score)?|总分|總分)\s*[:：]?\s*([0-9]{1,3}(?:\.5)?)$/i.exec(v)
  if(total&&(method==='ielts'||extended&&method!=='oet')&&!overall&&+total[1]<=(method==='toefl'?120:max)&&Number.isInteger(+total[1]/step)){overall=total[1];continue}
  const m=skill.exec(v)
  if(!m)return null
  const i=fields.indexOf(m[1].toLowerCase())%4,n=+m[2]
  if(Object.hasOwn(scores,i)||method==='toefl'&&extended==='newToefl'&&n<1||n>max||!Number.isInteger(n/step))return null
  scores[i]=String(n)
 }
 if(!valid(date)||Object.keys(scores).length!==4)return null
 return {method,date,scores,overall}
}
export function englishReport(lines){
 if(lines.length>7)return false
 return !!readExam(lines,'quantity')||!!(lines.length&&/^OET\s+(?:Nursing|for nurses)\b/i.test(lines[0])&&readExam([lines[0].replace(/^OET\s+(?:Nursing|for nurses)\b/i,'OET'),...lines.slice(1)],true))
}

export function datedToefl(src){
 const m=/^TOEFL iBT(?: (legacy|current))?\b/i.exec(src)
 if(!m)return null
 const line=src.replace(m[0],'TOEFL iBT')
 for(const type of ['current','legacy']){
  if(m[1]&&m[1].toLowerCase()!==type)continue
  const current=type==='current'
  const parsed=readExam([line],current?'newToefl':true)
  if(parsed&&current===(parsed.date>='2026-01-21'))return {...parsed,type}
 }
 return null
}
// Find complete, dated English records even when appended to a transcript.
// Do not let a truncated attempt borrow scores from the next exam.
export function examRows(doc){
 const rows=new Set()
 for(let i=0;i<doc.length;i++){
  if(!examName.test(doc[i])&&!/^(?:TOEFL iBT|Cambridge C1 Advanced|Cambridge C2 Proficiency)\b/i.test(doc[i]))continue
  for(let end=Math.min(doc.length,i+7);end>i;end--){
   const chunk=doc.slice(i,end)
   if(!englishReport(chunk)&&!datedToefl(chunk.join(' | ')))continue
   for(;i<end;i++)rows.add(i)
   i--
   break
  }
 }
 return rows
}
