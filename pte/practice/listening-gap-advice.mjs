import {gapReason} from './reading-gap-advice.mjs?v=2'

// PTE Mat lesson 4 slide 42. Read-only cues for listening practice.
// A spelling difference can suggest what to listen for, not the cause.
const normalize=s=>s.normalize('NFKC').trim().replace(/[’‘]/g,"'").replace(/[‐‑]/g,'-')
export function listeningAdvice(q,h,i,parts){
 if(q.type!=='FIB-L'||h.type!==q.type||h.error||h.skipped||h.sourceChanged||
    q.id!==h.id||!Array.isArray(q.answer)||!Array.isArray(h.answer)||!Array.isArray(h.checks)||
    q.answer.length!==h.checks.length||h.answer.length!==h.checks.length||parts.length!==q.answer.length+1||
    typeof h.answer[i]!=='string'||typeof q.answer[i]!=='string')return ''
 const typed=normalize(h.answer[i]),target=normalize(q.answer[i])
 const a=typed.toLowerCase(),b=target.toLowerCase(),why=gapReason(h,i)
 if(!why||!b)return ''
 if(why==='correct'||why==='variant'){
  if(a===b&&typed!==target&&/[A-Z]/.test(target))return '已得分。复习时对照原文的大小写。'
  return ''
 }
 if(why==='empty'){
  const prev=i>0&&!parts[i].trim(),next=i+1<q.answer.length&&!parts[i+1].trim()
  if(prev||next)return '这里有连续空格。听前先数空格，漏听时跳到下一格，避免后面的词错位。'
  return '听前先看空格前一个词，听到它时跟上后面的目标词。'
 }
 if(why==='case'&&a===b)return '拼写字母相同。对照原文，检查专名或日期的首字母。'
 if(why==='multiple'&&/\s/.test(a))return '用左右已经印出的词定位，只保留空格里缺少的一个词。'
 if(why!=='spelling'||!a||a===b)return ''
 if(q.answer.some((v,j)=>j!==i&&typeof v==='string'&&normalize(v).toLowerCase()===a))
  return '这个词出现在其他空格的答案里。重听两处前面的词，检查是否错位。'
 if(a.replaceAll('-','')===b.replaceAll('-',''))return '对照原文，检查合成词里的连字符。'
 if(a.replaceAll("'","")===b.replaceAll("'",""))return '检查撇号，区分缩写和所有格。'
 const [short,long]=a.length<b.length?[a,b]:[b,a]
 if(short.length<3)return ''
 if([short+'s',short+'es',short.replace(/y$/,'ies')].includes(long))
  return '再听词尾，结合句子核对名词单复数或动词第三人称单数。'
 if([short+'ed',short+'ing',short.replace(/e$/,'ing'),short.replace(/e$/,'ed'),short.replace(/y$/,'ied')].includes(long))
  return '再听动词词尾，结合前后文检查时态和分词形式。'
 if([short+'ly',short.replace(/y$/,'ily')].includes(long))
  return '再听末尾有没有 -ly，检查这里需要形容词还是副词。'
 return ''
}
