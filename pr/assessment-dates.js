import {checkedNumbers} from './number-limits.js'
import {dayIndex} from './acs-days.js'

export const calendarLimits=Object.freeze({min:'1900-01-01',max:'2099-12-31'})
export function checkedInputs(fields,raw){
 const numbers=checkedNumbers(fields,raw)
 const {errors}=numbers
 let {values}=numbers
 for(const f of fields){
  if(f.unit)continue
  const v=raw[f.key]
  if(v==null||v==='')continue
  if(f.multiline){
   if(typeof v==='string')continue
   errors.set(f.key,'文本格式无效 · '+f.label)
  }else if(f.date){
   if(dayIndex(v)!==null)continue
   const outside=typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&(v<calendarLimits.min||v>calendarLimits.max)
   errors.set(f.key,'日期无效 · '+f.label+(outside?'（超出试算范围 1900–2099）':''))
  }else{
   // HTML selects emit strings. Object.hasOwn alone coerces ['yes'] to 'yes'.
   if(typeof v==='string'&&(f.values?Object.hasOwn(f.values,v):v==='yes'||v==='no'))continue
   errors.set(f.key,'选项无效 · '+f.label)
  }
  if(values===raw)values={...raw}
  delete values[f.key]
 }
 return {errors,values}
}
