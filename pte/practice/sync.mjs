// Keeps a member's practice record in their account. The browser keeps its own copy, so practice goes on without a
// connection and whatever was not sent yet is sent later. Recordings are never sent.
const copy=v=>v===undefined?v:JSON.parse(JSON.stringify(v))
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v)
const text=v=>JSON.stringify(v,(k,x)=>plain(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x)
const same=(a,b)=>text(a)===text(b)
const key=v=>plain(v)?'o:'+(v.id??v.name??JSON.stringify(v)):JSON.stringify(v)
// Lists whose places have a meaning are taken whole.
const WHOLE=['target']
// mine and theirs both started from base. Changes from both sides stay; when both changed one value, mine stays.
export function merge(base,mine,theirs){
 if(same(mine,base))return copy(theirs)
 if(same(theirs,base)||same(mine,theirs))return copy(mine)
 if(plain(mine)&&plain(theirs)){
  const from=plain(base)?base:{},out={}
  for(const k of new Set([...Object.keys(theirs),...Object.keys(mine)])){
   const v=WHOLE.includes(k)?(same(mine[k],from[k])?theirs[k]:mine[k]):merge(from[k],mine[k],theirs[k])
   if(v!==undefined)out[k]=v
  }
  return out
 }
 if(Array.isArray(mine)&&Array.isArray(theirs)){
  const index=a=>new Map((Array.isArray(a)?a:[]).map(v=>[key(v),v])),was=index(base),my=index(mine),their=index(theirs),out=[]
  for(const [k,v] of their)if(my.has(k))out.push(merge(was.get(k),my.get(k),v));else if(!was.has(k))out.push(v)
  for(const [k,v] of my)if(!their.has(k)&&!was.has(k))out.push(v)
  return copy(out)
 }
 return copy(mine)
}
const ROWS=50,CHARS=500000,LARGEST=256000
// While an answer is being graded, the account holds it as one still to be graded.
export const packed=h=>JSON.stringify(h.pending?{...h,pending:false,failed:true,offline:true}:h)
// record: {history, next, state, base, version}. call: the member service. busy(h): being graded in this page.
// unsent: times of answers not in the account yet; mark/unmark keep that list over visits.
export function sync({record,unsent,call,busy,mark,unmark,keepLog,keepState,changed,status}){
 let running,again=false,timer,held=false
 const notes=()=>{const {audio,...rest}=record.state;return rest} // audio: sounds added to this browser only
 const waiting=()=>[...unsent].filter(t=>record.history.some(h=>h.time===t)).length+(same(notes(),record.base)?0:1)
 const setNotes=v=>{const audio=record.state.audio;for(const k of Object.keys(record.state))delete record.state[k];Object.assign(record.state,v,audio&&{audio})}
 async function take(){
  let news=false
  for(;;){
   const r=await call('/practice/record?after='+record.next+'&notes='+record.version)
   const at=new Map(record.history.map(h=>[h.time,h]))
   for(const a of r.attempts){
    const h=at.get(a.time)
    if(!h){record.history.push(a);news=true}
    else if(!busy(h)&&!unsent.has(a.time)&&!same(h,a)){for(const k of Object.keys(h))delete h[k];Object.assign(h,a);news=true}
   }
   if(r.attempts.length)record.history.sort((a,b)=>a.time-b.time)
   if(record.next!==r.next){record.next=r.next;await keepLog()}
   if(r.notes||r.version<record.version)news=received(r)||news
   if(!r.more)return news
  }
 }
 function received(r){
  const before=notes(),theirs=r.notes||{}
  setNotes({...copy(record.defaults),...merge(record.base,before,r.notes?theirs:record.base)})
  record.base=copy(r.notes?theirs:record.defaults);record.version=r.version
  keepState()
  return !same(before,notes())
 }
 async function give(){
  const skipped=new Set()
  for(;;){
   const batch=[];let size=0
   for(const h of record.history){
    if(!unsent.has(h.time)||skipped.has(h.time))continue
    let json=packed(h)
    if(json.length>LARGEST){const {priorEstimates,...rest}=h;json=packed(rest)}
    if(json.length>LARGEST){skipped.add(h.time);continue}
    if(batch.length===ROWS||size+json.length>CHARS&&batch.length)break
    batch.push([h,json,packed(h)]);size+=json.length
   }
   if(!batch.length)break
   await call('/practice/record',{attempts:batch.map(b=>JSON.parse(b[1]))})
   for(const [h,,was] of batch)if(packed(h)===was){unsent.delete(h.time);await unmark(h.time)}
  }
  for(let i=0;i<6&&!same(notes(),record.base);i++){
   const sent=copy(notes())
   try{const r=await call('/practice/notes',{notes:sent,version:record.version});record.base=sent;record.version=r.version;keepState()}
   catch(err){if(err.status!==409||!err.data)throw err;if(received(err.data))changed()}
  }
 }
 // One at a time; a request during a run starts another run.
 function run(read){
  if(held)return Promise.resolve()
  if(running){again=again||{read};if(read)again.read=true;return running}
  clearTimeout(timer)
  running=(async()=>{
   try{if(read&&await take())changed();await give();status({waiting:waiting(),error:''})}
   catch(err){status({waiting:waiting(),error:err.message||'连接失败'});timer=setTimeout(()=>run(false),60000)}
   finally{running=null;if(again){const next=again;again=false;await run(next.read)}}
  })()
  return running
 }
 return {
  run,waiting,
  hold(v){held=v;if(!v)return run(true)},
  soon(){status({waiting:waiting(),error:''});if(held)return;if(running){again=again||{read:false};return}clearTimeout(timer);timer=setTimeout(()=>run(false),1200)},
  async touch(...list){for(const h of list){unsent.add(h.time);await mark(h.time)}}
 }
}
