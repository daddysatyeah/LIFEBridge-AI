import { ArrowDown, ArrowRight, ArrowUpRight, AudioLines, ImagePlus, LocateFixed, LockKeyhole, MapPin, Mic, ScanLine, Square } from 'lucide-react'
import { categories, limits, localize } from '../../shared/incident'
import { guidance } from '../../shared/guidance'
import type { EvidenceFile, EvidenceKind, Snapshot } from '../evidence'
import type { useRecorder } from '../useRecorder'
import { tr } from '../i18n'
import { EvidenceTray, Waveform } from './Evidence'
import { Button, EmergencyLink } from './ui'

type StudioProps = {
  snapshot: Snapshot
  pending: boolean
  busy: boolean
  recorder: ReturnType<typeof useRecorder>
  aiEnabled: boolean
  consent: boolean
  danger: boolean
  notice: string
  position: string
  locating: boolean
  onLocate: () => void
  onConfirmLocation: () => void
  onDismissLocation: () => void
  onText: (value: string) => void
  onCategory: (value: Snapshot['category']) => void
  onLocation: (value: string) => void
  onConsent: (checked: boolean) => void
  onFile: (kind: EvidenceKind, replace?: EvidenceFile) => void
  onRemove: (id: string) => void
  onBuild: (local: boolean) => void
  cancel: () => void
}

export default function Studio(props: StudioProps) {
  const { snapshot, recorder, pending, busy, aiEnabled, consent, danger, notice, position, locating } = props
  const t = tr(snapshot.language)
  const occupied = pending || busy || recorder.recording || recorder.pending
  const hasContent = Boolean(snapshot.text.trim() || snapshot.files.length)
  return <section id="report" className="studio-section" aria-labelledby="report-heading">
    <div className="shell studio-shell">
      <div className="section-intro">
        <div>
          <p className="eyebrow"><span className="section-stroke"/>{t('INCIDENT REPORT', 'घटना रिपोर्ट')}</p>
          <h2 id="report-heading" tabIndex={-1}>{t('Tell us what happened.', 'बताएँ क्या हुआ।')}</h2>
          <p>{t('Start with whatever you know. Add a photo, screenshot or voice note for context.', 'जो जानकारी है उससे शुरू करें। संदर्भ के लिए तस्वीर, स्क्रीनशॉट या वॉइस नोट जोड़ें।')}</p>
        </div>
        <div className="privacy-stamp"><LockKeyhole size={15} aria-hidden/>{t('Private by default', 'डिफ़ॉल्ट रूप से निजी')}</div>
      </div>
      {danger && <div className="danger-prompt"><p role="alert">{t('Someone may be in immediate danger. Call 112 in India now.', 'किसी को तत्काल खतरा हो सकता है। भारत में अभी 112 पर फ़ोन करें।')}</p><EmergencyLink language={snapshot.language}/></div>}
      {snapshot.example && <p className="example-banner">{t('Fictional flood example · prewritten sample analysis and synthetic media', 'काल्पनिक बाढ़ उदाहरण · पहले से लिखा विश्लेषण और काल्पनिक मीडिया')}</p>}
      <div className="studio-grid">
        <form className="report-form" onSubmit={event => { event.preventDefault(); props.onBuild(false) }}>
          <div className="field-header">
            <label htmlFor="incident-text">{t('What happened?', 'क्या हुआ?')}</label>
            <span className="mono">{snapshot.text.length} / {limits.text}</span>
          </div>
          <textarea id="incident-text" value={snapshot.text} onChange={event => props.onText(event.currentTarget.value)}
            placeholder={t('Describe what you saw or heard…', 'आपने क्या देखा या सुना, लिखें…')} maxLength={limits.text}
            disabled={busy} rows={4} dir="auto"/>
          <div className="media-buttons">
            <Button className="outline" onClick={() => props.onFile('image')} disabled={occupied}><ImagePlus size={17} aria-hidden/>{t('Photo', 'तस्वीर')}</Button>
            <Button className="outline" onClick={() => props.onFile('screenshot')} disabled={occupied}><ScanLine size={17} aria-hidden/>{t('Screenshot', 'स्क्रीनशॉट')}</Button>
            <Button className="outline" onClick={() => props.onFile('audio')} disabled={occupied}><AudioLines size={17} aria-hidden/>{t('Audio file', 'ऑडियो फ़ाइल')}</Button>
            <Button className={recorder.recording ? 'outline recording-button' : 'outline'} onClick={() => recorder.recording || recorder.pending ? recorder.stop() : void recorder.start()}
              disabled={busy || pending}>
              {recorder.recording ? <Square size={15} aria-hidden/> : <Mic size={17} aria-hidden/>}
              {recorder.recording ? t('Stop recording', 'रिकॉर्डिंग रोकें') : recorder.pending ? t('Cancel mic request', 'माइक अनुरोध रद्द करें') : t('Record', 'रिकॉर्ड करें')}
            </Button>
          </div>
          {recorder.recording && <div className="live-recording"><span className="mono">{Math.floor(recorder.elapsed / 60)}:{String(recorder.elapsed % 60).padStart(2, '0')}</span><Waveform values={recorder.bars}/></div>}
          <p className="limits">{t('Up to 4 files, 2 MB each, 2.8 MB total. Audio up to 60 seconds.', 'अधिकतम 4 फ़ाइलें, हर फ़ाइल 2 MB, कुल 2.8 MB। ऑडियो अधिकतम 60 सेकंड।')}</p>
          <div className="studio-options">
            <label>{t('Incident type', 'घटना का प्रकार')}<select value={snapshot.category} onChange={event => props.onCategory(event.currentTarget.value as Snapshot['category'])} disabled={busy}>
              <option value="unknown">{t('Choose if known', 'पता हो तो चुनें')}</option>
              {categories.filter(category => category !== 'unknown').map(category => <option key={category} value={category}>{localize(snapshot.language, guidance[category].label)}</option>)}
            </select></label>
            <details className="location-field">
              <summary><MapPin size={16} aria-hidden/>{snapshot.location ? t('Edit incident location', 'घटना का स्थान बदलें') : t('Add incident location', 'घटना का स्थान जोड़ें')} <ArrowDown size={13} aria-hidden/></summary>
              <div className="location-content">
                <label>{t('Incident landmark or address', 'घटना का पहचान-चिह्न या पता')}<input value={snapshot.location} maxLength={limits.location}
                  onChange={event => props.onLocation(event.currentTarget.value)} disabled={busy} autoComplete="off"/></label>
                <Button className="outline small" onClick={props.onLocate} disabled={locating || busy}><LocateFixed size={15} aria-hidden/>{locating ? t('Finding device position…', 'डिवाइस का स्थान खोज रहे हैं…') : t('Suggest device position', 'डिवाइस का स्थान सुझाएँ')}</Button>
                {position && <div className="location-confirm"><p className="mono">{position}</p><p>{t('Is this the incident location?', 'क्या यह घटना का स्थान है?')}</p>
                  <Button className="outline small" onClick={props.onConfirmLocation} disabled={busy}>{t('Use for this incident', 'इस घटना के लिए इस्तेमाल करें')}</Button>
                  <Button className="text-button small" onClick={props.onDismissLocation}>{t('Dismiss', 'हटाएँ')}</Button>
                </div>}
              </div>
            </details>
          </div>
          {aiEnabled && <details className="ai-consent">
            <summary>{t('Gemini evaluation', 'Gemini मूल्यांकन')} <ArrowDown size={13} aria-hidden/></summary>
            <p>{t('For adult evaluators using fictional, non-sensitive material. If enabled, report evidence is sent to Google Gemini.', 'यह वयस्क मूल्यांकनकर्ताओं के लिए है। केवल काल्पनिक, गैर-संवेदनशील सामग्री इस्तेमाल करें। सक्षम होने पर साक्ष्य Google Gemini को भेजे जाते हैं।')} <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noreferrer">{t('Google terms', 'Google की शर्तें')} <ArrowUpRight size={13} aria-hidden/></a></p>
            <label><input type="checkbox" checked={consent} disabled={busy} onChange={event => props.onConsent(event.currentTarget.checked)}/>{t('I am 18 or older and this evidence is fictional and contains no personal information.', 'मेरी उम्र कम से कम 18 साल है। यह साक्ष्य काल्पनिक है और इसमें व्यक्तिगत जानकारी नहीं है।')}</label>
          </details>}
          {notice && <p role="status" className="form-notice">{notice}</p>}
          <div className="form-action">
            <Button className="primary" type="submit" disabled={!hasContent || occupied}>
              {aiEnabled && consent ? t('Analyze with Gemini', 'Gemini से विश्लेषण करें') : t('Build action plan', 'कार्य योजना बनाएँ')}<ArrowRight size={19} aria-hidden/>
            </Button>
            {busy ? <Button className="outline" onClick={props.cancel}>{t('Cancel analysis', 'विश्लेषण रद्द करें')}</Button> :
              aiEnabled && consent ? <Button className="text-button" disabled={!hasContent || occupied} onClick={() => props.onBuild(true)}>{t('Use local guidance', 'स्थानीय मार्गदर्शन इस्तेमाल करें')}</Button> :
                <span>{snapshot.example ? t('Illustrated walkthrough', 'चित्रित उदाहरण') : t('Uses local guidance', 'स्थानीय मार्गदर्शन')}</span>}
          </div>
        </form>
        <EvidenceTray snapshot={snapshot} disabled={occupied} remove={props.onRemove} replace={file => props.onFile(file.kind, file)} />
      </div>
    </div>
  </section>
}
