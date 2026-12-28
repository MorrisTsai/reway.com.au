const get=id=>document.getElementById(id)
const matrix=get('visa-matrix')
const picker=get('visa-picker')
const term=get('visa-term')
const options=get('visa-options')
const visas=['189','190','491']
const english=document.documentElement.lang.startsWith('en')
const occupations=new Map()
const normalize=s=>s.normalize('NFKC').toLowerCase().trim()

function display(){
 const record=occupations.get(options.value)
 get('visa-empty').hidden=!!record
 get('visa-results').hidden=!record
 if(!record)return
 get('visa-title').textContent=record.title
 visas.forEach((visa,i)=>{
  const data=record[visa]
  Array.from(matrix.tBodies[0].rows).forEach((row,y)=>{
   const cell=row.cells[i+1]
   cell.textContent=data?data.values[y]:get('not-listed').textContent
   cell.toggleAttribute('data-missing',!data)
  })
  const cell=matrix.tFoot.rows[0].cells[i+1]
  cell.replaceChildren()
  if(data){
   const link=document.createElement('a')
   link.href=data.url
   link.textContent='p. '+data.url.split('#page=')[1]
   cell.append(link)
  }else cell.textContent='—'
 })
}

function search(){
 const terms=normalize(term.value).split(/\s+/)
 const choices=[]
 for(const [code,record] of occupations){
  if(terms.every(word=>record.key.includes(word)))choices.push(new Option(record.title,code))
 }
 options.replaceChildren(...choices)
 if(!term.value.trim())options.value='261313'
 options.disabled=!choices.length
 display()
}

async function load(){
 const response=await fetch(document.querySelector('#compare-visas a[download]').href)
 if(!response.ok)throw Error('CSV unavailable')
 const lines=(await response.text()).trim().split(/\r?\n/)
 const header=lines.shift()
 const years=Array.from(matrix.tBodies[0].rows,row=>row.cells[0].textContent.replace('–','_'))
 if(!years.every(year=>header.includes('Primary_grants_'+year)))throw Error('Unexpected years')
 // These generated CSV records contain quoted fields and no embedded newlines.
 for(const line of lines){
  const fields=Array.from(line.matchAll(/"((?:[^"]|"")*)"(?=,|$)/g),m=>m[1].replaceAll('""','"'))
  const [code,en,zh,visa]=fields,url=fields.at(-1)
  if(fields.length!==10||!/^\d{6}$/.test(code)||!visas.includes(visa)||
    !/^https:\/\/www\.homeaffairs\.gov\.au\/foi\/[^?#]+#page=\d+$/.test(url))throw Error('Unexpected grant row')
  if(!occupations.has(code)){
   const aliases=(get('code-'+code)||get('other-'+code))?.dataset.alias||''
   const title=english?code+' · '+en:code+' · '+zh+' · '+en
   occupations.set(code,{title,key:normalize([code,en,zh,aliases].join(' '))})
  }
  occupations.get(code)[visa]={values:fields.slice(4,9),url}
 }
 if(!occupations.has('261313'))throw Error('Missing example')
 term.addEventListener('input',()=>{
  search()
  share(options.value)
 })
 options.addEventListener('change',()=>{
  display()
  share(options.value)
 })
 picker.hidden=false
 restore()
}

const language=document.querySelector('a[data-language]')
const section=get('compare-visas')
const isComparison=()=>location.hash.startsWith('#visas-')
function share(code){
 // Only use codes in the published dataset. Never forward a visitor's raw query.
 const hash=occupations.has(code)?'#visas-'+code:'#compare-visas'
 if(location.hash!==hash)history.replaceState(history.state,'',hash)
 language.hash=hash
}
function restore(){
 const code=isComparison()?location.hash.slice(7):''
 term.value=''
 search()
 if(!isComparison())return
 if(occupations.has(code)){
  options.value=code
  display()
  language.hash=location.hash
 }else{
  options.value=''
  display()
  share('')
 }
 section.scrollIntoView({block:'start'})
}

// A fragment can point below the fold before the observer is active.
let pending
function start(){
 if(!pending){
  if(isComparison())get('visa-results').hidden=true
  pending=load().catch(()=>{
   picker.hidden=true
   get('visa-error').hidden=false
   if(isComparison())section.scrollIntoView({block:'start'})
  })
 }
 return pending
}
window.addEventListener('hashchange',()=>{
 if(!isComparison())return
 if(picker.hidden){
  get('visa-results').hidden=true
  start()
 }
 else restore()
})
if('IntersectionObserver' in window&&!isComparison()){
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   observer.disconnect()
   start()
  }
 },{rootMargin:'500px'})
 observer.observe(section)
}else start()
