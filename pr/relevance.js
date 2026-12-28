import {communityTitles} from './community.js'
import {imlTitles,imlDuties} from './management.js'
import {accountingHints} from './accounting.js'
import {medicine} from './medical.js'
import {teaching} from './teacher.js'
import {engineeringTopics} from './engineering.js'
import {specialties} from './anmac.js'
import {topics} from './topics.js'
import {clean,phrases,maritimeTitles,professionalStudies} from './search.js'
import {activities} from './activities.js'
const vocab=Object.fromEntries(activities.trim().split(/\r?\n/).map(s=>{const [k,...v]=s.split(' ');return [k,v]}))
const computing={
 programming:'computer science|computer programming|computing fundamentals|computational thinking|computer algorithms|programming|programmer|coding|algorithms|data structures|object oriented|python|javascript|c plus plus|游戏开发|程序设计|编程|代码|开发程序|代码开发|程式设计',
 software:'software systems|systems development|software process|software project management|software development methodologies|software engineering|software development|software design|software architecture|software construction|application development|applications development|software lifecycle|game development|软件开发|软件工程|应用开发',
 mobile:'mobile computing|mobile app|ios development|android|swift programming|移动应用',
 web:'client server computing|web technologies|web technology|internet programming|web development|web design|web applications|internet applications|web programming|html|web services|网页开发|网站开发',
 database:'database systems|relational database|database design|nosql|data engineering|databases|database|sql|data warehouse|data modelling|data management|数据库',
 tests:'system validation|verification and validation|software quality|software testing|test automation|unit testing|debugging|软件测试|自动化测试',
 systems:'business information technology|information technology systems|systems modelling|systems modeling|enterprise architecture|systems analysis|systems design|requirements engineering|business systems|information systems|信息系统|系统分析',
 hardware:'computer systems|computer organisation and architecture|computer architecture|operating systems|computer organisation|computer organization|embedded systems|计算机组成|操作系统',
 networks:'network architecture|network protocols|computer networking|networking|computer networks|network engineering|data communications|network administration|telecommunications|计算机网络|数据通信',
 security:'information security|cybersecurity|cyber security|computer security|network security|information and computer security|penetration testing|digital forensics|网络安全|信息安全',
 data:'natural language processing|neural networks|computer vision|predictive modelling|data visualisation|data visualization|machine learning|artificial intelligence|data science|data analytics|intelligent systems|deep learning|data mining|big data|数据科学|机器学习|人工智能',
 media:'digital games|interactive systems|interactive computer systems|multimedia|interactive media|computer graphics|game programming|game engine|human computer interaction|多媒体|计算机图形',
 cloud:'cloud computing|devops|distributed systems|cloud infrastructure|云计算|分布式系统',
 enterprise:'it governance|ict management|information technology management|it project management|信息技术管理'
}
const relevant={
 135111:'enterprise systems security cloud',135112:'enterprise systems software',135199:'enterprise systems',
 223211:'enterprise systems programming',224114:'data database programming',224115:'data database programming',224999:'data database programming',
 261111:'systems enterprise database',261112:'systems software database',
 261211:'media web mobile programming',261212:'web programming software database',
 261311:'programming software systems tests database',261312:'programming software mobile web database tests',
 261313:'software programming systems mobile web tests cloud',261314:'tests software programming',261315:'security networks software',
 261316:'cloud software programming hardware',261317:'security networks programming',261399:'programming software',
 262111:'database hardware cloud',262112:'security networks',262113:'hardware networks cloud',
 262114:'security enterprise',262115:'security enterprise',262116:'security networks',262117:'security cloud networks',262118:'security networks',
 263111:'networks hardware cloud',263112:'networks hardware',263113:'networks security',263211:'tests systems software',
 263212:'networks hardware systems',263213:'tests systems networks',263299:'tests systems hardware',313113:'web networks cloud'
}
const canonical=s=>clean(s).replace(/\s+/g,' ').trim()
const words=new Map(Object.entries(computing).map(([k,v])=>[k,v.split('|').map(canonical)]))
const hit=(s,w)=>w&&(/[\u3400-\u9fff]/.test(w)?s.includes(w):(' '+s+' ').includes(' '+w+' '))
const weak=new Set('functional technical implementation execution experienced quality professional industry promotion services design management administration business project industry team teams client clients training production developer development work health software systems information data marketing report reporting support analysis manager professional technical products quality research plans operations planning experience materials practice processes communication role performance safety required general staff providing customer management equipment people standards'.split(' '))
export function profiles(rows,index,evidence,run) {
 const steps=profilesSteps(rows,index,evidence)
 if(run)return run(steps)
 let step
 do { step=steps.next() } while(!step.done)
 return step.value
}
function* profilesSteps(rows,index,evidence){
 const tradeTitles=new Map()
 for(const x of rows)if(x.authorities?.some(a=>a.startsWith('TRA')))for(const title of [x.name,x.cn].filter(Boolean)){
  const k=canonical(title)
  if(!tradeTitles.has(k))tradeTitles.set(k,new Set())
  for(const c of Object.values(x.codes))tradeTitles.get(k).add(c)
 }
 const freq=new Map()
 for(const e of index)for(const v of new Set([...e.abs,...e.vet]))freq.set(v,(freq.get(v)||0)+1)
 const map=new Map()
 for(const [i,x] of rows.entries()){
  if(i && i%16===0)yield
  const entry=index[i],c=x.codes['2022']||x.codes['2013']
  if(!topics[c.slice(0,4)]||!entry||!Object.values(x.codes).includes(entry.code))throw Error('Missing subject family '+x.name)
  const sources=x.pages.map(p=>evidence?.pages?.[p.slug]).filter(Boolean)
  const flatten=k=>sources.flatMap(s=>s[k]||[])
  const list=v=>[...new Set(v.filter(Boolean).map(canonical))].filter(w=>w.length>=2)
  const profile={
   id:i,name:x.name,code:c,authorities:x.authorities,
   titles:list([...(c==='232212'?['land surveyor','hydrographic surveyor','cadastral surveyor','geodetic surveyor','mine surveyor','测量师','測量師','土地測量師','土地测量师','水文測量師','水文测量师','地籍測量師','地籍测量师']:[]),...(c==='233213'?['quantity surveyor','construction cost consultant','construction cost planner','building economist','工程造价师','工程造價師','工料測量師','工料测量师']:[]),...(c==='252511'?['physiotherapist','physical therapist','物理治療師','物理治疗师']:[]),...(c==='234914'?['medical physicist','radiation oncology medical physicist','nuclear medicine physicist','醫學物理師','医学物理师']:[]),...(c==='251912'?['orthotist','prosthetist','義肢師','义肢师','假肢师','矫形器师','矯形器師']:[]),...(c==='252411'?['職能治療師','职能治疗师','作業治療師','作业治疗师']:[]),...(c==='252712'?['speech language pathologist','speech and language therapist','speech language therapist','語言治療師','语言治疗师','言语治疗师','言語治療師']:[]),...(communityTitles[c]||[]),...(imlTitles[c]||[]),...(maritimeTitles[c]||[]),x.cn,x.name,...entry.aliases,...flatten('included')]),excluded:list([...flatten('excluded'),...(c==='232212'?['quantity surveyor','building surveyor','surveying technician','工料测量师','工料測量師','建筑测量师','建築測量師']:[]),...(c==='252511'?['physiotherapy assistant','physiotherapist assistant','student physiotherapist','physical therapist assistant','物理治療助理','物理治疗助理']:[]),...(c==='251912'?['orthotic technician','prosthetic technician','dental prosthetist','student orthotist','student prosthetist','prosthetist assistant','orthotist assistant']:[]),...(c==='252411'?['occupational therapy assistant','occupational therapist assistant','student occupational therapist','occupational therapy student','職能治療助理','职能治疗助理']:[]),...(c==='252712'?['student speech pathologist','speech pathology assistant','speech language pathology assistant','speech therapy assistant','speech language pathologist assistant','speech pathologist assistant']:[])]),
   majors:list([...(c==='251912'?['orthotics','prosthetics','orthotic fitting','prosthetic fitting','假肢','矫形器','義肢','矯形器']:[]),...(c==='252411'?['occupational therapy','occupational science','activity analysis','occupational performance','職能治療','职能治疗','作業治療','作业治疗']:[]),...(c==='252712'?['speech pathology','speech language pathology','speech therapy','dysphagia','phonetics','motor speech','aphasia','articulation disorders','swallowing disorders']:[]),...(professionalStudies[c]||[]),...flatten('majors'),...(specialties[c]||[]),...(engineeringTopics[c]||[]),...(teaching[c]?.slice(4)||[]),...(medicine[c]?.split('|')||[])]),family:list(topics[c.slice(0,4)]),
   tasks:list([...entry.abs,...entry.vet].filter(w=>w.length>=5&&freq.get(w)<=16&&!weak.has(w))),
   hints:list([...(imlDuties[c]||[]),...(accountingHints[c]||[]),...(specialties[c]||[]),...(engineeringTopics[c]||[]),...(teaching[c]?.slice(4)||[]),...(medicine[c]?.split('|')||[]),...(vocab[c]||[]),...(phrases[c]||[])]),areas:(relevant[c]||'').split(' ').filter(Boolean),
   url:x.urls?.[0]||'',year:entry.year
  }
  if(x.authorities?.some(a=>a.startsWith('TRA')))Object.defineProperty(profile,'tradeTitles',{value:tradeTitles})
  map.set(x.name,profile)
 }
 return map
}
// Do not give a supervisor's or collaborator's title to the applicant.
// Retain the applicant's own title and independent duty lines.
function ownWork(text,profile){
 return String(text||'').split(/[;；。！？\n·]/).map(line=>{
  const relation=/\b(?:report(?:s|ed|ing)? (?:directly )?to|under the supervision of|assistant to|managed a team of|liais(?:e|es|ed|ing) with)\b|向.{1,30}(?:彙報|匯報|汇报)|(?:協助|协助|配合)(?=.{1,20}(?:師|师|員|员|经理|經理))/i
  // Reporting to the board is itself a documented executive duty.
  const duty=profile.code==='111111'?line.replace(/\u5411\u8463\u4e8b[\u6703\u4f1a](?:\u5f59\u5831|\u532f\u5831|\u6c47\u62a5)/g,'reported to the board').replace(/\breported to the board\b/gi,'board_reporting_duty'):line
  const own=duty.split(relation)[0].replace(/board_reporting_duty/g,'reported to the board').trim()
  const withRole=own.match(/\bwork(?:ed|ing)? with\s+(.+)/i)
  if(!withRole)return own
  const other=canonical(withRole[1])
  return profile.titles.some(t=>hit(other,t))?own.slice(0,withRole.index):own
 }).filter(Boolean).join(' · ')
}
import {neverHeld} from './evidence-status.js'
export function relevance(input,profile,kind='work',title=''){
 const s=canonical(kind==='work'?ownWork(input,profile):input)
 const exactTrade=profile.tradeTitles?.get(title?canonical(title):s)
 const otherTrade=exactTrade&&!exactTrade.has(profile.code)
 const matches=terms=>terms.filter(t=>hit(s,t))
 const tags=[],signals=[]
 for(const [key,terms] of words){
  const phrase=terms.find(t=>hit(s,t))
  if(phrase){tags.push(key);if(profile.areas.includes(key))signals.push(phrase)}
 }
 // A specific nursing title can contain another title literally (Medical Practice vs Medical).
 const explicit=matches(profile.titles).filter(t=>!(profile.code==='254418'&&t==='registered nurse medical'&&hit(s,'registered nurse medical practice')))
 // A shorter excluded job can be part of the nominated title. Protect
 // only that occurrence in an identified job, never a separate mention.
 const blocked=matches(profile.excluded).filter(term=>{
  if(kind!=='work')return true
  const name=canonical(profile.name||'')
  if(!name||name===term||!hit(name,term)||!explicit.includes(name))return true
  if((title?canonical(title):s)!==name)return true
  return hit((' '+s+' ').replace(' '+name+' ',' __role__ ').trim(),term)
 })
 const evidence=kind==='course'?matches(profile.majors):matches(profile.hints)
 const tasks=matches(profile.tasks)
 const field=matches(profile.family)
 const negative=kind==='work'&&neverHeld(input)||/\b(?:not an?|not employed|never (?:worked|an?|employed)|no experience|aspiring|seeking an?|desired (?:occupation|position|role)|career objective|applying for|job wanted|looking for)\b|目标职|目標職|想做|并非|並非|未从事|未從事|求職|求职|希望成為|希望成为/i.test(s)
 const taskMatch=!medicine[profile.code]&&tasks.length>=2&&(!teaching[profile.code]||tasks.filter(t=>!['teaching','teacher','education','school','students','children','special','impaired','teachers'].includes(t)).length>=2)&&(!engineeringTopics[profile.code]||tasks.filter(t=>!['engineer','engineers','engineering','telecommunications','systems','design','projects'].includes(t)).length>=2)&&(!specialties[profile.code]||tasks.some(t=>!['nurses','registered','nurse','nursing','patients','care','patient'].includes(t)))
 // A department is not a job title. Keep the specialty as a clue until the clinical role is clear.
 const department=medicine[profile.code]&&kind!=='course'&&!explicit.length&&evidence.length&&!/\b(?:doctor|physician|surgeon|specialist|consultant|medical officer|registrar)\b|医生|醫生|医师|醫師/.test(s)
 const allied=medicine[profile.code]&&kind!=='course'&&/\b(?:nurse|nursing|technician|administrator|receptionist|student|assistant|pharmacist|physiotherapist|radiographer|observer)\b|护士|護理師|助理|医学生|醫學生/.test(s)
 const direct=explicit.length||evidence.length||signals.length||taskMatch
 const related=negative||blocked.length?'conflict':allied||department||otherTrade&&direct?'adjacent':direct?'direct':field.length||tasks.length?'adjacent':'unknown'
 const ict=tags.length?'likely':/\b(?:english language|biology|chemistry|accounting|history of art|physical education|literature|marketing|calculus|business law|finance|nursing|economics)\b|会计|市场营销|护理|文学|经济学/.test(s)?'unlikely':'unknown'
 return {related,ict,tags,hits:[...new Set([...blocked,...explicit,...evidence,...signals,...tasks,...field])].slice(0,7),negative}
}

