// Select a continuous span of the original answer. Never splice together
// fragments or clip a qualification just to keep a quotation short.
const qualification=/\b(?:not|no|never|neither|nor|without|only|unless|if|provided|providing|assuming|except|before|after|until|while|whereas|although|though|despite|however|but|yet|instead|rather|otherwise|because|since|therefore|thus|hence|consequently|as a result|as long as|so that|due to|depends? on|led to|caus(?:es?|ed|ing))\b|n['’]t\b/i
const continuation=/^(?:this|that|these|those|it|they|such|but|however|yet|instead|otherwise|therefore|thus|hence|consequently|as a result)\b/i
const complete=/[.!?。]["'’”)]*$/
const short=s=>s.length<=640&&s.split(/\s+/).length<=75
export function writingExcerpt(answer,sentences){
 const text=String(answer??'').trim()
 if(!text||!complete.test(text)||!sentences.length)return ''
 const offsets=[]
 let cursor=0
 for(const sentence of sentences){
  const start=text.indexOf(sentence,cursor)
  // The sentence counter normalises Unicode. Fall back to the entire
  // verbatim response if normalisation or quotation marks moved a boundary.
  if(start<0||text.slice(cursor,start).trim()||!complete.test(sentence))return short(text)?text:''
  cursor=start+sentence.length
  offsets.push([start,cursor])
 }
 if(text.slice(cursor).trim())return short(text)?text:''
 const cues=sentences.flatMap((s,i)=>qualification.test(s)?[i]:[])
 let first=cues[0]??0,last=cues.at(-1)??first
 // Include the statement being qualified and any immediately dependent
 // conclusion. If that is too long, point to the full answer instead.
 if(first>0)first--
 while(first>0&&continuation.test(sentences[first]))first--
 while(last+1<sentences.length&&continuation.test(sentences[last+1]))last++
 const excerpt=text.slice(offsets[first][0],offsets[last][1])
 return short(excerpt)?excerpt:''
}
