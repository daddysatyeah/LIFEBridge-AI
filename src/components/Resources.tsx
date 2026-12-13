import { useState } from 'react'
import { Ambulance, ArrowUpRight, BadgeCheck, CarFront, HeartHandshake, House, LifeBuoy, Phone, Shield, Soup } from 'lucide-react'
import { resources, types, reviewed } from '../resources'
import { localize } from '../../shared/incident'
import type { Language, ResourceType } from '../../shared/incident'
import { tr } from '../i18n'

const icons = { emergency: Phone, child: LifeBuoy, relief: HeartHandshake, shelter: House, food: Soup, police: Shield, ambulance: Ambulance, highway: CarFront }
type Area = 'all' | 'india' | 'delhi' | 'maharashtra'

export function Resources({ language, recommended = [] }: { language: Language; recommended?: ResourceType[] }) {
  const t = tr(language)
  const [area, setArea] = useState<Area>('all')
  const [type, setType] = useState<'all' | 'suggested' | ResourceType>(recommended.length ? 'suggested' : 'all')
  const active = type === 'suggested' ? recommended : type === 'all' ? [] : [type]
  const matches = resources.filter(item => (area === 'all' || item.jurisdiction === area || item.jurisdiction === 'india') &&
    (!active.length || active.includes(item.type)))
  const areas = { all: t('All listed areas', 'सभी सूचीबद्ध क्षेत्र'), india: t('India nationwide', 'पूरे भारत में'), delhi: t('Delhi', 'दिल्ली'), maharashtra: t('Maharashtra', 'महाराष्ट्र') }
  return <section className="resources-section shell" id="resources" aria-labelledby="resources-title">
    <div className="section-intro">
      <div>
        <p className="eyebrow"><span className="section-stroke"/>{t('OFFICIAL DIRECTORY', 'आधिकारिक निर्देशिका')}</p>
        <h2 id="resources-title">{t('Find the right help.', 'सही मदद खोजें।')}</h2>
        <p>{t('Official contacts and support organizations in India. Check local access and availability with the provider.', 'भारत में आधिकारिक संपर्क और सहायता संगठन। स्थानीय पहुँच और उपलब्धता की पुष्टि सेवा प्रदाता से करें।')}</p>
      </div>
      <div className="directory-stamp"><BadgeCheck size={21} aria-hidden/><span>{t('Source checked', 'स्रोत जाँचा गया')}<small className="mono"><time dateTime={reviewed}>{t('13 DEC 2026', '13 दिस॰ 2026')}</time></small></span></div>
    </div>
    <div className="resource-filters">
      <div className="filter-field"><label htmlFor="resource-location">{t('Location', 'स्थान')}</label><select id="resource-location" value={area} onChange={event => setArea(event.currentTarget.value as Area)}>
        {Object.entries(areas).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></div>
      <div className="filter-field"><label htmlFor="resource-type">{t('Type of support', 'सहायता का प्रकार')}</label><select id="resource-type" value={type} onChange={event => setType(event.currentTarget.value as typeof type)}>
        <option value="all">{t('All types', 'सभी प्रकार')}</option>
        {recommended.length > 0 && <option value="suggested">{t('Suggested for this report', 'इस रिपोर्ट के लिए सुझाए गए')}</option>}
        {Object.entries(types).map(([id, label]) => <option key={id} value={id}>{localize(language, label)}</option>)}
      </select></div>
      <p className="result-count" aria-live="polite">{matches.length} {t(matches.length === 1 ? 'source' : 'sources', 'स्रोत')}</p>
    </div>
    {matches.length ? <ul className="resources-list">
      {matches.map(item => {
        const Icon = icons[item.type]
        return <li className="resource" key={item.id}>
          <span className="resource-icon"><Icon size={20} aria-hidden/></span>
          <div className="resource-details">
            <p className="resource-meta">{areas[item.jurisdiction]} <span aria-hidden>·</span> {localize(language, types[item.type])}</p>
            <h3>{localize(language, item.title)}</h3>
            <p>{localize(language, item.description)}</p>
          </div>
          <div className="resource-links">
            {item.number && <a href={'tel:' + item.number} className={item.id === 'erss' ? 'official-number danger' : 'official-number'}><Phone size={14} aria-hidden/> {item.number}</a>}
            <a className="text-link" href={item.url} target="_blank" rel="noreferrer" aria-label={t('Official source: ', 'आधिकारिक स्रोत: ') + localize(language, item.title)}>{t('Source', 'स्रोत')} <ArrowUpRight size={14} aria-hidden/></a>
          </div>
        </li>
      })}
    </ul> : <p className="directory-empty">{t('No curated entries match these filters. Try another area or type.', 'इन फ़िल्टर से कोई प्रविष्टि नहीं मिली। कोई अन्य क्षेत्र या प्रकार चुनें।')}</p>}
  </section>
}
