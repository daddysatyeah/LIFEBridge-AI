import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Check, ChevronRight, ClipboardCopy, Download, FileText, Pencil, Printer, Share2, X } from 'lucide-react'
import { groupLabels, tr } from '../i18n'
import { guidance, urgencyLabels } from '../../shared/guidance'
import { claimGroups, localize, orderedIds, potentialDanger } from '../../shared/incident'
import { knownSources } from '../evidence'
import type { Plan } from '../evidence'
import { SourcePreview, sourceLabel } from './Evidence'
import { Button, EmergencyLink, LinkButton } from './ui'

export default function Results({ plan }: { plan: Plan }) {
  const { analysis, snapshot, mode } = plan
  const t = tr(snapshot.language)
  const strongSignal = potentialDanger(snapshot.text)
  const category = guidance[analysis.category]
  const urgency = strongSignal ? 'immediate' : analysis.urgency
  const actions = orderedIds(analysis.priorityActions).map(index => localize(snapshot.language, category.actions[index]!))
  const questions = orderedIds(analysis.followUpQuestions).map(index => localize(snapshot.language, category.questions[index]!))
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const [inspected, setInspected] = useState<string | null>(null)
  const sourceCount = knownSources(snapshot).size
  const disclaimer = t('Unverified report. Confirm details with official responders.', 'असत्यापित रिपोर्ट। आधिकारिक बचावकर्मियों से जानकारी की पुष्टि करें।')
  const modeLabel = mode === 'example' ? t('Synthetic example', 'काल्पनिक उदाहरण') :
    mode === 'gemini' && snapshot.example ? t('Gemini review · fictional example', 'Gemini समीक्षा · काल्पनिक उदाहरण') :
      mode === 'gemini' ? t('Gemini-assisted review', 'Gemini की सहायता से समीक्षा') : t('Local guidance', 'स्थानीय मार्गदर्शन')
  const reportHeading = t('Rescue brief', 'बचाव सारांश')
  const previewLabel = t('Editable brief', 'संपादन योग्य सारांश')
  const sourceDialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    resultHeading.current?.focus({ preventScroll: true })
    resultHeading.current?.closest('section')?.scrollIntoView({ block: 'start' })
  }, [])
  useEffect(() => { if (inspected && !sourceDialog.current?.open) sourceDialog.current?.showModal() }, [inspected])
  return <section className="results-section shell" id="results" aria-labelledby="results-title">
    <div className="section-intro results-intro">
      <div>
        <p className="eyebrow"><span className="section-stroke"/>{modeLabel}</p>
        <h2 id="results-title" tabIndex={-1} ref={resultHeading}>{t('Your action plan.', 'आपकी कार्य योजना।')}</h2>
        <p>{disclaimer}</p>
      </div>
      <LinkButton href="#report" className="outline"><Pencil size={15} aria-hidden/>{t('Update evidence', 'साक्ष्य अपडेट करें')}</LinkButton>
    </div>
    <div className={'urgency-banner ' + (urgency === 'immediate' ? 'urgent' : '')}>
      <div><h3>{localize(snapshot.language, urgencyLabels[urgency])}</h3><p>{localize(snapshot.language, category.label)}</p></div>
      {urgency === 'immediate' && !snapshot.example && <EmergencyLink language={snapshot.language}/>}
    </div>
    <div className="results-grid">
      <div className="priority-actions">
        <h3>{t('What to do first', 'पहले क्या करें')}</h3>
        <ol className="action-list">{actions.map(action => <li key={action}>{action}</li>)}</ol>
        <a className="text-link" href="#resources">{t('Browse official help', 'आधिकारिक मदद देखें')} <ArrowDown size={15} aria-hidden/></a>
        <div className="follow-up">
          <h3>{t('What responders may ask', 'बचावकर्मी क्या पूछ सकते हैं')}</h3>
          <ul className="question-list">{questions.map(question => <li key={question}><ChevronRight size={16} aria-hidden/>{question}</li>)}</ul>
          <a className="text-link" href="#report">{t('Add what you learn', 'नई जानकारी जोड़ें')} <ArrowUpRight size={15} aria-hidden/></a>
        </div>
      </div>
      <div className="claim-panel">
        <div className="claim-title"><div><h3>{t('Evidence & uncertainty', 'साक्ष्य और अनिश्चितता')}</h3><p>{analysis.summary}</p></div>
          <span className="mono">{sourceCount} {t(sourceCount === 1 ? 'SOURCE' : 'SOURCES', 'स्रोत')}</span></div>
        {claimGroups.map(group => <details key={group} open={group === 'reported' || group === 'conflicts' && analysis[group].length > 0}>
          <summary>{localize(snapshot.language, groupLabels[group])}<small className="mono">{analysis[group].length}</small></summary>
          {analysis[group].length ? <ul>{analysis[group].map((item, index) => <li key={index}><span dir="auto">{item.text}</span>
            <div>{item.sourceIds.map(id => <Button className="small outline source-token" key={id} onClick={() => setInspected(id)}
              aria-label={t('Inspect source ', 'स्रोत देखें ') + id}>{id} <ArrowUpRight size={12} aria-hidden/></Button>)}</div>
          </li>)}</ul> : <p>{t('None in this review.', 'इस समीक्षा में कोई नहीं।')}</p>}
        </details>)}
      </div>
    </div>
    <dialog ref={sourceDialog} className="source-dialog" aria-labelledby="source-dialog-title" onClose={() => setInspected(null)}>
      {inspected && <>
        <div className="source-dialog-heading">
          <h3 id="source-dialog-title">{sourceLabel(inspected, snapshot.language, snapshot.files.find(file => file.id === inspected))} <small className="mono">{inspected}</small></h3>
          <Button className="outline icon-button" onClick={() => sourceDialog.current?.close()} aria-label={t('Close source', 'स्रोत बंद करें')}><X size={18} aria-hidden/></Button>
        </div>
        <SourcePreview id={inspected} snapshot={snapshot}/>
      </>}
    </dialog>
    <Brief plan={plan} actions={actions} disclaimer={disclaimer} title={reportHeading} previewLabel={previewLabel}/>
  </section>
}

function Brief({ plan, actions, disclaimer, title, previewLabel }: {
  plan: Plan; actions: string[]; disclaimer: string; title: string; previewLabel: string
}) {
  const { analysis, snapshot } = plan
  const t = tr(snapshot.language)
  const [fields, setFields] = useState({ sourceDetails: false, location: false })
  const [edited, setEdited] = useState<string | null>(null)
  const [reviewed, setReviewed] = useState(false)
  const [feedback, setFeedback] = useState('')
  const preview = useRef<HTMLTextAreaElement>(null)
  const locationPattern = !fields.location && snapshot.location
    ? new RegExp(snapshot.location.normalize('NFKC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'giu')
    : null
  const brief = [
    title.toUpperCase() + (snapshot.example ? ' · ' + t('SYNTHETIC EXAMPLE', 'काल्पनिक उदाहरण') : ''),
    disclaimer,
    t('Incident type', 'घटना का प्रकार') + ' — ' + localize(snapshot.language, guidance[analysis.category].label),
    ...(fields.location && snapshot.location ? [t('Reported location', 'रिपोर्ट किया गया स्थान') + ' — ' + snapshot.location] : []),
    ...(fields.sourceDetails ? [
      ...(!snapshot.location || fields.location ? [analysis.summary] : []),
      ...claimGroups.flatMap(group => analysis[group]
        .filter(item => fields.location || !item.sourceIds.includes('L1'))
        .map(item => {
          const detail = locationPattern
            ? item.text.normalize('NFKC').replace(locationPattern, t('[location omitted]', '[स्थान हटाया गया]'))
            : item.text
          return localize(snapshot.language, groupLabels[group]) + ' [' + item.sourceIds.join(', ') + '] — ' + detail
        })),
    ] : []),
    '', t('Suggested next steps', 'सुझाए गए अगले कदम'), ...actions.map((action, index) => (index + 1) + '. ' + action),
  ].join('\n')
  const content = edited ?? brief

  function toggle(key: keyof typeof fields, checked: boolean) {
    setFields({ ...fields, [key]: checked })
    setEdited(null)
    setReviewed(false)
    setFeedback('')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(content)
      setFeedback(t('Copied to clipboard.', 'क्लिपबोर्ड में कॉपी किया गया।'))
    } catch {
      preview.current?.focus()
      preview.current?.select()
      setFeedback(t('Text selected. Use your device’s copy command.', 'टेक्स्ट चुना गया। अपने डिवाइस का कॉपी कमांड इस्तेमाल करें।'))
    }
  }
  function download() {
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    link.href = url
    link.download = 'lifebridge-rescue-brief.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setFeedback(t('Brief prepared for download.', 'सारांश डाउनलोड के लिए तैयार है।'))
  }
  async function share() {
    const data = { title, text: content }
    if (typeof navigator.share !== 'function' || (navigator.canShare && !navigator.canShare(data))) {
      await copy()
      return
    }
    try { await navigator.share(data) } catch (error) {
      if (!(error instanceof Error) || error.name !== 'AbortError') await copy()
    }
  }
  return <div className={'brief ' + (reviewed ? 'print-approved' : '')}>
    <div className="brief-header"><FileText size={23} aria-hidden/><div><h3>{title}</h3><p>{t('Edit the brief for the person receiving it. Share identifying details only through an appropriate official channel.', 'प्राप्तकर्ता के अनुसार सारांश संपादित करें। पहचान की जानकारी केवल उचित आधिकारिक माध्यम से साझा करें।')}</p></div></div>
    <div className="brief-options">
      <label><input type="checkbox" checked={fields.sourceDetails} disabled={edited !== null} onChange={event => toggle('sourceDetails', event.currentTarget.checked)}/>{t('Include source details', 'स्रोत की जानकारी शामिल करें')}</label>
      <label><input type="checkbox" checked={fields.location} disabled={!snapshot.location || edited !== null} onChange={event => toggle('location', event.currentTarget.checked)}/>{t('Include exact location', 'सटीक स्थान शामिल करें')}</label>
    </div>
    <label className="brief-label" htmlFor="brief-preview">{previewLabel}</label>
    <textarea ref={preview} id="brief-preview" value={content} onChange={event => { setEdited(event.currentTarget.value); setReviewed(false); setFeedback('') }} rows={9} maxLength={24_000}/>
    {edited !== null && <Button className="small text-button restore-template" onClick={() => {
      setEdited(null)
      setReviewed(false)
      setFeedback('')
    }}>{t('Discard edits and restore template', 'संपादन हटाकर टेम्पलेट बहाल करें')}</Button>}
    <label className="privacy-confirm"><input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.currentTarget.checked)}/>{t('I reviewed this brief and removed details the recipient does not need.', 'मैंने सारांश की समीक्षा की और अनावश्यक जानकारी हटा दी है।')}</label>
    <div className="brief-controls">
      <Button className="outline" disabled={!reviewed || !content.trim()} onClick={() => void copy()}><ClipboardCopy size={16} aria-hidden/>{t('Copy', 'कॉपी करें')}</Button>
      <Button className="outline" disabled={!reviewed || !content.trim()} onClick={download}><Download size={16} aria-hidden/>{t('Download', 'डाउनलोड करें')}</Button>
      <Button className="outline" disabled={!reviewed || !content.trim()} onClick={() => window.print()}><Printer size={16} aria-hidden/>{t('Print', 'प्रिंट करें')}</Button>
      <Button className="primary" disabled={!reviewed || !content.trim()} onClick={() => void share()}><Share2 size={16} aria-hidden/>{t('Share', 'साझा करें')}</Button>
    </div>
    {feedback && <p className="feedback" role="status"><Check size={16} aria-hidden/>{feedback}</p>}
    {reviewed && <pre className="print-brief">{content}</pre>}
  </div>
}
