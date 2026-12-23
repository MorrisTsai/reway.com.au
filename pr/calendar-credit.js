// UTC day indices. The caller supplies sorted, unique days and an inclusive
// lower bound. Each continuous run has its own calendar anniversaries.
export const iso=n=>new Date(n*86400000).toISOString().slice(0,10)
export const boundary=m=>Date.UTC(Math.floor(m/12),m%12,1)/86400000
export function shiftMonth(day,n){
 const d=new Date(day*86400000),year=d.getUTCFullYear(),month=d.getUTCMonth()+n
 return Date.UTC(year,month,Math.min(d.getUTCDate(),new Date(Date.UTC(year,month+1,0)).getUTCDate()))/86400000
}
export function calendarCredit(dates,first,cap,target=12,weight=null){
 let credit=0,reached='',previous,anchor,offset,left,right
 for(const d of dates){
  if(d<first)continue
  if(d!==previous+1){anchor=d;offset=0;right=d}
  if(d===right){left=right;right=shiftMonth(anchor,++offset)}
  credit+=(weight?weight(d):1)/(right-left)
  if(!reached&&credit+1e-8>=target)reached=iso(d)
  previous=d
 }
 return {total:Math.min(cap,Math.floor(credit+1e-8)),estimate:Math.min(cap,Math.floor((credit+1e-8)*1000)/1000),reached}
}
