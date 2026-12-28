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
   const aliases=get('code-'+code)?.dataset.alias||''
   const title=english?code+' · '+en:code+' · '+zh+' · '+en
   occupations.set(code,{title,key:normalize([code,en,zh,aliases].join(' '))})
  }
  occupations.get(code)[visa]={values:fields.slice(4,9),url}
 }
 if(!occupations.has('261313'))throw Error('Missing example')
 term.addEventListener('input',search)
 options.addEventListener('change',display)
 search()
 picker.hidden=false
}
// The server-rendered example and download remain available without JavaScript.
function start(){return load().catch(()=>{picker.hidden=true})}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   observer.disconnect()
   start()
  }
 },{rootMargin:'500px'})
 observer.observe(get('compare-visas'))
}else start()
