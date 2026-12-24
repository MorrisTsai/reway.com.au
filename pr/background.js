import {lang,t} from '../i18n/i18n.js'
// Only the local profile receives these fields. Keep them out of document extraction.
export function backgroundFields(root,onChange){
 const get=id=>root.querySelector('#'+id)
 const home=get('homeCountry'),nationality=get('citizenship'),birth=get('birthMonth')
 const names=new Intl.DisplayNames([lang],{type:'region'})
 const codes='AU CN TW HK MO MY SG NZ IN US GB CA JP KR VN ID TH PH AF AL DZ AD AO AG AR AM AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CF TD CL CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IR IQ IE IL IT JM JO KZ KE KI KP KW KG LA LV LB LS LR LY LI LT LU MG MW MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NI NE NG MK NO OM PK PW PS PA PG PY PE PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TL TG TO TT TN TR TM TV UG UA AE UY UZ VU VA VE YE ZM ZW'.split(' ')
 for(const select of [home,nationality]){
  for(const code of codes)select.add(new Option(names.of(code),code))
  select.add(new Option('其他或未列出','other'))
 }
 const now=new Date()
 birth.max=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')
 function sync(){
  get('homeStateRow').hidden=home.value!=='AU'
  if(home.value!=='AU')get('homeState').value=''
  get('visaExpiryRow').hidden=['无澳洲签证',t('无澳洲签证')].includes(get('currentVisa').value.trim())
  if(get('visaExpiryRow').hidden)get('visaExpiry').value=''
 }
 root.addEventListener('input',e=>{if(e.target.id!=='desire'){sync();onChange()}})
 sync()
 return {
  ready:()=>!!home.value&&birth.validity.valid&&get('visaExpiry').validity.valid,
  clear(){for(const el of root.querySelectorAll('select,input'))el.value='';sync()},
  read(){
   const parts=[]
   for(const [id,key] of [['homeCountry','现居'],['homeState','所在州'],['citizenship','国籍'],['birthMonth','出生年月'],['currentVisa','当前澳洲签证'],['visaExpiry','到期日'],['familyStatus','伴侣情况'],['regionalChoice','偏远地区意向']]){
    const f=get(id)
    if(f.value.trim())parts.push(key+' '+(f.selectedOptions?.[0]?.text||f.value.trim()))
   }
   const p={visa:parts.join('，')}
   if(birth.value){
    const [y,m]=birth.value.split('-').map(Number)
    const age=now.getFullYear()-y-Number(now.getMonth()+1<m)
    if(m!==now.getMonth()+1&&age>=16&&age<=100)p.age=String(age)
   }
   const regional=get('regionalChoice').value
   if(regional)p.regional=regional==='either'?'yes':regional
   if(get('familyStatus').value==='single')p.partner='single'
   return p
  }
 }
}
