import {words,readingSpelling} from './model.mjs?v=29'

// Older graders omitted onset diagnostics for the entire recording if a
// dictionary entry was missing. Only offer neutral playback for consecutive
// words in the original acoustic transcript, away from either gap neighbor.
function replayablePairs(raw,text){
 const valid=new Set()
 const tokens=text?.toLowerCase().replaceAll('’',"'").match(/[a-z]+(?:'[a-z]+)*/g)??[]
 const missing=new Set(raw.unaligned),positions=[]
 let j=0
 for(const [i,word] of tokens.entries()){
  if(missing.has(word)){
   if(raw.unaligned[j++]!==word)return new Set()
  }else{
   if(raw.words[positions.length]?.word!==word)return new Set()
   positions.push(i)
  }
 }
 if(j!==raw.unaligned.length||positions.length!==raw.words.length)return valid
 for(let i=1;i<positions.length;i++){
  const a=positions[i-1],b=positions[i]
  if(b===a+1&&!missing.has(tokens[a-1])&&!missing.has(tokens[b+1]))valid.add(i)
 }
 return valid
}

// Explain the aligned span only. No rating, prompt length or preferred position enters grading.
export function readingReview(prompt,estimate){
 const marks=estimate.alignment?.marks??[]
 const raw=estimate.delivery,w=raw?.words??[],asr=estimate.asr??{}
 const notes=[],clips=[]
 if(!Array.isArray(marks)||!Array.isArray(w)||
    marks.some(m=>!Array.isArray(m)||typeof m[1]!=='string')||
    w.some(x=>!x||typeof x.word!=='string'||x.start!=null&&!Number.isFinite(x.start)||x.end!=null&&!Number.isFinite(x.end))||
    raw?.unaligned!=null&&!Array.isArray(raw.unaligned))
  return {notes:['旧记录的逐词对齐资料不完整。请用原录音核对。'],clips,limited:true}
 if(!marks.length||!w.length)return {notes,clips}
 prompt=prompt||''
 const ref=marks.filter(([k])=>k!=='extra')
 const start=ref.findIndex(([k])=>k!=='unread')
 const end=ref.findLastIndex(([k])=>k!=='unread')
 const short=w.length<6||raw.seconds<2
 let limited=short
 let scope=short?'short':start>0||end<ref.length-1?'excerpt':'full'
 if(short)notes.push('可核对的语音很少，分数波动可能很大。请再读一个完整意思，核对发音和节奏。')
 const normalize=s=>estimate.alignment.readingSpelling?readingSpelling(s):s
 const tokens=s=>words(normalize(s).replaceAll('-',' '))
 const split=prompt&&typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('en',{granularity:'sentence'}).segment(prompt)].map(t=>tokens(t.segment)):[]
 if(start>=0&&split.flat().join(' ')===ref.map(m=>m[1]).join(' ')){
  let offset=0
  let contained=false
  for(const [index,part] of split.entries()){
   if(start>=offset&&end<offset+part.length&&(start>offset||end<offset+part.length-1))contained=true
   if(offset===start&&end===offset+part.length-1&&split.length>1){
    if(!short)scope='sentence'
    notes.push('辨识范围对应第 '+(index+1)+' 句。片段外的文字不扣练习分，句内仍需核对漏词和换词。')
   }
   offset+=part.length
  }
  limited=limited||contained
  if(contained&&!short)scope='partial'
  if(!short&&contained)notes.push('只对齐到一句中的一部分。未对齐的词可能没有读出，也可能是辨识遗漏。请先回听，分数只适用于已对齐的片段。')
 }
 const a=words(normalize(asr.whisper||'')),b=words(normalize(asr.qwen||''))
 if(asr.content&&asr.content!=='fusion'){
  limited=true
  notes.push('本次内容分只采用一份辨识稿，请先回听核对。')
 }
 if(a.length&&b.length){
  const counts=new Map()
  for(const t of a)counts.set(t,(counts.get(t)||0)+1)
  let common=0
  for(const t of b)if(counts.get(t)>0){common++;counts.set(t,counts.get(t)-1)}
  if(common/Math.max(a.length,b.length)<.7){
   limited=true
   notes.push('两份辨识稿用词差异较大，内容分可能不稳定。请回听原音后再判断是否漏读。')
  }
 }
 const fastRate=raw.wpm>=240||raw.articulation>=7
 if(raw.blindPace){
  limited=true
  notes.push('逐词对齐稿有 '+w.length+' 词，两份独立辨识稿都得到 '+raw.blindPace.count+' 词、'+raw.blindPace.syllables+' 个音节。流利度另按每分钟约 '+Math.round(60*raw.blindPace.count/raw.seconds)+' 词复核。辨识稿不一致，请回听确认。')
 }
 if(fastRate)notes.push('语速较快，请核对词尾和相邻单词是否清楚。语速本身不能证明吞音。')
 const missing=!!raw.unaligned?.length
 if(missing)limited=true
 const opening=estimate.restarts?.find(e=>e.index===0&&e.word===w[0].word)
 if(opening){
  limited=true
  notes.push('开头的 '+opening.word+' 有两次相似起音，可能重新起读。请回听第一词，提示本身不另扣分。')
  clips.push({start:Math.max(0,opening.start-.15),end:w[1]?.end??opening.end,gap:opening.seconds,restart:true,label:'核对句首重启 · '+opening.word})
 }
 const fallback=missing&&!estimate.restarts?.length&&!estimate.repeatedOnsets?.length
  ?replayablePairs(raw,estimate.originalRecognition||estimate.recognized):null
 if(!missing||fallback?.size||estimate.restarts?.length||estimate.repeatedOnsets?.length){
  for(let i=1;i<w.length;i++){
   const left=w[i-1],right=w[i],gap=right.start-left.end
   const restart=estimate.restarts?.find(e=>e.index===i&&e.word===right.word)
   if(restart){
    limited=true
    notes.push(right.word+' 附近有重复的声音，辨识稿可能漏记。请回听确认是否重新起读，流利度估分仍可能偏高。')
    clips.push({start:left.start,end:Math.max(right.end,restart.end??right.end),gap,restart:true,label:'疑似重新起读 · '+right.word})
    continue
   }
   if(estimate.repeatedOnsets?.some(e=>e.index===i&&e.word===right.word)){
    limited=true
    notes.push(right.word+' 附近有两次相似的起音，无法确定是否重新起读。请回听核对。')
    clips.push({start:left.start,end:right.end,gap:0,label:'核对起音 · '+right.word})
    continue
   }
   if(missing&&!fallback?.has(i))continue
   if(missing&&raw.echoes?.some(e=>e.index===i&&e.similarity>=.75&&e.delay>=.3&&e.delay<=.75)){
    clips.push({start:left.start,end:right.end,gap:0,label:'核对相似声音 · '+right.word})
    continue
   }
   if(estimate.interrupted?.some(e=>e.index===i)){
    notes.push(left.word+' 和 '+right.word+' 之间检测到辨识稿未记录的音节，可能是犹豫、重读或漏识。请回听确认。')
    clips.push({start:left.start,end:right.end,gap,restart:true,label:'核对额外音节 · '+left.word+' → '+right.word})
    continue
   }
   if(gap<.4||!Number.isFinite(gap))continue
   const j=ref.findIndex((m,n)=>n>=start&&n<end&&m[1]===left.word&&ref[n+1]?.[1]===right.word)
   const punctuated=j>=0&&new RegExp('\\b'+left.word.replace(/[^a-z]/gi,'')+'\\s*[,.;:!?]','i').test(prompt)
   if(punctuated)continue
   clips.push({start:left.start,end:right.end,gap,label:left.word+' → '+right.word+' · '+gap.toFixed(2)+' 秒'})
  }
 }
 if(clips.some(c=>!c.restart&&c.gap>0))notes.push('这些词之间有较长的对齐间隔，可能是停顿、重新起读或辨识遗漏。点按回听，间隔不等于静音。')
 // A 20 ms CTC step leaves very little timing detail at 1–1.5 frames
 // per phone. Replay surrounding words instead of claiming an omission.
 if(fastRate&&raw.confidence?.length&&
    raw.confidence.reduce((s,x)=>s+x,0)/raw.confidence.length<.8){
  const tight=x=>x.phones?.length>=4&&x.end>x.start&&(x.end-x.start)/x.phones.length<=.030001
  const fast=[]
  for(let i=0;i<w.length;i++){
   if(!tight(w[i]))continue
   const first=i
   while(i+1<w.length&&tight(w[i+1]))i++
   const around=w.slice(Math.max(0,first-1),i+2)
   const label=raw.unaligned?.length?'约 '+w[first].start.toFixed(2)+' 秒':around.map(t=>t.word).join(' ')
   fast.push({start:around[0].start,end:around.at(-1).end,gap:0,label:'核对快读 · '+label})
  }
  if(fast.length){
   limited=true
   notes.push('部分词的对齐时间很短，辨识也不稳定。回听位置仅供参考，不能据此确定你读错了哪些词。')
   clips.push(...fast)
  }
 }
 return {notes,scope,limited,clips:clips.sort((x,y)=>Number(!!y.restart)-Number(!!x.restart)||y.gap-x.gap).slice(0,3)}
}

export function readingScope(prompt,d){
 const {scope,limited}=readingReview(prompt,d)
 return {scope,limited}
}
