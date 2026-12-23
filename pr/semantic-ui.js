import {reconcile,linesOf,original,collect,shortlist,finalise} from './semantic.js'
import {documentBreak} from './course-ledger.js'
import {ruleVersion} from './rules.js'
import {lastClosed} from './assessment-record.js'
import {assessment,accountLink} from './tokens.js'

export function flow({el,button,host,prepareAI,transfer,context,finish}){
 let controller,cache,refund
 const giveBack=async()=>{const back=refund;refund=null;return back?back():null}
 const stop=()=>{controller?.abort();controller=null;return giveBack()}
 const forget=()=>{stop();cache=null;host.replaceChildren()}
 const action=(label,fn,style='')=>{
  const b=button(host,label,fn,style);b.type='button';return b
 }
 function start(q,none){
  stop()
  const ctx=context(),options=q?ctx.search(q,false,false,false):[]
  host.replaceChildren()
  const target=options[0]?.row
  const ambiguous=options.length>1&&(options[0].score<2000||options[0].score===options[1].score)
  const targetNote=q&&!target?'未识别期望职业「'+q+'」，以下按资料推荐。':ambiguous?'「'+q+'」对应多个职业，本次按 '+target.cn+'（'+target.code+'）匹配。可修改为六位职业代码。':''
  const {text,outlines}=prepareAI()
  if(!text.trim()||text.length>15000){
   el(host,'p',text.trim()?'资料共 '+text.length+' 字，请精简到 15,000 字以内再提交。':'没有可用于匹配的文字，请补充学历或履历。','warn')
   return
  }
  const stamp=JSON.stringify([text,outlines,q,target?.i,none,ruleVersion,lastClosed()])
  if(cache?.stamp===stamp){render(cache,true);return}
  run()
  async function run(){
    const c=controller=new AbortController()
    const status=t=>{
     host.replaceChildren();el(host,'p',t,'box')
     action('取消',()=>{stop();host.replaceChildren()},'quiet')
    }
    async function fail(e){
     if(c.signal.aborted)return
     controller=null;host.replaceChildren()
     const box=el(host,'p',e.message,'warn')
     if(e.account)accountLink(host)
     const returned=e.refunded??await giveBack()
     refund=null
     if(returned!==null)box.textContent+=returned?' 已退回 3 个 Token。':' 本次 Token 未能自动退回，请添加微信 RewayAU 处理。'
    }
    try{
     const paid=assessment()
     refund=paid.refund
     status('从 '+ctx.rows.length+' 个职业中匹配 · 正在整理课程和工作经历…')
     const data=await paid.ask('extract',text,undefined,c.signal)
     if(c.signal.aborted)return
     data.data=reconcile(text,data.data)
     if(none)data.data.jobs=[]
     const raw=original(text,outlines,lastClosed(),none)
     const approved=collect(text,data.data,none)
     const short=shortlist(ctx,raw,target,approved)
     if(!short.ids.length)throw Error('未找到有依据的候选职业，请补充实际职责或填写期望职业。')
     status('从 '+ctx.rows.length+' 个职业中匹配 · 正在比对职责与课程…')
     const ai=await paid.ask('compare',text,short.ids,c.signal)
     if(c.signal.aborted)return
     const snapshot={...raw,study:approved.study||raw.study,work:approved.work.length?approved.work:raw.work}
     const final=finalise(ctx,snapshot,short,target,ai,approved.fields)
     cache={charge:paid.id,stamp,approved,snapshot,final,target,ai,text,data,targetNote}
     render(cache,false)
     refund=null
    }catch(e){fail(e)}
  }
 }
 function render({charge,approved,snapshot,final,target,ai,text,data,targetNote},reused){
  host.replaceChildren()
  const fields={...approved.fields,study:snapshot.study,duties:snapshot.work.join('\n'+documentBreak+'\n')}
  const notes=transfer(fields)
  finish(target,final.results,snapshot,{charge,notes,lines:linesOf(text),model:ai.model,version:ai.version,ruleVersion,reused,previews:final.previews,assessments:final.assessments,warnings:[targetNote,...final.warnings].filter(Boolean),review:data.data.review||[]})

 }
 return {start,forget}
}
