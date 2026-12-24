// Member points (shown as 船票, a ticket; the API field is still called tokens) for the PR tools. Prices are decided by the member API; COST is only for display.
import {KEY,session,call} from '../account/client.js'
import {capture} from '../account/report-content.js'
export const COST={upload:3,check:1}
export const icon='<svg class="point-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18a1.5 1.5 0 0 1 1.5 1.5v3a2.5 2.5 0 0 0 0 5v3A1.5 1.5 0 0 1 21 19H3a1.5 1.5 0 0 1-1.5-1.5v-3a2.5 2.5 0 0 0 0-5v-3A1.5 1.5 0 0 1 3 5z" fill="#ffd564" stroke="#b9770a" stroke-width="1.2"/><path d="M12.6 7v7H17zM11.4 8.6V14H7.6z" fill="#fff" stroke="#0f6f80" stroke-width=".9" stroke-linejoin="round"/><path d="M6.6 15h10.8l-1.6 2.2H8.2z" fill="#0f6f80"/></svg>'
const badge=document.querySelector('#tokenBalance')
const gates=[...document.querySelectorAll('[data-gate]')]
const opened=new Set() // per form: enough for a report is not enough for an upload
let balance,local=false
// balance: undefined = signed out, null = unknown, 'checking' = asking the server.
const paint=n=>{
 balance=n
 badge.innerHTML=icon+'<span></span>'
 badge.lastChild.textContent=n===undefined?'登录 / 注册（送 10 张船票）':typeof n==='number'?'剩余 '+n+' 张船票':'会员中心'
 gates.forEach(gate)
}
// Says what a submission needs before anything is filled in. The form below stays locked until the
// member can submit, or chooses the free local match. Once open, it never locks again on this page,
// so nothing already filled in becomes unreachable.
function gate(box){
 const kind=box.dataset.gate,cost=COST[kind],upload=kind==='upload'
 const enough=typeof balance==='number'&&balance>=cost
 if(enough){opened.add(kind);if(upload)local=false}
 const locked=!enough&&!opened.has(kind)&&!(upload&&local)
 const what=upload?'提交一次评估':'生成一份报告'
 const [title,text]=enough?['可以开始','剩余 '+balance+' 张船票，'+what+'用 '+cost+' 张。'+(upload?'处理失败会自动退回。':'')]
  :upload&&local?['正在使用免费的本机匹配','不用登录，也不用船票。资料不会发送，结果只按关键词初筛，没有 AI 分析。']
  :balance===undefined?[(upload?'上传资料前':'填写前')+'，请先登录','新会员注册送 10 张船票，'+(upload?'提交评估':'生成报告')+'时使用。登录页会在新标签页打开，完成后回到这里即可继续。']
  :balance==='checking'?['正在查询船票…','请稍候。']
  :balance===null?['暂时查不到船票余额','请稍后重试，确认后再填资料。']
  :['船票不够','你还有 '+balance+' 张船票，'+what+'需要 '+cost+' 张。如需更多，请添加微信 RewayAU。']
 box.className='gate '+(enough||local&&upload?'gate-ok':'gate-stop')
 box.innerHTML=icon+'<div><strong></strong><p></p><div class="gate-actions"></div></div>'
 box.querySelector('strong').textContent=title
 box.querySelector('p').textContent=text
 const actions=box.querySelector('.gate-actions')
 const go=(label,href)=>{const a=document.createElement('a');a.className='button';a.href=href;a.target='_blank';a.rel='noopener';a.textContent=label;actions.append(a)}
 const act=(label,run)=>{const b=document.createElement('button');b.type='button';b.className='quiet';b.textContent=label;b.onclick=run;actions.append(b)}
 if(balance===undefined){go('注册领船票','/account/#register');go('登录','/account/#login');if(!local||!upload)actions.lastChild.classList.add('second')}
 if(balance===null)act('重试',refresh)
 if(upload&&!enough&&!local&&balance!=='checking')act(balance===undefined?'不登录，只用免费的本机匹配':'只用免费的本机匹配',()=>{local=true;gates.forEach(gate)})
 if(!actions.children.length)actions.remove()
 for(let n=box.nextElementSibling;n;n=n.nextElementSibling)n.inert=locked
 box.parentElement.classList.toggle('gate-locked',locked)
 if(upload)box.parentElement.classList.toggle('local-only',local&&!enough)
}
// A file dropped on a locked form would otherwise make the browser leave the page to open it.
for(const type of ['dragover','drop'])addEventListener(type,e=>{if(document.querySelector('.gate-locked')&&[...e.dataTransfer?.types||[]].includes('Files'))e.preventDefault()})
export async function refresh(){
 if(!session.get())return paint()
 if(typeof balance!=='number')paint('checking')
 try{paint((await call('/me')).tokens)}
 catch(e){if(e.status===401){session.set(null);paint()}else paint(null)}
}
const signedIn=kind=>{
 if(!session.get())throw Object.assign(Error('请先登录会员。本次需要 '+COST[kind]+' 张船票。'),{account:true})
}
const explain=(e,kind)=>{
 if(e.status===402){const n=e.data?.tokens;if(typeof n==='number')paint(n);e.message='船票不够：本次需要 '+COST[kind]+' 张'+(typeof n==='number'?'，你还有 '+n+' 张':'')+'。如需更多，请添加微信 RewayAU。'}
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
   throw explain(e,'upload')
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
  throw explain(e,kind)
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
// Points can be added or used in another tab.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session.get())refresh()})
refresh()
