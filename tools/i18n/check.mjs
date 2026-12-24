// Compares every language file with the text in the site.
//   node tools/i18n/check.mjs            list what is missing, unused or has the wrong placeholders
//   node tools/i18n/check.mjs --update   add missing entries as "" (to translate) and drop unused ones
import fs from 'node:fs'
import path from 'node:path'
import {languages} from '../../i18n/languages.js'
import {extract,site} from './extract.mjs'
const update=process.argv.includes('--update'),groups=extract()
const holes=s=>[...new Set([...s.matchAll(/\{(\d+)[|}]/g)].map(m=>m[1]))].sort().join()
let problems=0
for(const l of languages.slice(1)){
 const dir=path.join(site,'i18n',l.code)
 fs.mkdirSync(dir,{recursive:true})
 const have={}
 for(const g of Object.keys(groups)){const f=path.join(dir,g+'.json');have[g]=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{}}
 const all=Object.assign({},...Object.values(have))
 for(const [g,strings] of Object.entries(groups)){
  if(!strings.size)continue // e.g. the services folder is not on this computer
  const next={}
  let missing=0,wrong=0
  for(const [s,file] of strings){
   const v=have[g][s]||all[s]||''
   next[s]=v
   if(!v){missing++;if(!update&&missing<=20)console.log(`${l.code}/${g}: no translation (${file}) ${s.slice(0,100)}`)}
   else if(holes(s)!==holes(v)){wrong++;console.log(`${l.code}/${g}: placeholders differ: ${s.slice(0,80)} => ${v.slice(0,80)}`)}
  }
  const unused=Object.keys(have[g]).filter(k=>!strings.has(k)).length
  if(update)fs.writeFileSync(path.join(dir,g+'.json'),JSON.stringify(next,null,1)+'\n')
  console.log(`${l.code}/${g}: ${strings.size} strings, ${missing} missing, ${wrong} wrong, ${unused} unused`)
  problems+=missing+wrong
 }
}
if(problems&&!update)process.exitCode=1
