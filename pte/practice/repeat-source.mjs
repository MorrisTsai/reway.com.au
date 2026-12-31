// These alternatives appeared in the study material but were not spoken.
// The original audio determines which phrase belongs in the alignment.
const corrections=new Map([
 ['RS-021316',{from:'depends/relies',to:'depends',oldLength:8}],
 ['RS-021471',{from:'subject in sociology / the only sociological subject',to:'subject in sociology',oldLength:13}]
])
export function repeatSource(q){
 if(q?.type==='RA'&&typeof q.prompt==='string'){
  if(q.id==='RA-011190')return {...q,prompt:q.prompt.replaceAll('2016 (two thousand and sixteen)','2016').replace('-82.24 ℃ (negative eighty-two point twenty-four degree Celsius)','-82.24 ℃')}
  if(q.id==='RA-011191')return {...q,prompt:q.prompt.replace('1906 (nineteen-o-six)','1906')}
 }
 const edit=corrections.get(q?.id)
 if(q?.type!=='RS'||!edit)return q
 const row={...q}
 for(const k of ['title','answer','transcript'])if(typeof row[k]==='string')row[k]=row[k].replace(edit.from,edit.to)
 return row
}
// Some older catalogues contain a neighbouring question's answer. Replace
// only the known obsolete strings, never supply a key to a redacted prompt.
const shortCorrections=new Map([
 ['ASQ-051005',['Chronology',['Chronological','Chronology','Chronological order']]],
 ['ASQ-051232',['Refrigerator (or Fridge)',['Freezer','Freezer compartment']]],
 ['ASQ-051242',['Biology',['Taxonomy']]],
 ['ASQ-051433',['Bilingual',['Every four years','Once every four years']]],
 ['ASQ-051477',['Crawl',['Chronological','Chronology','Chronological order']]],
 ['ASQ-051504',['Monologue',['Poison','Toxin']]],
 ['ASQ-051505',['Venom/Poison',['Chronological','Chronology','Chronological order']]],
 ['ASQ-051585',['Carnivore/predator',['Carnivore','Carnivores']]],
 ['ASQ-051634',['Testimony',['Defence','Defense']]],
 ['ASQ-051666',['The Solar System',['Milky Way','Milky Way Galaxy']]],
 ['ASQ-051680',['Dictionary',['Thesaurus']]]
])
export function shortSource(q){
 const edit=shortCorrections.get(q.id)
 if(q.type!=='ASQ'||!edit)return q
 const [old,answers]=edit
 const row={...q}
 if(Array.isArray(q.answer)&&q.answer.map(s=>s.replace(/^-\s*/,'')).join('/')===old)row.answer=answers.slice()
 if(q.title?.endsWith(' - - '+old))row.title=q.title.slice(0,-old.length)+answers.join(' / ')
 return row
}
export const revisedShort=h=>h.type==='ASQ'&&shortCorrections.has(h.id)
export const staleShort=h=>revisedShort(h)&&!!h.estimate&&!h.estimate.correctedShortKey&&!h.skipped
export function shortAnswerReview(q){
 if(q.type!=='ASQ'||!Array.isArray(q.answer))return null
 const entries=q.answer.flatMap(raw=>raw.replace(/^\s*-\s*/,'').replace(/\(or (.+?)\)/gi,' or $1')
  .split(/\s+or\s+|\s*\/\s*/i)).map(s=>s.trim()).filter(Boolean)
 if(q.id==='ASQ-051272'&&entries.length===1&&/^vote,\s*ballot$/i.test(entries[0]))entries.splice(0,1,'Vote','Ballot')
 const list=['ASQ-051045','ASQ-051416','ASQ-051526'].includes(q.id)
 const note=list?'题目要求列出多项，请答全。次序可以不同。':
  entries.length>1?'这些是可替换的答案，选一种清楚作答即可。':''
 return {text:entries.join(' / '),note}
}
// These are course examples for review only, not extra words in the prompt.
export function readingNumberNote(q){
 if(q.type!=='RA')return ''
 if(q.id==='RA-011190')return '数字读法示例 · 2016 可读 two thousand and sixteen，−82.24 ℃ 可读 minus eighty-two point two four degrees Celsius。数字只读一次。'
 if(q.id==='RA-011191')return '数字读法示例 · 1906 可读 nineteen oh six。数字只读一次。'
 return ''
}
export function staleAlignment(h){
 if(h.type==='RA'&&['RA-011190','RA-011191'].includes(h.id))return h.estimate?.alignment?.total===73
 const edit=corrections.get(h.id)
 return !!edit&&h.type==='RS'&&h.estimate?.alignment?.total===edit.oldLength
}
