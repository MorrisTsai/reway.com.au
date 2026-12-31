import {sourceReviewReason} from './model.mjs?v=29'
// List responses omit the passage.
export function readingSource(q){
 const reason=sourceReviewReason(q.id)
 if(reason){
  const tag=' · 仅供核对（'+reason+'）'
  return {...q,state:'review',intact:false,title:q.title?.endsWith(tag)?q.title:(q.title||'')+tag}
 }
 if(!['FIB-D','FIB-W'].includes(q.type))return q
 if(q.id==='FIB-W-081105'&&q.prompt?.endsWith('It is a {} (')&&
    ['sources','facilitate'].every(word=>q.options?.includes(word))&&
    (!q.answer||q.answer.join('|')==='experience|definite')){
  const prompt=q.prompt.slice(0,-2)+" break from home. The individual's usual {} of support are no longer present to {} adjustment to the unfamiliar environment."
  return {...q,prompt,...(q.answer?{answer:[...q.answer,'sources','facilitate']}:{})}
 }
 if(q.id==='FIB-W-081140'&&q.prompt?.endsWith('in use. （'))q={...q,prompt:q.prompt.slice(0,-2)}
 if(!['FIB-D-071085','FIB-D-071096','FIB-W-081140'].includes(q.id)&&
    !/^\(\s*Only the gist\. Not the original text\.\)/i.test(q.prompt||''))return q
 return {...q,intact:false,title:(q.title||'').replace(/ · 回忆练习$/,'')+' · 回忆练习'}
}

export function readingHistoryNote(q,h){
 return q.id==='FIB-W-081105'&&q.answer?.length===4&&h.max===2
  ?'旧版题文在第 2 空后截断。这次记录保留原来的两空成绩，下方显示修复后的四空原题。':''
}

const reasons={
 'FIB-D-071038':['practiced','practised','本题选项和正文使用英式拼写 practised，答案栏写的是美式拼写 practiced。'],
 'FIB-W-081105':['facilitates','facilitate','这里的 to 引出目的，后接动词原形 facilitate。'],
 'FIB-D-071370':['draw','drawn','这里用过去分词修饰 graffiti，表示涂鸦是被画出来的。'],
 'FIB-D-071406':['has worked','had worked','动作发生在文中提到的过去时间之前，用过去完成时。'],
 'FIB-D-071420':['personnel','personal','personal observations 指个人观察，personnel 指人员。'],
 'FIB-D-071583':['passion','courage','结合表彰英勇行为的奖章，这里指勇气。']
}
export function readingNote(q){
 if(!['FIB-D','FIB-W'].includes(q.type)||!Array.isArray(q.answer))return ''
 const section=q.ref?.text?.replace(/\r/g,'').split(/\n答案[：:][ \t]*\n/)[1]
 if(!section)return ''
 if(q.id==='FIB-D-071031'&&q.answer.join('|')==='carried|travel|Outside|investigate|up'&&/\n6\.\ncarried\n/.test(section))
  return '原资料第 6 条重复了第 1 空的解析。正文和选项均只有五空，按五空计分。'
 if(q.id==='FIB-D-071007'&&q.answer.join('|')==='of|to|with|by|into'&&
    section.includes('第（4）空正确答案是into')&&section.includes('第（5）空正确答案是'))
  return '原资料第 4、5 空的选项与解析顺序颠倒，练习已按正文顺序调整。第 4 空 by applying 表示方式，第 5 空 trick the body into relaxing 表示使身体放松。'
 const rows=Array.from(section.matchAll(/(?:^|\n)(\d+)[.、．]?[ \t]*\n([^\n]+)/g))
 if(rows.length!==q.answer.length||!rows.every((m,i)=>Number(m[1])===i+1))return ''
 const notes=[]
 for(const [i,m] of rows.entries()){
  const key=q.answer[i],raw=m[2].trim()
  if(!/^[a-z -]+$/i.test(raw)||typeof key!=='string')continue
  // PDF columns wrap some options across several lines.
  let line=raw
  for(const part of section.slice(m.index+m[0].length).split('\n').slice(1,5)){
   if(!key.startsWith(line)||key===line)break
   line+=(line.endsWith('-')?'':' ')+part.trim()
  }
  if(line.toLowerCase()===key.toLowerCase())continue
  const [from,to,why]=reasons[q.id]||[]
  notes.push('第 '+(i+1)+' 空练习答案为「'+key+'」。'+(from===raw&&to===key?why:''))
 }
 return notes.length?'原资料答案栏与题文标记有出入，请结合正文和选项核对。'+notes.join(''):''
}
