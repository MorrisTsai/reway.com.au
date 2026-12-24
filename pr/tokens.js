// Member points (shown as 代币, a coin; the API field is still called tokens) for the PR tools. Prices are decided by the member API; COST is only for display.
import {KEY,session,call} from '../account/client.js'
import {lang} from '../i18n/i18n.js'
import {capture} from '../account/report-content.js'
export const COST={upload:3,check:1}
export const icon='<svg class="point-icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd564" stroke="#b9770a" stroke-width="1.3"/><circle cx="12" cy="12" r="7.2" fill="#ffe594" stroke="#d99a1e" stroke-width="1"/><path d="M12 7.2l1.45 3 3.3.45-2.4 2.3.6 3.25L12 14.65 9.05 16.2l.6-3.25-2.4-2.3 3.3-.45z" fill="#b9770a"/></svg>'
const search='<svg class="point-icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="#fff" stroke="#0f6f80" stroke-width="1.8"/><path d="M15.5 15.5L21 21" stroke="#0f6f80" stroke-width="2.4" stroke-linecap="round"/></svg>'
const badge=document.querySelector('#tokenBalance')
const gates=[...document.querySelectorAll('[data-gate]')]
const opened=new Set() // per form: enough for a report is not enough for an upload
let balance,local=false
// balance: undefined = signed out, null = unknown, 'checking' = asking the server.
const paint=n=>{
 balance=n
 badge.innerHTML=icon+'<span></span>'
 badge.lastChild.textContent=n===undefined?'登录 / 注册（送 10 个代币）':typeof n==='number'?'剩余 '+n+' 个代币':'会员中心'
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
 const [title,text]=enough?[upload?'智能版 · 可以开始':'可以开始','剩余 '+balance+' 个代币，'+what+'用 '+cost+' 个。'+(upload?'处理失败会自动退回。':'')]
  :upload&&local?['普通版 · 可以开始','免费，不用代币。资料只在你的电脑上对照，不会发送。结果较粗略，没有 AI 分析。']
  :balance===undefined?[upload?'上传资料前，请先选一种评估':'填写前，请先登录','新会员注册送 10 个代币，'+(upload?'用于智能版':'生成报告时使用')+'。登录页会在新标签页打开，完成后回到这里即可继续。']
  :balance==='checking'?['正在查询代币…','请稍候。']
  :balance===null?['暂时查不到代币余额','请稍后重试，确认后再填资料。']
  :['代币不够','你还有 '+balance+' 个代币，'+(upload?'智能版':'')+what+'需要 '+cost+' 个。如需更多，请添加微信 RewayAU。']
 box.className='gate '+(enough||local&&upload?'gate-ok':'gate-stop')
 box.innerHTML=icon+'<div><strong></strong><p></p><div class="gate-actions"></div></div>'
 box.querySelector('strong').textContent=title
 box.querySelector('p').textContent=text
 let actions=box.querySelector('.gate-actions')
 // Two ways to be assessed, side by side, so the difference is clear before any file is chosen.
 const choose=upload&&!enough&&!local&&balance!=='checking'
 if(choose){
  actions.className='tiers'
  actions.innerHTML='<section>'+icon+'<b>智能版</b><p>AI 读懂你的学历和工作内容，推荐职业并说明理由，附完整报告。</p><div class="gate-actions"></div></section><section>'+search+'<b>普通版</b><p>免费，不用登录。只对照关键词，结果较粗略，没有 AI 分析，也不含完整报告。</p><div class="gate-actions"></div></section>'
  actions=box.querySelector('.tiers .gate-actions')
 }
 const go=(label,href)=>{const a=document.createElement('a');a.className='button';a.href=href;a.target='_blank';a.rel='noopener';a.textContent=label;actions.append(a)}
 const act=(label,run)=>{const b=document.createElement('button');b.type='button';b.className='quiet';b.textContent=label;b.onclick=run;actions.append(b)}
 if(balance===undefined){go('注册领代币','/account/#register');go('登录','/account/#login');if(!local||!upload)actions.lastChild.classList.add('second')}
 if(balance===null)act('重试',refresh)
 if(!actions.children.length)actions.remove()
 if(choose){actions=box.querySelector('.tiers section:last-child .gate-actions');act('用普通版',()=>{local=true;gates.forEach(gate)});actions.lastChild.className='second'}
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
 if(!session.get())throw Object.assign(Error('请先登录会员。本次需要 '+COST[kind]+' 个代币。'),{account:true})
}
const explain=(e,kind)=>{
 if(e.status===402){const n=e.data?.tokens;if(typeof n==='number')paint(n);e.message='代币不够：本次需要 '+COST[kind]+' 个'+(typeof n==='number'?'，你还有 '+n+' 个':'')+'。如需更多，请添加微信 RewayAU。'}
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
   const r=await call('/assess',{id,stage,text,ids,lang},signal)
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
