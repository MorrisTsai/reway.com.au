// Follow the printed column order. An identifier is optional, never invented.
export function tableHeading(line){
 if(!/\b(?:unit|subject|course|module|title)\b|科目|课程|課程|科名/i.test(line))return
 const names=line.match(/\b(?:credit points?|credits?|ects|marks?|scores?|grade points?(?: average)?|grades?|results?|gpa)\b|學分|学分|分數|分数|等級|等级|績點|绩点|成绩|成績/gi)||[]
 const order=names.map(s=>/credit|ects|学分|學分/i.test(s)?'credit':/grade points?|gpa|績點|绩点/i.test(s)?'gpa':/grade|result|等级|等級|成绩|成績/i.test(s)?'grade':'mark')
 if(!order.includes('credit')||new Set(order).size!==order.length)return
 return {order,code:/\b(?:code|id|number|no)\b|科号|科號|課號|课号|代码|代碼|編號|编号/i.test(line)}
}
export const numericGrade=v=>/^\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)?%?$/.test(v)
export function tableRow(line,heading){
 if(!heading||/^(?:statement of results|academic transcript|total|cumulative|semester|trimester|term|year|credits?|gpa|page|issued|study period|学分|學分|总计|總計|合計|合计|\d{4}\s+(?:semester|study period|term))\b/i.test(line))return
 const {order}=heading
 const tokens=line.replace(/(\d)\s*\/\s*(?=\d)/g,'$1/').split(/\s+/).filter(s=>s!=='|')
 if(tokens.length<=order.length)return
 const tail=tokens.splice(-order.length)
 const values=Object.fromEntries(order.map((key,i)=>[key,tail[i]]))
 if(!/^\d+(?:\.\d+)?$/.test(values.credit)&&!/^[-–—]$/.test(values.credit))return
 if(values.mark&&!numericGrade(values.mark)&&!/^[-–—]$/.test(values.mark))return
 if(values.grade?.length>15||values.gpa?.length>15)return
 const split=tokens.length>1&&(/^(?=.*\d)[\p{L}\d./_-]+$/u.test(tokens[0])&&(heading.code||/^[A-Z]{2,9}[-]?\d{2,6}[A-Z]?$/i.test(tokens[0]))||heading.code&&/^\S+\s*[|]/.test(line))
 values.code=split?tokens.shift():''
 values.title=tokens.join(' ')
 if(!/\p{L}/u.test(values.title))return
 return values
}
