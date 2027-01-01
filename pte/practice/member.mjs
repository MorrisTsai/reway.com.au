// The member service supplies the questions one at a time, and the grading pack on this computer grades.
// Only when serve.mjs runs on the author's computer without a member service do both come from serve.mjs, without sign-in.
import {session,call,API} from '/account/client.js'
import {newerPack} from './pack-version.mjs?v=1'
const loopback=['127.0.0.1','localhost'].includes(location.hostname)
async function authorPreview(){
 if(!loopback)return false
 if(location.port==='8776')return true
 // serve.mjs accepts PTE_PORT. Only recognise the local practice service.
 try{
  const r=await fetch('/health',{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(1500)})
  return r.ok&&(await r.json()).service==='reway-practice'
 }catch{return false}
}
export let own=false
// The signed-in member's number, and requests to the member service on their behalf.
export let member=''
export let guest=false
export function asGuest(){guest=true}
export const account=call
const HELPER='http://127.0.0.1:8778'
export let pack=null
// This member may have answers graded on Reway's own grading computer.
export let online=false
// A recording for the headphone check.
export let sample='/local/audio/RS-021001.mp3'
// Resolves to true when questions can be loaded, false when the visitor has to sign in.
export async function open(){
 if(await authorPreview())own=!await fetch(API+'/health',{signal:AbortSignal.timeout(3000)}).then(r=>r.ok,()=>false)
 if(own)return true
 if(!session.get())return false
 try{
  const r=await call('/practice/session')
  // Only listed accounts for now. Everyone else gets an error here and keeps the local program.
  online=await call('/online/status').then(r=>typeof r.open==='boolean',()=>false)
  member=r.member;sample=API+r.sample;pack=r.pack&&{...r.pack,path:API+r.pack.path}
  return true
 }catch(err){
  if(err.status!==401)throw err
  session.set(null)
  return false
 }
}
// serve.mjs has no member service in front of it, so the author's own page reads the files directly.
const mineAt=name=>'/local/'+name
const read=name=>fetch(mineAt(name)).then(r=>{if(!r.ok)throw Error(name);return r.json()})
let mine,notes
const addresses=(q,to)=>({...q,...(q.image&&{image:to(q.image)}),...(q.images&&{images:q.images.map(to)}),...(q.audio&&{audio:to(q.audio)}),...(q.ref&&{ref:addresses(q.ref,to)})})
const intact=q=>!/残缺|待补|不完整|不全|仅大意|缺失|残篇/.test(q.title||'')&&!/…{2}|\.{5}/.test(q.prompt||'')&&(q.type!=='RA'||/[.!?"”’)]$/.test((q.prompt||'').trim()))
// {questions,sounds}: what exists, with titles only. sounds: samples that have a recording.
export async function list(){
 if(guest)return call('/practice/guest/list')
 if(!own)return call('/practice/list')
 const [bank,ids]=await Promise.all([read('bank.json'),read('audio/index.json')])
 mine=new Map(bank.map(q=>[q.id,{...q,audio:!q.audioPending&&ids.includes(q.id)&&'audio/'+q.id+'.mp3'}]))
 return {questions:bank.map(q=>({id:q.id,type:q.type,title:q.type==='ASQ'?q.transcript:q.title,state:q.state,reconstructed:q.reconstructed,audio:!!mine.get(q.id).audio,text:!!q.transcript,intact:intact(q)})),sounds:ids.filter(id=>!mine.has(id))}
}
export async function find(text){
 if(guest)return []
 if(!own)return (await call('/practice/search',{text})).ids
 return [...mine.values()].filter(q=>[q.title,q.prompt,q.transcript].join('\n').toLowerCase().includes(text.toLowerCase())).map(q=>q.id)
}
// The question as it is practised, without its answer.
export const question=async id=>own?mine.has(id)?addresses(mine.get(id),mineAt):{audio:mineAt('audio/'+id+'.mp3')}:addresses(await call((guest?'/practice/guest/question/':'/practice/question/')+encodeURIComponent(id)),path=>API+path)
// The whole question with answer and notes, for after submitting.
export const answer=async id=>guest?Promise.reject(Error('请登录后查看答案')):own?addresses({...mine.get(id),ref:(notes??=await read('refs.json'))[id]},mineAt):addresses(await call('/practice/answer/'+id),path=>API+path)
let last={at:0,state:'offline'}
// Windows opens the installed program for reway-pte: links. A browser cannot tell whether it is installed, so pages only
// open it by themselves after this browser has been connected once.
const KNOWN='reway-pte-connected'
export const known=()=>localStorage.getItem(KNOWN)==='1'
export function launch(){last.at=0;location.href='reway-pte:start'}
// ready, setup (models missing) or offline (not running, not installed or blocked by the browser)
export async function helper(fresh=false){
 if(own)return 'ready'
 if(!fresh&&Date.now()-last.at<4000)return last.state
 let state='offline'
 try{
  const r=await(await fetch(HELPER+'/status',{cache:'no-store',signal:AbortSignal.timeout(20000)})).json()
  if(r.app==='reway-pte-grader'){state=r.ready?'ready':'setup';last.version=r.version;localStorage.setItem(KNOWN,'1')}
 }catch{}
 last={...last,at:Date.now(),state}
 return state
}
// ready and setup as above, online when Reway's grading computer takes the answers instead.
let seen={at:0,open:false}
export async function grader(fresh=false){
 const state=await helper(fresh)
 if(state==='ready'||!online)return state
 if(fresh||Date.now()-seen.at>4000)seen={at:Date.now(),open:await call('/online/status').then(r=>r.open,()=>false)}
 return seen.open?'online':state
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
// Waits in the queue. told({ahead,seconds,state}) runs after every look.
async function sendOnline(data,told){
 const offline=()=>Object.assign(Error('offline'),{offline:true})
 const submit=async()=>{
  // Another answer of this member may still be waiting (429), or the queue is full (503). Both pass.
  for(let i=0;i<120;i++)try{return await call('/online/answers',data,AbortSignal.timeout(250000))}
  catch(err){
   if(![429,503].includes(err.status))throw err.status===400||err.status===413?err:offline()
   told?.({state:'full',open:true});await pause(5000)
  }
  throw Error('queue')
 }
 let job=await submit(),again=true,quiet=0
 for(;;){
  if(job.state==='done')return new Response(JSON.stringify(job.result),{status:job.status})
  told?.(job)
  // The answer stays in this browser, so giving up only means sending it later.
  quiet=job.open?0:quiet+1
  if(quiet>30)throw offline()
  await pause(4000)
  try{job=await call('/online/answers/'+job.id)}
  catch(err){
   if(err.status===404&&again){again=false;job=await submit()}
   else if(err.status&&err.status!==429)throw offline()
   else job={...job,open:false}
  }
 }
}
export const installedVersion=()=>last.state!=='offline'&&typeof last.version==='string'?last.version.trim():''
export const outdated=()=>newerPack(pack?.version,installedVersion())
export const ahead=()=>newerPack(installedVersion(),pack?.version)
const base64=blob=>new Promise((resolve,reject)=>{
 const reader=new FileReader()
 reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob)
})
// q comes from answer().
export async function score(q,body,told){
 if(guest)throw Error('请登录后批改')
 const options=data=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(250000)})
 if(own)return fetch('/score',options({id:q.id,...body}))
 const where=await grader()
 if(where!=='ready'&&where!=='online')throw Object.assign(Error('offline'),{offline:true})
 const images=q.type==='DI'?await Promise.all((q.images?.length?q.images:[q.image]).map(async path=>{
  // The copy cached by <img> has no CORS header, so it cannot be read here.
  const r=await fetch(path,{cache:'no-store'})
  if(!r.ok)throw Error('picture')
  return base64(await r.blob())
 })):[]
 const {id,type,title,prompt,transcript,answer}=q
 const data={question:{id,type,title,prompt,transcript,answer},images,...(q.type==='RS'&&q.audio&&body.audio?{reference:q.audio}:{}),...body}
 if(where==='online')return sendOnline(data,told)
 try{return await fetch(HELPER+'/score',options(data))}
 catch(err){
  if(err.name==='TypeError'){last.at=0;throw Object.assign(err,{offline:true})}
  throw err
 }
}
