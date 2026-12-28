// Both languages ship fully rendered. Keep the link current even for open-in-new-tab.
const languageLink=document.querySelector('a[data-language]')
function syncLanguage(){
 const hash=location.hash
 const section=['#lookup','#top','#reuse','#compare-visas','#by-state','#grant-caption'].includes(hash)
 languageLink.hash=(selection(hash)||section)?hash:''
}
const query=document.getElementById('query')
const records=Array.from(document.querySelectorAll('#lookup tbody tr'),row=>{
 const cell=row.cells[0],name=cell.textContent.toLowerCase()
 return {row,name,aliases:row.dataset.alias.split('|').filter(Boolean)}
})
function filter(){
 syncLanguage()
 const terms=query.value.toLowerCase().split(/[,，]/).map(s=>s.trim()).filter(Boolean)
 let count=0
 for(const record of records){
  const {row,name,aliases}=record
  const byName=!terms.length||terms.some(term=>name.includes(term))
  const alias=byName?'':aliases.find(a=>terms.some(term=>a.toLowerCase().includes(term)))
  if(alias&&!record.match){
   record.match=document.createElement('small')
   row.cells[0].append(record.match)
  }
  if(record.match&&record.match.textContent!==(alias||''))record.match.textContent=alias||''
  row.hidden=!byName&&!alias
  if(!row.hidden)count++
 }
 document.getElementById('count').textContent=count
 document.getElementById('empty').hidden=count>0
 document.querySelector('.scroll-table').scrollTop=0
}
// Only share known public occupation codes. Never serialize free text.
const groups=new Map([['#compare','511111, 511112'],['#software','261312, 261313']])
const codes=new Set(records.map(({row})=>row.id.slice(5)))
function selection(hash){
 if(groups.has(hash))return groups.get(hash)
 const code=hash.slice(6)
 return hash.startsWith('#code-')&&codes.has(code)?code:''
}
function applyQuery(){
 const term=query.value.trim()
 const key=term.replace(/\s+/g,'').replace('，',',')
 let target=codes.has(term)?'#code-'+term:''
 for(const [hash,pair] of groups)if(pair.replace(' ','')===key)target=hash
 if(!target&&selection(location.hash))target='#lookup'
 if(target&&target!==location.hash)history.replaceState(history.state,'',target)
 filter()
}
function restoreComparison(){
 const value=selection(location.hash)
 if(value||location.hash==='#lookup'||location.hash===''||location.hash==='#top')query.value=value
 filter()
 if(value)document.getElementById('lookup').scrollIntoView({block:'start'})
}
window.addEventListener('hashchange',restoreComparison)
query.addEventListener('input',applyQuery)
for(const [id,value] of [['example',groups.get('#compare')],['software-pair',groups.get('#software')],['clear','']]){
 document.getElementById(id).onclick=()=>{query.value=value;applyQuery();query.focus()}
}
document.getElementById('filters').hidden=false
if(selection(location.hash))restoreComparison()
else if(query.value)filter()
else syncLanguage()
