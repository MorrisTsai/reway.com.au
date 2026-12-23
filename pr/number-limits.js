// Input bounds mirror the controls. These are not eligibility thresholds.
export function numberLimits(f){
 return {
  min:0,
  max:f.max??(f.unit==='分'?9:f.unit==='个月'?960:30000),
  step:f.step??(f.unit==='分'?0.5:1)
 }
}
export function numberIssue(f,value){
 if(value==null||value==='')return ''
 const {max,step}=numberLimits(f)
 const invalid='数值无效 · '+f.label
 if(typeof value!=='string'&&typeof value!=='number')return invalid
 const raw=String(value).trim()
 if(!/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw))return invalid
 const n=Number(raw)
 if(!Number.isFinite(n)||n<0)return invalid
 if(n>max)return '超出输入范围 · '+f.label+'（最多 '+max+f.unit+'）'
 // Never round a fraction up to the next admissible count. The catalog
 // increments are decimal powers of ten or half points.
 const [mantissa,power='0']=raw.replace(/^-/,'').toLowerCase().split('e')
 const [integer,tail='']=mantissa.split('.')
 const digits=(integer+tail).replace(/^0+/,'')
 if(!digits)return ''
 if(!n)return invalid
 const sig=digits.replace(/0+$/,'')
 const scale=Number(power)-tail.length+digits.length-sig.length
 // Decimal strings infinitesimally above a cap can round down to it in JS.
 if(n===max&&scale<0&&Number.isInteger(max)&&Number(sig.slice(0,Math.max(0,sig.length+scale)))===max)
  return '超出输入范围 · '+f.label+'（最多 '+max+f.unit+'）'
 if(step==='any')return ''
 const valid=step===0.5?scale>=0||scale===-1&&sig.endsWith('5'):scale>=Math.log10(step)
 if(!valid){
  const hint=f.unit==='天'&&step===0.5?'请按半天精度填写':step===1?(f.unit==='次'?'次数须为整数':/项目数/.test(f.label)?'项目数量须为整数':'须为整数'):
   (f.unit==='分'?'分值无效，':'')+'请按 '+step+' 的间隔填写'
  return invalid+'（'+hint+'）'
 }
 return ''
}

// An invalid value must not count toward a dependent sum or a positive
// decision in another branch. Leave the submitted profile untouched.
export function checkedNumbers(fields,raw){
 const errors=new Map()
 let values=raw
 for(const f of fields){
  if(!f.unit||raw[f.key]==null||raw[f.key]==='')continue
  const message=numberIssue(f,raw[f.key])
  if(!message)continue
  errors.set(f.key,message)
  if(values===raw)values={...raw}
  delete values[f.key]
 }
 return {errors,values}
}

