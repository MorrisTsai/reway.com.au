// PTE Mat 6, slides 35–55. Use the saved result and the solved passage
// only for review. A teaching cue never awards or removes credit.
const verbGroups=[
 ['am','is','are','was','were','be','being','been'],
 ['do','does','did','doing','done'],['have','has','had','having']
]
function related(a,b){
 if(!/^[a-z]+$/.test(a)||!/^[a-z]+$/.test(b)||a===b)return false
 if(verbGroups.some(g=>g.includes(a)&&g.includes(b)))return true
 const forms=w=>[w+'s',w+'es',w+(w.endsWith('e')?'d':'ed'),w.replace(/e$/,'')+'ing']
 return Math.min(a.length,b.length)>=4&&(forms(a).includes(b)||forms(b).includes(a))
}
const places=ids=>ids.map(i=>i+1).join('、')
const reasonsByType={
 'FIB-D':['empty','wrong'],
 'FIB-W':['empty','wrong','reused','unavailable','misplaced'],
 'FIB-L':['empty','case','multiple','spelling']
}
// Historical reason strings are annotations, not a second answer key.
export function gapReason(h,i){
 const reason=h.reasons?.[i],picked=h.answer?.[i]
 if(h.checks?.[i]===true)return h.type==='FIB-L'&&reason==='variant'?'variant':'correct'
 if(h.checks?.[i]!==false||!Array.isArray(h.reasons)||!reasonsByType[h.type]?.includes(reason))return ''
 if(typeof picked==='string'&&(reason==='empty')!==!picked.trim())return ''
 return reason
}
export function gapAdvice(q,h,i,parts){
 if(h.checks?.[i]!==false||!Array.isArray(h.answer)||typeof q.answer?.[i]!=='string')return ''
 const picked=h.answer[i],expected=q.answer[i]
 if(typeof picked!=='string')return ''
 const reason=gapReason(h,i)
 if(q.type==='FIB-W'&&reason==='reused'){
  const earlier=h.answer.slice(0,i).flatMap((word,j)=>word===picked?[j]:[])
  if(!earlier.length)return ''
  const free=earlier.filter(j=>!h.checks[j])
  return '这种词卡已用完。'+(free.length?'先核对第 '+places(free)+' 空，再重新分配。':'已放对的词卡请保留，当前空另选。')
 }
 if(picked===expected)return ''
 if(q.type==='FIB-W'){
  if(reason==='unavailable')return '当前词库没有这张卡，请核对原题版本。'
  if(reason==='misplaced'&&picked){
   const matches=q.answer.flatMap((s,j)=>s===picked&&j<h.checks.length?[j]:[])
   const targets=matches.filter(j=>h.checks[j]===false)
   if(targets.length===1){
    const j=targets[0]
    return h.answer[j]===expected&&gapReason(h,j)==='misplaced'?
     '第 '+places([i,j])+' 空的词卡正好放反了。交换后通读两处。':
     '这张词卡对应第 '+places(targets)+' 空。对照两处前后的搭配。'
   }
   if(matches.length&&!targets.length&&matches.every(j=>h.answer[j]===picked))
    return '第 '+places(matches)+' 空的同名词卡已放对，请保留。当前空另选。'
  }
  if(/\s/.test(expected))return '这里的词组是一张完整词卡，连同前后词一起读。'
 }
 if(q.type==='FIB-D'&&picked&&related(expected.toLowerCase(),picked.toLowerCase()))
  return '先比较两个选项的词形，再核对主语、单复数、时态和主被动。'
 const left=(parts[i]||'').trim(),right=(parts[i+1]||'').trim()
 if(/\b(?:such as|including|for example)[,:]?$/i.test(left)||/^(?:such as|including|for example)\b/i.test(right))
  return '用列举的例子反查上位概念，确认选词与例子属于同一类。'
 if(/\b(?:and|or)$/i.test(left)||/^(?:and|or)\b/i.test(right))
  return '对照并列词两侧的结构，检查词性和意思是否匹配。'
 if(/^[:(—–]/.test(right))return '先读标点后的补充说明，再回到空格核对词义。'
 if(!picked)return '先看空格左右的词，判断需要的词性，再比较可用选项。'
 return ''
}
