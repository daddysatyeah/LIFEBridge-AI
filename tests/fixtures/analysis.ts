import type { Language } from '../../shared/incident'
import type { Analysis } from '../../shared/schema'

export function sampleAnalysis(language: Language = 'en'): Analysis {
  const en = language === 'en'
  return {
    language, category: 'flood', urgency: 'immediate',
    summary: en ? 'The fictional school area may be affected by flooding.' : 'काल्पनिक स्कूल का इलाका बाढ़ से प्रभावित हो सकता है।',
    observations: [{ text: en ? 'The illustration shows water in front of a school.' : 'चित्र में स्कूल के सामने पानी दिखता है।', sourceIds: ['E1'] }],
    reported: [
      { text: en ? 'The text says the main road is blocked.' : 'टेक्स्ट के अनुसार मुख्य सड़क बंद है।', sourceIds: ['T1'] },
      { text: en ? 'The voice note reports an open main road.' : 'ऑडियो में मुख्य सड़क खुली बताई गई है।', sourceIds: ['E2'] },
    ],
    inferences: [{ text: en ? 'Access may be limited.' : 'पहुँच सीमित हो सकती है।', sourceIds: ['T1', 'E1'] }],
    conflicts: [{ text: en ? 'The text and voice note disagree about road access.' : 'सड़क की स्थिति पर टेक्स्ट और ऑडियो में अलग जानकारी है।', sourceIds: ['T1', 'E2'] }],
    unknowns: [{ text: en ? 'Number of people affected.' : 'प्रभावित लोगों की संख्या।', sourceIds: ['T1'] }],
    priorityActions: [1, 2, 0], followUpQuestions: [2, 0], resourceCategories: ['relief', 'shelter'],
  }
}
