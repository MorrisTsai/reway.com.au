// Keep work status separate from award status. A failed unit is not a
// revoked degree. A volunteer role is not necessarily a non-existent job.
const normal=s=>String(s??'').normalize('NFKC').replace(/\s+/g,' ').trim()
const absent=/\b(?:not (?:actually )?(?:hired|employed|engaged|appointed)|never (?:worked|employed|hired)|did not (?:work as|serve as|hold (?:this|the) (?:job|role|position))|unemployed|no employment(?! (?:gaps?|breaks?|interruptions?))|(?:employment|work experience|position held)\s*[:=]\s*(?:none|no|false))\b|未(?:曾|实际|實際)?(?:任[职職]|受[雇僱]|就[业業]|从事|從事|[获獲]聘)|[没沒]有(?:任[职職]|受[雇僱])|待[业業]期|失[业業]期/i
export const neverHeld=s=>absent.test(normal(s).replace(/\b(?:not employed|unemployed) (?:since|after|before|during|from)\b/ig,''))
const noPay=/\b(?:unpaid|not (?:a |being )?paid|without (?:pay|remuneration|compensation)|non[ -]paid|no (?:pay|remuneration|salary|wages)|unremunerated|pro bono|volunteer(?:ing|ed)?|(?:paid(?: employment| work| position)?|remunerated|salaried|salary|pay status)\s*[:=]\s*(?:no|false|none|unpaid|n\/a|0(?:\.0+)?(?![.\d])))\b|[无無][薪偿償]|不[帶带]薪|未[支付領领獲获]+薪|志[愿願]者|[义義]工|[帶带]薪\s*[:=]\s*(?:否|[无無]|不是|no|false)/i
export function unpaid(s){
 const text=normal(s).replace(/\b(?:unpaid leave|leave without pay|unpaid absence|volunteer (?:coordinator|manager|supervisor|management)|no pay (?:cut|reduction|slip|rise))\b|[无無]薪假/ig,'')
 return noPay.test(text)
}
const payUnknown=/\b(?:paid|salary|salaried|remunerated)\s*[:=]\s*(?:unknown|unclear|pending|unconfirmed|not (?:known|confirmed|specified)|tbc|unsure)\b|[帶带]薪\s*[:=]\s*(?:不[详詳]|未知|待[确认確認核]+)/i
export const workWarning=s=>neverHeld(s)||unpaid(s)||payUnknown.test(normal(s))
export function payStatus(s){
 if(neverHeld(s))return ''
 if(unpaid(s))return 'no'
 const text=normal(s)
 if(payUnknown.test(text))return ''
 return /\bpaid\b|有薪|带薪|帶薪/i.test(text)?'yes':''
}
const status=/\b(?:not (?:yet )?(?:awarded|conferred|completed|granted|graduated|issued)|never (?:awarded|completed)|did not (?:complete|graduate)|withdrawn|deferred|discontinued|revoked|rescinded|cancelled|incomplete|not complete|pending|in progress|not granted)\b|撤[销銷回]|未(?:完成|取得|[获獲]授|[毕畢][业業]|[颁頒][发發])|退[学學]|肄[业業]|在[读讀]|尚未授[予與]|待授予/i
const award=/\b(?:bachelor|master|doctor|phd|diploma|degree|award(?:ed)?|qualification|program(?:me)?|completion (?:status|date)|completed on|course completed|graduation|certificate (?:I|II|III|IV))\b|[学學][位历歷士]|[硕碩]士|博士|[毕畢][业業]|完成日期|授予|資格狀態|资格状态/i
export function statusOnly(line){
 return /^(?:(?:degree|qualification|programme?|program|award(?:ed)?|graduate[ds]?|completed|completion|graduation|学位|學位|学历|學歷|毕业|畢業|授予)(?:\s*(?:status|状态|狀態))?)\s*[:=]\s*(?:not (?:yet )?(?:awarded|completed|conferred|issued)|no|false|pending|in progress|deferred|revoked|rescinded|withdrawn|incomplete|cancelled|discontinued|否|未完成|未授予|已撤[銷销]|未取得|未[毕畢][业業])(?:$|[ .。，,;；])/i.test(normal(line))
}
export function withheldAward(line){
 if(statusOnly(line))return true
 const text=normal(line)
 if(!status.test(text)||/^(?:unit|module|subject|course unit|单科|單科|科目)\b/i.test(text))return false
 if(/\b(?:incomplete|pending) (?:transcript|documents?|evidence|results?|grades?)\b|(?:transcript|document) (?:status: ?)?pending/i.test(text))return false
 return award.test(text)||/^(?:status\s*[:=]\s*)?(?:not (?:yet )?(?:awarded|conferred|completed)|award revoked|未完成|肄業|肄业|退学|退學)$/i.test(text)
}
export function programHold(lines){
 return lines.some((line,i)=>withheldAward(line)||i>0&&award.test(normal(lines[i-1]))&&/^(?:status|状态|狀態)\s*[:：=]/i.test(line)&&status.test(normal(line)))
}
