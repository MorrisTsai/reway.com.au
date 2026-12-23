import {separatePracticeColumns} from './practice.js'
import {dayIndex} from './acs-days.js'
// Protect valid ISO pairs and additional date formats with a
// spaced separator. Preserve the original order for later ambiguity checks.
function calendarPair(raw,a,b,offset,text){
 const prefix=text.slice(text.lastIndexOf('\n',offset)+1,offset)
 if(/(?:phone|tel|fax|contact|mobile|number|student id|電話|电话|手機|手机|號碼|号码)\s*[:：#-]?\s*$/i.test(prefix))return raw
 const date=s=>{
  const parts=s.split(/[.-]/)
  if(parts[0].length!==4)parts.reverse()
  const [year,month,day='01']=parts
  return /^(?:19|20)\d\d$/.test(year)&&dayIndex([year,month,day].join('-'))!==null
 }
 const iso=[a,b].every(d=>/^\d{4}-\d{2}(?:-\d{2})?$/.test(d))
 if(!iso&&(a.includes('-')&&a.includes('.')||a.replace(/\d/g,'0')!==b.replace(/\d/g,'0')))return raw
 if(!date(a)||!date(b))return raw
 return a+' – '+b
}
const occupationStages=new Set([
 'Early Childhood (Pre-primary School) Teacher',
 'Kaiako Kura Kaupapa Maori (Maori-medium Primary School Teacher)',
 'Pouako Kura Kaupapa Maori (Maori-medium Primary School Senior Teacher)'
].map(s=>s.toLowerCase()))
// This runs locally. Neither the source files nor custom redaction terms go to the server.
// Use explicit identity labels only. Cross-file values stay inside the browser.
const personLabel=/^(?:(?:(?:student|candidate|applicant|employee|graduate|holder|legal|full|given|first|last|family|preferred|printed|registered|account|english|chinese)[ \t]+){0,2}(?:name|surname)s?|name of (?:student|applicant|candidate|employee)|(?:学生|學生|申請人|申请人|持有人)?姓名|姓氏|名字)(?=\s*[:：|=\t]|\s*$)/i
const schoolLabel=/^(?:(?:awarding |issuing |educational )?(?:institution|provider|university|school|college)(?: name)?|院校(?:名稱|名称)?|学校(?:名称)?|學校(?:名稱)?|畢業院校|毕业院校)(?=\s*[:：|=\t]|\s*$)/i
const normalize=text=>text.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g,'').replace(/(?<=\p{Script=Han})[ \t]+(?=\p{Script=Han})/gu,'')
function labelled(text,terms){
 const lines=normalize(text).split(/\r?\n/)
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim()
  const person=line.match(personLabel),label=person||line.match(schoolLabel)
  if(!label)continue
  let value=line.slice(label[0].length).replace(/^[\s:|=]+/,'')
  const mark=person?'[个人信息]':'[学校]'
  lines[i]=mark
  if(!value){
   let next=i+1
   while(next<lines.length&&!lines[next].trim())next++
   const candidate=lines[next]?.trim()
   if(!candidate||!/^['\p{L}][\p{L}\p{M} .,'’\-]{0,75}$/u.test(candidate)||/^(?:bachelor|master|doctor|academic|employment|program|subject|unit|course|degree|student|date|work|experience|成绩单|成績單)\b/i.test(candidate)||schoolLabel.test(candidate)||personLabel.test(candidate))continue
   value=candidate
   lines[next]=mark
  }
  if(terms){
   const name=value.split(/\s*(?:\||;|\t|(?:student|candidate) (?:id|number)|\b(?:DOB|email)\b)/i)[0].trim()
   if(/^[\p{L}\p{M}][\p{L}\p{M} .,'’\-]{1,74}$/u.test(name)&&!/^((university|high|primary|secondary|school|college|institute|student|name|surname|teacher|graduate|employee|english|australia)|n\/a)$/i.test(name))terms.add(name)
  }
 }
 return lines.join('\n')
}
export function maskFiles(files,list=''){
 const terms=new Set()
 const marked=files.map(text=>labelled(text,terms))
 const names=[...terms].sort((a,b)=>b.length-a.length).map(name=>{
  const literal=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[ \t]+/g,'[ \\t]+')
  return new RegExp(/[\p{Script=Han}]/u.test(name)?literal:'(?<![\\p{L}\\p{N}])'+literal+'(?![\\p{L}\\p{N}])','giu')
 })
 return marked.map(text=>{
  for(const name of names)text=text.replace(name,'[已遮蔽]')
  return mask(text,list)
 })
}
export function mask(text,list=''){
 const terms=list.split(/[,，;；\n]/).map(k=>k.trim()).filter(Boolean).sort((a,b)=>b.length-a.length)
 let t=separatePracticeColumns(labelled(text))
 .replace(/(?:https?:\/\/|www\.)\S+|\S+@\S+/gi,'[联系方式]')
 .replace(/(?<![+\d.-])((?:(?:19|20)\d\d[.-]\d\d(?:[.-]\d\d)?|(?:\d\d[.-])?\d\d[.-](?:19|20)\d\d))[ \t]+-[ \t]+((?:(?:19|20)\d\d[.-]\d\d(?:[.-]\d\d)?|(?:\d\d[.-])?\d\d[.-](?:19|20)\d\d))(?![.\d-])/g,calendarPair)
 // A hyphen between two calendar dates otherwise joins them into one phone number.
 .replace(/(?<![+\d.-])((?:19|20)\d{2}-\d{2}(?:-\d{2})?)[ \t]*-[ \t]*((?:19|20)\d{2}-\d{2}(?:-\d{2})?)(?![.\d-])/g,calendarPair)
 // Keep a labelled placement's final date and hour column separate before phone masking.
 .replace(/^([ \t]*(?:PodBA|Ahpra)[ \t:：-]+(?:assessed (?:clinical |professional )?placement(?: hours)?|(?:已考核)?[临臨]床[实實][习習])[ \t:：|,，]+(\d{4}-\d\d-\d\d)[ \t]*(?:to|through|至|到|–|—|~|～)[ \t]*(\d{4}-\d\d-\d\d))[ \t]+(?=\d{1,5}(?:\.\d{1,2})?[ \t]*(?:hours?|hrs?|h|小[时時])[ \t]*$)/gim,(raw,label,a,b)=>dayIndex(a)!==null&&dayIndex(b)!==null?label+' | ':raw)
 .replace(/(?:\+?\d[ \t().-]*){9,15}/g,'[号码] ')
 .replace(/^.*(?:student\s*(?:id|number|no\.)|date of birth|passport (?:number|no\.)|学号|學號|出生日期|身份证|身分證|姓名|full name|candidate name|student[ \t]+name|applicant[ \t]+name|employee[ \t]+name).*$/gim,'[个人信息]')
 .replace(/\b\d{7,}\b/g,'[编号]')
 .replace(/(?:[A-Z][\w'’-]*[ \t]+){1,6}(?:University|College|Polytechnic|Institute|School)\b(?: of (?:[A-Z][\w'-]*[ \t]*){1,4})?/g,(raw,offset,source)=>{
  // Retain the category, never the institution prefix. Preserve a subject code only in a graded course row.
  const end=source.indexOf('\n',offset)
  const line=source.slice(source.lastIndexOf('\n',offset)+1,end<0?undefined:end).trim().toLowerCase()
  if(occupationStages.has(line))return raw
  // The current-employment marker belongs to a preceding date range.
  // Keep only that marker, still redact any school name after it.
  const marker=raw.match(/^(?:present|current|ongoing|now)[ \t]+/i)
  const before=source.slice(Math.max(0,offset-48),offset)
  const prefix=marker&&/(?:\d{4}|\d{1,2}月?|\d{1,2}日)[ \t]*(?:[-–—~～]|to|through|until|至|到)[ \t]*$/i.test(before)?marker[0]:''
  raw=raw.slice(prefix.length)
  const stage=raw.match(/\b(Primary|Secondary|High|Middle) School$/i)
  if(!stage)return prefix+'[学校]'
  const code=raw.match(/^[A-Z]{2,4}\d{3,4}\b/)
  const course=code&&/(?:^|\n)$/.test(source.slice(0,offset))&&/^[^\n]*\s\d+(?:\.\d+)?\s+(?:HD|D|C|P|F|CR|DN|PS|[A-F][+-]?)\s*$/i.test(source.slice(offset+raw.length).split('\n')[0])
  return prefix+(course?code[0]+' ':'')+(stage.index>(course?code[0].length+1:0)?'[学校] ':'')+stage[0].toLowerCase()
 })
 .replace(/\b(?:University|College|Institute) of [A-Z][\w'-]*(?: [A-Z][\w'-]*){0,3}/g,'[学校]')
 .replace(/^[ \t]*(?:(?:the )?university of [\p{L} .'’&-]+|[\p{L} .'’&-]+ (?:university|polytechnic|college)(?: of [\p{L} .'’&-]+)?)[ \t]*$/gimu,'[学校]')
 .replace(/[\p{Script=Han}]{2,16}(?:大学|大學|學院|学院)/gu,'[学校]')
 .replace(/^[ \t]*(?:rmit|unitec(?: nz)?)[ \t]*$/gim,'[学校]')
 for(const term of terms){
  const pattern=Array.from(term.normalize('NFKC').replace(/[\s.,'-]/g,'')).map(c=>c.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')).join('[\\s.,\\x27-]*')
  if(pattern)t=t.replace(new RegExp(pattern,'giu'),'[已遮蔽]')
 }
 return t
}
