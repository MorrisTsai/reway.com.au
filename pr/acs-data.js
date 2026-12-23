import {documentBreak} from './course-ledger.js'
export const dataFields={dsMajor:'数据科学主修',dsMinor:'数据科学辅修',itMajor:'信息技术（IT）主修',altMajor:'其他指定相邻学科主修',altMinor:'指定相邻学科辅修'}
export const postMajor=k=>['dsMajor','itMajor'].includes(k)
export function dataRequirement(degree,field){
 if(!Object.hasOwn(dataFields,field)||!['Bachelor','Diploma'].includes(degree))return null
 if(degree==='Diploma'&&!field.endsWith('Major'))return null
 const high=degree==='Bachelor'&&field.endsWith('Major')
 return {total:high?48:72,ten:field.startsWith('ds')?(high?24:60):null}
}
const labels={
 collect:['安全采集、存储与验证',/data (?:collection|ingestion|storage|validation)|collect(?:ed|ing)? data|数据采集|資料收集|数据验证|資料驗證/i],
 accuracy:['准确性及可靠性',/data (?:quality|integrity|accuracy|reliability)|数据质量|資料品質|准确性|準確性/i],
 trends:['统计推断与趋势',/trend analysis|statistical (?:analysis|inference)|统计分析|統計分析|趋势分析|趨勢分析/i],
 visual:['分析与可视化',/visuali[sz]ation|dashboards?|power bi|tableau|可视化|視覺化/i],
 report:['向决策者沟通分析结果',/present(?:ed|ing)? (?:findings|results|insights)|analyt(?:ical|ics) reports?|report(?:ed|ing)? findings|分析报告|分析報告|汇报结论|簡報/i],
 govern:['治理、伦理及合规',/data (?:governance|ethics|compliance)|数据治理|資料治理|数据伦理|資料倫理/i],
 code:['分析脚本及编程',/\b(?:python|sql|scripting|programming)\b|编程|程式設計/i],
 clean:['清理数据及处理异常',/data (?:cleansing|cleaning|preparation)|clean(?:ed|ing)? data|anomal(?:y|ies)|outliers?|清洗|异常值|異常值|資料清理/i],
 methods:['统计建模、编程与数据库',/statistical (?:models?|modelling|modeling)|regression|database|\b(?:python|sql)\b|统计建模|統計建模|数据库|資料庫/i],
 build:['机器学习框架及部署',/machine learning|(?:deployed|deploying) (?:ai|models?)|deep learning|机器学习|機器學習|模型部署/i],
 adjust:['模型应用、监控与调整',/model (?:monitoring|tuning|validation|evaluation)|(?:evaluated|adjusted|tuned) models?|模型评估|模型評估|模型调优|模型監控/i],
 strategy:['数据科学策略与创新',/data science (?:strategy|initiatives?|innovation)|数据科学战略|資料科學策略/i],
 insights:['分析洞察与决策',/decision.making|business insights?|decision support|决策支持|決策支援/i]
}
const duties={224114:['collect','accuracy','trends','visual','report','govern','code'],224115:['clean','methods','build','adjust','report','strategy'],224999:['methods','clean','insights','adjust','strategy']}
const subject=/^(?:major(?:\s+in\b)?|minor(?:\s+in\b)?|主修|辅修|輔修)\s*[:：-]?\s*(.+)$/i
function subjectKey(line){
 const m=line.match(subject)
 if(!m)return
 const name=m[1].trim()
 const minor=/^(minor|辅修|輔修)/i.test(line)
 if(/^(data science|数据科学|資料科學|數據科學)$/i.test(name))return minor?'dsMinor':'dsMajor'
 if(/^(information technology|IT|資訊科技|信息技术)$/i.test(name))return minor?'altMinor':'itMajor'
 if(/^(?:computer science|ICT|mathematics|math|statistics|engineering|计算机科学|電腦科學|數學|数学|统计学|統計學|工程)$/i.test(name))return minor?'altMinor':'altMajor'
}
export function dataEvidence(code,parsed,education,choice){
 if(!Object.hasOwn(duties,code))return null
 const lines=parsed.study
 const programs=[...new Set(education.rows.map(r=>String(r.program)))]
 const chosen=choice?String(choice):programs.length===1?programs[0]:''
 const hits=[]
 let start=0
 for(let i=0;i<=lines.length;i++){
  if(i<lines.length&&lines[i]!==documentBreak)continue
  const groups=new Set(education.rows.filter(r=>r.source[0]>start&&r.source[0]<=i).map(r=>String(r.program)))
  const same=groups.size===1&&groups.has(chosen)||!programs.length&&!lines.includes(documentBreak)
  for(let k=start;k<i;k++){
   const key=subjectKey(lines[k])||''
   if(subject.test(lines[k]))hits.push({line:k+1,key,same})
  }
  start=i+1
 }
 const declarations=hits.filter(h=>h.same)
 const selected=education.summaries.find(s=>String(s.program)===chosen)
 const creditIssues=selected?.review?.issues||(!selected&&parsed.edu.partial?['原文标记为不完整成绩单']:[])
 const ds=declarations.length===1&&!creditIssues.length?declarations[0].key:''
 const courses=education.rows.filter(r=>String(r.program)===chosen&&r.status==='passed'&&r.credit&&!['conflict','no'].includes(r.related))
 const match=(text,pattern)=>!/(?:\b(?:not|never|without|no|excluded?|excludes)\b|不涉及|未参与|未參與|没有|沒有)/i.test(text)&&pattern.test(text)
 const tasks=duties[code].map(k=>{
  const [label,re]=labels[k]
  return {key:k,label,courses:courses.filter(r=>match(r.title+' '+(r.usedOutline?r.outline.content:''),re)).map(r=>r.code),work:parsed.duties.flatMap((line,i)=>match(line,re)?[i+1]:[])}
 })
 return {code,hits,ds,tasks,chosen,...(creditIssues.length?{creditIssues}:{})}
}
export function dataView(parent,r,{section,make}){
 const box=section(parent,'ACS 数据方向 · '+r.code+' 职责与课程线索',true)
 make(box,'small','仅标示课程和工作原文位置。未按命中项数计分，未命中不代表缺少能力。须核实实际工作和大纲。')
 for(const h of r.hits)make(box,'p','学历原文第 '+h.line+' 段 · '+(dataFields[h.key]||'其他学科，待核实')+(h.same?'':' · 未归入所选学历'))
 if(!r.ds)make(box,'p','未定位唯一明确的主修或辅修声明，请按学历文件选择。')
 for(const t of r.tasks)make(box,'p',t.label+' · 课程 '+(t.courses.join('、')||'待核')+' · 工作段落 '+(t.work.join('、')||'待核'))
}
