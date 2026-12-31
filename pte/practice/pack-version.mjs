// The helper uses a three-part release number. Windows file versions may
// also include a fourth numeric component. Unknown versions are not upgrades.
function release(value){
 if(typeof value!=='string')return
 const m=value.trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?$/i)
 if(!m)return
 const parts=m.slice(1).map(n=>Number(n??0))
 if(parts.every(Number.isSafeInteger))return parts
}
export function newerPack(available,installed){
 const next=release(available),current=release(installed)
 if(!next||!current)return false
 const diff=next.findIndex((n,i)=>n!==current[i])
 return diff>=0&&next[diff]>current[diff]
}
