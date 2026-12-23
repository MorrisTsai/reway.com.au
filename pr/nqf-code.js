// Separate alternatives only at catalogue delimiters. Slashes within UK
// award numbers, version suffixes and compound award pairs are significant.
export function qualificationCodes(row){
 const main=row.id===636?row.code.split(/\s*\/\s*/):
  row.id===595?[row.code,...row.code.split('/')]:row.code.split(/,\s*|\s+\/\s+/)
 return [...new Set([...main,...(row.info?.codes||[])])].filter(v=>v&&v!=='See notes')
}
const normalizeCode=v=>v.normalize('NFKC').toUpperCase().replace(/[‐‑‒–—−]/g,'-').replace(/[ \t]+/g,' ')
 .replace(/\bE330 DA\b/g,'E330DA').replace(/\b430- 5\b/g,'430-5')
 .replace(/([A-Z]) +\(/g,'$1(')
const escaped=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&')
const label=/(?:COURSE CODE|PROGRAM(?:ME)? CODE|QUALIFICATION CODE|课程代码|課程代碼)[ :#-]*$/
const denied=/\b(?:NOT\s+(?:YET\s+)?(?:AWARDED|COMPLETED?|CONFERRED|GRADUATED|ISSUED)|NEVER\s+(?:AWARDED|COMPLETED)|DID\s+NOT\s+(?:COMPLETE|GRADUATE)|WITHDRAW(?:N|AL)?|INCOMPLETE|DISCONTINUED|REVOKED|CANCELLED|IN PROGRESS|PENDING|NOT ELIGIBLE|UNFINISHED)\b|未(?:完成|取得|获授|獲授|畢業|毕业|頒發|颁发)|退[学學]|撤[销銷回]|肄[业業]|在[读讀]|尚未取得/
const status=/^\s*(?:(?:AWARD|QUALIFICATION|COURSE|PROGRAM(?:ME)?|COMPLETION)\s+STATUS|授予状[态態]|授予狀態|課程狀態|课程状态)\s*[:：]/
export function codeReader(nqf){
 const index=new Map()
 for(const row of nqf)for(const value of qualificationCodes(row)){
  const key=normalizeCode(value)
  if(!index.has(key))index.set(key,new Set())
  index.get(key).add(row.key)
 }
 const choices=[...index.keys()].sort((a,b)=>b.length-a.length).map(escaped).join('|')
 const pattern=new RegExp('(?<![A-Z0-9_./-])(?:'+choices+')(?![A-Z0-9_(/-]|\\.[A-Z0-9])','g')
 return study=>{
  const hits=new Set(),codes=new Set(),withheld=new Set()
  const lines=study.normalize('NFKC').toUpperCase().split(/\r?\n/)
  for(const [i,line] of lines.entries()){
   const text=normalizeCode(line)
   for(const match of text.matchAll(pattern)){
    const token=match[0]
    if((/^[\d.-]+$/.test(token)||!/\d/.test(token)||token.length<4)&&!label.test(text.slice(Math.max(0,match.index-45),match.index)))continue
    for(const key of index.get(token))hits.add(key)
    codes.add(token)
    const next=lines[i+1]||''
    if(denied.test(line)||status.test(next)&&denied.test(next))withheld.add(token)
   }
  }
  return {hits,codes,withheld}
 }
}
