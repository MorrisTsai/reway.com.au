// A numeric correction may fix a misheard digit. It cannot silently turn
// a loss into a gain or a measurement into a percentage. Values and the
// source sentence are checked separately by the revision renderer.
const token=/(?:[<>]=?\s*|[≤≥≈≠=~±+\-−–—$£€¥₹₩%‰°/:×*]\s*|\b(?:minus|plus|negative|positive)\s+){0,3}(?:\d+(?:[.,]\d+)*|\.\d+)(?:\s*(?:%|‰|°\s*[cf]?\b|°|per\s*cent(?:age)?\s+points?\b|per\s*cent\b|permille\b|(?:kg|km|cm|mg|ml|mm|mph|kwh|kw|mw|gb|mb|usd|aud|eur|million|billion|trillion|thousand|dollars?|pounds?|degrees?|hours?|minutes?|seconds?|days?|weeks?|months?|years?)\b))?/giu
function notation(text){
 return [...text.normalize('NFKC').toLowerCase().matchAll(token)].map(([s])=>s
  .replace(/\b(?:minus|negative)\s+|[−–—]/g,'-')
  .replace(/\b(?:plus|positive)\s+/g,'+')
  .replace(/≤/g,'<=').replace(/≥/g,'>=')
  .replace(/per\s*cent(?:age)?\s+points?/g,'pp')
  .replace(/per\s*cent/g,'%').replace(/permille/g,'‰')
  .replace(/\b(dollar|pound|degree|hour|minute|second|day|week|month|year)s\b/g,'$1')
  .replace(/\s+/g,'').replace(/\d+/g,'#'))
}
export function sameQuantityNotation(sentence,revision){
 const a=notation(sentence),b=notation(revision)
 return a.length===b.length&&a.every((n,i)=>n===b[i])
}
