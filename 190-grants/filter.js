// Both languages ship fully rendered. Keep the link current even for open-in-new-tab.
const languageLink=document.querySelector('a[data-language]')
function stateRanking(){
 const id=location.hash.slice(1)
 if(/^state-[A-Z]{2,3}$/.test(id))return document.querySelector('#by-state details#'+id)
}
function otherRow(){
 const id=location.hash.slice(1)
 if(!/^other-[0-9]{6}$/.test(id))return
 return document.querySelector('#compare-visas #'+id)
}
function syncLanguage(){
 const hash=location.hash
 const section=['#lookup','#top','#reuse','#compare-visas','#by-state','#grant-caption','#painter'].includes(hash)
 languageLink.hash=(selection(hash)||section||stateRanking()||otherRow())?hash:''
}
const query=document.getElementById('query')
// Keep the static table usable without indexing hundreds of names on page load.
let records,codes
function rows(){
 return records??=Array.from(document.querySelectorAll('#lookup tbody tr'),row=>({row,code:row.id.slice(5)}))
}
function knownCode(code){
 if(!/^[0-9]{6}$/.test(code))return false
 codes??=new Set(rows().map(record=>record.code))
 return codes.has(code)
}
function filter(){
 syncLanguage()
 const terms=query.value.normalize('NFKC').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean)
 if(!terms.length&&!records)return
 const numeric=terms.every(term=>/^[0-9]+$/.test(term))
 let count=0
 for(const record of rows()){
  const {row,code}=record
  if(!numeric)record.name??=row.cells[0].textContent.toLowerCase()
  const byName=!terms.length||terms.some(term=>(numeric?code:record.name).includes(term))
  let alias=''
  if(!byName&&!numeric){
   record.aliases??=row.dataset.alias.split('|').filter(Boolean)
   alias=record.aliases.find(a=>terms.some(term=>a.toLowerCase().includes(term)))
  }
  if(alias&&!record.match){
   record.match=document.createElement('small')
   row.cells[0].append(record.match)
  }
  if(record.match&&record.match.textContent!==(alias||''))record.match.textContent=alias||''
  const hide=!byName&&!alias
  if(row.hidden!==hide)row.hidden=hide
  if(!hide)count++
 }
 document.getElementById('count').textContent=count
 document.getElementById('empty').hidden=count>0
 document.querySelector('.scroll-table').scrollTop=0
}
// Only share known public occupation codes. Never serialize free text.
const groups=new Map([['#compare','511111, 511112'],['#software','261312, 261313']])

function selection(hash){
 if(groups.has(hash))return groups.get(hash)
 const code=hash.slice(6)
 return hash.startsWith('#code-')&&knownCode(code)?code:''
}
function applyQuery(){
 const term=query.value.normalize('NFKC').trim()
 const key=term.replace(/\s+/g,'').replace('，',',')
 let target=knownCode(term)?'#code-'+term:''
 for(const [hash,pair] of groups)if(pair.replace(' ','')===key)target=hash
 if(!target&&(selection(location.hash)||stateRanking()))target='#lookup'
 if(target&&target!==location.hash)history.replaceState(history.state,'',target)
 filter()
}
function restoreComparison(){
 const state=stateRanking()
 if(state){
  if(query.value){query.value='';filter()}
  state.open=true
  state.scrollIntoView({block:'start'})
  syncLanguage()
  return
 }
 const extra=otherRow()
 if(extra){
  extra.closest('details').open=true
  extra.scrollIntoView({block:'center'})
  syncLanguage()
  return
 }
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
if(selection(location.hash)||stateRanking()||otherRow())restoreComparison()
else if(query.value)filter()
else syncLanguage()
