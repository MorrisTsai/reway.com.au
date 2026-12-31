import {asqListVerdict} from './asq-list.mjs?v=1'

// A recording outranks the optional input. Older history can carry a
// transcript without an audio flag. An absent transcript alone must never
// turn the ungraded typed fallback into evidence about a recording.
export function recordedShort(h,d=h.estimate){
 return !!h.audio||h.audio==null&&[d?.transcript,d?.recognized].some(s=>typeof s==='string'&&s.trim())
}
export function listResult(h,d=h.estimate){
 if(h.type!=='ASQ'||!d||h.skipped||d.gate||d.review?.uncertain)return null
 const response=recordedShort(h,d)?d.transcript:h.answer??d.transcript
 return asqListVerdict(h.id,response)
}
export function staleList(h,d=h.estimate){
 const n=listResult(h,d)
 return n!==null&&n!==d.traits?.content
}

export function responseMode(h){
 if(h.type!=='ASQ')return ''
 if(recordedShort(h))return 'audio'
 if(h.audio===false||typeof h.answer==='string'&&h.answer.trim())return 'typed'
 return 'unknown'
}
