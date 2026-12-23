export function reviewFlags(text,values){
 const flags=[]
 const duties=values.filter(x=>x.key==='duties').map(x=>x.text).join('\n')
 // A passage duration is not a shift or a paid-hour total.
 const workHours=duties.replace(/(?:\d+(?:\.\d+)?\s*[- ]?(?:hours?|hrs?|h|小[时時])\s*(?:voyage\b|passage\b|航程|航次)|(?:航程|航次|voyage duration|passage duration)\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:hours?\b|hrs?\b|h\b|小[时時]))/gi,' ')
 const hours=new Set([...workHours.matchAll(/(\d+(?:\.\d+)?)\s*(?:paid\s+)?(?:小时|小時|hours?\b|hrs?\b)/gi)].map(m=>m[1]))
 if(hours.size>1)flags.push('发现不同工时记录（'+[...hours].join('、')+'）。请核对时期、每周与累计单位及更正函，勿相加或自行取最高值。')
 const spans=[...duties.matchAll(/(20\d\d)\s*年\s*(\d{1,2})\s*月\s*(?:至|到|[-–—])\s*(20\d\d)\s*年\s*(\d{1,2})\s*月/g)].map(m=>[m[1]*12+Number(m[2]),m[3]*12+Number(m[4])])
 if(spans.some(([a,b],i)=>spans.slice(i+1).some(([c,d])=>a<=d&&c<=b)))flags.push('工作月份有重叠，请核实起止日及工时，避免重复计算。')
 if(/未列每[週周]|排班不固定|工[時时]不[詳详]|hours unknown/i.test(text))flags.push('部分工时缺失或不固定，不能直接折算全职经验。')
 if(/缺[頁页]|缺失|partial transcript|incomplete transcript/i.test(text))flags.push('可能缺少成绩单页面或学历证明。请勿按局部成绩单计算课程占比。')
 if(/pending|尚未[注註][册冊]|尚待核[对對]/i.test(text))flags.push('有待确认或尚未完成的事项，请勿视为已取得证明。')
 if(!duties)flags.push('没有提取到工作记录。课程名称不能证明工作经历。')
 return flags
}
