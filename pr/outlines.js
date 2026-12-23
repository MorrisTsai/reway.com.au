// A course outline supplements a transcript. It never establishes credit,
// a passing grade, or proof that the applicant completed the subject.
const head=/^(?:(?:unit|course|subject|module)(?:\s+(?:code|outline|syllabus|description))?|syllabus|课程大纲|課程大綱|科目代[碼码]|[课課]程代[碼码]|科目描述)\s*[:：#-]?\s*([a-z]{2,9}[ -]?\d{2,6}[a-z]?)\b(.*)$/i
const inline=/^([a-z]{2,9}[ -]?\d{2,6}[a-z]?)\s*[:：—-]?\s*(?:unit outline|course outline|syllabus|unit description|learning outcomes|[课課]程大[纲綱]|[课課]程[简簡]介)\s*[:：-]?\s*(.*)$/i
const stop=/^(?:prerequisites?|co-?requisites?|prohibitions?|recommended reading|contact|assessment|references|fees|reading list|equivalent units?|unit coordinator|先修|前置要求|参考资料|參考資料|考核|學費|学费|===)/i
const start=/^(?:learning outcomes?|unit overview|overview|unit description|description|synopsis|syllabus|course content|topics|教学内容|教學內容|[课課]程[简簡]介|学习成果|學習成果)\s*[:：]?\s*/i
const clean=s=>s.normalize('NFKC').replace(/\s+/g,' ').trim()
const titleField=/^(?:(?:unit|subject|module|course)\s+(?:name|title)|(?:科目|[課课]程)(?:名[稱称]|名))\s*:\s*(.+)$/i
const nameKey=s=>clean(s).toLowerCase()
function identify(block,line){
 const title=line.match(titleField)?.[1]
 if(!title)return false
 if(block.title&&nameKey(block.title)!==nameKey(title))block.titleConflict=true
 block.title=title
 return true
}
export function outlines(text){
 const blocks=[]
 let block,active=false,pendingTitle
 const lines=String(text||'').split(/\r?\n/).map(clean)
 for(const [i,line] of lines.entries()){
  if(!line)continue
  // A labelled name immediately before the next course code belongs to that header.
  if(titleField.test(line)&&(!block||block.content.length)&&(head.test(lines[i+1]||'')||inline.test(lines[i+1]||''))){
   pendingTitle=line
   continue
  }
  const match=line.match(head)||line.match(inline)
  if(match){
   const code=match[1].toUpperCase().replace(/[ -]/g,'')
   block={code,line:i+1,content:[]}
   if(pendingTitle){identify(block,pendingTitle);pendingTitle=null}
   blocks.push(block)
   active=true
   const rest=match[2].replace(/^[\s:：—-]+/,'')
   if(stop.test(rest))active=false
   else if(rest&&!identify(block,rest))block.content.push(rest)
   continue
  }
  if(!block)continue
  if(/^===|^(?:academic transcript|employment history|work experience|[工职]作经[历验])/i.test(line)){block=null;continue}
  if(active&&identify(block,line))continue
  if(stop.test(line)||/^[A-Z]{2,9}[ -]?\d{2,6}[A-Z]?\b/.test(line)){active=false;continue}
  if(start.test(line))active=true
  if(active&&block.content.length<24)block.content.push(line)
  else if(active)block.truncated=true
 }
 return blocks.map(b=>{
  const full=b.content.join(' ')
  if(full.length>2400)b.truncated=true
  const teaching=b.content.filter(s=>/\bteaching hours\b|教學時數|教学时数/i.test(s))
  return {...b,...(teaching.length?{teaching}:{}),content:full.slice(0,2400)}
 }).filter(b=>b.content||b.title)
}
export function attachOutlines(parsed,text){
 if(!text)return parsed
 const byCode=Object.groupBy(outlines(text),b=>b.code)
 const seen=Object.groupBy(parsed.rows,r=>r.code)
 const warnings=[...parsed.warnings]
 if(!Object.keys(byCode).length)warnings.push('课程大纲未识别明确科目代码，请以 Unit code: ABC123 开头。')
 const chosen=new Map()
 for(const [code,blocks] of Object.entries(byCode)){
  const courses=seen[code]
  if(!courses){warnings.push(code+' · 大纲没有对应成绩单记录，不计学分');continue}
  const candidates=new Map(),notes=new Set()
  for(const block of blocks){
   if(!block.content){notes.add('大纲未列教学内容，未采用');continue}
   if(block.titleConflict){notes.add('同一份大纲的科目名称冲突，未采用');continue}
   const matches=block.title?courses.filter(r=>nameKey(r.title)===nameKey(block.title)):courses
   if(!matches.length){notes.add('大纲科目名称与成绩单不符，未采用');continue}
   if(matches.length!==1){notes.add(block.title?'同一科目代码和名称有多条记录，不自动合并':'同一代码有多条记录，请在代码下一行补充 Unit title: 和成绩单上的完整科目名称');continue}
   const row=matches[0]
   if(!candidates.has(row))candidates.set(row,[])
   candidates.get(row).push(block)
  }
  for(const [row,items] of candidates){
   if(items.length>1&&(items.some(v=>v.truncated)||new Set(items.map(b=>JSON.stringify([b.content,b.teaching]))).size>1)){
    notes.add(row.title+' · 大纲版本不唯一，不自动合并')
    continue
   }
   const item=items.find(b=>b.title)||items[0]
   if(item.truncated)notes.add(row.title+' · 大纲仅核对前 24 行及最多 2400 字，请查阅完整内容')
   chosen.set(row,item)
  }
  for(const note of notes)warnings.push(code+' · '+note)
 }
 const rows=parsed.rows.map(r=>chosen.has(r)?{...r,outline:chosen.get(r)}:r)
 return {...parsed,warnings,rows}
}
