import { guidance } from '../shared/guidance'
import { claimGroups, localize } from '../shared/incident'
import type { Plan } from './evidence'
import { groupLabels, tr } from './i18n'

export type BriefFields = { sourceDetails: boolean; location: boolean }

export function createRescueBrief(plan: Plan, actions: string[], fields: BriefFields, title: string, disclaimer: string) {
  const { analysis, snapshot } = plan
  const t = tr(snapshot.language)
  const locationPattern = !fields.location && snapshot.location
    ? new RegExp(snapshot.location.normalize('NFKC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'giu')
    : null
  return [
    title.toUpperCase() + (snapshot.example ? ' · ' + t('SYNTHETIC EXAMPLE', 'काल्पनिक उदाहरण') : ''),
    disclaimer,
    t('Incident type', 'घटना का प्रकार') + ' — ' + localize(snapshot.language, guidance[analysis.category].label),
    ...(fields.location && snapshot.location ? [t('Reported location', 'रिपोर्ट किया गया स्थान') + ' — ' + snapshot.location] : []),
    ...(fields.sourceDetails ? [
      ...(!snapshot.location || fields.location ? [analysis.summary] : []),
      ...claimGroups.flatMap(group => analysis[group]
        .filter(item => fields.location || !item.sourceIds.includes('L1'))
        .map(item => {
          const detail = locationPattern
            ? item.text.normalize('NFKC').replace(locationPattern, t('[location omitted]', '[स्थान हटाया गया]'))
            : item.text
          return localize(snapshot.language, groupLabels[group]) + ' [' + item.sourceIds.join(', ') + '] — ' + detail
        })),
    ] : []),
    '', t('Suggested next steps', 'सुझाए गए अगले कदम'), ...actions.map((action, index) => (index + 1) + '. ' + action),
  ].join('\n')
}
