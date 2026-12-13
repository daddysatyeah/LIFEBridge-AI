import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Phone } from 'lucide-react'
import { limits, potentialDanger } from '../shared/incident'
import type { Language, ResourceType } from '../shared/incident'
import { audioDuration, exampleText, knownSources, localAnalysis, validateFile } from './evidence'
import type { EvidenceFile, EvidenceKind, Plan, Snapshot } from './evidence'
import { tr } from './i18n'
import { useRecorder } from './useRecorder'
import { officialEmergency } from './resources'
import { Brand, Button, EmergencyLink, Island, LinkButton } from './components/ui'
import { CategoryNav, Hero } from './components/Hero'
import Studio from './components/Studio'
import { Resources } from './components/Resources'
import Results from './components/Results'
import { guidance } from '../shared/guidance'

const initial: Snapshot = { text: '', language: 'en', category: 'unknown', location: '', files: [], example: false }
const mediaAccept = {
  image: 'image/jpeg,image/png,image/webp',
  screenshot: 'image/jpeg,image/png,image/webp',
  audio: '.wav,.mp3,.webm,.ogg,.m4a,audio/wav,audio/mpeg,audio/webm,audio/ogg,audio/mp4',
}

const notices: Record<string, [string, string]> = {
  format: ['Use a supported JPEG, PNG, WebP, WAV, MP3, WebM, OGG or M4A file.', 'समर्थित JPEG, PNG, WebP, WAV, MP3, WebM, OGG या M4A फ़ाइल इस्तेमाल करें।'],
  size: ['This file is over 2 MB.', 'यह फ़ाइल 2 MB से बड़ी है।'],
  dimensions: ['Choose a smaller image in a supported format.', 'समर्थित प्रारूप में छोटी तस्वीर चुनें।'],
  total: ['The combined attachments exceed 2.8 MB.', 'जोड़ी गई सभी फ़ाइलें 2.8 MB से ज़्यादा हैं।'],
  count: ['You can add up to four files. Remove one to add another.', 'चार फ़ाइलें जोड़ सकते हैं। नई फ़ाइल के लिए एक हटाएँ।'],
  duration: ['Choose playable audio no longer than 60 seconds.', '60 सेकंड तक का चलने योग्य ऑडियो चुनें।'],
  audio: ['This audio could not be read. Try a shorter export.', 'यह ऑडियो पढ़ा नहीं जा सका। छोटी फ़ाइल आज़माएँ।'],
  unsupported: ['Recording is unavailable here. Add an audio file or write a note.', 'यहाँ रिकॉर्डिंग उपलब्ध नहीं है। ऑडियो फ़ाइल या लिखित नोट जोड़ें।'],
  permission: ['Microphone access was unavailable. Check permission or attach an audio file.', 'माइक उपलब्ध नहीं था। अनुमति जाँचें या ऑडियो फ़ाइल जोड़ें।'],
  recording: ['The recording could not be saved. Try again or add an audio file.', 'रिकॉर्डिंग सहेजी नहीं जा सकी। फिर कोशिश करें या ऑडियो फ़ाइल जोड़ें।'],
  location: ['Device position was unavailable. You can type the incident location.', 'डिवाइस का स्थान उपलब्ध नहीं था। आप घटना का स्थान लिख सकते हैं।'],
  disabled: ['Gemini evaluation is unavailable. Your evidence is intact. You can build a plan with local guidance.', 'Gemini मूल्यांकन उपलब्ध नहीं है। आपका साक्ष्य मौजूद है। स्थानीय मार्गदर्शन से योजना बना सकते हैं।'],
  quota: ['Gemini is busy or has reached its quota. Retry later or use local guidance.', 'Gemini व्यस्त है या उसकी सीमा पूरी हो गई है। बाद में पुनः प्रयास करें या स्थानीय मार्गदर्शन लें।'],
  timeout: ['Analysis timed out. Your evidence is intact. Retry or use local guidance.', 'विश्लेषण का समय समाप्त हुआ। आपका साक्ष्य मौजूद है। फिर कोशिश करें या स्थानीय मार्गदर्शन लें।'],
  network: ['Gemini could not be reached. Retry when online or use local guidance.', 'Gemini से संपर्क नहीं हुआ। ऑनलाइन होने पर फिर कोशिश करें या स्थानीय मार्गदर्शन लें।'],
  cancelled: ['Analysis cancelled. Your evidence is still in this tab.', 'विश्लेषण रद्द हुआ। आपका साक्ष्य इस टैब में है।'],
  'invalid-response': ['The analysis did not pass validation. Retry or use local guidance.', 'विश्लेषण सत्यापन में सफल नहीं हुआ। फिर कोशिश करें या स्थानीय मार्गदर्शन लें।'],
  'too-large': ['This request is too large. Remove or replace an attachment.', 'यह अनुरोध बहुत बड़ा है। कोई फ़ाइल हटाएँ या बदलें।'],
  'invalid-media': ['An attachment could not be validated. Remove or replace it.', 'किसी फ़ाइल का सत्यापन नहीं हो सका। उसे हटाएँ या बदलें।'],
  'analysis-failed': ['Analysis was unavailable. Retry or build a plan with local guidance.', 'विश्लेषण उपलब्ध नहीं था। फिर कोशिश करें या स्थानीय मार्गदर्शन से योजना बनाएँ।'],
}

export default function App() {
  const [snapshot, setSnapshot] = useState(initial)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [notice, setNotice] = useState('')
  const [aiEnabled, setAiEnabled] = useState(false)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState(false)
  const [position, setPosition] = useState('')
  const [locating, setLocating] = useState(false)
  const [emergencyOpen, setEmergencyOpen] = useState(false)
  const current = useRef(snapshot)
  const nextSource = useRef(1)
  const nextPlan = useRef(1)
  const mediaInput = useRef<HTMLInputElement>(null)
  const fileSelection = useRef<{ kind: EvidenceKind; replace?: EvidenceFile }>({ kind: 'image' })
  const operation = useRef<AbortController | null>(null)
  const exampleDialog = useRef<HTMLDialogElement>(null)
  const emergencyHeading = useRef<HTMLHeadingElement>(null)
  const emergencyToggle = useRef<HTMLButtonElement>(null)
  const mediaPending = useRef(false)
  const mounted = useRef(false)
  const language = snapshot.language
  const t = tr(language)
  const count = knownSources(snapshot).size

  useEffect(() => {
    mounted.current = true
    const request = new AbortController()
    void fetch('/api/analyze', { signal: request.signal, cache: 'no-store' }).then(async response => {
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        const data = await response.json()
        if (!request.signal.aborted) setAiEnabled(data.enabled === true)
      }
    }).catch(() => undefined)
    return () => {
      mounted.current = false
      request.abort()
      operation.current?.abort()
      current.current.files.forEach(file => URL.revokeObjectURL(file.url))
    }
  }, [])

  function change(next: Snapshot) {
    current.current = next
    setSnapshot(next)
    setPlan(null)
    setConsent(false)
    setNotice('')
  }

  useEffect(() => { document.documentElement.lang = language }, [language])
  useEffect(() => {
    if (!emergencyOpen) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    emergencyHeading.current?.focus({ preventScroll: true })
  }, [emergencyOpen])

  function closeEmergency() {
    setEmergencyOpen(false)
    emergencyToggle.current?.focus({ preventScroll: true })
  }

  async function attach(file: File, kind: EvidenceKind, replace?: EvidenceFile, peaks?: number[]) {
    if (mediaPending.current || operation.current) return
    mediaPending.current = true
    setPending(true)
    let url = ''
    try {
      const old = current.current.files
      if (!replace && old.length >= limits.files) throw new Error('count')
      const total = old.filter(item => item.id !== replace?.id).reduce((sum, item) => sum + item.file.size, file.size)
      if (total > limits.total) throw new Error('total')
      const mime = await validateFile(file, kind)
      url = URL.createObjectURL(file)
      if (kind === 'audio' && !peaks && await audioDuration(url) > limits.seconds) throw new Error('duration')
      if (kind !== 'audio') {
        const image = new Image()
        image.src = url
        try { await image.decode() } catch { throw new Error('format') }
      }
      if (!mounted.current) return
      const item: EvidenceFile = { id: replace?.id ?? 'E' + nextSource.current++, file, kind, mime, url, peaks }
      const previous = current.current
      const files = replace ? previous.files.map(value => value.id === replace.id ? item : value) : [...previous.files, item]
      change({ ...previous, files, example: false })
      if (replace) URL.revokeObjectURL(replace.url)
      url = ''
    } catch (error) {
      if (mounted.current) setNotice(error instanceof Error ? error.message : 'format')
    } finally {
      if (url) URL.revokeObjectURL(url)
      mediaPending.current = false
      if (mounted.current) setPending(false)
    }
  }

  const recorder = useRecorder(take => { void attach(take.file, 'audio', undefined, take.peaks) }, setNotice)
  const phase = recorder.recording ? 'recording' : busy ? 'analysis' : notice && notice !== 'cancelled' ? 'error' : plan ? 'ready' : 'idle'
  const occupied = busy || pending || recorder.recording || recorder.pending

  function focusReport() {
    const heading = document.getElementById('report-heading')
    heading?.focus({ preventScroll: true })
    document.getElementById('report')?.scrollIntoView()
  }

  function startReport() {
    if (location.hash !== '#report') history.pushState(null, '', '#report')
    focusReport()
  }

  function viewReport() {
    if (!plan) {
      startReport()
      return
    }
    document.getElementById('results-title')?.focus({ preventScroll: true })
    document.getElementById('results')?.scrollIntoView()
  }

  function findHelp() {
    document.getElementById('resources')?.scrollIntoView()
    document.getElementById('resource-location')?.focus({ preventScroll: true })
  }

  async function loadExample() {
    if (operation.current || recorder.recording || recorder.pending || mediaPending.current) return
    exampleDialog.current?.close()
    mediaPending.current = true
    setPending(true)
    try {
      const { exampleImage } = await import('./example')
      const file = await exampleImage()
      if (!mounted.current) return
      const old = current.current
      const files: EvidenceFile[] = file ? [{
        id: 'E' + nextSource.current++, kind: 'screenshot', mime: 'image/png', file, url: URL.createObjectURL(file),
      }] : []
      old.files.forEach(item => URL.revokeObjectURL(item.url))
      setPosition('')
      change({ ...initial, language: old.language, category: 'flood', text: exampleText[old.language], files, example: true })
      focusReport()
    } catch {
      if (mounted.current) setNotice('format')
    } finally {
      mediaPending.current = false
      if (mounted.current) setPending(false)
    }
  }

  function locate() {
    if (!navigator.geolocation) { setNotice('location'); return }
    setLocating(true)
    setNotice('')
    navigator.geolocation.getCurrentPosition(result => {
      if (!mounted.current) return
      setLocating(false)
      setPosition(result.coords.latitude.toFixed(5) + ', ' + result.coords.longitude.toFixed(5))
    }, () => {
      if (!mounted.current) return
      setLocating(false)
      setNotice('location')
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 0 })
  }

  function pick(kind: EvidenceKind, replace?: EvidenceFile) {
    if (operation.current || mediaPending.current) return
    const input = mediaInput.current
    if (!input) return
    fileSelection.current = { kind, replace }
    input.accept = mediaAccept[kind]
    input.value = ''
    input.click()
  }

  async function build(local: boolean) {
    if (operation.current || recorder.recording || recorder.pending || mediaPending.current) return
    const data = { ...current.current, text: current.current.text.trim(), location: current.current.location.trim() }
    if (!data.text && !data.files.length) return
    setNotice('')
    if (local || !aiEnabled || !consent) {
      setPlan({ revision: nextPlan.current++, snapshot: data, analysis: localAnalysis(data), mode: data.example ? 'example' : 'local' })
      return
    }
    const abort = new AbortController()
    operation.current = abort
    setBusy(true)
    const timer = window.setTimeout(() => abort.abort('timeout'), limits.deadline + 4000)
    try {
      if (!navigator.onLine) throw new Error('network')
      const [{ encode }, { validateAnalysis }] = await Promise.all([import('./prepareMedia'), import('../shared/schema')])
      const payload = await encode(data)
      const response = await fetch('/api/analyze', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: abort.signal,
      })
      if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('disabled')
      const result = await response.json()
      if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'analysis-failed')
      let analysis
      try { analysis = validateAnalysis(result.analysis, knownSources(data), data.language) } catch { throw new Error('invalid-response') }
      if (!abort.signal.aborted) {
        setPlan({ revision: nextPlan.current++, snapshot: data, analysis, mode: 'gemini' })
      }
    } catch (error) {
      const reason = error instanceof TypeError ? 'network' : error instanceof Error ? error.message : 'analysis-failed'
      if (mounted.current) setNotice(abort.signal.aborted ? abort.signal.reason === 'timeout' ? 'timeout' : 'cancelled' : Object.hasOwn(notices, reason) ? reason : 'analysis-failed')
    } finally {
      window.clearTimeout(timer)
      if (operation.current === abort) operation.current = null
      if (mounted.current) setBusy(false)
    }
  }

  const cancel = useCallback(() => operation.current?.abort('cancelled'), [])

  function switchLanguage(value: Language) {
    const old = current.current
    change({ ...old, language: value, text: old.example ? exampleText[value] : old.text })
  }

  const recommended: ResourceType[] = plan ? [...new Set([
    ...plan.analysis.resourceCategories.filter(type => guidance[plan.analysis.category].resources.includes(type)),
    ...guidance[plan.analysis.category].resources,
  ])] : []
  return <>
    <a className="skip-link" href="#report">{t('Skip to incident report', 'सीधे घटना रिपोर्ट पर जाएँ')}</a>
    <header className="site-header" id="top" data-emergency={emergencyOpen}>
      <div className="shell header-grid">
        <Brand/>
        <Island phase={phase} emergency={emergencyOpen} language={language} elapsed={recorder.elapsed} occupied={occupied}
          cancel={cancel} stop={recorder.stop}
          record={() => { startReport(); void recorder.start() }}
          photo={() => { startReport(); pick('image') }}
          help={findHelp} report={viewReport} openEmergency={() => setEmergencyOpen(true)}/>
        <div className="header-right">
          <a href="#resources" className="header-directory">{t('Find help', 'मदद खोजें')}</a>
          <div className="language-control">
            <select aria-label={t('Language', 'भाषा')} value={language} onChange={event => switchLanguage(event.currentTarget.value as Language)} disabled={busy}>
              <option value="en">EN</option><option value="hi" lang="hi">हिन्दी</option>
            </select>
          </div>
          <Button className="emergency-toggle" ref={emergencyToggle}
            aria-label={t('Emergency help', 'आपातकालीन मदद')} aria-expanded={emergencyOpen} aria-controls="emergency-help"
            onClick={() => emergencyOpen ? closeEmergency() : setEmergencyOpen(true)}>
            <Phone size={17} aria-hidden/><span>{t('Emergency', 'आपातकालीन मदद')}</span>
          </Button>
          <EmergencyLink language={language}/>
        </div>
      </div>
    </header>
    <main>
      <section className="emergency-panel" id="emergency-help" aria-label={t('Emergency help in India', 'भारत में आपातकालीन मदद')} hidden={!emergencyOpen}
        onKeyDown={event => { if (event.key === 'Escape') closeEmergency() }}>
        <div className="shell emergency-row">
          <div className="emergency-intro"><span className="emergency-signal" aria-hidden/>
            <div><h2 ref={emergencyHeading} tabIndex={-1} id="emergency-heading">{t('Immediate danger?', 'तत्काल खतरा है?')}</h2>
              <p>{t('Call 112. Do not wait for AI.', '112 पर फ़ोन करें। एआई का इंतज़ार न करें।')}</p></div>
          </div>
          <div className="emergency-actions">
            <EmergencyLink className="emergency-call" language={language}/>
            <LinkButton className="outline" href={officialEmergency} target="_blank" rel="noreferrer">{t('Official help', 'आधिकारिक मदद')}<ArrowUpRight size={15} aria-hidden/></LinkButton>
            <Button className="outline" aria-label={t('Exit mode · Close emergency mode', 'मोड बंद करें · आपातकालीन मोड बंद करें')} onClick={closeEmergency}>{t('Exit mode', 'मोड बंद करें')}</Button>
            <a className="text-link emergency-directory" href="#resources">{t('Find local help', 'स्थानीय मदद खोजें')}<ArrowUpRight size={14} aria-hidden/></a>
          </div>
        </div>
      </section>
      <Hero language={language} category={snapshot.category} count={count} ready={Boolean(plan)} start={startReport}
        disabled={occupied}
        example={() => count && !snapshot.example ? exampleDialog.current?.showModal() : void loadExample()}/>
      <CategoryNav language={language} selected={snapshot.category} disabled={busy} onSelect={category => {
        if (category !== current.current.category) change({ ...current.current, category, example: false })
      }}/>
      <Studio snapshot={snapshot} pending={pending} busy={busy} recorder={recorder} aiEnabled={aiEnabled} consent={consent}
        danger={potentialDanger(snapshot.text) && !snapshot.example} notice={notice ? t(...(Object.hasOwn(notices, notice) ? notices[notice]! : notices.format!)) : ''}
        position={position} locating={locating} onLocate={locate} onConfirmLocation={() => { change({ ...current.current, location: position, example: false }); setPosition('') }}
        onDismissLocation={() => setPosition('')} onText={text => change({ ...current.current, text, example: false })}
        onCategory={category => change({ ...current.current, category, example: false })}
        onLocation={location => change({ ...current.current, location, example: false })}
        onConsent={checked => { setConsent(checked); setNotice('') }} onFile={pick} onRemove={id => {
          const old = current.current
          const item = old.files.find(file => file.id === id)
          if (item) URL.revokeObjectURL(item.url)
          change({ ...old, files: old.files.filter(file => file.id !== id), example: false })
        }} onBuild={local => void build(local)} cancel={cancel}/>
      {plan && <Results key={plan.revision} plan={plan}/>}
      <Resources key={'resources-' + (plan?.revision ?? 'draft')} language={language} recommended={recommended}/>
    </main>
    <footer className="site-footer">
      <div className="shell footer-inner"><Brand/><p>{t('A project for PromptWars × NEXORA', 'PromptWars × NEXORA के लिए एक प्रोजेक्ट')}</p>
        <a href={officialEmergency} target="_blank" rel="noreferrer" className="text-link">{t('India emergency information', 'भारत की आपातकालीन जानकारी')}<ArrowUpRight size={15} aria-hidden/></a>
      </div>
    </footer>
    <input ref={mediaInput} type="file" hidden onChange={event => {
      const file = event.currentTarget.files?.[0]
      const selection = fileSelection.current
      if (file) void attach(file, selection.kind, selection.replace)
      event.currentTarget.value = ''
    }}/>
    <dialog ref={exampleDialog} className="source-dialog" aria-labelledby="example-dialog-title">
      <h2 id="example-dialog-title">{t('Replace this draft?', 'यह ड्राफ़्ट बदलें?')}</h2>
      <p>{t('Opening the fictional flood example clears the current report and attachments.', 'काल्पनिक बाढ़ उदाहरण खोलने से मौजूदा रिपोर्ट और संलग्न फ़ाइलें हट जाएँगी।')}</p>
      <div className="dialog-actions"><Button className="outline" onClick={() => exampleDialog.current?.close()}>{t('Keep my draft', 'ड्राफ़्ट रखें')}</Button>
        <Button className="primary" onClick={() => void loadExample()}>{t('Open example', 'उदाहरण खोलें')}</Button></div>
    </dialog>
  </>
}
