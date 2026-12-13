import { useState } from 'react'
import { ArrowRight, AudioLines, FileText, Images } from 'lucide-react'
import { tr } from '../i18n'
import type { Language } from '../../shared/incident'

type Stage = 0 | 1 | 2
const waveform = [8, 16, 10, 27, 39, 20, 56, 32, 14, 25, 38, 12, 7, 19, 12]

export function Sculpture({ language, count, ready }: { language: Language; count: number; ready: boolean }) {
  const [selected, setSelected] = useState<Stage | null>(null)
  const stage: Stage = selected ?? (ready ? 2 : count ? 1 : 0)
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
        <defs>
          <linearGradient id="plane" x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#fff"/><stop offset="1" stopColor="#ebebef"/>
          </linearGradient>
          <linearGradient id="plane-dark" x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#36363a"/><stop offset="1" stopColor="#161618"/>
          </linearGradient>
          <linearGradient id="plan-sheet" x2="1" y2="1">
            <stop stopColor="#fff"/><stop offset="1" stopColor="#eeeef0"/>
          </linearGradient>
          <radialGradient id="soft-shadow">
            <stop stopColor="#141417" stopOpacity=".17"/><stop offset="1" stopColor="#141417" stopOpacity="0"/>
          </radialGradient>
          <pattern id="pin-grid" width="15" height="15" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".65" fill="#a7a7ae" />
          </pattern>
          <pattern id="plane-grid" width="17" height="17" patternUnits="userSpaceOnUse">
            <path d="M0 17V0h17" fill="none" stroke="#a7a7ad" strokeOpacity=".53" strokeWidth=".55" />
          </pattern>
          <clipPath id="field"><rect x="31" y="24" width="530" height="379" rx="2"/></clipPath>
        </defs>
        <g clipPath="url(#field)">
          <rect x="31" y="24" width="530" height="379" fill="url(#pin-grid)" opacity=".54"/>
          <path d="M31 53V24h29m472 0h29v29m0 321v29h-29m-472 0H31v-29" fill="none" stroke="#bcbcc3" strokeWidth="1"/>
          <ellipse cx="297" cy="348" rx="236" ry="65" fill="url(#soft-shadow)"/>
          <path d="M295 78v291M114 333l181 78 193-87m-193 45 193-87m-193 55-183-79" fill="none" stroke="#b6b6be" strokeDasharray="2 5"/>
          <path d="M32 187h105l44 25m-149 6h56l70 33m-126-1h44l68 30m278-37 44-26h95" fill="none" stroke="#a9a9b0" strokeDasharray="3 4"/>
          <g className="sculpture-layer layer-base">
            <rect x="-114" y="-105" width="228" height="210" rx="10" transform="matrix(.99 .445 -.99 .445 295 306)" fill="#a7a7b0" stroke="#a1a1aa"/>
            <rect x="-114" y="-105" width="228" height="210" rx="10" transform="matrix(.99 .445 -.99 .445 295 299)" fill="url(#plane)" stroke="#a7a7af"/>
            <g transform="matrix(.99 .445 -.99 .445 295 299)">
              <rect x="-105" y="-96" width="210" height="192" rx="6" fill="url(#plane-grid)" stroke="#babac0" strokeWidth=".7"/>
              <path d="M-97-88h43m-43 0v43m194 133H54m43 0V45" fill="none" stroke="#85858e" strokeWidth="1.3"/>
              <path d="M-88 53h175M-54-88V88M60-88V88" stroke="#b6b6bf" strokeDasharray="3 4"/>
            </g>
          </g>
          <g className="sculpture-layer layer-input">
            <rect x="-103" y="-94" width="206" height="188" rx="9" transform="matrix(.99 .445 -.99 .445 295 267)" fill="#9b9ba5" stroke="#a4a4ad"/>
            <g transform="matrix(.99 .445 -.99 .445 295 260)">
              <rect x="-103" y="-94" width="206" height="188" rx="9" fill="url(#plane)" stroke="#a9a9b2"/>
              <rect x="-92" y="-83" width="184" height="166" rx="4" fill="url(#plane-grid)" stroke="#b8b8c0"/>
              <path d="M-92 27h184M-30-83V83m57-166V83" fill="none" stroke="#8e8e98" strokeWidth="1"/>
              <path d="M-80 54h36m-36 11h20M43 48h31" stroke="#6b6b74" strokeWidth="2"/>
              <path d="M-75-66h130m-130 9h58" stroke="#ababaf"/>
            </g>
          </g>
          <g className="sculpture-layer layer-matrix">
            <rect x="-91" y="-83" width="182" height="166" rx="9" transform="matrix(.99 .445 -.99 .445 295 225)" fill="#0e0e10" stroke="#101012"/>
            <g transform="matrix(.99 .445 -.99 .445 295 210)">
              <rect x="-91" y="-83" width="182" height="166" rx="9" fill="url(#plane-dark)" stroke="#36363b"/>
              <rect x="-80" y="-72" width="160" height="144" rx="4" fill="url(#plane-grid)" opacity=".57" stroke="#9999a1"/>
              <path d="M-67-48h34v32H0v32h36v36h33M-62 56h31V27h28m17-77h45v25h14" fill="none" stroke="#d2d2db" strokeWidth="1.4"/>
              <path d="M-72 29h30V-9H0v-29h43" fill="none" stroke="#f16161" strokeWidth="2.5"/>
              <circle cx="-72" cy="29" r="4" fill="#ef4444"/>
              <circle cx="43" cy="-38" r="4" fill="#ef4444"/>
              <circle cx="69" cy="52" r="3" fill="#dedee4"/>
              <circle cx="-67" cy="-48" r="3" fill="#dedee4"/>
            </g>
          </g>
          <path className="signal-route" d="M45 219h50l76 34 123-54V96l54-24h114" fill="none" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="3 5"/>
          <g className="sculpture-layer layer-sheet">
            <rect x="-75" y="-65" width="150" height="130" rx="8" transform="matrix(.99 .445 -.99 .445 295 151)" fill="#b5b5bf" stroke="#a1a1aa"/>
            <g transform="matrix(.99 .445 -.99 .445 295 143)">
              <rect x="-75" y="-65" width="150" height="130" rx="8" fill="url(#plan-sheet)" stroke="#9a9aa3"/>
              <rect x="-62" y="-54" width="124" height="108" rx="4" fill="none" stroke="#c3c3c9"/>
              <path d="M-49-35h48m-48 9h75M-51-7h103M-51 12h103M-51 31h103" stroke="#b5b5bd" strokeWidth="1"/>
              <path d="M-48 2l3 3 6-7m-9 23 3 3 6-7m-9 23 3 3 6-7" stroke="#dc2626" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M-30 3h49m-49 19h68m-68 19h39" stroke="#57575f" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M47-40h7m-3.5-3.5v7" stroke="#2b2b2d" strokeWidth="1.6"/>
            </g>
          </g>
          <circle cx="295" cy="96" r="12" fill="#dc2626" opacity=".12"/>
          <circle cx="295" cy="96" r="4.5" fill="#dc2626"/>
          <g fill="none" stroke="#96969e">
            <path d="M159 348h-37l-24-20H43m401-196h43l19-16h41"/>
            <circle cx="159" cy="348" r="3" fill="#fff"/><circle cx="444" cy="132" r="3" fill="#fff"/>
          </g>
        </g>
        <g className="drawing-label" fill="#54545c" fontSize="10">
          <text x="45" y="44">LB / {t('FIG. 01', 'चित्र ०१')}</text>
          <text x="545" y="389" textAnchor="end">{t('EVIDENCE → ACTION', 'साक्ष्य → कार्रवाई')}</text>
        </g>
        <g className="input-symbols">
          <g transform="translate(48 172)"><rect width="36" height="29" rx="5"/><FileText x="10" y="6.5" size={16}/></g>
          <g transform="translate(48 208)"><rect width="36" height="29" rx="5"/><Images x="10" y="6.5" size={16}/></g>
          <g transform="translate(48 244)"><rect width="36" height="29" rx="5"/><AudioLines x="10" y="6.5" size={16}/></g>
        </g>
        <g className="drawing-label-tag" transform="translate(435 52)">
          <rect width="103" height="29" rx="5" fill="#fff" stroke="#dadade"/>
          <circle cx="13" cy="14.5" r="3" fill="#dc2626"/>
          <text x="24" y="18" fill="#1d1d1f" fontSize="9.5">{ready ? t('PLAN READY', 'योजना तैयार') : t('ACTION PLAN', 'कार्य योजना')}</text>
        </g>
        <g stroke="#81818a" strokeWidth="1" transform="translate(465 250)" opacity=".65">
          {waveform.map((height, index) => <path key={index} d={'M' + index * 4 + ' ' + (28 - height / 2) + 'v' + height}/>)}
        </g>
      </svg>
    </div>
    <figcaption>
      <div className="sculpture-steps" aria-label={t('Explore the workflow', 'प्रक्रिया देखें')}>
        {steps.map((step, index) => <button key={step} type="button" aria-pressed={stage === index} onClick={() => setSelected(index as Stage)}>
          {step}{index < 2 && <ArrowRight size={13} aria-hidden />}
        </button>)}
      </div>
      <p>{captions[stage]}</p>
    </figcaption>
  </figure>
}
