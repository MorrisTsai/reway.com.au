import {requiresAsqList} from './asq-list.mjs?v=1'
import {listResult,recordedShort,staleList} from './asq-response.mjs?v=2'
export {staleList,recordedShort}

export function guardTypedList(h){
 return staleList(h)&&!recordedShort(h)&&!h.estimate.needsRubricReview?
  {...h.estimate,needsRubricReview:true}:h.estimate
}
export function shortDisplay(q,h,d){
 if(!d||h.type!=='ASQ')return d
 // Older results could contain advice about a delivery trait, or invent
 // an extra list item. Keep the stored record intact for comparison.
 const shown={...d,languageAdvice:'',prediction:undefined,alignment:undefined,
  review:d.review&&{...d.review,check:undefined,quote:undefined}}
 if(staleList(h))shown.needsRubricReview=true
 const n=listResult(h,d)
 if(n!==null&&requiresAsqList(q?.id)&&q.id===h.id){
  const key=q.answer?.[0]?.replace(/^\s*-\s*/,'').trim()
  shown.comment=n?'已答全，列举顺序不影响本题。':
   '请逐项核对是否有遗漏或多答。'+(key?'本题要求答全 '+key+'。':'')
 }else if(!d.gate&&!d.review?.uncertain&&typeof d.comment==='string'&&
  /发音|發音|口音|停顿|停頓|语速|語速|流利|字数|字數|单词数|單詞數|拼写|拼寫|\b(?:pronunciation|fluency|word count|spelling|accent|pace|pauses?)\b/i.test(d.comment)){
  shown.comment=d.traits?.content===1?'回答的意思与题意相符。':'请核对答案的意思是否符合题意。'
 }
 return shown
}
