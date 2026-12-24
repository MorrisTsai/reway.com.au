// Turns source text into another language with the entries of i18n/<code>/*.json. No page access here,
// so the browser (i18n.js) and the page builder (tools/i18n/build.mjs) give the same result.
const cjk=/[\u3400-\u9fff]/
const count=s=>(s.match(/[\u3400-\u9fff]/g)||[]).length
const tidy=s=>s.replace(/\s+/g,' ').trim()
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
// Used only for text that has no entry of its own: translate the parts between these marks.
const marks=[['。','. '],['；','; '],['！','! '],['？','? '],[' · ',' · '],[' / ',' / '],['　',' '],['：',': '],['，',', '],['、',', '],['（',' ('],['）',') '],['「','"'],['」','"'],['《',''],['》',''],[' ',' ']]
const plain=s=>marks.reduce((a,[m,put])=>/[、，。；：（）]/.test(m)?a.replaceAll(m,put):a,s).replace(/ ([,.;:)])/g,'$1').replace(/\( /g,'(')
export function translator(entries,code){
 const exact=new Map(),patterns=[],cache=new Map()
 const plural=new Intl.PluralRules(code)
 for(const [key,value] of Object.entries(entries)){
  if(!value)continue
  if(!/\{\d+\}/.test(key)){exact.set(key,value);continue}
  const parts=key.split(/\{\d+\}/)
  const words=parts.map(p=>p.trim()).filter(Boolean)
  if(!words.length)continue
  patterns.push({words,value,weight:words.join('').length,order:[...key.matchAll(/\{(\d+)\}/g)].map(m=>m[1]),re:null,parts})
 }
 // Entries start with a capital. Inside a sentence, use small letters for words the entries themselves write that way.
 const usual=new Map()
 for(const v of Object.values(entries))for(const m of v.matchAll(/[\p{Ll},] (\p{L}[\p{Ll}'-]+)/gu)){const w=m[1].toLowerCase();usual.set(w,(usual.get(w)||0)+(m[1]===w?1:-1))}
 const within=(s,before)=>/[\p{Ll}\d,;)] $/u.test(before)?s.replace(/^\p{Lu}[\p{Ll}'-]*(?=$|[\s,.;:/])/u,w=>usual.get(w.toLowerCase())>0?w.toLowerCase():w):s
 patterns.sort((a,b)=>b.weight-a.weight)
 const day=new Intl.DateTimeFormat(code==='en'?'en-AU':code,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}),month=new Intl.DateTimeFormat(code==='en'?'en-AU':code,{month:'long',year:'numeric',timeZone:'UTC'})
 const dates=s=>s.replace(/(\d{4}) ?年 ?(\d{1,2}) ?月(?: ?(\d{1,2}) ?日)?/g,(_,y,m,d)=>(d?day:month).format(Date.UTC(y,m-1,d||1)))
 const fill=(p,m,depth)=>{
  const at={}
  p.order.forEach((n,i)=>at[n]??=m[i+1])
  return p.value.replace(/\{(\d+)(?:\|([^|}]*)\|([^}]*))?\}/g,(_,n,one,other,index)=>{
   const raw=at[n]||'',v=raw.trim()
   return one===undefined?((/^\s/.test(raw)&&/[\p{L}\p{N})}]$/u.test(p.value.slice(0,index))?' ':'')+within(run(v,depth+1),p.value.slice(0,index))):plural.select(+v.replace(/,/g,''))==='one'?one:other
  })
 }
 // A measure word such as 分 or 小时 may sit inside a longer one (部分, 总小时), so it only counts beside a number, a space or a mark.
 const whole=(p,m,key)=>p.parts.every((s,i)=>{
  const w=s.trim()
  if(!units.has(w))return true
  const from=i?m.indices[i][1]:0,at=key.indexOf(w,from),end=at+w.length
  return !(i&&at===from&&cjk.test(key[at-1]||''))&&!(i<p.parts.length-1&&cjk.test(key[end]||''))
 })
 // An entry, also when only its closing mark differs.
 const entry=key=>{
  if(exact.has(key))return exact.get(key)
  for(const end of '。？！：')if(exact.has(key+end))return exact.get(key+end).replace(/[.?!:]$/,'')
  if(/[。：]$/.test(key)&&exact.has(key.slice(0,-1)))return exact.get(key.slice(0,-1)).replace(/([^.!?:])$/,'$1'+(key.endsWith('。')?'.':':'))
 }
 // Translates the parts of a list, keeping neighbours together when they are one entry.
 const pieces=(key,mark,depth)=>{
  const list=key.split(mark).map(s=>s.trim()),out=[]
  for(let i=0;i<list.length;){
   let next=i+1,value
   for(let j=Math.min(list.length,i+6);j>i+1&&value===undefined;j--)if(j-i<list.length&&(value=entry(list.slice(i,j).join(mark)))!==undefined)next=j
   out.push(value??run(list[i],depth+1));i=next
  }
  return out
 }
 function run(text,depth=0){
  if(!cjk.test(text))return /[、，。；：（）]/.test(text)?tidy(plain(text)):text
  const key=tidy(text)
  const known=entry(key)
  if(known!==undefined)return known
  if(cache.has(key))return cache.get(key)
  let best=key,left=count(key)
  const offer=s=>{const n=count(s);if(n<left){best=s;left=n}}
  if(/\S\u3000\S/.test(text))offer(text.split('\u3000').map(s=>run(s,depth+1)).join('\u3000'))
  if(left&&depth<7){
   let tried=0
   for(const p of patterns){
    let from=0
    if(!p.words.every(w=>{const i=key.indexOf(w,from);from=i+w.length;return i>=0}))continue
    p.re??=new RegExp('^'+p.parts.map((s,i)=>i&&i<p.parts.length-1&&s===' '?'\\s+':escape(s).replace(/ /g,'\\s*')).join('([\\s\\S]*?)')+'$','d')
    const m=key.match(p.re)
    if(!m||!whole(p,m,key))continue
    offer(fill(p,m,depth))
    if(!left||++tried>=40)break
   }
   const arrow=left&&key.match(/^(.+?)( ?[↗→↑↓])$/)
   if(arrow)offer(run(arrow[1],depth+1)+arrow[2])
   if(left){const s=dates(key);if(s!==key)offer(run(s,depth+1))}
   if(left)for(const [mark,put] of marks){
    if(!key.includes(mark))continue
    offer(tidy(pieces(key,mark,depth).join(put)).replace(/ ([,.;:?!)])/g,'$1').replace(/\( /g,'('))
    if(!left)break
   }
  }
  best=best.replace(/(^| · )([^·]+) · \2(?= · |$)/g,'$1$2')
  best=best.replace(/([?!:])\s*(?=\1)/g,'').replace(/(?<!\.)\. ?\.(?!\.)/g,'.').replace(/[：]\s*:/g,':')
  if(!cjk.test(best))best=tidy(plain(best))
  if(cache.size<20000)cache.set(key,best)
  return best
 }
 return run
}
const units=new Set('分 年 月 日 天 门 份 家 次 项 个 种 类 月份 段 页 点 级 科 周 人 篇 场 州 组 时 小时 分钟 学分'.split(' '))
const edge=/[\s\u3000]/
// Chinese runs straight into a link or bold word; other languages need a space there.
export function spaced(source,result,before,after){
 let s=(source.match(/^\s*/)[0]&&' ')+result.trim()+(source.match(/\s*$/)[0]&&' ')
 if(before&&!edge.test(before.at(-1))&&/^[\p{L}\p{N}(“$]/u.test(s)&&!/[(“/]$/.test(before))s=' '+s
 if(after&&!edge.test(after[0])&&/[\p{L}\p{N},.:;)”]$/u.test(s)&&!/^[),.:;!?”，。；：）]/.test(after))s+=' '
 return s
}
export const inline=new Set('A,STRONG,B,EM,I,SPAN,CODE,SMALL,KBD'.split(','))
export {cjk,tidy}
