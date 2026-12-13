import type { Localized, ResourceType } from '../shared/incident'

export const officialEmergency = 'https://112.gov.in/'
export const reviewed = '2026-12-13'
export const types: Record<ResourceType, Localized> = {
  emergency: ['Emergency services', 'आपातकालीन सेवाएँ'],
  child: ['Child protection', 'बाल संरक्षण'],
  relief: ['Relief organizations', 'राहत संगठन'],
  shelter: ['Shelter', 'आश्रय'],
  food: ['Food assistance', 'खाद्य सहायता'],
  police: ['Police services', 'पुलिस सेवाएँ'],
  ambulance: ['Ambulance information', 'एम्बुलेंस की जानकारी'],
  highway: ['Highway support', 'राजमार्ग सहायता'],
}

export interface Resource {
  id: string
  type: ResourceType
  title: Localized
  description: Localized
  jurisdiction: 'india' | 'delhi' | 'maharashtra'
  url: string
  number?: string
}
export const resources: Resource[] = [
  { id: 'erss', type: 'emergency', title: ['Emergency Response Support System', 'आपातकालीन प्रतिक्रिया सहायता प्रणाली'], description: ['Police, fire and rescue, and medical emergencies across India.', 'भारत में पुलिस, अग्निशमन, बचाव और चिकित्सा आपातस्थिति के लिए।'], jurisdiction: 'india', number: '112', url: officialEmergency },
  { id: 'ncrb', type: 'police', title: ['Digital Police · Citizen Services', 'डिजिटल पुलिस · नागरिक सेवाएँ'], description: ['Official police station locator and information for families of missing persons.', 'थाने खोजने और लापता लोगों के परिवारों के लिए जानकारी का आधिकारिक पोर्टल।'], jurisdiction: 'india', url: 'https://digitalpolice.gov.in/' },
  { id: 'nas', type: 'ambulance', title: ['National Health Mission', 'राष्ट्रीय स्वास्थ्य मिशन'], description: ['Official information on state and union territory ambulance and patient transport services.', 'राज्यों और केंद्र शासित प्रदेशों की एम्बुलेंस और रोगी परिवहन सेवाओं की आधिकारिक जानकारी।'], jurisdiction: 'india', url: 'https://nhm.gov.in/nrhm-components/index1.php?lang=1&level=2&lid=189&sublinkid=1217' },
  { id: 'nhai', type: 'highway', title: ['NHAI · Rajmargyatra', 'एनएचएआई · राजमार्गयात्रा'], description: ['National Highways Authority of India services for national highway users.', 'राष्ट्रीय राजमार्ग उपयोगकर्ताओं के लिए भारतीय राष्ट्रीय राजमार्ग प्राधिकरण की सेवाएँ।'], jurisdiction: 'india', url: 'https://rajmargyatra.nhai.gov.in/aboutus' },
  { id: 'ndma', type: 'relief', title: ['NDMA · SACHET', 'एनडीएमए · सचेत'], description: ['Official disaster alerts and safety guidance from the National Disaster Management Authority.', 'राष्ट्रीय आपदा प्रबंधन प्राधिकरण की आधिकारिक आपदा चेतावनी और सुरक्षा जानकारी।'], jurisdiction: 'india', url: 'https://sachet.ndma.gov.in/DosDont' },
  { id: 'redcross', type: 'relief', title: ['Indian Red Cross Society', 'भारतीय रेड क्रॉस सोसायटी'], description: ['National humanitarian organization with State and Union Territory branches. Contact the local branch about support.', 'राज्य और केंद्र शासित प्रदेश की शाखाओं वाला मानवतावादी संगठन। सहायता के बारे में स्थानीय शाखा से पूछें।'], jurisdiction: 'india', url: 'https://www.indianredcross.org/ircs/aboutus/governance/' },
  { id: 'vatsalya', type: 'child', title: ['Child Helpline · Mission Vatsalya', 'बाल हेल्पलाइन · मिशन वात्सल्य'], description: ['Support for children in distress. Use 112 for immediate danger.', 'संकट में बच्चों के लिए सहायता। तत्काल खतरे में 112 पर फ़ोन करें।'], jurisdiction: 'india', number: '1098', url: 'https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=1933794&lang=2&reg=48' },
  { id: 'delhi-shelter', type: 'shelter', title: ['Delhi Shelter Homes', 'दिल्ली आश्रय गृह'], description: ['Delhi Urban Shelter Improvement Board. Confirm access directly with the control room.', 'दिल्ली शहरी आश्रय सुधार बोर्ड। पहुँच की पुष्टि नियंत्रण कक्ष से करें।'], jurisdiction: 'delhi', number: '14461', url: 'https://delhishelterboard.in/main/wp-content/uploads/2026/11/D-636-Winter-Action-Plan-2026-27.pdf#page=5' },
  { id: 'ahilyanagar-shelter', type: 'shelter', title: ['Ahilyanagar Municipal Corporation', 'अहिल्यानगर नगर निगम'], description: ['Urban homeless shelter program for Ahilyanagar. Ask the municipality about access.', 'अहिल्यानगर में शहरी बेघरों के लिए आश्रय योजना। पहुँच के लिए नगर निगम से पूछें।'], jurisdiction: 'maharashtra', url: 'https://amc.gov.in/en/nulm/' },
  { id: 'nfsa', type: 'food', title: ['National Food Security Portal', 'राष्ट्रीय खाद्य सुरक्षा पोर्टल'], description: ['Find listed district food and civil supplies offices by state or union territory.', 'राज्य या केंद्र शासित प्रदेश के अनुसार सूचीबद्ध ज़िला खाद्य और नागरिक आपूर्ति कार्यालय खोजें।'], jurisdiction: 'india', url: 'https://nfsa.gov.in/portal/district_food_and_supply_offices' },
  { id: 'delhi-food', type: 'food', title: ['Delhi Food and Supplies Department', 'दिल्ली खाद्य एवं आपूर्ति विभाग'], description: ['Delhi’s public distribution and ration information. Confirm eligibility and availability with the department.', 'दिल्ली की सार्वजनिक वितरण और राशन जानकारी। पात्रता और उपलब्धता विभाग से पूछें।'], jurisdiction: 'delhi', url: 'https://fsd.delhi.gov.in/des/ration-card' },
  { id: 'maharashtra-food', type: 'food', title: ['Maharashtra Food and Civil Supplies', 'महाराष्ट्र खाद्य एवं नागरिक आपूर्ति'], description: ['Public distribution and food assistance information for Maharashtra.', 'महाराष्ट्र में सार्वजनिक वितरण और खाद्य सहायता की जानकारी।'], jurisdiction: 'maharashtra', url: 'https://mahafood.gov.in/' },
]
