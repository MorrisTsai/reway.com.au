// Topic cues identify possible evidence only. "full" is the 2.1 column and
// "threshold" the 2.2 column. A common topic still needs separate scope checks.
const items=[
 ['foundation','解剖、生理、病理及临床基础',/anatomy|physiology|pathology|biomedical|解剖|生理|病理|生物医|生物醫/i],
 ['ethics','安全、伦理及法律责任',/ethic|jurisprudence|legal practice|professional law|伦理|倫理|法规|法規|法学|法學/i],
 ['comms','专业沟通',/communicat|沟通|溝通/i],
 ['person','以患者为中心的照护',/person.centred|patient.cent(?:ered|red)|患者为中心|患者為中心/i],
 ['evidence','循证评估与治疗',/evidence.based|research evidence|循证|實證|循證/i],
 ['team','跨专业协作',/interprofessional|multidisciplinary|collaborat|协作|協作|跨专业|跨專業/i],
 ['culture','文化多样性及环境、社会健康因素',/cultural|social determinants|environmental health|文化|社会因素|社會因素|环境健康|環境健康/i],
 ['safety','安全、感染控制、风险与质量管理',/infection|risk management|quality assurance|safe practice|感染|风险管理|風險管理|安全执业|安全執業|质量管理|品質管理/i],
 ['theory','中医理论与临床应用',/chinese medicine|traditional chinese|\btcm\b|中医|中醫/i],
 ['women','妇产科',/gyn[a]?ecolog|obstetric|妇科|婦科|妇产|婦產/i],
 ['internal','内科',/internal medicine|内科|內科/i],
 ['trauma','肌骨、创伤及外科',/musculoskeletal|trauma|surgery|surgical|肌骨|创伤|創傷|骨伤|骨傷|外科/i],
 ['child','儿科',/pa?ediatrics?|儿科|兒科/i],
 ['skin','皮肤科',/dermatolog|皮肤|皮膚/i],
 ['diagnosis','患者评估与诊断',/assessment|diagnos|诊断|診斷|辨证|辨證/i],
 ['tests','检验判读及重大、意外病理识别',/medical tests|pathology|red flags|laboratory|检验|檢驗|病理|危险征|危險徵/i],
 ['needle','针灸及辅助技术的规划和安全操作',/acupuncture|needling|moxibustion|针灸|針灸|针刺|針刺|艾灸/i],
 ['monitor','监测疗效、调整治疗及应急处置',/monitoring|emergency|response to treatment|急救|急症|疗效|療效/i],
 ['pharm','药理学',/pharmacolog|药理|藥理/i],
 ['tox','毒理与中西药相互作用',/toxicolog|drug interactions?|herb.drug|毒理|药物相互作用|藥物交互作用/i],
 ['rx','中药处方及应用',/prescri|herbal formula|处方|處方|方剂|方劑/i],
 ['herbs','中药治疗方案与实施',/herbal (medicine|therap)|phytotherap|中药|中藥/i],
 ['dispense','合法安全制备及调剂',/dispensing|herbal preparation|调剂|調劑|炮制|炮製/i],
 ['instructions','用药说明与指导',/counselling|administration of|patient instruction|用药指导|用藥指導|服法/i],
 ['contra','禁忌、不良事件及异常情况',/contraindication|adverse (reaction|event)|禁忌|不良反应|不良反應/i],
 ['interpret','处方解读、合法性及适宜性',/prescription (interpretation|review)|处方审核|處方審核|审方|審方/i],
 ['ortho','骨科',/orthopa?edic|骨科/i],
 ['mechanics','生物力学',/biomechanic|生物力学|生物力學/i],
 ['limb','下肢循证评估、诊断及治疗',/lower limb|lower extremity|foot and ankle|podiatr|下肢|足踝|足病/i],
 ['wound','伤口处理及高风险患者管理',/wound|high.risk foot|diabetic foot|伤口|傷口|糖尿病足/i],
 ['infection','感染控制',/infection control|infection prevention|感染控制|感染预防|感染預防/i],
 ['safeFoot','足病安全照护',/safe podiatry|patient safety|患者安全|病人安全/i],
 ['devices','治疗用药品及医疗器械',/medical device|pharmaceutical|orthoses|医疗器械|醫療器械|矫形器|矯形器/i],
 ['autonomy','自主判断和优质专业照护',/clinical judgement|clinical reasoning|professional judgement|临床推理|臨床推理|专业判断|專業判斷/i]
]
export const areas={acu:'针灸',herbal:'中药执业',dispense:'中药调剂'}
export const combinations={...areas,'acu+herbal':'针灸与中药执业','acu+dispense':'针灸与调剂','herbal+dispense':'中药执业与调剂','acu+herbal+dispense':'全部三个分区'}
const keys={
 pod:['foundation pharm ortho mechanics skin limb wound infection safeFoot devices','comms person ethics autonomy'],
 common:['foundation theory women internal trauma child skin ethics comms','autonomy person evidence team culture safety'],
 acu:['diagnosis needle','tests monitor'],
 herbal:['diagnosis herbs rx dispense','pharm tox tests instructions monitor contra'],
 dispense:['interpret dispense','pharm tox contra rx instructions']
}
export function topicScope(pod,divs){
 const result=new Map()
 for(const d of pod?['pod']:['common',...divs.filter(k=>Object.hasOwn(areas,k))]){
  for(const [i,list] of keys[d].entries())for(const id of list.split(' ')){
   if(!result.has(id))result.set(id,{id,label:items.find(([key])=>key===id)[1],threshold:false,areas:[]})
   const row=result.get(id)
   if(i===0)row.threshold=true
   row.areas.push(areas[d]||'通用')
  }
 }
 return [...result.values()]
}
export function cues(topics,study){
 return topics.map(t=>{
  const pattern=items.find(([id])=>id===t.id)[2]
  const lines=[]
  study.forEach((s,i)=>{
   if(!/failed|\bfail\b|\bwithdrawn\b|\bprerequisite\b|\bnot (?:completed|passed)\b|未通过|未通過|不及格|先修|退選|退选/i.test(s)&&pattern.test(s))lines.push(i+1)
  })
  return {...t,lines}
 })
}
