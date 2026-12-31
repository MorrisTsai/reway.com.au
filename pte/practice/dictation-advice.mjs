// Read the recorded word matches. Never re-score, infer a transcript from
// word order, or display learner text in the aggregate recommendations.
const cues={
 apostrophe:['撇号','对照原句检查所有格和缩写。注意单数所有格与复数所有格的撇号位置。'],
 compound:['复合词','核对分写、合写和连字符。先辨别这个词组在句中是修饰语还是时间等成分。'],
 capital:['首字母大小写','核对原句中的专名、星期和代词 I，普通句首大小写不用单独练。'],
 ending:['词尾','回听词尾，结合主语、时态和数量检查 -s、-ed 等变化。'],
 repeat:['重复词','同一个词出现多次时，按意群逐次核对。写对一次只覆盖一次。'],
 article:['冠词','回听名词前的弱读音，检查是否缺少 a、an 或 the。'],
 preposition:['介词','把介词和它前后的词作为一组回听，再完整默写这一组。']
}
// Reserve one response occurrence for each case mismatch before looking
// for weaker evidence such as an inflection or a split compound.
function evidence(h){
 if(h.type!=='WFD'||h.rule!=='wfd-count-v3'||h.score>=h.max||h.skipped||h.textOnly||h.error||h.sourceChanged||
    !Array.isArray(h.marks)||!Number.isInteger(h.score)||!Number.isInteger(h.max))return
 const words={ok:[],miss:[],extra:[]}
 for(const mark of h.marks){
  if(!Array.isArray(mark)||!['ok','miss','extra'].includes(mark[0])||typeof mark[1]!=='string'||!mark[1].trim())return
  words[mark[0]].push(mark[1])
 }
 if(words.ok.length!==h.score||words.ok.length+words.miss.length!==h.max)return
 const seen=new Set(words.ok.map(w=>w.toLowerCase())),lost=[],issues=new Set()
 const extra=words.extra.sort()
 for(const word of words.miss){
  const w=word.toLowerCase()
  const i=/^\p{Lu}/u.test(word)?extra.findIndex(x=>/^\p{Ll}/u.test(x)&&x.toLowerCase()===w):-1
  if(i<0){lost.push(w);continue}
  extra.splice(i,1)
  issues.add('capital')
  seen.add(w)
 }
 return {lost:lost.sort(),extra:extra.map(w=>w.toLowerCase()),seen,issues}
}
export function onlyCapitalLoss(h){
 const e=evidence(h)
 return !!e&&e.issues.has('capital')&&!e.lost.length
}
// Match all parts or none. A single "go" cannot account for "go-go".
function take(pool,parts){
 const rest=pool.slice()
 for(const word of parts){
  const index=rest.indexOf(word)
  if(index<0)return false
  rest.splice(index,1)
 }
 pool.splice(0,pool.length,...rest)
 return true
}
function compoundParts(word){
 if(word.includes('-'))return [word.split('-'),[word.replaceAll('-','')]]
 if(word==='everyday')return [['every','day']]
 if(word==='maybe')return [['may','be']]
 return []
}
export function dictationCues(h){
 const e=evidence(h)
 if(!e)return []
 const {lost,extra,seen,issues}=e
 function compounds(from,to){
  for(const word of from.slice()){
   if(!compoundParts(word).some(parts=>take(to,parts)))continue
   take(from,[word])
   issues.add('compound')
  }
 }
 compounds(lost,extra)
 compounds(extra,lost)
 function variants(key,matches){
  for(const w of lost.slice()){
   const i=extra.findIndex(x=>matches(w,x))
   if(i<0)continue
   extra.splice(i,1)
   take(lost,[w])
   seen.add(w)
   issues.add(key)
  }
 }
 variants('apostrophe',(w,x)=>w!==x&&w.replaceAll("'",'')===x.replaceAll("'",''))
 const suffix=(stem,word)=>/^[a-z]{3,}$/.test(stem)&&
  (word===stem+'ed'||word===stem+'s'&&!stem.endsWith('s')&&word!=='news')
 variants('ending',(w,x)=>suffix(w,x)||suffix(x,w))
 for(const w of lost){
  if(seen.has(w))issues.add('repeat')
  if(/^(a|an|the)$/.test(w))issues.add('article')
  if(/^(at|by|for|from|in|into|of|on|to|with|without)$/.test(w))issues.add('preposition')
 }
 return Object.keys(cues).filter(k=>issues.has(k)).map(key=>({key,label:cues[key][0],tip:cues[key][1]}))
}
