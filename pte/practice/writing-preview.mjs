import {form,formatBands} from './model.mjs?v=30'

export function writingTarget(type){
 const bands=formatBands[type]
 if(!bands)return ''
 const [low,high]=bands[Math.floor(bands.length/2)]
 return 'Target: '+low+'–'+high+' words'
}
// A saved preview can be absent, incomplete, or based on a different
// tokenizer. Never infer a grade from its notes or replace the saved mark.
export function writingSummary(h){
 if(!Object.hasOwn(formatBands,h.type))return ''
 if(typeof h.answer==='string'&&h.answer.trim()){
  const {n,notes}=form(h.type,h.answer.trim())
  const prefix=h.estimate&&h.estimate.rubricRevision!==2?'按当前规则核对 · ':''
  const hint=notes.includes('全文只有零碎短句')?' · 极短句按本机规则预估':''
  return prefix+n+' 词 · '+(notes.join(' · ')||'字数在满分区间')+hint
 }
 return Number.isSafeInteger(h.format?.n)&&h.format.n>=0?'原记录 '+h.format.n+' 词':''
}
export function formatPreview(k,text){
 const {n,value,index,notes}=form(k,text)
 const bands=formatBands[k], [start,end,max]=bands[Math.floor(bands.length/2)]
 const min=bands[1][0],limit=bands.at(-2)[1]
 const hints=[]
 if(n<min)hints.push('距最低要求还差 '+(min-n)+' 词')
 if(n>limit)hints.push('至少删去 '+(n-limit)+' 词回到有效范围')
 if(n<start&&start!==min)hints.push('距满分区间还差 '+(start-n)+' 词')
 if(n>end&&end!==limit)hints.push('超出满分区间 '+(n-end)+' 词')
 if(k==='SWT')hints.push(notes.includes('请用一个完整句子')&&n?'检测到多个句段，请连接为一个完整句子':'仅写一个完整句子，提交后再检查句子结构')
 if(n)hints.push(...notes.filter(v=>!/^建议|^字数|^请用一个/.test(v)))
 if(notes.includes('全文只有零碎短句'))hints.push('极短句按本机规则预估，官方未公布固定词数')
 if(!value&&n)hints.push('按当前格式预估，整题计 0 分')
 if(value===max&&k!=='SWT')hints.unshift('字数在满分区间，仍需核对内容')
 return '<div class="spread"><strong>格式分预估　'+value+' / '+max+'</strong><span>字数满分区间 '+start+'–'+end+' 词</span></div>'+
 '<div class="formatBands" aria-label="仅按字数划分的区间">'+bands.map(([a,b,points],i)=>'<div'+(i===index?' class="here" aria-current="true"':'')+'><b>'+points+' 分</b><span>'+(b===Infinity?a+'+':a+'–'+b)+' 词</span></div>').join('')+'</div>'+
 '<div class="formatTip">'+(bands[index][2]!==value?'字数档对应 '+bands[index][2]+' 分，但其他格式要求未满足。':'')+hints.join('。')+'。</div>'
}
