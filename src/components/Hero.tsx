import { useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, CarFront, Check, CirclePlus, Cross, MapPin, Mic, ScanLine, ShieldAlert, Soup, UserRound, Waves } from 'lucide-react'
import type { Category, Language, Localized } from '../../shared/incident'
import { localize } from '../../shared/incident'
import { tr } from '../i18n'
import { Button, LinkButton } from './ui'

type Stage = 0 | 1 | 2
// Peak amplitudes sampled from the repository's synthetic English voice fixture.
const voice = [.36, .57, .67, .34, .60, .80, .28, .55, .50, .48, .16, .73, .37, .40, .66, .14, 0, 0, 0, .35, .47, .42, .54, .36, .59, .11, .30, .34, .39, .50, .38, .67, .38, .07]
const voicePath = voice.map((peak, index) => {
  const height = Math.max(2, Math.round(peak * 42))
  return `M${2 + index * 4} ${20 - height / 2}v${height}`
}).join(' ')

const categories = [
  { id: 'road', label: ['Accident', 'दुर्घटना'], icon: CarFront },
  { id: 'flood', label: ['Flood', 'बाढ़'], icon: Waves },
  { id: 'medical', label: ['Medical', 'चिकित्सा'], icon: Cross },
  { id: 'missing', label: ['Missing person', 'लापता व्यक्ति'], icon: UserRound },
  { id: 'food', label: ['Food shortage', 'भोजन की कमी'], icon: Soup },
  { id: 'safety', label: ['Public safety', 'सार्वजनिक सुरक्षा'], icon: ShieldAlert },
] satisfies { id: Category; label: Localized; icon: typeof Waves }[]

export function CategoryNav({ language, selected, disabled, onSelect }: {
  language: Language
  selected: Category
  disabled: boolean
  onSelect: (category: Category) => void
}) {
  return <div className="category-strip shell" role="group" aria-label={tr(language)('Crisis categories', 'संकट की श्रेणियाँ')}>
    {categories.map(({ id, label, icon: Icon }) => <Button className="category-pick" key={id}
      disabled={disabled} aria-pressed={selected === id} onClick={() => onSelect(id)}>
      <Icon size={17} strokeWidth={1.65} aria-hidden/>{localize(language, label)}
    </Button>)}
  </div>
}

export function Hero({ language, count, ready, disabled, start, example }: {
  language: Language
  count: number
  ready: boolean
  disabled: boolean
  start: () => void
  example: () => void
}) {
  const t = tr(language)
  const actual: Stage = ready ? 2 : count ? 1 : 0
  const [preview, setPreview] = useState<{ from: Stage; to: Stage } | null>(null)
  const stage = preview?.from === actual ? preview.to : actual
  const steps = [t('Gather', 'इकट्ठा करें'), t('Review', 'समीक्षा करें'), t('Act', 'कार्रवाई करें')]
  const descriptions = [
    t('The example starts with a photo, a voice note, a message and an approximate location.', 'उदाहरण तस्वीर, वॉइस नोट, संदेश और अनुमानित स्थान से शुरू होता है।'),
    t('The example puts the reported facts and missing details into one incident report.', 'उदाहरण रिपोर्ट में बताई गई बातें और अधूरी जानकारी एक जगह दिखाता है।'),
    t('The example puts safe actions and official help first.', 'उदाहरण पहले सुरक्षित कदम और आधिकारिक मदद दिखाता है।'),
  ]
  return <section className="hero shell">
    <div className="hero-copy">
      <h1 id="hero-title">{t('What', 'क्या')}{' '}<span>{t('happened?', 'हुआ?')}</span></h1>
      <p>{t('Share what you saw. Find the next safe step.', 'जो देखा, बताएँ। अगला सुरक्षित कदम खोजें।')}</p>
      <div className="hero-actions">
        <LinkButton className="primary hero-primary" href="#report" onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          start()
        }}>{t('Start a report', 'रिपोर्ट शुरू करें')}<span className="hero-action-icon"><ArrowUpRight size={18} aria-hidden/></span></LinkButton>
        <Button className="outline hero-demo" onClick={example} disabled={disabled}>
          {t('Try an example', 'उदाहरण देखें')}<span className="hero-action-icon"><ArrowRight size={18} aria-hidden/></span>
        </Button>
      </div>
    </div>
    <figure className="evidence-scene" data-stage={stage} aria-labelledby="sample-caption">
      <div className="evidence-field" aria-hidden="true">
        <div className="specimen specimen-photo">
          <div className="evidence-print">
            <img src="/flood-example.webp" width="640" height="480" alt="" decoding="async"/>
            <div className="print-legend"><ScanLine size={13}/><span>{t('Fictional flood', 'काल्पनिक बाढ़')}</span></div>
          </div>
        </div>
        <div className="specimen specimen-voice">
          <div className="voice-object"><span className="voice-emblem"><Mic size={17}/></span>
            <svg className="voice-art" viewBox="0 0 136 40" fill="none">
              <path d={voicePath} stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
        </div>
        <div className="specimen specimen-location">
          <div className="location-object">
            <span className="location-signal"><MapPin size={29} strokeWidth={1.5}/></span>
            <span>{t('Exact location unknown', 'सटीक स्थान अज्ञात')}</span>
          </div>
        </div>
        <div className="specimen specimen-message">
          <div className="message-object">
            <div className="message-top"><i/><i/><i/><span>{t('Message', 'संदेश')}</span></div>
            <p>{t('Water rising by the school. Main road blocked.', 'स्कूल के पास पानी बढ़ रहा है। मुख्य सड़क बंद है।')}</p>
            <div className="message-line"/>
          </div>
        </div>
        <div className="specimen specimen-report">
          <div className="report-object">
            <div><CirclePlus size={16}/><span>{t('Incident report', 'घटना रिपोर्ट')}</span></div>
            <strong>{t('Flood near a school', 'स्कूल के पास बाढ़')}</strong>
            <p>{t('Access uncertain', 'रास्ता अपुष्ट')}</p>
            <p>{t('Location unconfirmed', 'स्थान अपुष्ट')}</p>
          </div>
        </div>
        <div className="specimen specimen-checklist">
          <div className="checklist-object">
            <strong>{t('Next safe steps', 'अगले सुरक्षित कदम')}</strong>
            <span><Check size={13}/>{t('Call if in danger', 'खतरे में फ़ोन करें')}</span>
            <span><Check size={13}/>{t('Stay out of floodwater', 'बाढ़ के पानी से दूर रहें')}</span>
            <span><Check size={13}/>{t('Confirm the location', 'स्थान की पुष्टि करें')}</span>
          </div>
        </div>
      </div>
      <figcaption className="evidence-caption">
        <span id="sample-caption" className="sample-caption"><span/>{t('Fictional example', 'काल्पनिक उदाहरण')}</span>
        <div className="evidence-steps" role="group" aria-label={t('Explore the example', 'उदाहरण देखें')}>
          {steps.map((step, index) => <Button className="scene-step" key={step} aria-pressed={stage === index}
            onClick={() => setPreview({ from: actual, to: index as Stage })}>
            {step}{index < 2 && <ArrowDownRight size={12} aria-hidden/>}
          </Button>)}
        </div>
        <span className="visually-hidden" role="status">{descriptions[stage]}</span>
      </figcaption>
    </figure>
  </section>
}
