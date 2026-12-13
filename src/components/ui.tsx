import { useRef, useState } from 'react'
import type { AnchorHTMLAttributes, ComponentPropsWithRef, PointerEvent } from 'react'
import { ArrowUpRight, ImagePlus, MapPin, Mic, Phone, ScanLine, X } from 'lucide-react'
import { tr } from '../i18n'
import type { Language } from '../../shared/incident'

function attract(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - box.x) / box.width - .5
  const y = (event.clientY - box.y) / box.height - .5
  event.currentTarget.style.setProperty('--mx', (x * Math.min(46, box.width * .62)) + 'px')
  event.currentTarget.style.setProperty('--my', (y * Math.min(24, box.height * .62)) + 'px')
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

export function Button({ className = '', children, ...props }: ComponentPropsWithRef<'button'>) {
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
    <span className="brand-mark"><svg viewBox="0 0 40 40" fill="none" aria-hidden>
      <path d="M7 25h6l4-11h6l4 11h6M13 25h14" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="33" cy="25" r="2.4" fill="#e67770"/>
    </svg></span>
    <span>LIFEBridge{' '}<sup>AI</sup></span>
  </a>
}
export type Phase = 'idle' | 'recording' | 'analysis' | 'ready' | 'error'

export function Island({ phase, emergency, language, elapsed, occupied, cancel, stop, record, photo, help, report, openEmergency }: {
  phase: Phase
  emergency: boolean
  language: Language
  elapsed: number
  occupied: boolean
  cancel: () => void
  stop: () => void
  record: () => void
  photo: () => void
  help: () => void
  report: () => void
  openEmergency: () => void
}) {
  const [menu, setMenu] = useState<'initial' | 'open' | 'closed'>('initial')
  const expanded = menu === 'open'
  const trigger = useRef<HTMLButtonElement>(null)
  const t = tr(language)
  const status = emergency && phase !== 'recording' && phase !== 'analysis' ? t('Emergency', 'आपातकाल') : {
    idle: t('Ready', 'तैयार'),
    recording: t('Recording audio', 'रिकॉर्डिंग'),
    analysis: t('Analyzing evidence', 'विश्लेषण जारी'),
    ready: t('Plan ready', 'योजना तैयार है'),
    error: t('Needs attention', 'ध्यान दें'),
  }[phase]

  function choose(action: () => void) {
    setMenu('closed')
    trigger.current?.focus({ preventScroll: true })
    action()
  }

  return <div className="island" data-phase={phase} data-emergency={emergency} data-expanded={expanded}
    onBlur={event => { if (expanded && !event.currentTarget.contains(event.relatedTarget)) setMenu('closed') }}
    onKeyDown={event => {
      if (event.key === 'Escape' && expanded) {
        event.stopPropagation()
        choose(() => undefined)
      }
    }}>
    <button className="island-launch" type="button" ref={trigger} onClick={() => setMenu(expanded ? 'closed' : 'open')}
      aria-expanded={expanded} aria-controls="island-actions"
      aria-label={status + ' · ' + t('Quick actions', 'त्वरित कार्रवाइयाँ')}>
      <span className="island-dot" aria-hidden/><span>{status}</span>
      {expanded ? <X size={15} className="island-close" aria-hidden/> : <span className="island-lens" aria-hidden/>}
    </button>
    <span className="visually-hidden" role="status">{status}</span>
    <div className="island-drawer" id="island-actions" inert={!expanded} aria-hidden={!expanded}>
      <div className="island-clip">
        {menu !== 'initial' && <div className="island-panel">
          <div className="island-menu" role="group" aria-label={t('Quick actions', 'त्वरित कार्रवाइयाँ')}>
            <Button className="island-option" disabled={occupied && phase !== 'recording'}
              onClick={() => choose(phase === 'recording' ? stop : record)}>
              <Mic size={17} aria-hidden/>
              {phase === 'recording' ? t('Stop recording', 'रिकॉर्डिंग रोकें') : t('Record voice', 'आवाज़ रिकॉर्ड करें')}
              <span className="island-trailing" aria-hidden>{phase === 'recording' ? Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0') : <ArrowUpRight size={13}/>}</span>
            </Button>
            <Button className="island-option" disabled={occupied} onClick={() => choose(photo)}>
              <ImagePlus size={17} aria-hidden/>{t('Add photo', 'तस्वीर जोड़ें')}<ArrowUpRight className="island-trailing" size={13} aria-hidden/>
            </Button>
            <Button className="island-option" onClick={() => choose(help)}>
              <MapPin size={17} aria-hidden/>{t('Find nearby help', 'आसपास मदद खोजें')}<ArrowUpRight className="island-trailing" size={13} aria-hidden/>
            </Button>
            <Button className="island-option" onClick={() => choose(report)}>
              <ScanLine size={17} aria-hidden/>{t('View current report', 'मौजूदा रिपोर्ट देखें')}<ArrowUpRight className="island-trailing" size={13} aria-hidden/>
            </Button>
            {phase === 'analysis' && <Button className="island-option" onClick={() => choose(cancel)}>
              <X size={17} aria-hidden/>{t('Cancel analysis', 'विश्लेषण रद्द करें')}
            </Button>}
          </div>
          <button className="island-help" type="button" onClick={() => choose(openEmergency)}>
            <Phone size={17} aria-hidden/>{t('Emergency help', 'आपातकालीन मदद')}
          </button>
        </div>}
      </div>
    </div>
  </div>
}
