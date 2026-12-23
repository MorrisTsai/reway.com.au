import {tableHeading,tableRow,numericGrade} from './transcript-table.js'
import {statusOnly} from './evidence-status.js'
import {jointAward} from './osteo-awards.js'
import {splitCredit} from './acs-credits.js'
import {relevance} from './relevance.js'
export const documentBreak='=== 文件分隔 ==='
export const splitLines=s=>String(s||'').normalize('NFKC').split(/\r?\n|\s+·\s+/).map(v=>v.trim().replace(/\s+/g,' ')).filter(Boolean)
const codeRE=/^([A-Z]{2,9}[ -]?\d{2,6}[A-Z]?)\b[\s:|,;-]*(.*)$/i
// Match a dated unit only at the start of a row. Preserve the original
// line for source references and mask review. No free-text code search.
const periodPrefix=/^(?:(?:19|20)\d{2}(?:[/-]\d{2,4})?(?:\s*[|,;]\s*|\s+))?(?:(?:(?:semester|sem|trimester|term|session|s|t)\s*[1-4]|(?:first|second|third) semester|summer(?: term)?|winter(?: term)?|第?[一二三四1-4][學学]期)(?:\s*[|,;]\s*|\s+))?/i
const periodHeader=/^(?:(?:academic )?year|semester|trimester|teaching period|term|session|[學学]年|[學学]期)(?=\s|[|,;]).*?(?:unit|course|subject|科目|課程|课程|課號|课号)/i
function courseLine(line,leadingTerm){
 const prefix=line.match(periodPrefix)[0]
 let rest=line.slice(prefix.length)
 if(leadingTerm)rest=rest.replace(/^[1-4](?:\s*[|,;]\s*|\s+)/,'')
 const match=rest.match(codeRE)
 if(match&&(!prefix||!/^(?:year|level|term|semester|page|ref|student|date|class|week|id)\b/i.test(rest)))return match
 return null
}
function headingFields(line){
 // Term before the unit code was already consumed by courseLine.
 if(/\b(?:marks?|score)\b/i.test(line))line=line.replace(/\bresult\b/i,'Grade')
 return columns(periodHeader.test(line)?line.replace(/^.*?(?=unit|course|subject|科目|課程|课程|課號|课号)/i,''):line)
}
// University grade legends, reviewed separately from numeric marks:
// https://students.unimelb.edu.au/course-admin/results
// https://www.monash.edu/students/admin/assessments/results/results-legend
const honoursBands=new Map([['H1',[80,101]],['H2A',[75,80]],['H2B',[70,75]],['H3',[65,70]]])
const pendingGrade=/^(?:wh|def|ns|cnt|rd|pending|deferred|withheld|待定)$/i
const bad=/^(?:nh|ngo|fl|ctf|wdn|f|n|fail|failed|withdrawn|wn|wd|w|abs|incomplete|不及格|退[选選]|未通[过過]|未及格|未合格|不合格|未完成|not ?passed|not completed|not satisfactory)$/i
const ok=/^(?:h1|h2a|h2b|h3|cmp|pgo|hd|d|c|p|pass|s|a[+-]?|b[+-]?|c[+-]?|d[+-]?|cr|distinction|credit|satisfactory|及格|通[过過]|合格)$/i
const normal=s=>s.replace(/[|,;，；\t]+/g,' ').replace(/\s+/g,' ').trim()
const partial=/partial transcript|incomplete transcript|selected units|部分科目|缺[頁页]|缺失|未完成全部/i
const number=v=>/^\d{1,3}(?:\.\d+)?$/.test(v)&&+v>0?+v:null
function columns(line){
 const fields=line.toLowerCase().match(/\b(?:credit points?|credits?|units|ects)\b|学分|學分|marks?|score|分数|分數|成绩|成績|grades?|等级|等級|semester|teaching period|学期|學期/g)||[]
 return fields.map(v=>/credit|units|ects|学分|學分/.test(v)?'credit':/semest|period|学期|學期/.test(v)?'term':/grade|等/.test(v)?'grade':'mark')
}
const programStart=/^(?:academic (?:record|transcript)|transcript of|成绩单|成績單|juris doctor\b|(?:bachelor|master|doctor) of |(?:degree|program|qualification|学位|學位|学历|學歷|课程名称|課程名稱) *:)/i
// A qualification can have an award document but no transcript. Only
// explicit headings can start that kind of group; a bare institution,
// major, job description or date is not an academic award.
const namedAward=/^(?:(?:the )?(?:(?:bachelor|master|doctor|associate degree|(?:graduate |advanced |postgraduate )?diploma|(?:post)?graduate certificate)(?:'s)? (?:of|in) .+|juris doctor\b.*|ph\.?d\.? (?:in|of) .+)|(?:学位|學位|学历|學歷|degree|qualification|degree awarded|qualification awarded|award title)\s*:\s*\S.*|[\p{Script=Han}]{1,30}(?:學士|学士|碩士|硕士|博士)(?:學位|学位)?)$/iu
const tradeTitle=/^(?:(?:[A-Z]{2,8}\d{5}[A-Z]?|\d{5}(?:VIC|NSW|QLD|ACT|WA|SA|TAS|NT))(?:\s*[-:–—]\s*|\s+))?(?:certificate (?:I|II|III|IV|[1-4])|(?:advanced )?diploma) (?:of|in) \S.+$/i
const shortTitle=/^(?:B\.?Sc|M\.?Sc|B\.?Eng|M\.?Eng|B\.?Com|M\.?Com|B\.?Ed|M\.?Ed|B\.?Tech|M\.?Tech|B\.?Comp|M\.?Comp|B\.?Bus|M\.?Bus|B\.?I\.?T|M\.?I\.?T|LL\.?B|LL\.?M|B\.?A|M\.?A|B\.?S|M\.?S|M\.?B\.?A|Ph\.?D)\.?(?:\s*\(Hons?\))?(?:\s*[-:–—]\s*|\s+)(?!\d|(?:required|preferred|student|candidate|pending|expected|equivalent|in progress)\b)[\p{L}(].{2,}$/u
function awardTitle(line){
 if(/\b(?:required|preferred|not awarded|not completed|pending|expected|in progress|candidate|student)\s*$/i.test(line))return ''
 if(tradeTitle.test(line)||shortTitle.test(line)||/^(?:B\.?Sc|M\.?Sc|B\.?Eng|M\.?Eng|Ph\.?D|MBA|LLB|LLM)\.?$/.test(line))return line
 if(/^(?:(?:(?:post[ -]?)?graduate diploma|grad\.?\s*dip\.?|pg\s*dip\.?)(?:\s+(?:of|in)\s+\S.*|\s+[A-Z][\p{L} &-]*)?|(?:[\p{Script=Han}]{0,25})研究生文[凭憑])$/iu.test(line))return line
 if(!namedAward.test(line)||/^(?:degree|qualification|学位|學位|学历|學歷)\s*:\s*(?:none|pending|unconfirmed|n\/a|no|无|無|未定|\d)/i.test(line))return ''
 return line.replace(/^(?:degree|qualification|degree awarded|qualification awarded|award title|学位|學位|学历|學歷)\s*:\s*/i,'').trim()
}
const creditField=/(?:\b(?:credits?|credit points?|ects)\b|学分|學分)\s*:?\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:(?:credit points?|credits?|ects)\b|学分|學分)/i
const gradeLabel=/^(?:grade|result|成绩|成績|等級|等级)\s*[:：]\s*/i
const absentMark=/^[-–—]$/
const numericCell=/^\d{1,3}(?:\.\d+)?%?$/
const transferGrade=/^(?:tr|ex|rpl|exempt|transferred|抵免|豁免)$/i
const gradeCell=v=>pendingGrade.test(v)||ok.test(v)||bad.test(v)||transferGrade.test(v)
const resultCell=s=>gradeCell(s.replace(gradeLabel,''))||gradeLabel.test(s)&&numericCell.test(s.replace(gradeLabel,''))||/^(?:marks?|score|分數|分数)\s*[:：]\s*\d{1,3}(?:\.\d+)?%?$/i.test(s)
function readFields(raw,header){
 const columnGrade=header.join(',')==='credit,grade'&&/\s\d+(?:\.\d+)? credit$/i.test(raw)
 const marked=columnGrade?null:raw.match(creditField)
 // An explicit credit label is not a grade, even if it says "Credit".
 const part=marked?raw.slice(marked.index+marked[0].length).trim():raw
 const cleaned=part.replace(/(?:^|\s)(?:grade|result|成绩|成績|等級|等级|marks?|score|分數|分数)\s*[:：]\s*/gi,' ').replace(/\bnot (?:passed|completed|satisfactory)$/i,'NotPassed').trim()
 const tokens=cleaned.split(' '),tail=[]
 while(tokens.length&&tail.length<6&&(numericCell.test(tokens.at(-1))||gradeCell(tokens.at(-1))||header.includes('mark')&&absentMark.test(tokens.at(-1))))tail.unshift(tokens.pop())
 // With a declared column order, keep a course level or a language
 // name (Programming C) only if the remaining cells fit that order.
 if(!marked&&header.length&&tail.length===header.length+1&&/^(?:[1-9]|[ABC])$/i.test(tail[0])&&
    header.every((k,i)=>k==='grade'?gradeCell(tail[i+1]):numericCell.test(tail[i+1])||k==='mark'&&absentMark.test(tail[i+1]))&&
    (header[0]==='credit'||header[0]==='mark'))tokens.push(tail.shift())
 const values=!marked&&header.length===tail.length&&tail.every((v,i)=>!absentMark.test(v)||header[i]==='mark')?Object.fromEntries(header.map((k,n)=>[k,tail[n]])):{}
 const before=marked?raw.slice(0,marked.index).trim():''
 const field=before.match(/\s+(?:grade|result|成绩|成績|等級|等级)\s*[:：]\s*(.+)$/i)
 const prefixGrade=field?.[1]||before.split(' ').at(-1)
 const labelled=field&&gradeCell(prefixGrade)
 const prior=labelled||bad.test(prefixGrade)
 const grades=tail.filter(gradeCell)
 if(prior)grades.unshift(prefixGrade)
 const grade=grades.find(v=>bad.test(v))||grades[0]||''
 const credit=number(marked?.[1]||marked?.[2]||values.credit||'')
 const title=marked?(prior?before.slice(0,labelled?field.index:-prefixGrade.length).trim():before):tokens.join(' ').trim()
 const mark=absentMark.test(values.mark)?'':values.mark||raw.match(/(?:marks?|score|分數|分数)\s*[:：]\s*(\d{1,3}(?:\.\d+)?%?)/i)?.[1]||''
 const band=honoursBands.get(grade.toUpperCase())
 const score=Number(mark.replace('%',''))
 const mismatch=band&&mark&&(score<band[0]||score>=band[1]||score>100)
 const conflict=!!(marked&&creditField.test(part))||!!mismatch||new Set(grades.map(g=>g.toUpperCase())).size>1
 const status=conflict?'conflict':bad.test(grade)?'excluded':credit&&ok.test(grade)?'passed':credit?'check':'missing'
 return {title,credit,grade,mark,status,hasFields:!!(tail.length||marked)}
}
// Only whole-program declarations. Do not substitute semester totals,
// attempted credits, marks or a published minimum for earned credits.
const totalsLabel=/^(?:total (?:earned |completed |achieved )?(?:credits?|credit points?|ects)(?: earned| completed| achieved| awarded| passed)?|(?:credits?|credit points?) (?:earned|completed|achieved|awarded|passed)|cumulative (?:earned )?(?:credits?|credit points?)|(?:已获|已獲|已修|取得|修得|累计|累計)?(?:总|總)?[学學]分(?:合[计計]|[总總][计計]|[总總][数數])?|[总總]計[學学]分)$/i
const transferLabel=/^(?:(?:total )?(?:transfer(?:red)? credits?|credits? transferred|advanced standing|credit transfer|recognition of prior learning|rpl)(?: credit points?| credits?)?|(?:抵免|[转轉]入|豁免)[学學]分(?:合[计計])?)$/i
const transferItem=/(?:\b(?:transferred|transfer credits?|credit transfer|advanced standing|rpl|exempt(?:ion)?)\b|(?:^|\s)(?:ex|tr|transfer)\s*$|抵免|[转轉]入[学學]分|豁免)/i
function declaration(line){
 const m=line.match(/^(.+?)\s*(?:[:=|]\s*|\s+)(\d{1,4}(?:\.\d+)?)\s*(?:cp|credits?|credit points?|ects|[学學]分)?$/i)
 if(!m||/^[学學]分$/.test(m[1]))return null
 const kind=totalsLabel.test(m[1])?'total':transferLabel.test(m[1])?'transfer':''
 return kind?{kind,value:+m[2]}:null
}
function reconcile(records,all,total){
 const issues=[]
 const values=kind=>[...new Set(records.filter(r=>r.kind===kind).map(r=>r.value))]
 const totals=values('total'),transfers=values('transfer')
 const round=n=>Number(n.toFixed(8))
 const identified=round(sum(all.filter(r=>r.transfer&&r.status==='passed'&&r.credit)))
 const difference=totals.length===1?round(totals[0]-total):null
 if(records.some(r=>r.kind==='partial'))issues.push('原文标记为不完整成绩单')
 if(totals.length>1)issues.push('总学分声明不一致 · '+totals.join(' / '))
 if(difference)issues.push('原文总学分 '+totals[0]+'，所列科目 '+round(total)+'，'+(difference>0?'少列 ':'超出 ')+Math.abs(difference)+' 学分')
 if(transfers.length>1)issues.push('转学分声明不一致 · '+transfers.join(' / '))
 if(transfers.length===1&&Math.abs(transfers[0]-identified)>1e-8)issues.push('转学分 '+transfers[0]+'，逐科已核对 '+identified+'，请核对抵免明细及原课程大纲')
 if(all.some(r=>r.transfer&&!['passed','excluded'].includes(r.status)))issues.push('转入或豁免课程须核对实际学分及内容')
 return {records,issues,difference,identified}
}
export function courses(text){
 const lines=splitLines(text),out=[],warnings=[],records={}
 const ranges={}
 let layout,header=[],leadingTerm=false,program=1,changed=false,start=0,award='',titleLine=0
 const close=end=>{
  if(changed||award)ranges[program++]={start,end,...(award?{title:award,titleLine}:{}),titleOnly:!changed}
  else delete records[program]
  layout=null;header=[];leadingTerm=false;changed=false;award='';titleLine=0
 }
 for(let i=0;i<lines.length;i++){
  const line=lines[i]
  if(line===documentBreak){
   close(i);start=i+1
   continue
  }
  if(!changed&&titleLine===i&&jointAward(award,line)){
   award+=' '+line
   continue
  }
  if(statusOnly(line))continue
  // A repeated heading alone is insufficient to join two awards.
  if(changed&&/^academic (record|transcript)\b/i.test(line)&&lines.slice(start,i).includes(line)){
   const next=lines.slice(i+1,i+5)
   const stop=next.findIndex(t=>t===documentBreak||programStart.test(t)||awardTitle(t)||courseLine(t,leadingTerm))
   if(next.slice(0,stop<0?next.length:stop).some(t=>/\bcontinued from (?:the )?(?:previous page|page (?:one|\d+))\b/i.test(t)))continue
  }
  const named=awardTitle(line)
  if((changed&&(programStart.test(line)||named))||(award&&named&&award.toLowerCase()!==named.toLowerCase())){
   close(i);start=i
  }
  if(named){
   if(!award){award=named;titleLine=i+1}
   continue
  }
  const heading=line.replace(/[:=|]$/,'').trim()
  const nextValue=lines[i+1]
  const separate=!/^[学學]分$/.test(heading)&&(totalsLabel.test(heading)||transferLabel.test(heading))&&/^\d{1,4}(?:\.\d+)?$/.test(nextValue||'')
  const statement=declaration(separate?heading+' '+nextValue:line)
  if(statement||partial.test(line)){
   records[program]??=[]
   records[program].push({line:i+1,...(statement||{kind:'partial'})})
   if(statement){if(separate)i++;continue}
  }
  const headingLayout=tableHeading(line)
  if(headingLayout)layout=headingLayout
  const cells=!headingLayout&&tableRow(line,layout)
  const m=courseLine(line,leadingTerm)
  if(cells&&(!m||cells.gpa!==undefined||numericGrade(cells.grade||'')||!cells.code&&!codeRE.test(line))&&!leadingTerm){
   const {title,code,mark='',grade='',gpa}=cells
   const credit=number(cells.credit)
   const status=bad.test(grade)?'excluded':!credit?'missing':ok.test(grade)?'passed':'check'
   out.push({program,code,title,credit,grade:grade||gpa||'',...(gpa!==undefined?{gpa}:{}),mark,status,source:[i+1,i+1],raw:line})
   changed=true
   continue
  }
  if(!m){
   const hints=headingFields(line)
   if(hints.includes('credit')&&(hints.length>1||/unit|course|subject|科目|课程|課程/i.test(line))){
    header=hints
    leadingTerm=periodHeader.test(line)&&/semester|term|period|trimester|session|學期|学期/i.test(line)
   }
   if(/^credit points?$|^学分$|^學分$/i.test(line))header=columns(lines.slice(Math.max(0,i-1),i+3).join(' '))
   continue
  }
  const code=m[1].replace(/[\s-]/g,'').toUpperCase()
  if(/^(?:ANZSCO|IELTS|LEVEL|CLASS|YEAR|TERM|PAGE|WEEK|GRADE|REF|DATE|SEMESTER|ID)\d/.test(code))continue
  let body=m[2],j=i+1
  // Rows may be emitted as individual cells, or wrap across PDF lines.
  while(j<lines.length&&j-i<=8){
   const next=lines[j]
   if(next===documentBreak||declaration(next)||/^(?:total credits?|total credit points?|transfer credits?|总学分|總學分|抵免學分|抵免学分)[:=|]?$/i.test(next)||partial.test(next)||programStart.test(next)||awardTitle(next)||/^(?:unit|subject|科目|課程|课程).*?(?:credits?|學分|学分)/i.test(next)||/^(?:19|20)\d\d$|^(?:course|gpa|wam|total|assessment|employment|experience|registration|qualification|academic record|awarded|completion date)\b/i.test(next))break
   const cell=resultCell(next)||header.includes('mark')&&absentMark.test(next)
   if(tableRow(next,layout)||periodHeader.test(next)||courseLine(next,leadingTerm)&&!cell&&!/^(?:credits?|ects)\s+\d/i.test(next))break
   const marked=normal(body).match(creditField)
   if(marked){
    const after=normal(body).slice(marked.index+marked[0].length).trim()
    if(!cell&&!creditField.test(next)&&!(numericCell.test(next)&&!after))break
   }else if(/\d\s*$/.test(body)&&!numericCell.test(next)&&!cell&&!creditField.test(next))break
   else if(/\d\s+(?:HD|[ABCDPSNF][+-]?|CR|PASS|FAIL|WD|WN|W)\s*$/i.test(normal(body))&&!cell)break
   body=(body+' '+lines[j++]).trim()
  }
  const {title,credit,grade,mark,status,hasFields}=readFields(normal(body),header)
  if(!title||!hasFields&&!header.length)continue
  if(status==='conflict')warnings.push(code+' · 同一科目的成绩或学分标记冲突，请核对原件')
  const transfer=transferGrade.test(grade)||transferItem.test(body)
  out.push({program,code,title,credit,grade,mark,...(transfer?{transfer:true}:{}),status:transfer&&status==='passed'?'check':status,source:[i+1,j],raw:lines.slice(i,j).join(' ')})
  changed=true
  i=j-1
 }
 close(lines.length)
 const unique=[],seen=new Map()
 for(const row of out){
  const {program,code,title,credit,grade,mark}=row
  const key=JSON.stringify([program,code,title,credit,grade,mark,row.status])
  if(seen.has(key)){
   const first=seen.get(key)
   first.duplicates??=[]
   first.duplicates.push(row.source)
   warnings.push(code+' · 重复记录仅保留一次')
   continue
  }
  seen.set(key,row);unique.push(row)
 }
 const groups=Object.groupBy(unique.filter(v=>v.status!=='excluded'),v=>v.program+'-'+(v.code||'title:'+v.title.toLowerCase()))
 for(const rows of Object.values(groups))if(rows.length>1){
  for(const v of rows)v.status='conflict'
  warnings.push((rows[0].code||rows[0].title)+' · 重修或成绩冲突，未重复计算')
 }
 if(lines.includes(documentBreak)&&program>2)warnings.push('不同文件的课程已分组。若属于同一学历，请在补充资料中合并对应内容并核对重复课程。')
 if(partial.test(text))warnings.push('标记为不完整的成绩单只核对所列科目，其他学历单独计算')
 if(!unique.length&&text)warnings.push('未识别含科目名称和学分的明细，不能从学位名称推算比例')
 return {rows:unique,warnings,partial:partial.test(text),records,ranges}
}

// Course titles and professional subject lists are different signals.
// Keep the match source per row. Do not convert a subject into a verified
// prerequisite, a job match, an ICT unit or a registration decision.
export function alignSubjects(education,modules,dataStudy,edits={}){
 const active=Object.entries(modules).filter(([,report])=>report?.courses)
 if(!active.length&&!dataStudy)return
 const key=r=>JSON.stringify([String(r.program),r.code,r.title])
 const tags=new Map(),excluded=new Set()
 for(const [name,report] of active)for(const course of report.courses){
  const id=key(course)
  if(course.include===false||course.eligible===false||course.candidate===false){
   if(course.include===false||course.eligible===false||name==='flying'&&course.found)excluded.add(id)
   continue
  }
  const items=[course.topics,course.matches,course.hits,course.domains,course.foundation,course.hints].flat(3)
   .filter(t=>typeof t==='string'&&t.length)
  if(name==='iml')items.push('管理专业')
  if(name==='quantity')items.push(...course.units.map(u=>'AIQS '+u))
  if(name==='survey'){
   const group=({spatial:'测量与空间专业',science:'基础科学',professional:'专业实践',broad:'拓展学习'})[course.group]
   if(group)items.push(group)
   if(course.confirmed?.length)items.push(...course.confirmed)
  }
  if(items.length)tags.set(id,[...new Set([...(tags.get(id)||[]),...items])])
 }
 for(const [i,row] of education.rows.entries()){
  if(row.status!=='passed'||!(row.credit>0)||['no','conflict'].includes(row.related))continue
  const manual=edits?.[i]?.related
  if(manual&&manual!=='direct')continue
  if(excluded.has(key(row))&&!manual){row.subjectExcluded=true;continue}
  const labels=tags.get(key(row))||[]
  if(dataStudy?.chosen===String(row.program))for(const task of dataStudy.tasks){
   if(task.courses.includes(row.code))labels.push(task.label)
  }
  if(labels.length)row.subjects=[...new Set(labels)]
 }
 for(const s of education.summaries){
  const rows=education.rows.filter(r=>String(r.program)===String(s.program)&&r.status==='passed'&&r.credit>0&&!r.subjectExcluded)
  const subject=rows.filter(r=>r.subjects?.length)
  const direct=rows.filter(r=>r.related==='direct')
  const joint=rows.filter(r=>r.related==='direct'||r.subjects?.length)
  const credits=list=>Number(sum(list).toFixed(8))
  s.subjectCredits=credits(subject)
  s.directCredits=credits(direct)
  s.relevant=credits(joint)
  s.occupation=percent(s.relevant,s.total)
 }
}
const sum=rows=>rows.reduce((s,v)=>s+v.credit,0)
export const percent=(a,b)=>b>0?Math.round(10000*a/b)/100:null
export function analyseCourses(parsed,profile,overrides={},allowSplit=false,subjectCheck=null){
 const rows=parsed.rows.map((row,i)=>{
  const edit=overrides[i]||{}
  const use=row.outline&&edit.outline!=='ignore'
  const tag=relevance(use?row.title+' '+row.outline.content:row.title,profile,'course')
  if(/\b(?:does not cover|not covered|not taught|not included|does not include|excludes|excluded|no programming)\b|不涉及|不包含|不包括|未涵盖|未涵蓋|未教授|不涵盖|不涵蓋/i.test(row.title+' '+(use?row.outline.content:''))){
   tag.ict='unknown';tag.related='conflict'
  }
  const credit=edit.credit===undefined?row.credit:number(String(edit.credit))
  const split=allowSplit&&splitCredit(edit,credit)
  const item={...row,...tag,...(allowSplit&&edit.equivalent!=null?{equivalent:edit.equivalent}:{}),...(split?{split}:{}),usedOutline:!!use,credit,ict:edit.ict||tag.ict,related:edit.related||tag.related,status:edit.status||row.status,edited:Object.keys(edit).length>0}
  if(subjectCheck&&!edit.related)subjectCheck(item)
  return item
 })
 const groups=Object.groupBy(rows,r=>r.program)
 for(const [key,range] of Object.entries(parsed.ranges||{}))if(range.titleOnly)groups[key]??=[]
 const summaries=Object.entries(groups).map(([program,all])=>{
  const range=parsed.ranges?.[program]
  const included=all.filter(r=>r.credit&&['passed','check'].includes(r.status))
  const whole=included.filter(x=>!x.split),parts=included.filter(x=>x.split&&!x.split.error)
  const ict=whole.filter(x=>x.ict==='likely'),unknown=whole.filter(x=>x.ict==='unknown')
  const weighted=k=>parts.reduce((a,x)=>a+x.split[k],0)
  const total=sum(included),computing=sum(ict)+weighted('computing'),possible=sum(unknown)+sum(included.filter(x=>x.split?.error))
  const relevant=sum(whole.filter(x=>x.related==='direct'))+weighted('specific'),specific=sum(ict.filter(x=>x.related==='direct'))+weighted('specific')
  const unresolved=all.filter(x=>!['excluded','passed'].includes(x.status)||x.status!=='excluded'&&(!x.credit||x.split?.error)).length
  const undecided=sum(ict.filter(x=>['unknown','adjacent','conflict'].includes(x.related)))
  const unknownDirect=sum(unknown.filter(x=>x.related==='direct'))
  const unknownUnclear=sum(unknown.filter(x=>['unknown','adjacent','conflict'].includes(x.related)))
  const conflicts=new Set(included.map(row=>row.code||'title:'+row.title.toLowerCase())).size!==included.length
  const review=reconcile(parsed.records?.[program]||[],all,total)
  return {program,...(range?.titleOnly?{titleOnly:true,title:range.title,titleLine:range.titleLine}:{}),...(review.records.length||all.some(r=>r.transfer)?{review}:{}),undecided,unknownDirect,unknownUnclear,units:included.length,total,computing,possible,relevant,specific,ratio:percent(computing,total),upper:percent(computing+possible,total),related:percent(specific,computing),occupation:percent(relevant,total),unresolved,conflicts,provisional:!!(review.issues.length||unresolved||possible||undecided||!total||conflicts)}
 })
 return {rows,summaries,warnings:parsed.warnings,partial:!!parsed.partial}
}

