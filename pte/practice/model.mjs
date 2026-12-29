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
colour:color colours:colors favourite:favorite behaviour:behavior labour:labor harbour:harbor
cancelled:canceled travelling:traveling travelled:traveled programme:program programmes:programs
archaeology:archeology archaeologists:archeologists fertiliser:fertilizer
authorised:authorized categorising:categorizing criticised:criticized emphasises:emphasizes
globalisation:globalization organisation:organization organisations:organizations
organisational:organizational organised:organized organising:organizing
recognise:recognize recognised:recognized specialisation:specialization specialise:specialize
specialised:specialized urbanisation:urbanization utilising:utilizing`.split(/\s+/).map(p=>p.split(':')))
const capitals=/^(?:I|(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?|January|February|March|April|May|June|July|August|September|October|November|December|London|English|American|African|Roman|Europe|Africa|Asia|Greece|Canada|Mars|Jones|Hong|Kong)$/
function dictationTokens(s){
 return String(s??'').normalize('NFKC').replace(/[’‘]/g,"'").replace(/[‐‑]/g,'-')
  .replace(/(^|\s)'([^'\n]+)'(?=\s|[.!?,]|$)/g,'$1$2')
  .match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*(?:(?<=[sS])'(?![\p{L}\p{N}]))?/gu)||[]
}
// Occurrence count follows the course exercises. Ordered coverage is diagnostic.
export function compare(a,b){
 const ref=dictationTokens(a),response=dictationTokens(b)
 // Initial May/March can also be an ordinary modal or verb.
 const required=new Set(ref.filter((w,i)=>capitals.test(w)&&(i>0||!['May','March'].includes(w))).map(w=>w.toLowerCase()))
 const key=w=>{
  const lower=w.toLowerCase()
  if(required.has(lower)&&!/^\p{Lu}/u.test(w))return '!'+lower
  return variants.get(lower)||lower
 }
 const x=ref.map(key),y=response.map(key),left=new Map(),marks=[]
 for(const w of x)left.set(w,(left.get(w)||0)+1)
 const lcs=new Uint32Array(x.length+1)
 let score=0
 for(const [index,w] of y.entries()){
  const hit=left.get(w)>0
  marks.push([hit?'ok':'extra',response[index]])
  if(hit){score++;left.set(w,left.get(w)-1)}
  // A later occurrence can improve the ordered match even after its credit was used.
  if(!left.has(w))continue
  let prev=0
  for(let i=1;i<=x.length;i++){
   const old=lcs[i];lcs[i]=x[i-1]===w?prev+1:Math.max(old,lcs[i-1]);prev=old
  }
 }
 for(const [i,w] of x.entries())if(left.get(w)){marks.push(['miss',ref[i]]);left.set(w,left.get(w)-1)}
 return {score,max:x.length,marks,exact:x.join(' ')===y.join(' '),ordered:lcs[x.length],extra:y.length-score,rule:'wfd-count-v3'}
}
export const formatBands={
 SWT:[[0,4,0],[5,75,1],[76,Infinity,0]],
 SST:[[0,39,0],[40,49,1],[50,70,2],[71,100,1],[101,Infinity,0]],
 WE:[[0,119,0],[120,199,1],[200,300,2],[301,380,1],[381,Infinity,0]]
}
export function form(type,s){
 const n=words(s).length,one=s.trim().replace(/\b(?:e\.g|i\.e|Dr|Mr|Mrs|Ms|Prof|St)\./gi,'abbr').replace(/(\d)\.(?=\d)/g,'$1').split(/[.!?。！？]+/).filter(x=>x.trim()).length===1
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
  if(n&&!/[.,!?;:]/.test(s))notes.push('缺少标点')
  if(/^\s*[•*-]\s+/m.test(s))notes.push('检查是否使用项目符号')
  const lines=s.trim().split(/\r?\n/).filter(v=>v.trim())
  const fragments=s.split(/[.!?]+/).map(words).filter(v=>v.length)
  const list=lines.length>1&&lines.every(v=>/^\s*(?:[•*-]|\d+[.)])\s*/.test(v))
  const tiny=fragments.length>3&&fragments.every(v=>v.length<=4)
  if(tiny)notes.push('全文只有零碎短句')
  if(cap||list||tiny||!/[.,!?;:]/.test(s))value=0
 }
 return {n,value,notes,index}
}
// A listening blank is a single slot. Do not apply WFD's bag-of-words rules.
function listeningBlank(expected,raw){
 const clean=s=>String(s??'').normalize('NFKC').trim().replace(/[’‘]/g,"'").replace(/[‐‑]/g,'-')
 const answer=clean(raw),target=clean(expected)
 if(!answer)return 'empty'
 if(/\s/u.test(answer))return 'multiple'
 const x=answer.toLowerCase(),y=target.toLowerCase()
 if((variants.get(x)||x)!==(variants.get(y)||y))return 'spelling'
 if(capitals.test(target)&&!/^\p{Lu}/u.test(answer))return 'case'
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
export function grade(q,a){
 const k=q.type,key=q.answer
 if(['WE','SWT','SST'].includes(k))return {format:form(k,a||''),manual:true}
 if(k==='WFD')return compare(key,a)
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
  const reasons=key.map((v,i)=>listeningBlank(v,a?.[i]))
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

export function practiceRate(h){
 if(h.skipped)return 0
 const d=h.estimate
 if(d?.gate)return 0
 if(Number.isFinite(d?.prediction))return (d.prediction-10)/80
 if(d?.scoringModel==='oral-v1')return h.score/h.max
 if(!d?.delivery||!d.maxima.fluency||d.gate)return h.score/h.max
 if(h.type==='RA')return raBreakdown(d).rate
 const {content=0,clarity=0,fluency=0}=d.traits
 const coverage=d.alignment?d.alignment.correct/d.alignment.total:content/d.maxima.content
 return (content+(clarity+fluency)*coverage)/h.max
}


export const strategy={
 RA:'对照原文检查漏读、换词和插词，再回听停顿与重音。按意群连读，读错一个词后继续往下读。',
 RS:'先保留连续的意群和原词序。漏掉中间一小段，可以接着说后半句。只重复前几个词不会增加覆盖率。',
 DI:'图表先说对象和趋势，再用具体对比支持判断。流程图按阶段讲，照片讲人物、动作与位置。空泛开场不能代替图中信息。',
 RL:'先说讲者的主张，再讲原因、例子或结论。笔记里用箭头连接观点，避免把关键词串成清单。',
 ASQ:'给出一个明确答案即可。意思相同的说法可得分，同时给出相互矛盾的猜测会失分。',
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

