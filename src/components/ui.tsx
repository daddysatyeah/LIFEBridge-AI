import type { AnchorHTMLAttributes, ButtonHTMLAttributes, PointerEvent } from 'react'
import { ArrowUpRight, Check, LoaderCircle, Phone, Radio } from 'lucide-react'
import { tr } from '../i18n'
import type { Language } from '../../shared/incident'

function attract(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - box.x) / box.width - .5
  const y = (event.clientY - box.y) / box.height - .5
  event.currentTarget.style.setProperty('--mx', (x * Math.min(28, box.width * .36)) + 'px')
  event.currentTarget.style.setProperty('--my', (y * Math.min(18, box.height * .42)) + 'px')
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
  return <a className="brand" href="#top" aria-label="LIFEBridge AI">
    <span className="brand-mark"><svg viewBox="0 0 40 40" aria-hidden><path d="m8 27 8-14h6l-8 14zm10 0 8-14h6l-8 14z" fill="currentColor"/></svg></span>
    <span>LIFEBridge{' '}<sup>AI</sup></span>
  </a>
}
export type Phase = 'idle' | 'recording' | 'analysis' | 'ready'
export function Island({ phase, language, elapsed, cancel, stop }: {
  phase: Phase; language: Language; elapsed: number; cancel: () => void; stop: () => void
}) {
  const t = tr(language)
  const labels = {
    idle: '', recording: t('Recording audio', 'ऑडियो रिकॉर्ड हो रहा है'), analysis: t('Analyzing evidence', 'साक्ष्य का विश्लेषण हो रहा है'),
    ready: t('Plan ready', 'योजना तैयार है'),
  }
  return <div className={'island ' + (phase === 'idle' ? '' : 'island-active')}>
    <span role="status" className="island-label">
      {phase !== 'idle' && <>
        {phase === 'recording' ? <Radio size={16} className="record-icon" aria-hidden /> : phase === 'analysis' ?
          <LoaderCircle size={16} className="spin" aria-hidden /> : <Check size={16} aria-hidden />}
        {labels[phase]}</>}
    </span>
    {phase !== 'idle' && <>
      {phase === 'recording' && <span className="mono" aria-hidden>{Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0')}</span>}
      {phase === 'recording' ? <button type="button" onClick={stop}>{t('Stop', 'रोकें')}</button> :
        phase === 'analysis' ? <button type="button" onClick={cancel}>{t('Cancel', 'रद्द करें')}</button> :
          <a href="#results" aria-label={t('Open plan', 'योजना खोलें')}><ArrowUpRight size={16} aria-hidden /></a>}
    </>}
  </div>
}
