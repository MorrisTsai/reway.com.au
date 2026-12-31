// A verified retelling contains supporting statements and contradictions.
// Its free-text comment is not an independent list of missing concepts.
// Keep concrete corrections, but never require a particular synonym.
const absence=/\b(?:omissions?|omits?|omitted|missing|leaves? out|left out|no mention of|fails? to (?:mention|include)|not (?:explicitly )?(?:mention(?:ed)?|include[ds]?|state[ds]?|say|said|cover(?:ed)?|use[ds]?))\b|(?:未|没有|没能|未能)(?:明确|直接|具体)?(?:提到|提及|讲到|说出|交代|使用|出现|说明|涵盖)|遗漏|漏掉|漏说|缺少|缺失/iu
const literal=/\b(?:verbatim|(?:exact|original|specific) (?:words?|phrasing|terms?)|(?:must|should|needs? to) (?:say|use|repeat) ['"“])|必须.{0,10}(?:原词|原话|原句|逐字)|(?:应|需|建议)(?:该|要)?(?:改用|换成|换用|替换为)|(?:同义|近义)(?:词|表达).{0,8}(?:错误|不算|无效)/iu
const overstated=/\b(?:fully (?:accurate|comprehensive)|all (?:the )?(?:key|main) (?:ideas|points)|complete and accurate)\b|内容(?:全面|完整)|要点齐全|完整覆盖|完全正确/u
const reassurance=/\b(?:no (?:significant |important |major )?(?:omissions?|missing (?:points?|details?))|nothing (?:was )?(?:omitted|missing)|no need to (?:use|repeat) (?:the )?(?:exact|original) words?)\b|(?:没有|并未|未见|无)(?:明显|重大)?(?:遗漏|缺失)|(?:无需|不必)(?:逐字|重复原词)/giu
const sourceCorrection=/\b(?:lecturer|speaker|lecture|source) (?:did |does |has )?not (?:mention|say|state)|(?:原文|讲者|讲座)(?:中|里)?(?:并)?(?:未|没有)(?:提及|提到|说)/iu

export function retellAdvice(band,comment,lecture){
 if(typeof comment!=='string'||!Number.isInteger(band)||band<0||band>6)return comment
 const claim=comment.toLowerCase().replace(/n['’]t\b/g,' not').replace(reassurance,'')
 if(sourceCorrection.test(claim)&&!literal.test(claim))return comment
 if(!absence.test(claim)&&!literal.test(claim)&&!(band<=2&&overstated.test(claim)))return comment
 if(!band)return '请回听并核对辨识稿，先确认复述的主题和讲座是否一致。'
 if(lecture?.incorrect?.length)return '请对照讲座核实复述中的说法，检查对象、事实及其关系。准确的同义表达可以保留。'
 if(band<=2)return '先用自己的话说出讲座主旨，再用一个具体事实说明它。'
 return '复听时核对主要观点与支持它的细节是否连贯。准确的同义表达可以保留。'
}

// Display only. Keep the recorded comment and score intact in both storage
// paths, including older retellings that only have traits.content.
export function displayEstimate(h){
 const d=h.estimate
 if(h.type!=='RL'||!d)return d
 const band=d.gate?0:d.lecture?.band??d.traits?.content
 const comment=retellAdvice(band,d.comment,d.lecture)
 const reason=retellAdvice(band,d.reason,d.lecture)
 return comment===d.comment&&reason===d.reason?d:{...d,comment,reason}
}
