import {lawTitle,lawRecord} from './law-certificates.js'
import {boardLine,registrationHeader,registrationDate} from './board-registration.js'
import {osteoDetail,osteoTitle} from './osteo-records.js'
import {osteoLine} from './osteopathy.js'
import {chiroLine} from './chiro.js'
import {surveyLine} from './survey.js'
import {aopaLine} from './aopa.js'
import {speechLine} from './speech.js'
import {englishReport,examRows} from './english-report.js'
import {dietLine} from './dietetics.js'
import {architectureLine} from './architecture.js'
import {flightLine} from './aviation.js'
import {psychPlacements} from './psychology.js'
import {carePlacements} from './childcare.js'
import {youthPlacementLine} from './community.js'
import {socialPlacements} from './social.js'
import {practiceHours} from './practice.js'
import {hasTeachingPractice} from './teacher.js'
import {courses} from './course-ledger.js'
import {parseJobs} from './work-ledger.js'
import {workWarning,withheldAward} from './evidence-status.js'

// Same segmentation as the API. Trust boundaries only when every segment
// still agrees with the user's reviewed preview.
export const segments=text=>text.split(/\r?\n/).flatMap(row=>row.match(/.{1,350}(?:[。！？]|\.\s+|$)|.{1,350}/gu)||[]).map(s=>s.trim()).filter(Boolean)
const other=/^(?:education|qualifications|academic background|skills|technical skills|references|hobbies|interests|certifications|languages|education history|教育背景|学历|學歷|技能|专业技能|语言)[:： ]*$/i
const heading=/^(?:(?:work|professional|employment|career|relevant) )?(?:experience|history|employment|工作经历|工作經歷|工作经验|工作經驗)[:： ]*$/i
export function stabilise(text,documents,ai,categories=[]){
 const records=documents.map(segments)
 const lines=segments(text)
 if(JSON.stringify(records.flat())!==JSON.stringify(lines))return {values:ai,local:0}
 let offset=0,local=0
 const values=[]
 for(const [index,doc] of records.entries()){
  if(englishReport(doc)){
   for(const [i,text] of doc.entries())values.push({key:'english',line:offset+i+1,text,local:true})
   local++
   offset+=doc.length
   continue
  }
  const source=doc.join('\n')
  const transcript=courses(source).rows.filter(r=>r.credit).length>=2
  const placement=v=>dietLine(v)||youthPlacementLine(v)
  let flaggedStart
  const jobs=parseJobs(doc.some(placement)?doc.map(v=>placement(v)?'Placement evidence':v).join('\n'):source,0,(_,end,flags,anchor)=>{if(flags.length)flaggedStart??=anchor}).jobs
  let start=doc.findIndex(s=>heading.test(s))
  const single=jobs.length===1&&!jobs[0].detached&&(jobs[0].paid==='yes'&&+jobs[0].hours>0||jobs[0].startDay&&jobs[0].endDay&&+practiceHours(jobs[0].body)>0&&/practice hours|clinical hours|执业工时|執業工時/i.test(jobs[0].body))&&jobs[0].title&&!jobs[0].conflict&&!jobs[0].invalid
  if(start<0&&(jobs.length>=2||single))start=(jobs[0].headingLine??jobs[0].source)-1
  if(start>=0&&categories[index]==='duties'&&flaggedStart<start)start=flaggedStart
  const work=start>=0&&jobs.length>0&&!transcript
  const education=(transcript||start<0&&(doc.some(hasTeachingPractice)||doc.some(youthPlacementLine)||psychPlacements(source).rows.some(v=>v.ok)||carePlacements(source).length||socialPlacements(source).count>0))&&!jobs.length
  const hasCertificate=doc.some(registrationHeader),legal=doc.some(lawTitle),osteo=doc.some(osteoTitle)
  const supplement=new Set()
  for(const i of examRows(doc)){
   const line=offset+i+1
   supplement.add(line)
   values.push({key:'english',line,text:doc[i],local:true})
  }
  for(const [i,value] of doc.entries())if(!supplement.has(offset+i+1)&&(osteo&&osteoDetail(value)||legal&&lawRecord(value)||boardLine(value)||hasCertificate&&registrationDate(value)||osteoLine(value)||chiroLine(value)||!education&&flightLine(value)||architectureLine(value)||dietLine(value)||speechLine(value)||aopaLine(value)||!education&&surveyLine(value))){
   const line=offset+i+1
   supplement.add(line)
   values.push({key:'other',line,text:value,local:true})
  }
  if(supplement.size&&!work&&!education)local++
  const original=ai.filter(e=>e.line>offset&&e.line<=offset+doc.length&&!supplement.has(e.line))
  if(work||education){
   local++
   let active=false
   for(const [i,value] of doc.entries()){
    if(i===start||heading.test(value))active=true
    if(other.test(value))active=false
    const keep=categories[index]==='duties'&&work&&workWarning(value)||categories[index]==='study'&&education&&withheldAward(value)
    if((education||active||keep)&&!supplement.has(offset+i+1))values.push({key:education?'study':'duties',line:offset+i+1,text:value,local:true})
   }
   values.push(...original.filter(e=>!['study','duties'].includes(e.key)))
  }else if(['study','duties'].includes(categories[index])){
   if(!supplement.size&&doc.length)local++
   for(const [i,text] of doc.entries()){
    const line=offset+i+1
    if(!supplement.has(line))values.push({key:categories[index],line,text,local:true})
   }
  }else values.push(...original)
  offset+=doc.length
 }
 return {values:values.sort((a,b)=>a.line-b.line),local}
}
