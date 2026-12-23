import {tradeRef} from './trade-reference.js'

// Editorial navigation terms only. Never feed these into assessment rules.
// A shared code can represent multiple listings (e.g. child care workers).
const directions=new Map()
for(const line of `221111 221112 221113 221213|Accounting|Accountancy|会计|會計|会计学|會計學
312512|Mechanical Engineering Technology|機械工程技術|机械工程技术
221213|Auditing
221112|Management Accounting
221113|Taxation
132211 221212|Corporate Finance|Financial Management
252211|Acupuncture|針灸|针灸
252214|Traditional Chinese Medicine|Chinese Medicine|中醫學|中医学
131113|Advertising Management
111111 111211|Executive Management
132311|Human Resource Management|Human Resources Management
133612|Procurement Management
131114|Public Relations Management
131112|Sales and Marketing Management
133611|Supply Chain Management
233911|Aeronautical Engineering|Aerospace Engineering
233912|Agricultural Engineering
233913|Biomedical Engineering
233111|Chemical Engineering|化學工程|化学工程
233211|Civil Engineering|土木工程
233311|Electrical Engineering|電機工程|电气工程
312311|Electrical Drafting
312411|Electronic Drafting
233411|Electronics Engineering|Electronic Engineering
133211|Engineering Management
233999|Mechatronics Engineering
233914|Engineering Technology
233915|Environmental Engineering|環境工程|环境工程
233212|Geotechnical Engineering
233511|Industrial Engineering
233112|Materials Engineering
233512|Mechanical Engineering|機械工程|机械工程
312511|Mechanical Drafting
233611|Mining Engineering
233916|Naval Architecture
233612|Petroleum Engineering
233513|Production Engineering|Plant Engineering
233214|Structural Engineering|結構工程|结构工程
263311|Telecommunications Engineering
313212|Telecommunications Field Engineering
263312|Telecommunications Network Engineering
313213|Telecommunications Network Planning
313214|Telecommunications Technology
233215|Transport Engineering|Transportation Engineering
231111|Fixed Wing Aviation|Aviation (Flying)
231114|Helicopter Operations
253211|Anaesthesiology|Anaesthesia
253312|Cardiology
253512|Cardiothoracic Surgery
253313|Clinical Haematology
253911|Dermatology
253917|Diagnostic Radiology|Interventional Radiology
253912|Emergency Medicine
253315|Endocrinology
253316|Gastroenterology
253111|General Practice
253317|Intensive Care Medicine
253314|Medical Oncology
253999|Sports Medicine
253318|Neurology
253513|Neurosurgery
253913|Obstetrics and Gynaecology
253914|Ophthalmology
253514|Orthopaedic Surgery
253515|Otolaryngology
253516|Paediatric Surgery
253321|Paediatrics
253915|Pathology
253517|Plastic and Reconstructive Surgery
253411|Psychiatry
253918|Radiation Oncology
253322|Renal Medicine|Nephrology
253112 253111|Medicine|Medicine and Surgery|臨床醫學|临床医学
253323|Rheumatology
253311|General Medicine
253399|Infectious Diseases Medicine
253511|General Surgery
253324|Respiratory Medicine
253518|Urology
253521|Vascular Surgery
261313 261312 261311|Computer Science|Computing Science|計算機科學|计算机科学|資訊工程|資訊科學
261313|Software Engineering|軟體工程|软件工程
261312|Software Development
261311|Computer Programming
135111 135199|Information Technology Management
263111 263112 263113|Computer Networking|Computer Networks
262114|Cyber Security Governance
262115|Cyber Security Risk Assessment
262116 261315 262112|Cyber Security|Cybersecurity|Information Security|資訊安全|信息安全
262117|Cyber Security Architecture
261315|Cyber Security Engineering
262118|Cyber Security Operations
224114|Data Analytics|Data Analysis|數據分析|数据分析
224115|Data Science|資料科學|數據科學|数据科学
262111|Database Administration|Database Management
261316|DevOps Engineering
261111 261112|Information Systems|Business Information Systems|資訊系統|信息系统
135112|IT Project Management
263211|Software Quality Assurance
263299 263212|IT Support
263213|Systems Testing
223211|IT Education
261211|Multimedia Computing
261317|Penetration Testing|Ethical Hacking
261399|Mobile Application Development
261314|Software Testing
262113|Systems Administration
313113|Web Administration
261212|Web Development
232111|Architecture|建築學|建筑学
271111 271311|Law|Laws|Juris Doctor|法律|法學|法学
134111|Childcare Management
421111|Childcare|Early Childhood Education and Care
241111|Early Childhood Education|Teaching (Early Childhood)|幼兒教育|幼儿教育|學前教育|学前教育
421114|School Age Education and Care
252111|Chiropractic|Chiropractic Science
272311|Clinical Psychology
272312|Educational Psychology
272313|Organisational Psychology|Organizational Psychology
272399 272311 272312 272313|Psychology|心理學|心理学
411711|Community Work|Community Services
411712|Disability Services
411713|Family Support
411715|Residential Care
134214|Welfare Management
272613|Social Welfare
411716|Youth Work
252311|Specialist Dentistry
252312|Dentistry|Dental Surgery|Dental Medicine|牙醫學|口腔医学
251111|Dietetics|Nutrition and Dietetics
411411 254418 254499|Nursing|護理|护理|護理學|护理学
254111|Midwifery
254211|Nursing Education
254311 134212|Nursing Management
254411|Nurse Practitioner
254212|Nursing Research
254412|Aged Care Nursing
254413|Child and Family Health Nursing
254414|Community Health Nursing
254415|Critical Care Nursing|Emergency Nursing
254416|Developmental Disability Nursing
254417|Rehabilitation Nursing
254421|General Practice Nursing
254418|Medical Nursing
254422|Mental Health Nursing
254425|Paediatric Nursing
254423|Perioperative Nursing
254424|Surgical Nursing
251511 251513|Pharmacy|藥學|药学
272412|Interpreting
272413|Translation
272412 272413|Translation and Interpreting|翻譯|翻译
231215|Marine Surveying
231212|Marine Engineering
231213 231214|Nautical Science
251211|Diagnostic Radiography|Medical Imaging
251212|Radiation Therapy
251214|Sonography|Medical Ultrasound
234611|Medical Laboratory Science|Laboratory Medicine
311213|Medical Laboratory Technology
311216|Pathology Collection
241311|Middle School Education
241213|Primary Education|Teaching (Primary)|小學教育|小学教育
241411|Secondary Education|Teaching (Secondary)|中學教育|中学教育
241599 241511|Special Education|Special Needs Education
241512|Deaf Education
241513|Vision Impairment Education
251213|Nuclear Medicine Technology
252411|Occupational Therapy|職能治療|作业治疗
251411|Optometry
251912|Prosthetics and Orthotics
252112|Osteopathy
252511|Physiotherapy|Physical Therapy|物理治療|物理治疗
252611|Podiatry
233213|Quantity Surveying
272511|Social Work|社會工作|社会工作|社工
252712|Speech Pathology|Speech and Language Therapy
232212|Surveying
234711|Veterinary Science|Veterinary Medicine|獸醫學|兽医学|獸醫|兽医
334112|Mechanical Services Plumbing
394112|Cabinet Making
334117|Fire Protection Plumbing
394113|Furniture Making
399914|Optical Technology
399999|Technical Trades
361199|Animal Training
142112|Antiques and Collectables
611111|Auctioneering
121312|Beef Cattle Production
252299|Complementary Therapies
234911|Cultural Materials Conservation
599212|Court Operations
121299 121216|Crop Production
361111|Dog Training
452318|Racing Integrity
451815|First Aid Education
121212|Floriculture
121215|Viticulture
272411|History|歷史學|历史学
361115|Kennel Management
121399|Livestock Production
234516|Marine Biology
311299|Medical Technology
234913|Meteorology
312913|Underground Mine Management
121411|Mixed Farming
452323 452322|Sports Officiating
234314|Park Management
399599|Technical Theatre
311414 311499|Laboratory Technology
361211|Shearing
121322|Sheep Production
139999|Specialist Management
611112|Livestock Agency
121217|Sugar Cane Production
451799|Travel Operations
121218|Turf Management
242111 242112|Higher Education Teaching
234213|Oenology|Winemaking`.split('\n')){
 const [codes,...fields]=line.split('|')
 for(const code of codes.split(' ')){
  if(!directions.has(code))directions.set(code,[])
  directions.get(code).push(...fields)
 }
}
export function discoveryFields(row){
 if(!row.authorities?.length||row.conflict)return []
 const fields=new Set(directions.get(row.code)||[])
 if(row.authorities.includes('TRA')){
  for(const [,title] of tradeRef(row).options||[]){
   const term=title.match(/^(?:Certificate (?:II|III|IV) in|(?:Advanced )?Diploma of) (.+)$/i)?.[1]
   // The generic title "Diploma of Engineering" is not evidence of
   // a mechanical specialisation. Its exact qualification code is still searchable.
   if(term&&!/^engineering$/i.test(term))fields.add(term)
  }
 }
 return [...fields]
}
