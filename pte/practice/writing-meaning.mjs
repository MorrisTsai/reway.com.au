// Feedback only. Compare ordered directions and named days within one
// source sentence, so a plausible edit cannot reverse a trend or deadline.
const classes=[
 ['up',/^(?:increas(?:e[ds]?|ing)|ris(?:e[sn]?|ing)|rose|rais(?:e[ds]?|ing)|grew|grow(?:n|s|ing|th)?|gain(?:s|ed|ing)?|climb(?:s|ed|ing)?|surge[ds]?|surging|upward[s]?|doubl(?:e[ds]?|ing)|tripl(?:e[ds]?|ing))$/],
 ['down',/^(?:decreas(?:e[ds]?|ing)|reduc(?:e[ds]?|ing|tions?)|declin(?:e[ds]?|ing)|fall(?:s|en|ing)?|fell|drop(?:s|ped|ping)?|cut(?:s|ting)?|shrink(?:s|ing)?|shrank|shrunk|downward[s]?|halv(?:e[ds]?|ing))$/],
 ['steady',/^(?:unchanged|stable|constant|steady|stabili[sz](?:e[ds]?|ing))$/],
 ['yes',/^(?:approv(?:e[ds]?|al|ing)|accept(?:s|ed|ing|ance)?|authori[sz](?:e[ds]?|ing)|permit(?:s|ted|ting)?)$/],
 ['no',/^(?:reject(?:s|ed|ing|ion)?|refus(?:e[ds]?|al|ing)|den(?:y|ies|ied|ial|ying)|prohibit(?:s|ed|ing|ion)?|ban(?:s|ned|ning)?)$/],
 ['open',/^(?:open(?:s|ed|ing)?|reopen(?:s|ed|ing)?)$/],
 ['close',/^(?:clos(?:e[ds]?|ing|ure)|shut(?:s|ting)?)$/]
]
const day=/^(?:mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)s?$/
function meaning(text){
 const words=text.normalize('NFKC').toLowerCase().match(/[a-z]+/g)||[]
 const result=[]
 for(const word of words){
  const when=word.match(day)
  if(when){result.push(word.slice(0,3));continue}
  if(/^(?:yesterday|today|tomorrow|tonight|midnight|noon|weekday|weekend)s?$/.test(word)){
   result.push(word.replace(/s$/,''));continue
  }
  const hit=classes.find(([,pattern])=>pattern.test(word))
  if(hit)result.push(hit[0])
 }
 return result.join('|')
}
export const sameDirection=(sentence,revision)=>meaning(sentence)===meaning(revision)
