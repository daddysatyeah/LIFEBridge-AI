import { localize } from '../shared/incident'
import type { Language, Localized } from '../shared/incident'

export const tr = (language: Language) => (en: string, hi: string) => localize(language, [en, hi])
export const groupLabels = {
  observations: ['Visible in media', 'मीडिया में दिख रहा है'],
  reported: ['Reported statements', 'रिपोर्ट किए गए कथन'],
  inferences: ['Possible inferences', 'संभावित अनुमान'],
  conflicts: ['Conflicting details', 'परस्पर विरोधी जानकारी'],
  unknowns: ['Unknowns', 'अज्ञात जानकारी'],
} as const satisfies Record<string, Localized>
