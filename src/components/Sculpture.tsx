import { useState } from 'react'
import { ArrowRight, AudioLines, FileText, Images } from 'lucide-react'
import { tr } from '../i18n'
import type { Language } from '../../shared/incident'

type Stage = 0 | 1 | 2

export function Sculpture({ language, count, ready }: { language: Language; count: number; ready: boolean }) {
  const actual: Stage = ready ? 2 : count ? 1 : 0
  const [preview, setPreview] = useState<{ from: Stage; to: Stage } | null>(null)
  const stage = preview?.from === actual ? preview.to : actual
  const t = tr(language)
  const steps = [t('Gather', 'इकट्ठा करें'), t('Understand', 'समझें'), t('Act', 'कार्रवाई करें')]
  const captions = [
    t('Text, images and voice become a single report.', 'टेक्स्ट, तस्वीरें और आवाज़ एक रिपोर्ट बनते हैं।'),
    t('Compare details, trace sources and spot gaps.', 'जानकारी मिलाएँ, स्रोत देखें और कमियाँ पहचानें।'),
    t('Find safe next steps and official help.', 'सुरक्षित अगले कदम और आधिकारिक मदद खोजें।'),
  ]
  return <figure className="sculpture">
    <div className="sculpture-frame" data-stage={stage}>
      <svg className="sculpture-art" viewBox="0 0 590 435" aria-hidden focusable="false">
        <defs><clipPath id="field"><rect x="31" y="24" width="530" height="379" rx="2"/></clipPath></defs>
        <g clipPath="url(#field)">
          <use href="/evidence-layers.svg#field-grid"/>
          <use className="sculpture-layer layer-base" href="/evidence-layers.svg#base"/>
          <use className="sculpture-layer layer-input" href="/evidence-layers.svg#input"/>
          <use className="sculpture-layer layer-matrix" href="/evidence-layers.svg#matrix"/>
          <path className="signal-route" d="M45 219h50l76 34 123-54V96l54-24h114" fill="none" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="3 5"/>
          <use className="sculpture-layer layer-sheet" href="/evidence-layers.svg#sheet"/>
          <circle cx="295" cy="96" r="12" fill="#dc2626" opacity=".12"/>
          <circle cx="295" cy="96" r="4.5" fill="#dc2626"/>
        </g>
        <g className="drawing-label" fill="#54545c" fontSize="10">
          <text x="45" y="44">{count ? t('SOURCES', 'स्रोत') + ' / ' + count : t('SOURCE MATERIAL', 'साक्ष्य सामग्री')}</text>
        </g>
        <g className="input-symbols">
          <g transform="translate(48 172)"><rect width="36" height="29" rx="5"/><FileText x="10" y="6.5" size={16}/></g>
          <g transform="translate(48 208)"><rect width="36" height="29" rx="5"/><Images x="10" y="6.5" size={16}/></g>
          <g transform="translate(48 244)"><rect width="36" height="29" rx="5"/><AudioLines x="10" y="6.5" size={16}/></g>
        </g>
        <g className="drawing-label-tag" transform="translate(435 52)">
          <rect width="113" height="29" rx="5" fill="#fff" stroke="#dadade"/>
          <circle cx="13" cy="14.5" r="3" fill="#dc2626"/>
          <text x="24" y="18.5" fill="#1d1d1f" fontSize="11">{ready ? t('PLAN READY', 'योजना तैयार') : t('ACTION PLAN', 'कार्य योजना')}</text>
        </g>
      </svg>
    </div>
    <figcaption>
      <div className="sculpture-steps" aria-label={t('Explore the workflow', 'प्रक्रिया देखें')}>
        {steps.map((step, index) => <button key={step} type="button" aria-pressed={stage === index} onClick={() => setPreview({ from: actual, to: index as Stage })}>
          {step}{index < 2 && <ArrowRight size={13} aria-hidden />}
        </button>)}
      </div>
      <p>{captions[stage]}</p>
    </figcaption>
  </figure>
}
