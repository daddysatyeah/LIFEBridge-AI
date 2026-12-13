import type { AnchorHTMLAttributes, ButtonHTMLAttributes, PointerEvent } from 'react'
import { ArrowUpRight, Check, LoaderCircle, Phone, Plus, Radio } from 'lucide-react'
import { tr } from '../i18n'
import type { Language } from '../../shared/incident'

function attract(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - box.x) / box.width - .5
  const y = (event.clientY - box.y) / box.height - .5
  event.currentTarget.style.setProperty('--mx', (x * Math.min(36, box.width * .5)) + 'px')
  event.currentTarget.style.setProperty('--my', (y * Math.min(22, box.height * .56)) + 'px')
}
function release(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--mx')
  event.currentTarget.style.removeProperty('--my')
}

function pressTouch(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch') event.currentTarget.dataset.pressed = 'true'
}

function releaseTouch(event: PointerEvent<HTMLElement>) {
  delete event.currentTarget.dataset.pressed
}

const magneticEvents = {
  onPointerMove: attract, onPointerLeave: release, onPointerDown: pressTouch,
  onPointerUp: releaseTouch, onPointerCancel: releaseTouch, onLostPointerCapture: releaseTouch,
}

export function Button({ className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={'magnet ' + className} {...magneticEvents} {...props}>
    <span className="button-face"><span className="button-content">{children}</span></span>
  </button>
}
export function LinkButton({ className = '', children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={'magnet ' + className} {...magneticEvents} {...props}>
    <span className="button-face"><span className="button-content">{children}</span></span>
  </a>
}
export function EmergencyLink({ language, className = '' }: { language: Language; className?: string }) {
  const t = tr(language)
  return <a className={'emergency-link ' + className} href="tel:112" aria-label={t('Call 112 in India', 'भारत में 112 पर फ़ोन करें')}>
    <Phone size={16} aria-hidden /><span className="call-label">{t('Call 112', '112 पर फ़ोन करें')}</span><span className="call-short" aria-hidden>112</span>
  </a>
}
export function Brand() {
  return <a className="brand" href="#" aria-label="LIFEBridge AI">
    <span className="brand-mark"><svg viewBox="0 0 32 32" aria-hidden>
      <path d="M4 19h24v2H4zM8 21h2v6H8zm14 0h2v6h-2z" fill="currentColor"/>
      <path d="M5 17.4 16 6l11 11.4h-3.4L16 9.6l-7.6 7.8zM15 11.5h2v5.9h-2z" fill="currentColor"/>
    </svg></span>
    <span>LIFEBridge{' '}<sup>AI</sup></span>
  </a>
}
export type Phase = 'idle' | 'recording' | 'analysis' | 'ready'
export function Island({ phase, language, elapsed, cancel, stop, start }: {
  phase: Phase; language: Language; elapsed: number; cancel: () => void; stop: () => void; start: () => void
}) {
  const t = tr(language)
  const labels = {
    idle: '', recording: t('Recording audio', 'ऑडियो रिकॉर्ड हो रहा है'), analysis: t('Analyzing evidence', 'साक्ष्य का विश्लेषण हो रहा है'),
    ready: t('Plan ready', 'योजना तैयार है'),
  }
  const active = phase !== 'idle'
  return <div className="island" data-phase={phase}>
    <button className="island-launch" type="button" onClick={start} aria-label={t('Open report editor', 'रिपोर्ट संपादक खोलें')}>
      <span className="island-brand">{t('Report', 'रिपोर्ट')}</span><span className="island-plus"><Plus size={16} aria-hidden/></span>
    </button>
    <div className="island-drawer" inert={!active}>
      <div className="island-clip">
        <div className="island-panel">
          <span role="status" className="island-label">
            {active && <>
              {phase === 'recording' ? <Radio size={16} className="record-icon" aria-hidden /> : phase === 'analysis' ?
                <LoaderCircle size={16} className="spin" aria-hidden /> : <Check size={16} aria-hidden />}
              {labels[phase]}
            </>}
          </span>
          {phase === 'recording' && <>
            <span className="mono" aria-hidden>{Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0')}</span>
            <button type="button" onClick={stop}>{t('Stop', 'रोकें')}</button>
          </>}
          {phase === 'analysis' && <button type="button" onClick={cancel}>{t('Cancel', 'रद्द करें')}</button>}
          {phase === 'ready' && <a href="#results" aria-label={t('Open plan', 'योजना खोलें')}><ArrowUpRight size={16} aria-hidden /></a>}
        </div>
      </div>
    </div>
  </div>
}
