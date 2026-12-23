import {qualifications} from './tra-reference.js'
const barred=new Set(['341111','341112','334111','334116','342111'])
export function tradeRef(x){
 const code=Object.values(x.codes).find(k=>Object.hasOwn(qualifications,k))
 const options=qualifications[code]?.filter(([id,title])=>!(id==='SIT40521'&&title.endsWith('Commercial Cookery')))
 return {code,options,excluded:Object.values(x.codes).some(k=>barred.has(k))}
}
