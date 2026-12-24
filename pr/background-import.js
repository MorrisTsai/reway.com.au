import {t,sourceText} from '../i18n/i18n.js'
const fields={
 homeCountry:'现居国家或地区|現居國家或地區|现居国家|現居國家|现居|現居|country of residence|homeCountry',
 homeState:'所在州|州或领地|州或領地|state|homeState',
 citizenship:'国籍|國籍|citizenship|nationality',
 birthMonth:'出生年月|birth month|birthMonth',
 currentVisa:'当前澳洲签证|當前澳洲簽證|目前澳洲簽證|签证|簽證|current visa|currentVisa',
 visaExpiry:'签证到期日|簽證到期日|visa expiry|visaExpiry',
 familyStatus:'伴侣情况|伴侶情況|伴侶狀況|partner status|familyStatus',
 regionalChoice:'偏远地区意向|偏遠地區意向|regional preference|regionalChoice',
 desire:'期望职业|期望職業|目标职业|目標職業|desired occupation|desire'
}
const keys=new Map(Object.entries(fields).flatMap(([id,list])=>list.split('|').map(k=>[k.toLowerCase(),id])))
const choices={单身:'single',單身:'single',有伴侶:'partner',有伴侣:'partner',無配偶或事實伴侶:'single',有配偶或事實伴侶:'partner',願意:'yes',不願意:'no',都可以:'either',澳洲:'AU',澳大利亞:'AU',中國:'CN',台灣:'TW',臺灣:'TW',無澳洲簽證:'无澳洲签证'}
export function readBackground(text){
 const values={}
 for(const line of text.split(/\r?\n/)){
  const m=line.match(/^\s*([^:：=]+?)\s*[:：=]\s*(.+?)\s*$/)
  const key=m&&keys.get(m[1].toLowerCase())
  if(key&&m[2].trim()){
   if(Object.hasOwn(values,key))throw Error('同一字段出现多次，请检查是否混入其他人的资料。')
   values[key]=Object.hasOwn(choices,m[2])?choices[m[2]]:m[2].trim()
  }
 }
 return values
}
export function backgroundImport(host,update){
 const input=host.querySelector('[type=file]'),status=host.querySelector('.background-status')
 const get=id=>host.querySelector('#'+id)
 let token=0
 const reset=()=>{token++;input.value='';status.textContent=''}
 async function receive(files){
  const version=++token
  if(files.length!==1){status.textContent='01 一次只接收一份个人背景文件。请将其他材料分别放入 02、03、04。';return}
  try{
   const [file]=files
   if(!/\.(txt|json)$/i.test(file.name)||/^0[234][\s_-]/.test(file.name))throw Error('请在这里放入个人背景 TXT 或 JSON 文件。')
   if(file.size>128*1024)throw Error('背景文件过大，请使用 128 KB 以内的文字文件。')
   const text=await file.text()
   if(version!==token)return
   const record=/\.json$/i.test(file.name)?Object.entries(JSON.parse(text)).filter(([,v])=>typeof v==='string'||typeof v==='number').map(([k,v])=>k+'='+String(v).replace(/[\r\n]/g,' ')).join('\n'):text
   const values=readBackground(record)
   const skipped=[],apply=[]
   for(const [key,value] of Object.entries(values)){
    const field=get(key),copy=field.cloneNode(true)
    if(copy.options)copy.value=[...copy.options].find(o=>o.value.toLowerCase()===value.toLowerCase()||o.text===value||sourceText(o)===value)?.value||''
    else copy.value=field.id==='currentVisa'?t(value):value
    if(!copy.value||!copy.validity.valid||copy.maxLength>0&&value.length>copy.maxLength||field.value&&field.value!==copy.value){
     skipped.push(field.closest('label').firstChild.textContent.trim());continue
    }
    apply.push([field,copy.value])
   }
   if(!apply.length&&!skipped.length)throw Error('没有识别到背景字段，请参考模板填写。')
   for(const [field,value] of apply)field.value=value
   update()
   const count=apply.filter(([f,v])=>f.value===v).length
   status.textContent=file.name+' · 已带入 '+count+' 项，可直接修改。'+(skipped.length?'以下字段有冲突或格式错误，保留原值：'+skipped.join('、'):'')

  }catch(e){status.textContent=e instanceof SyntaxError?'JSON 格式错误，请检查文件。':e.message}
 }
 input.onchange=()=>{const files=[...input.files];input.value='';receive(files)}
 return {receive,reset}
}

