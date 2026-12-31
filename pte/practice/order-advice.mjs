// PTE Mat lecture 6, slides 11–27. Only the grader awards pairs.
// Group reference links for review without assuming card IDs are ordered.
const advice={
 reversed:['衔接方向','先把这一对换个方向读，核对指代对象和前后逻辑。'],
 separated:['相邻段落','顺序正确但中间隔了其他段。先连成一组，再整组移动。'],
 absent:['未放入的段落','先放入剩余段落，再检查每个新接点。']
}
export function orderCues(h){
 if(h.type!=='RO'||h.skipped||!Array.isArray(h.answer)||!Array.isArray(h.missingPairs)||
    !Array.isArray(h.pairs)||h.pairs.some(x=>typeof x!=='boolean')||h.pairs.length!==Math.max(0,h.answer.length-1)||
    h.pairs.filter(Boolean).length!==h.score||h.missingPairs.length!==h.max-h.score)return []
 const index=new Map(h.answer.map((id,i)=>[id,i]))
 const valid=id=>Number.isInteger(id)&&id>=0&&id<=h.max
 if(index.size!==h.answer.length||!h.answer.every(valid))return []
 // A stale sync can preserve all counts while duplicating a missing
 // pair. Only teach from links that could form a single reference order.
 const groups=new Map(),next=new Map(),previous=new Set()
 const connect=(a,b)=>{
  if(next.has(a)||previous.has(b))return false
  next.set(a,b)
  previous.add(b)
  return true
 }
 for(const [i,ok] of h.pairs.entries())if(ok&&!connect(h.answer[i],h.answer[i+1]))return []
 for(const pair of h.missingPairs){
  if(!Array.isArray(pair)||pair.length!==2||!pair.every(valid)||pair[0]===pair[1])return []
  if(!connect(...pair))return []
  const [a,b]=pair.map(id=>index.get(id))
  if(a!=null&&b===a+1)return []
  const key=a==null||b==null?'absent':b<a?'reversed':'separated'
  if(!groups.has(key))groups.set(key,{key,label:advice[key][0],tip:advice[key][1],links:[]})
  groups.get(key).links.push(pair)
 }
 let current=[...next.keys()].find(id=>!previous.has(id))
 for(let i=0;i<h.max;i++){
  if(!next.has(current))return []
  current=next.get(current)
 }
 return [...groups.values()]
}
export function linkHint(next){
 const start=String(next??'').trim().replace(/^["“‘(]+/,'')
 if(/^(?:however|but|by contrast|in contrast|nevertheless|yet|on the other hand)\b/i.test(start))
  return '找出后段转折或对比的对象，回看前段提出了什么观点。'
 if(/^(?:this|these|that|those|they|he|she|it|such|their|its|his|her)\b/i.test(start))
  return '后段开头可能有指代。用前段的具体对象替换它，检查意思是否连贯。'
 if(/^(?:therefore|as a result|consequently|thus|hence|because)\b/i.test(start))
  return '分清哪一段给出原因、哪一段说明结果，核对连接词的方向。'
 if(/^(?:then|later|afterwards|subsequently|finally|next|secondly|meanwhile)\b/i.test(start))
  return '对照两段的时间或步骤，检查前一件事是否已经交代。'
 return '先说出两段共同讨论的对象，再找后段接续的具体信息。'
}
