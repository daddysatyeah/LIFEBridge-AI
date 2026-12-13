import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Phone } from 'lucide-react'
import { potentialDanger } from '../shared/incident'
import type { Language, ResourceType } from '../shared/incident'
import { guidance } from '../shared/guidance'
import { knownSources } from './evidence'
import { tr } from './i18n'
import { noticeText } from './reportNotices'
import type { ReportNotice } from './reportNotices'
import { useAnalysis } from './useAnalysis'
import { useIncidentDraft } from './useIncidentDraft'
import { useRecorder } from './useRecorder'
import { officialEmergency } from './resources'
import { Brand, Button, EmergencyLink, Island, LinkButton } from './components/ui'
import { CategoryNav, Hero } from './components/Hero'
import Studio from './components/Studio'
import { Resources } from './components/Resources'
import Results from './components/Results'

export default function App() {
  const [notice, setNotice] = useState<ReportNotice | null>(null)
  const [emergencyOpen, setEmergencyOpen] = useState(false)
  const analysis = useAnalysis(setNotice)
  const draft = useIncidentDraft(() => {
    analysis.reset()
    setNotice(null)
  }, setNotice, analysis.isBusy)
  const { snapshot, pending } = draft
  const { plan, aiEnabled, busy, consent, cancel } = analysis
  const exampleDialog = useRef<HTMLDialogElement>(null)
  const emergencyHeading = useRef<HTMLHeadingElement>(null)
  const emergencyToggle = useRef<HTMLButtonElement>(null)
  const language = snapshot.language
  const t = tr(language)
  const count = knownSources(snapshot).size
  const recorder = useRecorder(take => { void draft.attach(take.file, 'audio', undefined, take.peaks) }, setNotice)
  const phase = recorder.recording ? 'recording' : busy ? 'analysis' : notice && notice !== 'cancelled' ? 'error' : plan ? 'ready' : 'idle'
  const occupied = busy || pending || recorder.recording || recorder.pending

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

  function build(local: boolean) {
    if (recorder.isActive() || draft.isPending()) return
    void analysis.build(draft.read(), local)
  }

  async function loadExample() {
    if (recorder.isActive()) return
    exampleDialog.current?.close()
    if (await draft.loadExample()) focusReport()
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
          photo={() => { startReport(); draft.pick('image') }}
          help={findHelp} report={viewReport} openEmergency={() => setEmergencyOpen(true)}/>
        <div className="header-right">
          <a href="#resources" className="header-directory">{t('Find help', 'मदद खोजें')}</a>
          <div className="language-control">
            <select aria-label={t('Language', 'भाषा')} value={language} onChange={event => draft.switchLanguage(event.currentTarget.value as Language)} disabled={busy}>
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
      <CategoryNav language={language} selected={snapshot.category} disabled={busy} onSelect={draft.selectCategory}/>
      <Studio snapshot={snapshot} pending={pending} busy={busy} recorder={recorder} aiEnabled={aiEnabled} consent={consent}
        danger={potentialDanger(snapshot.text) && !snapshot.example} notice={notice ? t(...noticeText(notice)) : ''}
        position={draft.position} locating={draft.locating} onLocate={draft.locate} onConfirmLocation={draft.confirmLocation}
        onDismissLocation={draft.dismissLocation} onText={draft.setText} onCategory={draft.setCategory} onLocation={draft.setLocation}
        onConsent={checked => analysis.setConsent(draft.read(), checked)} onFile={draft.pick} onRemove={draft.remove} onBuild={build} cancel={cancel}/>
      {plan && <Results key={plan.revision} plan={plan}/>}
      <Resources key={'resources-' + (plan?.revision ?? 'draft')} language={language} recommended={recommended}/>
    </main>
    <footer className="site-footer">
      <div className="shell footer-inner"><Brand/><p>{t('A project for PromptWars × NEXORA', 'PromptWars × NEXORA के लिए एक प्रोजेक्ट')}</p>
        <a href={officialEmergency} target="_blank" rel="noreferrer" className="text-link">{t('India emergency information', 'भारत की आपातकालीन जानकारी')}<ArrowUpRight size={15} aria-hidden/></a>
      </div>
    </footer>
    <input ref={draft.mediaInput} type="file" hidden onChange={draft.selectFile}/>
    <dialog ref={exampleDialog} className="source-dialog" aria-labelledby="example-dialog-title">
      <h2 id="example-dialog-title">{t('Replace this draft?', 'यह ड्राफ़्ट बदलें?')}</h2>
      <p>{t('Opening the fictional flood example clears the current report and attachments.', 'काल्पनिक बाढ़ उदाहरण खोलने से मौजूदा रिपोर्ट और संलग्न फ़ाइलें हट जाएँगी।')}</p>
      <div className="dialog-actions"><Button className="outline" onClick={() => exampleDialog.current?.close()}>{t('Keep my draft', 'ड्राफ़्ट रखें')}</Button>
        <Button className="primary" onClick={() => void loadExample()}>{t('Open example', 'उदाहरण खोलें')}</Button></div>
    </dialog>
  </>
}
