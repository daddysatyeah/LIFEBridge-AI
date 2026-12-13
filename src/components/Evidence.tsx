import { useEffect, useState } from 'react'
import { AudioLines, FileText, Images, ScanLine, MapPin, X } from 'lucide-react'
import type { EvidenceFile, Snapshot } from '../evidence'
import type { Language } from '../../shared/incident'
import { tr } from '../i18n'
import { Button } from './ui'

export function Waveform({ values, className = '' }: { values: number[]; className?: string }) {
  return <svg className={'waveform ' + className} viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden>
    {values.length ? values.map((value, index) => {
      const x = (index + .5) / values.length * 160
      const h = Math.max(2, Math.min(31, value * 68))
      return <line key={index} x1={x} x2={x} y1={17 - h / 2} y2={17 + h / 2} stroke="currentColor" strokeWidth={2} strokeLinecap="round"/>
    }) : <path d="M0 17h160" stroke="currentColor" strokeWidth="1" opacity=".5"/>}
  </svg>
}

function AudioPreview({ file, language }: { file: EvidenceFile; language: Language }) {
  const [decoded, setDecoded] = useState<number[]>([])
  useEffect(() => {
    if (file.peaks?.length || typeof AudioContext === 'undefined') return
    let cancelled = false
    const context = new AudioContext()
    void file.file.arrayBuffer().then(data => context.decodeAudioData(data)).then(buffer => {
      if (cancelled) return
      const channel = buffer.getChannelData(0)
      const segment = Math.max(1, Math.floor(channel.length / 42))
      const peaks = Array.from({ length: 42 }, (_, index) => {
        let peak = 0
        for (let sample = 0; sample < segment; sample += Math.max(1, Math.floor(segment / 256))) {
          peak = Math.max(peak, Math.abs(channel[index * segment + sample] ?? 0))
        }
        return peak
      })
      setDecoded(peaks)
    }).catch(() => undefined).finally(() => { if (context.state !== 'closed') void context.close().catch(() => undefined) })
    return () => {
      cancelled = true
      if (context.state !== 'closed') void context.close().catch(() => undefined)
    }
  }, [file])
  return <><Waveform values={file.peaks ?? decoded}/><audio controls preload="none" src={file.url} aria-label={tr(language)('Play audio source', 'ऑडियो स्रोत चलाएँ')}/></>
}

export function sourceLabel(id: string, language: Language, file?: EvidenceFile) {
  const t = tr(language)
  if (id === 'T1') return t('Text report', 'लिखित रिपोर्ट')
  if (id === 'L1') return t('Incident location', 'घटना का स्थान')
  return file?.kind === 'audio' ? t('Voice report', 'आवाज़ की रिपोर्ट') :
    file?.kind === 'screenshot' ? t('Screenshot', 'स्क्रीनशॉट') : t('Photo', 'तस्वीर')
}

export function SourcePreview({ id, snapshot }: { id: string; snapshot: Snapshot }) {
  const file = snapshot.files.find(item => item.id === id)
  if (id === 'T1' || id === 'L1') return <p className="source-text" dir="auto">{id === 'T1' ? snapshot.text : snapshot.location}</p>
  if (file?.kind === 'audio') return <AudioPreview file={file} language={snapshot.language}/>
  if (file) return <img src={file.url} alt={sourceLabel(id, snapshot.language, file) + ' ' + id} />
  return null
}

export function EvidenceTray({ snapshot, disabled, remove, replace }: {
  snapshot: Snapshot; disabled: boolean; remove: (id: string) => void; replace: (file: EvidenceFile) => void
}) {
  const t = tr(snapshot.language)
  const sources = [
    ...(snapshot.text ? [{ id: 'T1', icon: FileText }] : []),
    ...snapshot.files.map(file => ({ id: file.id, file, icon: file.kind === 'audio' ? AudioLines : file.kind === 'screenshot' ? ScanLine : Images })),
    ...(snapshot.location ? [{ id: 'L1', icon: MapPin }] : []),
  ]
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  return <aside className="evidence-tray" aria-label={t('Evidence board', 'साक्ष्य बोर्ड')}>
    <div className="tray-heading"><h3>{t('Evidence board', 'साक्ष्य बोर्ड')}</h3><span className="mono">{String(sources.length).padStart(2, '0')}</span></div>
    {sources.length === 0 ? <div className="tray-empty">
      <svg width="112" height="80" viewBox="0 0 112 80" fill="none" aria-hidden>
        <rect x="31" y="9" width="54" height="44" rx="5" transform="rotate(14 31 9)" stroke="#aaaab0"/>
        <rect x="22" y="20" width="54" height="44" rx="5" transform="rotate(-10 22 20)" fill="#fff" stroke="#92929a"/>
        <path d="m36 48 9-10 9 5 9-12 10 9" stroke="#7b7b84" strokeWidth="1.1" strokeLinejoin="round"/>
        <circle cx="37" cy="32" r="3" fill="#cbcbcf"/>
        <path d="M8 29v-8h8m87 30v8h-8M52 74h13" stroke="#afafb6" strokeLinecap="round"/>
      </svg>
      <strong>{t('Your sources appear here', 'आपके स्रोत यहाँ दिखेंगे')}</strong>
      <p>{t('Open any source to review it before building a plan.', 'योजना बनाने से पहले किसी भी स्रोत को खोलकर देखें।')}</p>
    </div> : <ul className="source-list">
      {sources.map(source => {
        const file = 'file' in source ? source.file : undefined
        return <li key={source.id}>
          <details onToggle={event => {
            const open = event.currentTarget.open
            setExpanded(previous => {
              if (previous.has(source.id) === open) return previous
              const next = new Set(previous)
              if (open) next.add(source.id)
              else next.delete(source.id)
              return next
            })
          }}>
            <summary><source.icon size={17} aria-hidden/><span>{sourceLabel(source.id, snapshot.language, file)}</span><small className="mono">{source.id}</small></summary>
            <div className="source-preview">{expanded.has(source.id) && <SourcePreview id={source.id} snapshot={snapshot}/>}
              {file && <div className="source-controls">
                <Button className="small outline" disabled={disabled} onClick={() => replace(file)}>{t('Replace', 'बदलें')}</Button>
                <Button className="small outline" disabled={disabled} onClick={() => remove(file.id)}><X size={15} aria-hidden/>{t('Remove', 'हटाएँ')}</Button>
              </div>}
            </div>
          </details>
        </li>
      })}
    </ul>}
  </aside>
}
