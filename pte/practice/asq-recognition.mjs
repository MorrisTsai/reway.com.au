// ASQ, PTE Mat lesson 2 slides 50/52 and Pearson Score Guide p.24.
// Review only. Neither decoder supplies a bonus or a penalty. Retain the
// original machine result until the learner checks the recording.
import {asqListVerdict,requiresAsqList} from './asq-list.mjs?v=1'
const opposite=new Set(['dentist|doctor','river|water','no|yes','false|true'])
const tokens=s=>s.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'")
 .replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/(\d)\s*%/g,'$1 percent')
 .replace(/\bper cent\b/g,'percent').replace(/−/g,'-').replace(/(^|\s|-)\.(?=\d)/g,'$10.')
 .match(/-?\d+(?:\.\d+)?|[a-z]+(?:'[a-z]+)?/g)??[]
const clean=s=>s.filter(w=>!['the','a','an','um','uh','erm'].includes(w)).join(' ')
const small='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const numbers=new Map(small.map((w,i)=>[w,String(i)]))
for(const [i,t] of 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').entries()){
 for(let n=0;n<10;n++)numbers.set(t+(n?' '+small[n]:''),String((i+2)*10+n))
}
numbers.set('one thousand','1000')
const centuries=new Map('first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth twenty-first twenty-second'.split(' ').map((w,i)=>[w.replace('-',' '),String(i+1)]))
function numeral(s){
 if(/^-?\d+(?:\.\d+)?$/.test(s))return s
 if(numbers.has(s))return numbers.get(s)
 const m=s.match(/^([a-z]+) hundred(?: (?:and )?([a-z ]+))?$/)
 if(m&&/^[1-9]$/.test(numbers.get(m[1]))){
  const rest=m[2]?numbers.get(m[2]):'0'
  if(Number(rest)<100)return String(numbers.get(m[1])*100+Number(rest))
 }
 const decimal=s.match(/^([a-z ]+) point ([a-z ]+)$/)
 if(decimal&&numbers.has(decimal[1])){
  const digits=decimal[2].split(' ').map(w=>numbers.get(w))
  if(digits.every(d=>/^\d$/.test(d)))return numbers.get(decimal[1])+'.'+digits.join('')
 }
 return null
}
function quantity(text){
 // "Every two years" and "twice a year" have opposite time bases.
 text=text.replace(/^(?:once )?every (year|month|day|week)$/,'one time per $1')
  .replace(/^(?:once )?every /,'').replace(/^twice\b/,'two times').replace(/^once\b/,'one time')
  .replace(/ times? (?:per )?(year|month|day|week)$/,' per $1')
 const parts=text.match(/^(.+?)(?: (percent|days?|weeks?|months?|years?|century|times?|hours?|minutes?|seconds?|per (?:year|month|day|week)))?$/)
 if(!parts)return null
 if(parts[2]==='century')parts[1]=centuries.get(parts[1])??parts[1].replace(/^(\d+) (st|nd|rd|th)$/,'$1')
 parts[1]=numeral(parts[1])
 return parts[1]===null?null:parts
}
const negative=/^(?:not|no|never|it is not|it's not|it isn't) /
export function asqRecognitionConflict(h){
 const d=h.estimate
 if(h.type!=='ASQ'||!h.audio||h.skipped||d?.gate||d?.transcriptConfirmed===true||
    typeof d?.recognized!=='string'||!d.recognized.trim()||d.transcript!==d.recognized)return ''
 const {whisper,qwen}=d.asr||{}
 if(typeof whisper!=='string'||typeof qwen!=='string')return ''
 const a=tokens(whisper),b=tokens(qwen)
 if(!a.length||!b.length)return ''
 if(requiresAsqList(h.id)){
  const verdict=words=>asqListVerdict(h.id,words.filter(w=>!['um','uh','erm','the'].includes(w)&&
   (h.id==='ASQ-051045'||!['a','an'].includes(w))).join(' '))
  const left=verdict(a),right=verdict(b)
  if(left!==null&&right!==null&&left!==right)return '列举的项目'
 }
 const x=clean(a),y=clean(b)
 if(!x||!y||x===y)return ''
 if((negative.test(x)&&x.replace(negative,'')===y)||(negative.test(y)&&y.replace(negative,'')===x))return '肯定或否定'
 if(opposite.has([x,y].sort().join('|')))return '答案含义'
 const p=quantity(x),q=quantity(y)
 if(p&&q){
  if(Number(p[1])!==Number(q[1]))return '数字'
  const unit=w=>w?.replace(/s$/,'')||''
  if(unit(p[2])!==unit(q[2]))return '单位'
 }
 return ''
}
