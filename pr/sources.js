export const home = 'https://immi.homeaffairs.gov.au/visas/working-in-australia/'
export const list = home+'skill-occupation-list'
export const directory = home+'skills-assessment/assessing-authorities'
export const vet = 'https://www.vetassess.com.au/check-my-occupation/professional-occupations/'
export const authorities = {
  VETASSESS:'www.vetassess.com.au/check-my-occupation',
  APharmC:'www.pharmacycouncil.org.au/pharmacist/skills-assessment/',
  ASMIRT:'asmirt.org/wp-content/uploads/2024/07/Overseas-Assessment-FAQs-Jul-2024.pdf',
  SPA:'www.speechpathologyaustralia.org.au/Common/Uploaded%20files/Smart%20Suite/Smart%20Library/427e04bd-c11c-48f0-974b-27378ea90337/202601-OSQCA-Application-form.pdf',
  TRA:'www.tradesrecognitionaustralia.gov.au/programs',
  ACS:'www.acs.org.au/msa/assessment-pathway/general-skills.html',
  MedBA:'www.medicalboard.gov.au/registration/international-medical-graduates.aspx',
  'Engineers Australia':'www.engineersaustralia.org.au/migrants/migration-skills-assessment',
  ANMAC:'anmac.org.au/skilled-migrants/full-skills-assessment',
  IML:'managersandleaders.com.au/migration-skills-assessment/skills-assessment-guide/',
  'Community Work Australia':'www.communitywork.org.au/skills-assessment/occupations-we-assess',
  AITSL:'www.aitsl.edu.au/teacher-migration-services/skills-assessments/application-process',
  CAANZ:'www.charteredaccountantsanz.com/migration-skills-assessment',
  CPAA:'www.cpaaustralia.com.au/migration-services/migration-to-australia',
  IPA:'www.publicaccountants.org.au/migration-assessments/qualifications-assessments/',
  ACECQA:'www.acecqa.gov.au/qualifications-0/apply-migration-skills-assessment',
  APS:'psychology.org.au/study-careers/assessment-of-overseas-qualifications',
  AMSA:'www.amsa.gov.au/qualifications-training/international-qualifications/immigration-skills-assessment-mariners',
  AIMS:'aims.org.au/Web/Services/Qualification-Assessment.aspx',
  CMBA:'www.chinesemedicineboard.gov.au/Registration/Internationally-qualified-Chinese-medicine-practitioners/Immigration',
  CASA:'www.casa.gov.au/licences-and-certificates/pilots/pilot-licences/military-and-international-licences/apply-skills-assessment',
  ADC:'www.adc.org.au/internationally-qualified-dental-practitioners/dentists/skills-assessment/',
  NAATI:'www.naati.com.au/migration-assessments/',
  AACA:'aaca.org.au/migration-assessments/',
  CCEA:'www.ccea.com.au/skills-assessment-requirements',
  DAA:'dietitiansaustralia.org.au/working-dietetics/skills-recognition-australia/skills-assessment-visa',
  ANZSNM:'www.anzsnm.org.au/resources/overseas-qualifications/',
  OTC:'otcouncil.com.au/practitioner-assessment/assessment-for-migration/',
  OCANZ:'ocanz.org/examination/migration/',
  AOPA:'www.aopa.org.au/membership/how-to-apply/full-membership/2-the-non-accredited-qualification-pathway/',
  AOAC:'osteopathiccouncil.org.au/qualification-skills-assessment/assessment-for-general-skilled-migration-to-australia/',
  ACPSEM:'www.acpsem.org.au/Our-Professions/Skills-Assessment-for-General-Skilled-Migration-Purposes',
  APC:'physiocouncil.com.au/international-physiotherapists/assessment-for-skilled-migration',
  PodBA:'www.podiatryboard.gov.au/Registration-Endorsement/Internationally-qualified-podiatrists/Skills-assessment-for-migration',
  AIQS:'www.aiqs.com.au/migration-skills-assessments',
  AASW:'my.aasw.asn.au/s/mea-picker',
  ISNSW:'www.surveyors.org.au/resources/migration-assessments/',
  AVBC:'avbc.asn.au/for-veterinarians/skills-assessment-for-migration/'
}
export function source(name){
  const url=authorities[name.split(' (')[0]]
  return url?'https://'+url:directory
}
