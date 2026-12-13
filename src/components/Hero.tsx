import { useState } from 'react'
import { ArrowRight, ArrowUpRight, CarFront, Cross, ShieldAlert, ShieldCheck, Soup, UserRound, Waves } from 'lucide-react'
import { localize } from '../../shared/incident'
import type { Category, Language, Localized } from '../../shared/incident'
import { guidance } from '../../shared/guidance'
import { tr } from '../i18n'
import { Button, LinkButton } from './ui'

type Stage = 0 | 1 | 2
// Peak amplitudes from the fictional flood voice fixture.
const waveform = 'M2 17v6 M6 15v10 M10 13v14 M14 16v8 M18 10v20 M22 9v22 M26 16v8 M30 12v16 M34 15v10 M38 12v16 M42 16v8 M46 10v20 M50 14v12 M54 16v8 M58 11v18 M62 17v6 M66 19v2 M70 19v2 M74 19v2 M78 16v8 M82 12v16 M86 14v12 M90 11v18 M94 15v10 M98 12v16 M102 17v6 M106 15v10 M110 14v12 M114 13v14 M118 11v18 M122 15v10 M126 10v20 M130 16v8 M134 18v4'

const scenes = {
  road: { icon: CarFront, label: ['Accident', 'दुर्घटना'], title: ['Two vehicles stopped on a road', 'सड़क पर रुके दो वाहन'], report: ['Two cars collided. One lane is blocked.', 'दो कारें टकराईं। एक लेन बंद है।'], unknown: ['Injuries and the nearest landmark', 'घायल लोगों और नज़दीकी पहचान-चिह्न की जानकारी'] },
  flood: { icon: Waves, label: ['Flood', 'बाढ़'], title: ['Flooded road', 'बाढ़ में डूबी सड़क'], report: ['Children may be trapped near the school.', 'स्कूल के पास बच्चे फँसे हो सकते हैं।'], unknown: ['Exact location and number affected', 'सटीक स्थान और प्रभावित लोगों की संख्या'] },
  medical: { icon: Cross, label: ['Medical', 'चिकित्सा'], title: ['Ambulance outside a clinic', 'क्लिनिक के बाहर एम्बुलेंस'], report: ['Someone at the clinic entrance is unresponsive.', 'क्लिनिक के प्रवेश द्वार पर एक व्यक्ति प्रतिक्रिया नहीं दे रहा है।'], unknown: ['When it started and where responders should enter', 'घटना का समय और बचावकर्मियों के आने का रास्ता'] },
  missing: { icon: UserRound, label: ['Missing person', 'लापता व्यक्ति'], title: ['Empty bus shelter', 'खाली बस स्टॉप'], report: ['An adult has been missing since leaving the bus stop.', 'बस स्टॉप से निकलने के बाद से एक वयस्क लापता है।'], unknown: ['Last confirmed sighting', 'आखिरी बार देखे जाने की पुष्टि'] },
  food: { icon: Soup, label: ['Food shortage', 'भोजन की कमी'], title: ['Local ration distribution', 'स्थानीय राशन वितरण'], report: ['Several families may run out of food by tomorrow.', 'कल तक कई परिवारों का भोजन खत्म हो सकता है।'], unknown: ['Quantity needed and collection point', 'ज़रूरी मात्रा और वितरण स्थल'] },
  safety: { icon: ShieldAlert, label: ['Public safety', 'सार्वजनिक सुरक्षा'], title: ['Barricaded public lane', 'बैरिकेड लगी सार्वजनिक गली'], report: ['A witness reports a threat near the closed lane.', 'एक गवाह ने बंद गली के पास खतरे की सूचना दी है।'], unknown: ['Whether the threat is still active', 'क्या खतरा अब भी बना हुआ है'] },
} satisfies Record<Exclude<Category, 'unknown'>, {
  icon: typeof Waves; label: Localized; title: Localized; report: Localized; unknown: Localized
}>

const choices = ['road', 'flood', 'medical', 'missing', 'food', 'safety'] as const

export function CategoryNav({ language, selected, disabled, onSelect }: {
  language: Language; selected: Category; disabled: boolean; onSelect: (category: Category) => void
}) {
  return <div className="category-strip shell" role="group" aria-label={tr(language)('Crisis categories', 'संकट की श्रेणियाँ')}>
    {choices.map(id => {
      const { icon: Icon, label } = scenes[id]
      return <Button className="category-pick" key={id} disabled={disabled} aria-pressed={selected === id} onClick={() => onSelect(id)}>
        <Icon size={17} strokeWidth={1.65} aria-hidden/>{localize(language, label)}
      </Button>
    })}
  </div>
}

export function Hero({ language, category, count, ready, disabled, start, example }: {
  language: Language; category: Category; count: number; ready: boolean; disabled: boolean; start: () => void; example: () => void
}) {
  const t = tr(language)
  const situation = category === 'unknown' ? 'flood' : category
  const scene = scenes[situation]
  const Icon = scene.icon
  const actual: Stage = ready ? 2 : count ? 1 : 0
  const [preview, setPreview] = useState<{ from: Stage; to: Stage; situation: Category } | null>(null)
  const stage = preview?.from === actual && preview.situation === situation ? preview.to : actual
  const steps = [t('Gather', 'इकट्ठा करें'), t('Understand', 'समझें'), t('Act', 'कार्रवाई करें')]
  const title = localize(language, scene.title)
  return <section className="hero shell">
    <div className="hero-copy">
      <h1 id="hero-title">{t('Tell us what', 'बताएँ क्या')}<br/><em>{t('happened.', 'हुआ।')}</em></h1>
      <p>{t('Understand the situation. Find the right help.', 'स्थिति समझें। सही सहायता खोजें।')}</p>
      <div className="hero-actions">
        <LinkButton className="primary hero-primary" href="#report" onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          start()
        }}>{t('Start a report', 'रिपोर्ट शुरू करें')}<span className="hero-action-icon"><ArrowUpRight size={17} aria-hidden/></span></LinkButton>
        <Button className="outline hero-demo" onClick={example} disabled={disabled}>
          {t('Try an example', 'उदाहरण देखें')}<span className="hero-action-icon"><ArrowRight size={17} aria-hidden/></span>
        </Button>
      </div>
      <div className="hero-note"><ShieldCheck size={14} aria-hidden/>{t('AI guidance. For immediate danger, call 112.', 'एआई मार्गदर्शन। तत्काल खतरे में 112 पर फ़ोन करें।')}</div>
    </div>
    <figure className="evidence-scene" data-stage={stage} aria-labelledby="sample-caption">
      <div className="image-stage">
        <picture key={situation}>
          {situation === 'flood' && <source media="(max-width: 700px)" srcSet="/flood-example-mobile.webp"/>}
          <img className="scene-image" src={'/' + situation + '-example.webp'} alt={title}
            width={960} height={640} decoding="async" fetchPriority={situation === 'flood' ? 'high' : 'auto'}/>
        </picture>
        <div className="scene-label">{t('Example', 'उदाहरण')} · {localize(language, guidance[situation].label)}</div>
        {stage === 0 && <div className="scene-note">
          <span className="scene-icon"><Icon size={18} strokeWidth={1.6} aria-hidden/></span>
          <div><small>{t('Example evidence', 'उदाहरण का साक्ष्य')}</small><strong>{title}</strong></div>
        </div>}
        {stage === 1 && <div className="stage-overlay stage-voice">
          <strong>{situation === 'flood' ? t('Voice & text', 'आवाज़ और टेक्स्ट') : t('Written account', 'लिखित बयान')}</strong>
          {situation === 'flood' && <svg viewBox="0 0 136 40" aria-hidden="true"><path d={waveform} stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/></svg>}
          <p>“{localize(language, scene.report)}”</p>
          <small>{t('Fictional witness report', 'काल्पनिक गवाह की रिपोर्ट')}</small>
        </div>}
        {stage === 2 && <div className="stage-overlay stage-brief">
          <strong>{t('Action brief', 'कार्य सारांश')}</strong>
          <p>{localize(language, guidance[situation].actions[0])}</p>
          <p><b>{t('Unknown', 'अज्ञात')}</b> · {localize(language, scene.unknown)}</p>
        </div>}
      </div>
      <figcaption className="sample-caption" id="sample-caption">{t('Fictional scenario · illustrative image', 'काल्पनिक परिदृश्य · उदाहरण की तस्वीर')}</figcaption>
      <div className="evidence-steps" role="group" aria-label={t('Explore the example', 'उदाहरण देखें')}>
        {steps.map((step, index) => <Button className="scene-step" key={step} aria-pressed={stage === index}
          onClick={() => setPreview({ from: actual, to: index as Stage, situation })}>
          <span className="mono" aria-hidden="true">0{index + 1}</span>{step}
        </Button>)}
      </div>
      <span className="visually-hidden" role="status">
        {stage === 0 ? title : stage === 1 ? localize(language, scene.report) : t('The example puts safe actions and official help first.', 'उदाहरण पहले सुरक्षित कदम और आधिकारिक मदद दिखाता है।')}
      </span>
    </figure>
  </section>
}
