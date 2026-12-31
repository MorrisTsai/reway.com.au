// Only an unambiguous answer to a question asking for an entire set.
// Co-ordinated items are not independent guesses (PTE Mat 2, pp. 50/52).
// Negation, corrections and unfamiliar paraphrases require interpretation.
const lists=new Map([
 ['ASQ-051045',{required:['i','o','u'],intro:/^(?:(?:the )?(?:other |remaining )?(?:three |3 )?(?:vowels?|letters?|vowel letters?) (?:are|is) )/,
  forms:{i:'i eye',o:'o oh owe',u:'u you',a:'a ay',e:'e ee'}}],
 ['ASQ-051526',{required:['tue','thu'],intro:/^(?:(?:the )?(?:two |2 )?(?:days?|weekdays?) (?:are|is) )/,
  forms:{mon:'mon monday mondays',tue:'tue tues tuesday tuesdays',wed:'wed wednesday wednesdays',
   thu:'thu thur thurs thursday thursdays',fri:'fri friday fridays',sat:'sat saturday saturdays',sun:'sun sunday sundays'}}],
 ['ASQ-051416',{required:['male','female'],intro:/^(?:(?:the )?(?:two |2 )?(?:options?|choices?|genders?) (?:are|is) )/,
  forms:{male:'m male males man men',female:'f female females woman women'}}]
])
export const requiresAsqList=id=>lists.has(id)
export function asqListVerdict(id,text){
 const spec=lists.get(id)
 if(!spec||typeof text!=='string')return null
 let line=text.normalize('NFKC').trim().toLowerCase()
  .replace(/[.,:;、，。!?/&+\s]+/gu,' ').trim()
  .replace(/^(?:i think |i believe |my answer is |the answer is |they are |these are |those are |it is )/,'')
  .replace(spec.intro,'').replace(/^both /,'')
 if(!line)return null
 if(id==='ASQ-051045'&&/^[aeiou]{2,5}$/.test(line))line=[...line].join(' ')
 if(id==='ASQ-051416')line=line.replace(/^(m|f)(m|f)$/,'$1 $2').replace(/\bor\b/g,'and')
 const words=line.split(' ')
 if(words[0]==='and'||words.at(-1)==='and')return null
 const found=new Set()
 for(const word of words){
  if(word==='and')continue
  const entry=Object.entries(spec.forms).find(([,aliases])=>aliases.split(' ').includes(word))
  if(!entry&&!(id==='ASQ-051045'&&/^[a-z]$/.test(word)))return null
  found.add(entry?.[0]??word)
 }
 if(!found.size)return null
 return Number(found.size===spec.required.length&&spec.required.every(w=>found.has(w)))
}
