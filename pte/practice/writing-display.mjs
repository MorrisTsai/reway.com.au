import {traitLimits,writingSentences} from './model.mjs?v=30'
import {writingExcerpt} from './writing-excerpt.mjs?v=1'
import {revisionDisplay} from './writing-revision.mjs?v=7'

// A rewrite of an off-topic answer can combine two unrelated subjects. Keep
// only small, quoted local edits for review. This never assigns points.
const restart={
 WE:'先回到题目，逐一确认文章的观点和理由是否回答了所问的问题。',
 SST:'先回听录音，核对讲座的主旨、事实和结论，再重新概括。',
 SWT:'先重读原文，核对主旨、事实和结论，再合成一个完整的句子。'
}
const normalize=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
function strength(type,answer,d){
 const result=type==='WE'?'内容、结构与论证、表达范围均达到本次练习量表上限。':'摘要内容、格式、语法和词汇均达到本次练习量表上限。'
 const given=String(answer??'').trim()
 const evidence=type==='WE'&&d.rangeEvidence?.quote
 // The WE range card already prints this verified excerpt separately.
 if(!given||evidence&&given.includes(evidence))return result
 const excerpt=writingExcerpt(given,writingSentences(given))
 return excerpt?result+'作答原文摘录「'+excerpt+'」':result+'请对照完整作答。'
}
function localEdit(text,line){
 const edit=normalize(line).match(/^([a-z][a-z' -]*)\s*(?:→|->)\s*([a-z][a-z' -]*)$/)
 if(!edit)return false
 const before=edit[1].trim(),after=edit[2].trim()
 if(!(' '+text+' ').includes(' '+before+' ')||before===after)return false
 // Remove shared context so that “the samples is → the samples are”
 // is treated the same way as “is → are”.
 const a=before.split(' '),b=after.split(' ')
 if(a.length!==b.length)return false
 const changed=a.flatMap((x,i)=>x===b[i]?[]:[i])
 if(changed.length!==1)return false
 const i=changed[0],x=a[i],y=b[i]
 for(const forms of [['is','am','are'],['was','were'],['has','have'],['do','does'],['a','an']]){
  if(forms.includes(x)&&forms.includes(y))return true
 }
 if(Math.max(x.length,y.length)<5)return false
 let left=0,right=0
 while(x[left]&&x[left]===y[left])left++
 while(right<Math.min(x.length,y.length)-left&&x.at(-1-right)===y.at(-1-right))right++
 const from=x.slice(left,x.length-right),to=y.slice(left,y.length-right)
 return Math.max(from.length,to.length)===1||from.length===2&&to===from[1]+from[0]
}
export function writingDisplay(h,d){
 if(!d||!Object.hasOwn(restart,h.type)||d.needsRubricReview)return d
 const limits=traitLimits[h.type]
 const full=!d.gate&&Object.entries(limits).every(([k,m])=>d.traits?.[k]===m)
 if(full)return {...d,comment:strength(h.type,h.answer,d),revision:undefined,languageAdvice:''}
 const form=d.traits?.form??h.format?.value
 if(!d.gate||d.traits?.content!==0||!(form>0)){
  const sentences=d.revision?writingSentences(String(h.answer??'')):[]
  return revisionDisplay(h,d,sentences)
 }
 const text=normalize(String(h.answer??'')).replace(/[^a-z' -]+/g,' ').replace(/\s+/g,' ')
 const languageAdvice=String(d.languageAdvice||'').split(/[;；\n]/).filter(line=>localEdit(text,line)).join('；')
 return {...d,languageAdvice,revision:undefined,restart:restart[h.type]}
}
