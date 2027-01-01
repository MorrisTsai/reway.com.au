import {asqListVerdict} from './asq-list.mjs?v=1'
import {asqRecognitionConflict} from './asq-recognition.mjs?v=3'
import {consistentWords} from './word-evidence.mjs?v=2'
export const sections=['口语','写作','阅读','听力']
export const groups=['Speaking','Writing','Reading','Listening']
export const types=[
['RA','Read Aloud','朗读文章','Read the text aloud as naturally and clearly as possible.',7,35,40],
['RS','Repeat Sentence','复述句子','Listen once and repeat the sentence exactly as you hear it.',11,0,15],
['DI','Describe Image','描述图片','Study the image and describe its main features in detail.',5,25,40],
['RL','Retell Lecture','复述讲座','Listen to the lecture and retell it in your own words.',2,10,40],
['ASQ','Answer Short Question','简短问答','Listen and answer with one or a few words.',5,0,10],
['SGD','Summarize Group Discussion','总结小组讨论','Summarize the discussion, including the views of the different speakers.',2,10,120],
['RTS','Respond to a Situation','情境回应','Read and listen to the situation. Say what you would say to the person.',2,10,40],
['SWT','Summarize Written Text','概括文章','Summarize the passage in one complete sentence of 5–75 words.',2,0,600],
['WE','Write Essay','议论文','Write an essay of 200–300 words in response to the prompt.',1,0,1200],
['FIB-D','Fill in the Blanks · Dropdown','下拉填空','Choose the best option for each gap.',5,0,125],
['MCMA-R','Multiple Choice · Multiple Answers','阅读多选','Select all correct responses. Incorrect selections lose marks.',2,0,95],
['RO','Reorder Paragraph','段落排序','Put the text boxes in the correct order to form a coherent passage.',3,0,130],
['FIB-W','Fill in the Blanks · Drag and Drop','拖拽填空','Drag a word into each gap, or select a word and then select a gap.',4,0,105],
['MCSA-R','Multiple Choice · Single Answer','阅读单选','Read the passage and select one answer.',2,0,75],
['SST','Summarize Spoken Text','听力摘要','Listen and write a summary of 50–70 words. Listening time is included.',1,0,600],
['MCMA-L','Multiple Choice · Multiple Answers','听力多选','Listen and select all correct answers. Incorrect selections lose marks.',2,0,150],
['FIB-L','Fill in the Blanks · Type In','听力填空','Type each missing word as you listen. Check your spelling.',3,0,90],
['HCS','Highlight Correct Summary','选择摘要','Select the paragraph that best summarizes the recording.',2,0,100],
['MCSA-L','Multiple Choice · Single Answer','听力单选','Listen and select the correct answer.',2,0,80],
['SMW','Select Missing Word','选择缺词','Choose the missing word or phrase replaced by the beep.',1,0,65],
['HIW','Highlight Incorrect Words','标记错词','Select the words that differ from the recording. Incorrect selections lose marks.',2,0,60],
['WFD','Write from Dictation','听写句子','Type the sentence you hear, using the correct spelling and word order.',4,0,55]
].map(([code,name,cn,task,count,prep,limit],i)=>({code,name,cn,task,count,prep,limit,index:i,section:i<7?0:i<9?1:i<14?2:3,voice:[1,3,4,5,6].includes(i)||i>=14}))
export const byType=Object.fromEntries(types.map(t=>[t.code,t]))
// Keep the order of the exam intact. ASQ is presented in the speaking
// section, but tests listening vocabulary only (Score Guide p. 24).
export const practiceSection=type=>type==='ASQ'?3:byType[type]?.section
export function hasAnswer(q,answer,recorded=false){
 if(recorded&&byType[q.type]?.section===0)return true
 return [answer].flat().some(value=>String(value??'').trim().length>0)
}
// No defensible complete key or source for these editions. Keep reference
// access and saved attempts, but don't start new scored attempts.
const referenceOnly=new Map([
 ['WE-101125','英文题目为公共交通，标题与中文参考为教师及护士薪资'],
 ['FIB-D-071076','末两空与另一版本顺序冲突'],
 ['FIB-W-081330','末两空与另一版本顺序冲突'],
 ['FIB-D-071214','后三空缺少上下文'],
 ['FIB-W-081127','末空缺少上下文'],
 ['FIB-D-071590','末句不完整'],
 ['SWT-091057','段落有缺文'],
 ['SWT-091085','原文多处省略'],
 ['SWT-091107','只有提纲'],
 ['SWT-091109','末段缺文']
])

export const sourceReviewReason=id=>referenceOnly.get(id)
// Personal Introduction is equipment familiarisation (PTE Mat prep 41/43).
// A stored numeric value is not proof that a timed test was attempted.
const assessedTypes=new Set(types.map(t=>t.code))
const timedModes=new Set(['long','short','mini','mock','quick'])
const unscored=h=>h.id==='intro'||h.type==='INTRO'||h.self||sourceReviewReason(h.id)
function disputedOmission(h){
 if(!h.skipped||!timedModes.has(h.mode)||!assessedTypes.has(h.type)||
    unscored(h)||h.error||h.rehearsal||h.focused||h.textOnly||h.pending||h.failed)return false
 if(hasAnswer(h,h.answer))return true
 // Ignore legacy top-level score placeholders, as for objective skips.
 // An empty timed response can carry a zero-word format result, but not
 // a recording, a graded rubric, or evidence of an actual written draft.
 if(traitLimits[h.type]){
  const d=h.estimate
  return !!(h.audio||h.format?.n>0||h.format?.value>0||h.matched!=null||hasAnswer(h,d?.transcript)||
   hasAnswer(h,d?.recognized)||d?.delivery||d?.alignment||d?.gate===true||
   d?.traits&&Object.keys(d.traits).length||Number.isFinite(d?.score)||Number.isFinite(d?.prediction))
 }
 switch(h.type){
  case 'MCSA-R':case 'MCSA-L':case 'SMW':case 'HCS':return h.selected!=null
  case 'MCMA-R':case 'MCMA-L':case 'HIW':return !!(h.hits?.length||h.errors?.length||h.good>0||h.bad>0)
  case 'RO':return Array.isArray(h.pairs)&&h.pairs.includes(true)
  case 'FIB-L':case 'FIB-D':case 'FIB-W':return Array.isArray(h.checks)&&h.checks.includes(true)
  case 'WFD':return h.rule==='wfd-count-v3'&&Array.isArray(h.marks)&&h.marks.some(m=>m?.[0]==='ok'||m?.[0]==='extra')
 }
 return false
}
export function countedAttempt(h){
 if(!assessedTypes.has(h.type)||unscored(h))return false
 if(h.type==='ASQ'&&h.mode==='free'&&!h.skipped&&h.estimate?.review?.uncertain)return false
 if(h.pending||h.failed||h.error||h.textOnly||h.focused||h.rehearsal)return false
 return h.skipped?timedModes.has(h.mode)&&!disputedOmission(h):Number.isFinite(h.score)&&Number.isFinite(h.max)&&h.max>0&&Number.isFinite(practiceRate(h))
}
export function firstCountedAttempts(rows){
 const first=new Map()
 for(const h of rows){
  if(!countedAttempt(h))continue
  const prior=first.get(h.id)
  if(!prior||h.time<prior.time)first.set(h.id,h)
 }
 return [...first.values()]
}
export function shuffle(a){
 const b=a.slice()
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
export const words=s=>String(s||'').normalize('NFKC').replace(/[’‘]/g,"'").toLowerCase().match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu)||[]
// Reading aloud cannot distinguish the spelling of email. Keep spelling
// literal in writing, dictation, and in the displayed ASR transcript.
export const readingSpelling=s=>s.replace(/\be(?:[-‐‑]|\s+)mail(s|ed|ing)?\b/gi,(_,suffix)=>'email'+(suffix||''))
// WFD practice policy. Only verified spelling pairs, never stem guesses.
const variants=new Map(`centre:center centres:centers theatre:theater theatres:theaters
adviser:advisor advisers:advisors artefact:artifact artefacts:artifacts catalogue:catalog catalogues:catalogs
neighbour:neighbor neighbours:neighbors neighbourhood:neighborhood neighbourhoods:neighborhoods
neighbouring:neighboring behaviourally:behaviorally behavioural:behavioral
honour:honor honours:honors honoured:honored honourable:honorable
rumour:rumor rumours:rumors humour:humor colourful:colorful coloured:colored
favour:favor favours:favors favoured:favored favourable:favorable
metre:meter metres:meters kilometre:kilometer kilometres:kilometers
litre:liter litres:liters fibre:fiber fibres:fibers
defence:defense defences:defenses offence:offense offences:offenses
counselling:counseling counsellor:counselor counsellors:counselors
modelling:modeling modelled:modeled labelled:labeled labelling:labeling
practised:practiced practising:practicing
colour:color colours:colors favourite:favorite behaviour:behavior labour:labor harbour:harbor
cancelled:canceled travelling:traveling travelled:traveled programme:program programmes:programs
enrolment:enrollment enrolments:enrollments enrol:enroll enrols:enrolls
behaviours:behaviors favourites:favorites flavours:flavors flavour:flavor
analysed:analyzed analyse:analyze analysing:analyzing
optimise:optimize industrialised:industrialized mobilisation:mobilization socialise:socialize
visualisation:visualization minimise:minimize commercialising:commercializing categorised:categorized
archaeology:archeology archaeologists:archeologists fertiliser:fertilizer
authorised:authorized categorising:categorizing criticised:criticized emphasises:emphasizes
globalisation:globalization organisation:organization organisations:organizations
organisational:organizational organised:organized organising:organizing
recognise:recognize recognised:recognized specialisation:specialization specialise:specialize
specialised:specialized urbanisation:urbanization utilising:utilizing`.split(/\s+/).map(p=>p.split(':')))
// Explicitly recognised verbs only. Blanket -ise/-ize replacement would
// also change words without regional alternatives, for example "surprise".
for(const root of 'organ recogn special optim minim maxim emphas real modern critic categor standard priorit visual util author fertil industrial global mobil social commercial'.split(' ')){
 for(const suffix of ['e','es','ed','ing'])variants.set(root+'is'+suffix,root+'iz'+suffix)
}
export function equivalentSpelling(a,b){
 const key=w=>variants.get(w.toLowerCase())||w.toLowerCase()
 return key(a)===key(b)
}
const capitals=/^(?:I|(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?|January|February|March|April|May|June|July|August|September|October|November|December|London|English|American|African|Roman|Europe|Africa|Asia|Greece|Canada|Mars|Jones|Hong|Kong|America|Chinese|French|Spanish|Microsoft|Google|Antarctica|James)$/
// PTE Mat lesson 4, slide 23. Only the reference can establish a name.
// Common words such as "states" and "island" remain ordinary elsewhere.
const namedPairs=new Set(['United States','United Kingdom','Los Angeles','Pacific Ocean','Easter Island','John Smith','Atlantic Sea'])
function isName(ref,i){
 const word=ref[i]
 return capitals.test(word)&&(i>0||!['May','March'].includes(word))||
  namedPairs.has(ref[i-1]+' '+word)||namedPairs.has(word+' '+ref[i+1])
}
// UK practice (noun) and practise (verb) share a US spelling. Likewise
// licence (noun) and license (verb). Keep ambiguous contexts distinct.
const dualForms=new Map([['practice','practise'],['license','licence'],['licenses','licences']])
function contextualForm(w,before){
 if(w==='practice'&&/\b(?:(?:do|does|did) not|(?:teams|they|we|you|I)(?: often)?|(?:can|must|should|will)(?: not)?)$/i.test(before))return 'practise'
 if((w==='license'||w==='licenses')&&/\b(?:driving|driver['’]s|drivers['’]|pilot['’]s)$/i.test(before))return dualForms.get(w)
 return w
}
function dictationTokens(s){
 return String(s??'').normalize('NFKC').replace(/[’‘]/g,"'").replace(/[‐‑]/g,'-')
  .replace(/(^|\s)'([^'\n]+)'(?=\s|[.!?,]|$)/g,'$1$2')
  .match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*(?:(?<=[sS])'(?![\p{L}\p{N}]))?/gu)||[]
}
// Occurrence count follows the course exercises. Ordered coverage is diagnostic.
export function compare(a,b){
 const ref=dictationTokens(a),response=dictationTokens(b)
 const key=w=>variants.get(w.toLowerCase())||w.toLowerCase()
 const x=ref.map((w,i)=>{
  const k=key(w)
  return isName(ref,i)?'!'+k:dualForms.has(k)?contextualForm(k,ref.slice(Math.max(0,i-2),i).join(' ')):k
 }),y=response.map(key),left=new Map(),marks=[]
 for(const w of x)left.set(w,(left.get(w)||0)+1)
 const lcs=new Uint32Array(x.length+1)
 let score=0
 for(const [index,w] of y.entries()){
  // A capitalized occurrence can satisfy either slot, a lowercase one only
  // the ordinary slot. Reserve the more restrictive credit first.
  const name=/^\p{Lu}/u.test(response[index])?'!'+w:null
  const alternate=dualForms.get(w)
  const used=left.get(name)>0?name:left.get(w)>0?w:alternate
  const hit=left.get(used)>0
  marks.push([hit?'ok':'extra',response[index]])
  if(hit){score++;left.set(used,left.get(used)-1)}
  // A later occurrence can improve the ordered match even after its credit was used.
  if(!left.has(w)&&!left.has(name)&&!left.has(alternate))continue
  let prev=0
  for(let i=1;i<=x.length;i++){
   const old=lcs[i];lcs[i]=x[i-1]===w||x[i-1]===name||x[i-1]===alternate?prev+1:Math.max(old,lcs[i-1]);prev=old
  }
 }
 for(const [i,w] of x.entries())if(left.get(w)){marks.push(['miss',ref[i]]);left.set(w,left.get(w)-1)}
 return {score,max:x.length,marks,exact:x.length===y.length&&lcs[x.length]===x.length,ordered:lcs[x.length],extra:y.length-score,rule:'wfd-count-v3'}
}
export const formatBands={
 SWT:[[0,4,0],[5,75,1],[76,Infinity,0]],
 SST:[[0,39,0],[40,49,1],[50,70,2],[71,100,1],[101,Infinity,0]],
 WE:[[0,119,0],[120,199,1],[200,300,2],[301,380,1],[381,Infinity,0]]
}
// A decimal or dotted initialism is one token in the local writing counter.
// Keep the original text for grading, spelling and quoted evidence.
const writingTokens=s=>String(s??'').normalize('NFKC')
 .replace(/(\d)[.,](?=\d)/g,'$1')
 .replace(/\b(?:[a-z]\.){2,}/gi,m=>m.replaceAll('.','')+'.')
export const writingCount=s=>words(writingTokens(s)).length
export function writingSentences(s){
 // Preserve strings for the assessor's exact evidence checks.
 const raw=String(s??'').normalize('NFKC')
 const mask=raw.replace(/\b(?:e\.g|i\.e|Dr|Mr|Mrs|Ms|Prof|St)\./gi,m=>m.replaceAll('.','_'))
  .replace(/\b(?:[a-z]\.){2,}/gi,(m,offset,t)=>m.slice(0,-1).replaceAll('.','_')+(/^\s+(?:The|A|An|They|It|This|He|She|We|However)\b/.test(t.slice(offset+m.length))?'.':'_'))
  .replace(/(\d)\.(?=\d)/g,'$1_')
 return [...mask.matchAll(/[^.!?。]+[.!?。]*/g)].map(m=>raw.slice(m.index,m.index+m[0].length).trim()).filter(t=>words(t).length)
}
export function form(type,s){
 const normalized=String(s??'').normalize('NFKC')
 const sentences=writingSentences(s)
 const n=writingCount(s),one=sentences.length===1
 const cap=!!n&&s.toUpperCase()===s
 const bands=formatBands[type], index=bands.findIndex(([,end])=>n<=end)
 let value=bands[index][2],notes=[]
 if(cap)notes.push('全大写')
 if(type==='SWT'){
  if(!one)notes.push('请用一个完整句子')
  if(!value)notes.push('字数超出 5–75')
  if(notes.length)value=0
 }else{
  const [b,c]=bands[2]
  if(value!==2)notes.push('建议 '+b+'–'+c+' 词')
  const punctuated=/[.,!?;:。]/.test(normalized.replace(/(\d)[.,](?=\d)/g,'$1'))
  if(n&&!punctuated)notes.push('缺少标点')
  const lines=s.trim().split(/\r?\n/).filter(v=>v.trim())
  const fragments=sentences.map(words)
  const list=lines.length>1&&lines.every(v=>/^\s*(?:[•*-]\s*|\d+[.)]\s+)/.test(v))
  if(list)notes.push('全文只有项目符号列表')
  const tiny=fragments.length>3&&fragments.every(v=>v.length<=4)
  if(tiny)notes.push('全文只有零碎短句')
  if(cap||list||tiny||!punctuated)value=0
 }
 return {n,value,notes,index}
}
// A listening blank is a single slot. Do not apply WFD's bag-of-words rules.
function listeningBlank(expected,raw,before=''){
 const clean=s=>String(s??'').normalize('NFKC').trim().replace(/[’‘]/g,"'").replace(/[‐‑]/g,'-')
 const answer=clean(raw),target=clean(expected)
 if(!answer)return 'empty'
 if(/\s/u.test(answer))return 'multiple'
 const x=answer.toLowerCase(),y=target.toLowerCase()
 if((variants.get(x)||x)!==(variants.get(y)||y)&&dualForms.get(y)!==x&&dualForms.get(x)!==y)return 'spelling'
 if(dualForms.get(y)===x&&contextualForm(y,before.trim())!==x)return 'spelling'
 // A single blank lacks the context to distinguish a month from the
 // modal "may" or verb "march". Never infer a capitalization error there.
 if(capitals.test(target)&&!['May','March'].includes(target)&&!/^\p{Lu}/u.test(answer))return 'case'
 return x===y?'correct':'variant'
}
export const hiwWords=s=>String(s??'').match(/\S+/gu)||[]
const listeningChoices=new Set(['MCMA-L','MCSA-L','HCS','SMW'])
export const isListeningChoice=type=>listeningChoices.has(type)
export const isChoice=type=>isListeningChoice(type)||type==='MCMA-R'||type==='MCSA-R'
function penalisedSelection(q,answer){
 const count=q.type==='HIW'&&q.prompt!=null?hiwWords(q.prompt).length:q.options?.length??Infinity
 const valid=i=>Number.isInteger(i)&&i>=0&&i<count
 const key=new Set(q.answer),picks=new Set((Array.isArray(answer)?answer:[answer]).filter(valid))
 const hits=[],misses=[],errors=[]
 for(const i of key)(picks.has(i)?hits:misses).push(i)
 for(const i of picks)if(!key.has(i))errors.push(i)
 const good=hits.length,bad=errors.length
 return {score:Math.max(0,good-bad),max:key.size,good,bad,hits,misses,errors}
}
function reorder(key,answer){
 const order=Array.isArray(answer)?answer:[]
 const next=new Map(key.slice(1).map((v,i)=>[key[i],v]))
 const earned=new Set()
 const pairs=order.slice(1).map((v,i)=>{
  const from=order[i]
  if(!next.has(from)||next.get(from)!==v||earned.has(from))return false
  earned.add(from)
  return true
 })
 const missingPairs=[...next].filter(([from])=>!earned.has(from))
 return {pairs,missingPairs,score:earned.size,max:next.size}
}
function readingBlanks(q,answer){
 const remaining=new Map()
 const pool=q.type==='FIB-W'?q.options:null
 for(const w of pool||[])remaining.set(w,(remaining.get(w)||0)+1)
 const reasons=q.answer.map((expected,i)=>{
  const value=answer?.[i]
  if(!value)return 'empty'
  if(pool){
   if(!remaining.has(value))return 'unavailable'
   if(!remaining.get(value))return 'reused'
   remaining.set(value,remaining.get(value)-1)
  }
  if(value===expected)return 'correct'
  if(pool&&q.answer.includes(value))return 'misplaced'
  return 'wrong'
 })
 const checks=reasons.map(r=>r==='correct')
 return {checks,reasons,score:checks.filter(Boolean).length,max:checks.length}
}
// Audio-checked edits to legacy answer keys. Only edit the reference, never
// the response. Slashes elsewhere may be meaningful and are left untouched.
const wfdEdits=new Map([
 ['131114','theatre [UK] /theater [US]','theatre'],
 ['131347','canceled [US]/cancelled [UK]','canceled'],
 ['131350','theater [US]/theatre [UK]','theater'],
 ['131357','emphasizes [US]/emphasises [UK]','emphasizes'],
 ['131377','advisor [US]/adviser[UK]','advisor'],
 ['131381','Enrolling [US]/Enroling [UK]','Enrolling'],
 ['131463','artifacts[US]/artefacts[UK]','artifacts'],
 ['131535','fertilizer[US]/fertiliser[UK]','fertilizer'],
 ['131602','can be/is','can be'],
 ['131737','catalogues/catalogs','catalogues'],
 ['131806','complex/complicated','complex'],
 ['131945','should/must','should']
].map(([id,from,to])=>['WFD-'+id,{from,to}]))
export function dictationSource(q){
 const edit=wfdEdits.get(q?.id)
 if(!edit||q.type!=='WFD')return q
 const clean={...q}
 for(const key of ['title','answer','transcript'])if(typeof q[key]==='string')clean[key]=q[key].replace(edit.from,edit.to)
 return clean
}
export function refreshDictation(h,q){
 if(h.type!=='WFD'||h.id!==q?.id||!wfdEdits.has(h.id)||typeof h.answer!=='string')return h
 const source=dictationSource(q)
 const key=source.answer||source.title
 if(!key||!key.includes(wfdEdits.get(h.id).to)||!/[.!?]$/.test(key))return h
 return {...h,...compare(key,h.answer)}
}
export function grade(q,a){
 const k=q.type,key=q.answer
 if(['WE','SWT','SST'].includes(k))return {format:form(k,a||''),manual:true}
 if(k==='WFD')return compare(dictationSource(q).answer,a)
 if(byType[k].section===0){
  if(k==='ASQ'&&typeof a==='string'&&a.trim())return {matched:key.some(v=>words(v).join(' ')===words(a).join(' ')),manual:true}
  return {manual:true}
 }
 if(k==='RO')return reorder(key,a)
 if(k==='HIW'||k==='MCMA-L'||k==='MCMA-R')return penalisedSelection(q,a)
 if(isChoice(k)){
  const selected=Number.isInteger(a)&&a>=0&&a<(q.options?.length??Infinity)?a:null
  return {score:Number(selected!==null&&selected===key),max:1,selected}
 }
 if(k==='FIB-L'){
  const parts=String(q.prompt??'').split('{}')
  const reasons=key.map((v,i)=>listeningBlank(v,a?.[i],parts[i]))
  const checks=reasons.map(r=>r==='correct'||r==='variant')
  return {checks,reasons,score:checks.filter(Boolean).length,max:key.length}
 }
 if(k==='FIB-D'||k==='FIB-W')return readingBlanks(q,a)
 if(Array.isArray(key)){
  const picks=[...new Set(a)],good=picks.filter(i=>key.includes(i)).length,bad=picks.length-good
  return {score:Math.max(0,good-bad),max:key.length,good,bad}
 }
 return {score:a===key?1:0,max:1}
}



// Historical attempts without an acoustic prediction.
export function raBreakdown(d){
 const {traits:t,maxima:m}=d
 const content=t.content/m.content,clarity=t.clarity/m.clarity,fluency=t.fluency/m.fluency
 return {content,clarity,fluency,rate:(content+clarity+fluency)/3}
}

// The existing calibrated prediction describes the attempted span. Keep it
// available in drills. A timed response uses the whole prompt exactly once.
export function readingTotals(h){
 const d=h.estimate,f=d?.alignment?.full
 if(d?.evidenceConflict||h.type==='RA'&&oralConflict(h))return null
 if(d?.scaleConflict||['clarity','fluency'].some(k=>d?.maxima?.[k]!=null&&d.maxima[k]!==5))return null
 if(h.type!=='RA'||!validPart(f?.credit,f?.max)||!validPart(d.traits?.clarity,5)||!validPart(d.traits?.fluency,5))return null
 // Older records sometimes lack the error breakdown. Use the fields
 // actually present and reject only contradictory full-text counts.
 const counts=[f.omitted,f.replaced,f.inserted]
 if(!Number.isSafeInteger(f.max)||!Number.isSafeInteger(f.credit)||
    d.alignment.total!=null&&d.alignment.total!==f.max||
    [...counts,f.errors].some(n=>n!=null&&(!Number.isSafeInteger(n)||n<0)))return null
 const known=counts.reduce((n,v)=>n+(v??0),0)
 if((f.omitted??0)+(f.replaced??0)>f.max||f.errors!=null&&known>f.errors||
    f.credit>Math.max(0,f.max-known))return null
 if(counts.every(n=>n!=null)&&f.errors!=null&&known!==f.errors)return null
 const errors=f.errors??(counts.every(n=>n!=null)?known:null)
 if(errors!=null&&f.credit!==Math.max(0,f.max-errors))return null
 const score=d.gate?0:!f.credit?(d.contentDisputed?null:0):Math.round(100*(f.credit+d.traits.clarity+d.traits.fluency))/100
 return {...f,score,total:f.max+10,timed:!!h.mode&&h.mode!=='free'}
}
export function scoreReview(h){
 const reason=sourceReviewReason(h.id)
 if(reason)return '资料待核对（'+reason+'），原记录保留，不计入统计。'
 if(h.skipped)return disputedOmission(h)?'记录标为限时未答，但保留了作答内容。请核对，本次不计入统计。':''
 const viewed=scoringView(h).estimate
 if(viewed?.evidenceConflict==='gate')return '旧记录的整题零分标记与作答证据不符。请核对原作答后重新批改。'
 if(viewed?.objectiveConflict)return '旧记录的得分与本题的计分方式或作答明细不符。请重新练习，本次不计入统计。'
 if(viewed?.evidenceConflict==='band')return '原记录的口语内容分不符合本题量表，请用原录音重新批改。'
 if(viewed?.evidenceConflict==='lecture')return '讲座内容评定与保存的内容分不一致，请用原录音重新批改。'
 if(viewed?.evidenceConflict==='voice')return '发音或流利度分数超出量表，请用原录音重新批改。'
 if(viewed?.evidenceConflict)return viewed.evidenceConflict==='form'?
  '原作答与记录的格式分不符，请核对原文后重新批改。':'原录音的对照词数与评分记录不符，请核对文字稿后重评。'
 if(viewed?.scaleConflict)return '旧记录的分项满分与本题量表不符，无法确认总分。请用原作答重新批改。'
 if(viewed?.invalidBand)return '旧记录包含不适用的分值，无法确认总分。请用原作答重新批改。'
 if(viewed?.needsAcousticReview)return '旧记录的口语估分或全文分项不完整，请用原录音重新批改。'
 if(viewed?.inconsistentTotal)return '旧记录的总分与适用分项或满分不符，无法还原，请重新批改。'
 if(viewed?.needsRubricReview)return '旧记录混有不适用的分项，缺少可复原的有效分数。请重新批改。'
 const disagreement=asqRecognitionConflict(h)
 if(disagreement)return '两份文字稿对'+disagreement+'的判断不同。请回听原录音，确认或校正文字稿后重评。'
 if(h.type==='ASQ'&&!viewed?.gate&&!viewed?.review?.uncertain&&typeof viewed?.transcript==='string'){
  const required=asqListVerdict(h.id,viewed.transcript)
  if(required!==null&&required!==viewed.traits?.content)
   return '列举题的文字稿与原内容分不符。请回听并重新批改，本次暂不计入统计。'
 }
 // Lecture 2, slides 50/52: keep the classroom match. It does not
 // establish a final answer for listening statistics (Score Guide p.24).
 if(h.type==='ASQ'&&h.mode!=='free'&&h.estimate?.review?.uncertain&&!h.estimate.gate)
  return '检测到多个可能不同的答案，无法确认最终选择。请核对文字稿或重新作答。'
 if(!h.mode||h.mode==='free'||h.estimate?.gate)return ''
 if(h.type==='RA'&&readingTotals(h)?.score===null)return '两份文字稿对全文内容是否为零有分歧，请回听并校正后重评。'
 return ''
}
// Use the same trait list in local grading, cloud history and the review UI.
// Read-only projections keep legacy records and original attempt IDs intact.
const spoken={content:6,clarity:5,fluency:5}
export const traitLimits={
 RA:{...spoken},RS:{...spoken,content:3},ASQ:{content:1},DI:spoken,RL:spoken,RTS:spoken,SGD:spoken,
 SWT:{content:4,form:1,grammar:2,vocabulary:2},
 SST:{content:4,form:2,grammar:2,vocabulary:2,spelling:2},
 WE:{content:6,form:2,organisation:6,grammar:2,range:6,vocabulary:2,spelling:2}
}
function validPart(n,max){
 return Number.isFinite(max)&&max>0&&Number.isFinite(n)&&n>=0&&n<=max
}
// A raw historical ratio alone does not establish which scoring scale was
// used. Hold only provable contradictions. When some traits are missing,
// bound their possible credit by the rubric instead of assigning zero.
function conflictingTotal(h,limits){
 const d=h.estimate
 if(d?.gate||!Number.isFinite(h.score)||h.skipped)return false
 const cap=Object.values(limits).reduce((sum,n)=>sum+n,0)
 if(!Number.isFinite(cap))return false
 if(h.type!=='RA'&&(h.score>cap||h.max>cap&&(h.manual||d?.maxima||d?.traits)))return true
 if(!d?.traits||h.max!==cap)return false
 let low=0,high=cap
 for(const [k,m] of Object.entries(limits)){
  const n=d.traits[k]
  if(n==null)continue
  if(!validPart(n,m))return true
  low+=n;high-=m-n
 }
 return h.score<low-.005||h.score>high+.005
}
function unresolvedTotal(h,d){
 return {...h,score:null,estimate:{...d,score:null,prediction:undefined,gate:false,inconsistentTotal:true,needsRubricReview:true}}
}
// A legacy entry may only have some of the alignment totals. Missing
// fields alone are not evidence that the remaining counts are incorrect.
function oralConflict(h){
 const d=h.estimate,a=d?.alignment
 if(!d)return false
 const content=d.traits?.content
 // Calibration cannot make an impossible underlying mark valid. RA uses
 // the individual word count, not the fixed six-point lecture scale.
 if(h.type==='RA'||h.type==='RL'){
  const upper=h.type==='RA'?d.maxima?.content:6
  if(content!=null&&(!Number.isSafeInteger(content)||content<0||
     upper!=null&&(!Number.isSafeInteger(upper)||upper<=0||content>upper)))return 'band'
  if(h.type==='RL'&&d.lecture?.band!=null&&content!=null&&d.lecture.band!==content&&
     (d.scoringModel==='learner-v12-fusion'||d.version===13))return 'lecture'
  if(['clarity','fluency'].some(k=>d.traits?.[k]!=null&&!validPart(d.traits[k],5)))return 'voice'
 }
 if(d.scoringModel==='oral-v1'&&['RS','DI','SGD','RTS'].includes(h.type)&&
    content!=null&&!Number.isInteger(content))return 'band'
 if(!a||!['RA','RS'].includes(h.type))return false
 if((h.type==='RS'&&d.scoringModel==='oral-v1'||h.type==='RA'&&d.scoringModel==='learner-ra21-confidence')&&
    !consistentWords(h.type,a,content))return true
 const count=n=>Number.isSafeInteger(n)&&n>=0
 const {correct,total,miss,changed,insertions,spoken,full:f}=a
 if([correct,total,miss,changed,insertions,spoken].some(n=>n!=null&&!count(n))||
    total===0||correct!=null&&total!=null&&correct>total)return true
 if(h.type==='RS')return a.value!=null&&d.traits?.content!=null&&a.value!==d.traits.content||
  [correct,total,miss,changed].every(count)&&correct+miss+changed!==total
 if(spoken==null)return false
 return correct!=null&&(correct>spoken||d.traits?.content!=null&&correct!==d.traits.content)||
  d.maxima?.content!=null&&Math.max(1,spoken)!==d.maxima.content||
  [f?.max,f?.omitted,f?.inserted].every(count)&&spoken!==f.max-f.omitted+f.inserted
}
const checkedForms=new WeakMap()
function formConflict(h){
 const d=h.estimate,mark=d?.traits?.form
 if(mark==null||typeof h.answer!=='string'||!h.answer.trim())return false
 // Earlier rubrics counted punctuation differently. Use the recorded
 // form for those attempts and recompute only a known matching revision.
 let expected=h.format?.value
 if(d.rubricRevision===2){
  let saved=checkedForms.get(h)
  if(!saved||saved.type!==h.type||saved.answer!==h.answer){
   saved={type:h.type,answer:h.answer,value:form(h.type,h.answer.trim()).value}
   checkedForms.set(h,saved)
  }
  expected=saved.value
 }
 if(h.type==='SWT'&&mark===0&&d.gate)return false
 return Number.isInteger(expected)&&expected!==mark
}
// Score Guide pp.40,44. Check only available scoring evidence. Order in
// WFD, explanations of errors and time spent are not additional marks.
function objectiveConflict(h){
 const {type,score,max}=h
 if(!byType[type]||score==null||max==null)return false
 const count=n=>Number.isSafeInteger(n)&&n>=0
 if(!count(score)||!count(max)||!max||score>max)return true
 // Compare only evidence saved together. Never infer an old key from today's bank.
 const a=h.answer
 switch(type){
  case 'HCS':case 'SMW':case 'MCSA-R':case 'MCSA-L':
   return max!==1||score===1&&h.selected!==undefined&&!count(h.selected)||
    a!==undefined&&(score===1&&!count(a)||h.selected!=null&&h.selected!==a)
  case 'FIB-L':case 'FIB-D':case 'FIB-W':
   if(Array.isArray(a)&&(score>a.filter(x=>String(x??'').trim()).length||
    Array.isArray(h.checks)&&h.checks.some((ok,i)=>ok&&!String(a[i]??'').trim())))return true
   return h.checks!=null&&(!Array.isArray(h.checks)||h.checks.length!==max||
    h.checks.some(x=>typeof x!=='boolean')||h.checks.filter(Boolean).length!==score)
  case 'RO':
   if(Array.isArray(a)){
    if(score>Math.max(0,new Set(a).size-1))return true
    if(Array.isArray(h.pairs)){
     if(h.pairs.length!==Math.max(0,a.length-1))return true
     const earned=new Set()
     for(const [i,ok] of h.pairs.entries())if(ok){
      if(a[i]===a[i+1]||earned.has(a[i]))return true
      earned.add(a[i])
     }
    }
   }
   return h.pairs!=null&&(!Array.isArray(h.pairs)||h.pairs.some(x=>typeof x!=='boolean')||
    h.pairs.filter(Boolean).length!==score)||Array.isArray(h.missingPairs)&&h.missingPairs.length!==max-score
  case 'MCMA-L':case 'MCMA-R':case 'HIW':{
   const {hits,errors,misses}=h
   const good=h.good??hits?.length??(Array.isArray(misses)?max-misses.length:null)
   const bad=h.bad??errors?.length
   const picks=Array.isArray(a)?new Set(a.filter(count)):count(a)?new Set([a]):null
   if(picks&&(score>picks.size||(good??0)+(bad??0)>picks.size))return true
   if(good!=null&&(!count(good)||good>max)||bad!=null&&!count(bad))return true
   if(good!=null&&score>good||bad!=null&&score>Math.max(0,max-bad))return true
   if(good!=null&&bad!=null&&score!==Math.max(0,good-bad))return true
   const seen=new Set()
   for(const [items,n] of [[hits,good],[errors,bad],[misses,good==null?null:max-good]]){
    if(items==null)continue
    if(!Array.isArray(items)||n!=null&&items.length!==n)return true
    for(const i of items){
     if(!count(i)||seen.has(i)||picks&&picks.has(i)===(items===misses))return true
     seen.add(i)
    }
   }
   return false
  }
  case 'WFD':{
   if(h.rule!=='wfd-count-v3'||h.marks==null)return false
   if(!Array.isArray(h.marks))return true
   const response=typeof a==='string'?dictationTokens(a):null
   let hits=0,misses=0,index=0
   for(const mark of h.marks){
    if(!Array.isArray(mark))return true
    if(response&&mark[0]!=='miss'&&response[index++]!==mark[1])return true
    if(mark[0]==='ok')hits++
    else if(mark[0]==='miss')misses++
    else if(mark[0]!=='extra')return true
   }
   return hits!==score||hits+misses!==max||!!response&&index!==response.length
  }
 }
 return false
}
// Keep valid historical silence, prompt echoes and form/content zeroes.
// A contradictory flag alone cannot turn a positive rubric into a zero.
function conflictingGate(d,limits){
 if(d.gate==null||d.gate===false)return false
 if(d.gate!==true)return true
 const traits=d.traits||{}
 if(traits.content===0||limits.form&&traits.form===0)return false
 // Older excerpt and repetition records may carry diagnostic content
 // without its scoring scale. Preserve their explicit zero in that case.
 const positive=k=>traits[k]>0&&validPart(traits[k],d.maxima?.[k])
 if(limits.form)return positive('content')&&positive('form')
 if(positive('content'))return true
 return traits.content==null&&[d.transcript,d.recognized].some(s=>typeof s==='string'&&words(s).length>0)
}
export function scoringView(h){
 let d=h.estimate
 if(d?.inconsistentTotal&&d.needsRubricReview&&h.score===null)return h
 let limits=traitLimits[h.type]
 if(!limits&&!h.skipped&&objectiveConflict(h))return unresolvedTotal(h,{objectiveConflict:true})
 const conflictReason=!h.skipped&&d&&limits&&(conflictingGate(d,limits)?'gate':limits.form?formConflict(h):oralConflict(h))
 if(conflictReason){
  const applicable=parts=>Object.fromEntries(Object.entries(parts||{}).filter(([k])=>Object.hasOwn(limits,k)))
  return unresolvedTotal(h,{...d,evidenceConflict:typeof conflictReason==='string'?conflictReason:limits.form?'form':'alignment',
   traits:applicable(d.traits),maxima:applicable(d.maxima)})
 }
 const discrete=!h.skipped&&(!!limits?.form||h.type==='ASQ')
 const invalidTotal=discrete&&(Number.isFinite(h.score)&&!Number.isInteger(h.score)||
  Number.isFinite(h.max)&&(!Number.isInteger(h.max)||h.type==='ASQ'&&h.max!==1))
 if(discrete){
  const bad=Object.keys(limits).some(k=>d?.traits?.[k]!=null&&!Number.isInteger(d.traits[k]))
  const raw=invalidTotal&&!Object.keys(limits).every(k=>validPart(d?.traits?.[k],limits[k]))
  const zero=d?.traits?.content===0||limits.form&&d?.traits?.form===0
  if((bad||raw)&&!zero&&!d?.gate){
   const applicable=parts=>Object.fromEntries(Object.entries(parts||{}).filter(([k])=>Object.hasOwn(limits,k)))
   return unresolvedTotal(h,{...d,invalidBand:true,traits:applicable(d?.traits),maxima:applicable(d?.maxima)})
  }
 }
 if(!d)return limits&&h.type!=='RA'&&conflictingTotal(h,limits)?unresolvedTotal(h,{}):h
 if(!limits)return {...h,estimate:undefined}
 // A 2/5 grammar mark cannot be read as 2/2. A reference-dependent
 // RA content maximum is independent of its fixed 5-point acoustic scales.
 const scaleConflict=Object.entries(limits).some(([key,max])=>
  !(h.type==='RA'&&key==='content')&&
  d.maxima?.[key]!=null&&d.maxima[key]!==max)
 if(scaleConflict&&!h.skipped){
  const provenGate=d.gate&&h.score===0&&['content','form'].some(key=>
   limits[key]&&d.traits?.[key]===0&&d.maxima?.[key]===limits[key])
  if(!provenGate){
   // Even a held mark must not expose a legacy bonus as a scored trait.
   const applicable=parts=>Object.fromEntries(Object.entries(parts||{}).filter(([k])=>Object.hasOwn(limits,k)))
   return unresolvedTotal(h,{...d,scaleConflict:true,traits:applicable(d.traits),maxima:applicable(d.maxima)})
  }
 }
 const calibrated=h.type==='RA'||h.type==='RL'
 const spoken=!!limits.fluency
 const extras=Object.keys(d.maxima||{}).some(k=>!Object.hasOwn(limits,k))
  ||Object.keys(d.traits||{}).some(k=>!Object.hasOwn(limits,k))
 if(calibrated){
  // Only RA has a source-word alignment. A retelling can paraphrase.
  const predicted=Number.isFinite(d.prediction)&&d.prediction>=10&&d.prediction<=90
  const badPrediction=d.prediction!=null&&!predicted
  const full=readingTotals(h)
  const brokenFull=h.type==='RA'&&h.mode&&h.mode!=='free'&&(d.alignment||d.delivery||d.prediction!=null)&&!full
  const brokenDelivery=!predicted&&d.delivery&&!d.gate&&
   !['content','clarity','fluency'].every(k=>validPart(d.traits?.[k],d.maxima?.[k]))
  if(badPrediction||brokenDelivery||brokenFull||(h.type==='RL'&&d.alignment)){
   d={...d}
   if(h.type==='RL')delete d.alignment
   if(badPrediction)delete d.prediction
   if(brokenDelivery)delete d.delivery
   if(!d.gate&&(brokenFull||(!full?.timed&&!validPart(h.score,h.max)&&(brokenDelivery||badPrediction)))){
    return {...h,score:null,estimate:{...d,needsAcousticReview:true}}
   }
   h={...h,estimate:d}
  }
 }
 if(h.type==='RA')limits={...limits,content:d.maxima?.content}
 const conflict=!extras&&!(calibrated&&Number.isFinite(d.prediction))&&!readingTotals(h)?.timed&&(invalidTotal||conflictingTotal(h,limits))
 // A named content or form hurdle is not recoverable by adding other
 // traits. A word-matching bonus or a stray form on a speaking task is
 // never evidence of a hurdle. RA's full response and excerpt are distinct.
 const zero=d.traits?.content===0||!!limits.form&&d.traits?.form===0
 const excerpt=h.type==='RA'&&(!h.mode||h.mode==='free')&&Number.isFinite(d.prediction)
 const hurdle=zero&&!excerpt
 const staleGate=d.gate&&(h.score>0||d.score>0||d.prediction>10)
 const reconstruct=extras||conflict||staleGate||hurdle&&!d.gate
 if(calibrated&&!reconstruct){
  const full=readingTotals(h)
  return full?.timed?{...h,score:full.score,max:full.total}:h
 }
 if(!reconstruct&&d.prediction==null&&(spoken?d.scoringModel==='oral-v1':!d.delivery&&!d.alignment))return h
 const clean={...d,prediction:calibrated?d.prediction:undefined}
 if(!spoken){clean.delivery=undefined;clean.alignment=undefined}
 if(!calibrated&&(spoken||h.type==='ASQ'))clean.scoringModel='oral-v1'
 if(!reconstruct)return {...h,estimate:clean}
 const traits={},maxima={}
 let complete=true,score=0,max=0
 for(const [k,m] of Object.entries(limits)){
  if(!Number.isFinite(m)||m<=0){complete=false;continue}
  const n=d.traits?.[k]
  maxima[k]=m;max+=m
  if(Number.isFinite(n)&&n>=0&&n<=m){traits[k]=n;score+=n}
  else complete=false
 }
 Object.assign(clean,{traits,maxima})
 const reading=readingTotals(h)
 if(reading?.timed)return {...h,score:reading.score,max:reading.total,estimate:clean}
 if(hurdle||d.gate){
  // Partial and conflicting old records cannot establish a new zero.
  // Preserve a documented gate unless only an unscored field supports it.
  const alreadyZero=h.score===0&&(d.score==null||d.score===0)
  const uncertain=(!complete&&!alreadyZero)||(h.type==='RA'&&h.mode&&h.mode!=='free')||
    (h.type==='RL'&&d.prediction>10)
  if(!d.gate&&uncertain)return unresolvedTotal(h,clean)
  if(d.gate&&extras&&!zero)return unresolvedTotal(h,clean)
  if(clean.prediction>10)delete clean.prediction
  const gate=h.type==='ASQ'?!!d.gate:true
  if(h.type==='RA'&&!Number.isFinite(limits.content))max=h.max
  return {...h,score:0,max,estimate:{...clean,score:0,max,gate}}
 }
 if(!complete){
  if(conflict)return unresolvedTotal(h,clean)
  if(!d.gate&&calibrated&&Number.isFinite(d.prediction)&&d.prediction>=10&&d.prediction<=90)return {...h,estimate:clean}
  return {...h,score:null,estimate:{...clean,score:null,gate:false,needsRubricReview:true}}
 }
 score=d.gate?0:Math.round(100*score)/100
 return {...h,score,max,estimate:{...clean,score,max}}
}
export function practiceRate(h){
 if(unscored(h)||h.type&&!assessedTypes.has(h.type))return null
 if(h.skipped)return countedAttempt(h)?0:null
 if(scoreReview(h))return null
 // Pre-type oral snapshots stored just an alignment and three traits.
 // Historical display only. A known RS (or any named task) never takes
 // this path, even if the old delivery fields are still attached.
 if(!h.type&&h.estimate?.delivery&&!h.estimate.scoringModel){
  const {alignment:a,traits:t,maxima,gate}=h.estimate
  if(a?.total>0&&a.correct>=0&&a.correct<=a.total&&maxima?.fluency===5&&
     [t?.content,t?.clarity,t?.fluency].every(Number.isFinite)&&h.max>0){
   const rate=gate?0:(t.content+(t.clarity+t.fluency)*a.correct/a.total)/h.max
   return validPart(rate,1)?rate:null
  }
 }
 h=scoringView(h)
 const d=h.estimate
 if(d?.gate)return 0
 const reading=readingTotals(h)
 if(reading?.timed)return reading.score/reading.total
 if(Number.isFinite(d?.prediction))return (d.prediction-10)/80
 if(d?.scoringModel==='oral-v1'||!['RA','RL'].includes(h.type)||!d?.delivery||!d.maxima?.fluency)
  return validPart(h.score,h.max)?h.score/h.max:null
 if(h.type==='RA')return raBreakdown(d).rate
 const {content=0,clarity=0,fluency=0}=d.traits
 const rate=(content+(clarity+fluency)*content/d.maxima.content)/h.max
 return validPart(rate,1)?rate:null
}


export const strategy={
 RA:'对照原文检查漏读、换词和插词，再回听停顿与重音。按意群连读，读错一个词后继续往下读。',
 RS:'先保留连续的意群和原词序。漏掉中间一小段，可以接着说后半句。说对一半以上内容有 2 分，但别停在一半，说得越完整、越连贯，整句声音通常越接近原句，发音和流利度往往也更高。',
 DI:'图表先说对象和趋势，再用具体对比支持判断。流程图按阶段讲，照片讲人物、动作与位置。空泛开场不能代替图中信息。',
 RL:'先说讲者的主张，再讲原因、例子或结论。笔记里用箭头连接观点，避免把关键词串成清单。',
 ASQ:'准确说出答案即可，等义词也可得分。课堂试词仅供练习，正式考试建议给出一个明确答案。',
 SGD:'按人记录每位讲者的立场，再补充相同点、分歧或转折。只复述第一个人的经历会漏掉其他观点。',
 RTS:'直接对当事人说话，交代问题并明确希望对方采取什么行动。注意对朋友和对工作人员的语气区别。',
 SWT:'用一个完整句子连接核心论点与关键因果，控制在 5–75 词。不能只靠分号拼接无关原句。',
 WE:'先分清题目要你表态、比较还是提出解决办法。每段用一条理由和具体例子支撑，目标 200–300 词。换主题仍能照用的段落通常缺少有效内容。',
 'FIB-D':'每空独立计分。先比较选项，看差别在词形、搭配还是含义。检查主谓一致、时态，再读前后文确认语气和逻辑。',
 'FIB-W':'先看空格两侧，判断词性和搭配，优先填最确定的空。每张词卡只能用一次，最后通读全文检查有无错位。',
 'FIB-L':'先扫读，听到一个词就填入，按 Tab 跳到下一空。漏听先跟上录音，结束后再检查单复数、动词形式、词性和专名大写。每空只填一个词，答错不倒扣。',
 RO:'先找能独立引出主题的句子，再核对指代、转折、因果和时间线。时间先后不一定紧邻；只有方向正确且相邻的句对得分。',
 'MCMA-R':'每次选对加 1，误选减 1，最低 0。回原文找完整论据，主题相关不等于选项正确。',
 'MCMA-L':'先读题干，听清问的是计划、实际行动还是结果。每项独立判断，选对加 1，误选减 1，漏选不扣，整题最低 0 分。提过但被否定的方案不要选。',
 'MCSA-R':'只选一个，答错不倒扣。先确认题目问主旨、原因、目的还是细节，再回原文找同义表达，排除偷换范围或语气的选项。',
 'MCSA-L':'先分清题目问原因、态度还是结论。对比选项的差异，听清转折和反问表达的意思。只选一项，答错不倒扣。',
 SST:'用完整句子写出主旨和关键支持信息。目标 50–70 词，留时间检查拼写。少于 40 或超过 100 词，本练习计零分。',
 HCS:'听时记下主旨、依据和结论，再选最完整的摘要。检查因果是否颠倒、范围是否扩大，别只看重复出现的词。只选一项，答错不倒扣。',
 SMW:'听到提示音前的最后一句，再用前文的因果、对比和语气预测结尾。几个选项可能都合乎语法，重点看语义。只选一项，答错不倒扣。',
 HIW:'用光标跟读，听到不同的词就点选，再点一次可取消。同一个词出现多次时要选对位置。选对加 1，误选减 1，漏选不倒扣，整题最低 0 分。不要为了凑数量猜选。',
 WFD:'按意群听，记关键词或首字母，再按原顺序还原。检查重复词、单复数、所有格、连字符和专名大写。练习按词计分，考试请只写听到的词。'
}

