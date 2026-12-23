export const awards={
 rmit:'RMIT · Bachelor of Health Science / Bachelor of Applied Science (Osteopathy)',
 vu:'Victoria University · Bachelor of Science (Osteopathy) / Master of Health Science (Osteopathy)',
 scu:'Southern Cross University · Bachelor of Clinical Sciences (Osteopathic Studies) / Master of Osteopathic Medicine',
 rmitOld:'RMIT · Bachelor of Applied Science (Clinical Science) / Master of Osteopathy',
 unitec:'Unitec NZ · Bachelor of Applied Science (Human Biology) / Master of Osteopathy · 仅限 ANZOC 认可期间'
}

const titles=new Map(Object.entries(awards).map(([id,label])=>[normalize(label.split(' · ')[1]),id]))
function normalize(s){
 return s.toLowerCase().replace(/^(?:award title|degree|qualification|qualification awarded)\s*[:：]\s*/,'').replace(/\s*\/\s*/g,'/').replace(/\s+/g,' ').trim()
}
export function jointAward(a,b){
 return a&&b&&titles.has(normalize(a+' '+b))
}
export function osteoQualification(parsed){
 const lines=parsed?.degreeLines||[]
 for(let i=0;i<lines.length;i++){
  const id=titles.get(normalize(lines[i]))||titles.get(normalize(lines[i]+' '+(lines[i+1]||'')))
  if(id)return {id,label:awards[id],date:parsed.exact||'',conflict:!!parsed.conflict,group:parsed.selected||'1',line:i+1}
 }
 return null
}
