// A literal overlap is a document clue. Do not infer AQF equivalence or assign
// a percentage cut-off from the occupation page's examples.
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/&/g,' and ').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const denied=/\b(?:not|without|excluding|excluded?|never|minor|aspiring|planned|incomplete|withdrawn)\b|未完成|非主修|辅修|輔修|不含|不涉及|不包括/i
const title=/^(?:major(?: field of study)?|field of study|speciali[sz]ation|主修(?:专业|專業)?|专业|專業)\s*[:=-]\s*(.+)$/i
const degree=/^(?:(?:degree|program|qualification)\s*:\s*)?(?:bachelor|master|doctor|(?:graduate |advanced )?diploma|certificate (?:ii|iii|iv))\s+(?:of|in)\s+(.+)$/i
import {discoveryFields} from './study-fields.js'
const indexes=new WeakMap()
export function majorIndex(rows,evidence){
 const previous=indexes.get(rows)
 if(previous&&previous.evidence===evidence)return previous.byField
 const byField=new Map()
 for(const row of rows)for(const term of discoveryFields(row)){
  const key=norm(term)
  if(!byField.has(key))byField.set(key,new Map())
  byField.get(key).set(row,{term,exploratory:true})
 }
 if(evidence?.pages)for(const row of rows)for(const page of row.pages||[]){
  const source=evidence.pages[page.slug]
  if(!source||source.hash!==page.hash)continue
  for(const term of source.majors){
   const key=norm(term)
   if(!key)continue
   if(!byField.has(key))byField.set(key,new Map())
   byField.get(key).set(row,{term,exploratory:false})
  }
 }
 indexes.set(rows,{evidence,byField})
 return byField
}
export function fieldKey(input,allowBare=false){
 const line=input.normalize('NFKC').trim()
 const match=line.match(title)||line.match(degree)
 if(!allowBare&&(!match||denied.test(line)||disavow.test(line)))return ''
 return norm(match?.[1]||(allowBare?line:''))
}
const nameIndex=new WeakMap()
function indexed(rows){
 if(!nameIndex.has(rows)){
  const grouped=Map.groupBy(rows,r=>norm(r.name))
  nameIndex.set(rows,grouped)
 }
 return nameIndex.get(rows)
}
export function vetReferences(x,evidence,rows,specialty){
 const pages=x.pages.map(pg=>evidence?.pages?.[pg.slug]).filter((e,i)=>e&&e.hash===x.pages[i].hash)
 const terms=[...new Set(pages.flatMap(e=>e.majors))]
 const topics=pages.flatMap(e=>e.topics||[])
 const negative=pages.flatMap(e=>e.negative||[])
 const options=pages.find(e=>e.specialties)?.specialties
 const scope=options&&Object.hasOwn(options,specialty)?specialty:''
 if(scope)terms.push(...options[scope])
 const excluded=new Map()
 for(const role of pages.flatMap(e=>e.excluded)){
  const name=norm(role.replace(/\s*\(?(?:ANZSCO(?: Code)?\s*:?\s*)?\d{6}\)?$/i,''))||norm(role)
  if(!name)continue
  excluded.set(name,role)
  for(const row of indexed(rows).get(name)||[]){
   for(const v of [row.cn,...Object.values(row.codes)])if(v&&v!==x.cn&&!Object.values(x.codes).includes(v))excluded.set(norm(v),role)
  }
 }
 const conditional=pages.filter(e=>e.conditional).flatMap(e=>e.conditional.map(term=>({term,note:e.note})))
 return {terms,excluded,topics,negative,conditional,scope,alignment:pages.find(e=>e.alignment)?.alignment,specialized:!!options}
}
export function excludedTitle(ref,j,edit){
 if(!ref||j.detached&&!edit.body)return ''
 const raw=(edit.body||j.title||j.body||'').split(/[\n·|]/)[0]
 const exact=ref.excluded.get(norm(raw))
 if(exact)return exact
 const key=norm(raw.replace(j.period||'','').replace(/^(?:position|role|job title|职称|职位|職位)\s*[:：]\s*/i,'').replace(/\b(?:paid|full[ -]time|part[ -]time|anzsco)\b|\d+\s*(?:h|hours?)\s*\/\s*week|带薪|帶薪/gi,''))
 return ref.excluded.get(key)||''
}
export function studyEvidence(ref,lines,courses){
 const terms=ref.terms.map(term=>[term,norm(term)]).filter(([,t])=>t)
 const matches=[],subjects=[],conflicts=[],conditional=[]
 const topics=ref.topics.map(term=>({term,records:[]}))

 for(const [i,line] of lines.entries()){
  const explicit=line.match(title),value=explicit||line.match(degree)
  if(!value||denied.test(line))continue
  const k=norm(value[1])
  for(const item of ref.conditional||[])if(k===norm(item.term))conditional.push({line:i+1,...item})
  for(const term of ref.negative)if(k===norm(term))conflicts.push({line:i+1,term})
  for(const [term,t] of terms)if(k===t)matches.push({line:i+1,kind:explicit?'主修或专业':'学位名称',term})
 }
 for(const c of courses){
  const candidates=[c.title,...(c.usedOutline?[c.outline.content]:[])].map(s=>denied.test(s)?'':' '+norm(s)+' ')
  for(const topic of topics)if(candidates.some(s=>s.includes(' '+norm(topic.term)+' '))){
   topic.records.push({program:c.program,code:c.code,line:c.source[0],status:c.status==='passed'&&c.credit?'通过':c.status==='excluded'?'未计入':'待核'})
  }
  const found=terms.filter(([,t])=>candidates.some(s=>s.includes(' '+t+' '))).map(([term])=>term)
  if(!found.length)continue
  const result=c.status==='excluded'?'未计入':c.status==='passed'&&c.credit?'通过':'待核成绩或学分'
  subjects.push({program:c.program,line:c.source[0],code:c.code,terms:found,result,credit:result==='通过'?c.credit:null})
 }
 return {terms:ref.terms.length,matches,subjects,conflicts,...(conditional.length?{conditional}:{}),topics,scope:ref.scope,examples:ref.specialized?ref.terms:null}
}

// Match independent evidence in a single occupational context. Work references
// are indices into the user's editable timeline, never raw personal text.
const disavow=/\b(?:no|not|never|without|excluded?|neither|aspiring|seeking|wanted|hypothetical|planned|unpaid|volunteer|internship|assistant to|observed|shadowed|example)\b|不曾|未曾|非本人|不曾經|沒有參與|沒有負責|未负|未負|并未|並未|未参与|未參與|不负责|不負責|無薪|无薪|沒有|没有|不包含|不包括|不涉及|志願|志愿|希望|目標|目标|觀摩|观摩|并非|並非/i
const context=s=>String(s||'').split(/[;；。！？\n·]/).filter(v=>!denied.test(v)&&!disavow.test(v)).map(v=>' '+norm(v)+' ')
function selectTerm(texts,terms){
 return terms.find(t=>texts.some(s=>s.includes(/[\u3400-\u9fff]/.test(t)?t:' '+norm(t)+' ')))
}
export function dutyAlignment(ref,lines,courses,entries){
 const rules=ref.alignment
 if(!rules)return null
 const study=[]
 for(const [i,line] of lines.entries()){
  const name=line.match(title)||line.match(degree)
  if(name&&!denied.test(line)&&!disavow.test(line))study.push({line:i+1,type:'专业或学位',texts:context(name[1])})
 }
 for(const c of courses){
  if(c.status!=='passed'||!(c.credit>0))continue
  const source={line:c.source[0],program:c.program,code:c.code}
  study.push({...source,type:'课程',texts:context(c.title)})
  if(c.usedOutline)study.push({...source,line:c.outline.line,type:'大纲',texts:context(c.outline.content)})
 }
 const jobs=[]
 for(const [i,j] of entries.entries()){
  if(j.detached||j.negative||j.reference==='no'||j.vetEligible==='no'||!!j.vetScope||j.proof==='no'||j.related==='conflict'||j.paid==='no'||j.invalid||j.hours&&+j.hours<20&&!j.vetCombined||j.reasons.some(v=>v.includes('排除岗位')))continue
  jobs.push({job:i+1,verified:j.verified||!!j.vetCombined,texts:context(j.body)})
 }
 const rows=rules.topics.map(({source,label,study:terms,duty})=>{
  const find=(items,words)=>items.flatMap(({texts,...info})=>{
   const term=selectTerm(texts,words)
   return term?[{...info,term}]:[]
  })
  const education=find(study,terms),work=find(jobs,duty)
  return {source,label,education,work,paired:!!(education.length&&work.length)}
 })
 let gap=''
 if(rules.code==='121411'&&rows.some(r=>r.work.length)){
  const absent=rows.filter(r=>!r.work.length)
  if(absent.length)gap='混合农场 · 尚未找到'+absent.map(r=>r.label).join('、')+'职责，需核实种植与畜牧两方面。'
  else if(!rows[0].work.some(w=>rows.every(r=>r.work.some(t=>t.job===w.job))))gap='种植与畜牧来自不同工作段，请核对是否为同一混合农场的经营职责。'
 }
 return {code:rules.code,edition:rules.edition,url:rules.url,rows,gap}
}

// Only the explicitly selected supplement can support this branch. Count
// a course once even if several subject clues or outline phrases match.
export function supplementEvidence(ref,parsed,overview,entries,group){
 const range=parsed.edu.ranges[group]
 if(!range||!parsed.selected||group===parsed.selected||group===String(parsed.linked?.id))return null
 const rows=overview.rows.filter(c=>String(c.program)===group)
 const summary=overview.summaries.find(s=>String(s.program)===group)
 const lines=parsed.programLines[group].map((line,i)=>i+range.start+1===range.titleLine?range.title:line)
 const deniedText=s=>denied.test(s)||disavow.test(s)||/\b(?:excluding|excludes|omitted|pending|sample|intended|proposed|elective options|entry requirement|doesn.t include)\b|不涵[盖蓋]|未涵[盖蓋]|未教授|拟修|擬修|不包括|未修/i.test(s)
 const scope=Array(range.start).fill('').concat(lines.map(v=>deniedText(v)?'':v.replace(/^(?:post[ -]?graduate diploma|grad\.?\s*dip\.?|pg\s*dip\.?)\s+(of|in)\s+/i,'Graduate Diploma $1 ')))
 const usable=rows.filter(c=>c.status==='passed'&&c.credit>0)
 const repeats=new Set()
 for(const [code,list] of Map.groupBy(usable,c=>norm(c.code)))if(list.length>1)repeats.add(code)
 const accepted=usable.filter(c=>!repeats.has(norm(c.code)))
 const eligible=accepted.filter(c=>!['no','conflict'].includes(c.related)&&!deniedText(c.title)&&!(c.usedOutline&&deniedText(c.outline.content)))
 const study=studyEvidence(ref,scope,eligible)
 const alignment=dutyAlignment(ref,scope,eligible,entries)
 const hits=[]
 for(const c of eligible){
  const line=c.source[0],terms=new Set()
  for(const item of study.subjects)if(item.line===line)for(const t of item.terms)terms.add(t)
  for(const item of study.topics)if(item.records.some(r=>r.line===line))terms.add(item.term)
  for(const item of alignment?.rows||[])if(item.education.some(r=>r.code===c.code))terms.add(item.label)
  if(terms.size)hits.push({code:c.code,line,credit:c.credit,terms:[...terms],outline:c.usedOutline?c.outline.line:null})
 }
 const majors=study.matches.slice()
 for(const row of alignment?.rows||[])for(const e of row.education)if(!e.code)majors.push({line:e.line,kind:'专业方向线索',term:row.label})
 const work=(alignment?.rows||[]).filter(v=>v.paired).map(v=>({label:v.label,jobs:v.work.map(w=>w.job)}))
 const credits=list=>Math.round(list.reduce((n,c)=>n+c.credit,0)*1e6)/1e6
 const issues=[...(summary?.review?.issues||[])]
 if(repeats.size)issues.push('重复通过的课程暂不计入 · '+[...repeats].join('、'))
 if(summary?.unresolved)issues.push(summary.unresolved+' 门课的成绩或学分待核')
 if(parsed.programDates[group]?.awardHold)issues.push('资格未确认，课程仅供复查')
 return {majors,work,hits,...(study.conditional?{conditional:study.conditional}:{}),total:credits(accepted),matched:credits(hits),issues,source:alignment?.url||'',examples:ref.terms.length,observed:ref.alignment?'职业方向':'专业示例'}
}

