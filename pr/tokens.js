// Member tokens for the PR tools. Prices are decided by the member API; COST is only for display.
import {KEY,session,call} from '../account/client.js'
import {capture} from '../account/report-content.js'
export const COST={upload:3,check:1}
const badge=document.querySelector('#tokenBalance')
const paint=n=>{badge.textContent=n===undefined?'登录会员（注册送 10 Token）':n===null?'会员中心':'剩余 '+n+' Token'}
export async function refresh(){
 if(!session.get())return paint()
 try{paint((await call('/me')).tokens)}
 catch(e){if(e.status===401){session.set(null);paint()}else paint(null)}
}
const signedIn=kind=>{
 if(!session.get())throw Object.assign(Error('请先登录会员。本次需要 '+COST[kind]+' 个 Token，新会员注册即送 10 个。'),{account:true})
}
const explain=e=>{
 if(e.status===401){session.set(null);paint()}
 return Object.assign(e,{account:e.status===401||e.status===402})
}
// One upload assessment. The server charges at the first stage, runs the AI itself and refunds its own failures.
export function assessment(){
 signedIn('upload')
 const id=crypto.randomUUID()
 let open=true
 const refund=async()=>{
  if(!open)return null
  open=false
  try{const r=await call('/tokens/refund',{id});paint(r.tokens);return r.refunded}catch{return false}
 }
 const ask=async(stage,text,ids,signal)=>{
  try{
   const r=await call('/assess',{id,stage,text,ids},signal)
   paint(r.tokens)
   if(stage==='compare')open=false
   return r.result
  }catch(e){
   if('refunded' in (e.data||{})){open=false;e.refunded=e.data.refunded;paint(e.data.tokens)}
   else if([400,401,402].includes(e.status)&&stage==='extract')open=false
   throw explain(e)
  }
 }
 return {id,ask,refund}
}
// Resolves to the charge id. Opens nothing and keeps the page, so uploaded files stay.
export async function charge(kind){
 signedIn(kind)
 const id=crypto.randomUUID()
 try{paint((await call('/tokens/charge',{kind,id})).tokens)}
 catch(e){
  throw explain(e)
 }
 return {id}
}
// Keeps a copy of what is on screen in the member's history. A failure never affects the report itself.
export async function keep(chargeId,kind,title,node){
 const tree=capture(node)
 const note=document.createElement('small')
 note.className='save-status'
 try{
  await call('/reports',{charge:chargeId,kind,title:title.slice(0,120),content:JSON.stringify(tree)})
  note.textContent='已保存到会员中心的历史报告。'
 }catch{note.textContent='这份报告未能保存到历史记录，请先打印或另存。'}
 node.querySelector(':scope > .save-status')?.remove()
 node.append(note)
}
export function accountLink(parent){
 const a=document.createElement('a')
 a.href='/account/';a.target='_blank';a.rel='noopener';a.textContent='打开会员中心 ↗'
 a.className='textlink'
 parent.append(a)
}
addEventListener('storage',e=>{if(e.key===KEY)refresh()})
refresh()
