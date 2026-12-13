import { useCallback, useEffect, useRef, useState } from 'react'
import { limits } from '../shared/incident'
import { localAnalysis } from './evidence'
import type { Plan, Snapshot } from './evidence'
import { analysisNotice, geminiAvailable, requestAnalysis } from './requestAnalysis'
import type { ReportNotice } from './reportNotices'

export function useAnalysis(setNotice: (notice: ReportNotice | null) => void) {
  const [plan, setPlan] = useState<Plan | null>(null)
  const [aiEnabled, setAiEnabled] = useState(false)
  const [consent, updateConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const nextRevision = useRef(1)
  const consentedDraft = useRef<Snapshot | null>(null)
  const operation = useRef<AbortController | null>(null)
  const isBusy = useCallback(() => operation.current !== null, [])

  useEffect(() => {
    const probe = new AbortController()
    void geminiAvailable(probe.signal).then(available => {
      if (!probe.signal.aborted) setAiEnabled(available)
    }).catch(() => undefined)
    return () => {
      probe.abort()
      operation.current?.abort()
      operation.current = null
    }
  }, [])

  function reset() {
    setPlan(null)
    consentedDraft.current = null
    updateConsent(false)
  }

  function setConsent(draft: Snapshot, checked: boolean) {
    consentedDraft.current = checked ? draft : null
    updateConsent(checked)
    setNotice(null)
  }

  async function build(draft: Snapshot, local: boolean) {
    if (isBusy()) return
    const snapshot = { ...draft, text: draft.text.trim(), location: draft.location.trim() }
    if (!snapshot.text && !snapshot.files.length) return
    setNotice(null)
    if (local || !aiEnabled || consentedDraft.current !== draft) {
      setPlan({ revision: nextRevision.current++, snapshot, analysis: localAnalysis(snapshot), mode: snapshot.example ? 'example' : 'local' })
      return
    }

    const controller = new AbortController()
    operation.current = controller
    setBusy(true)
    const timer = window.setTimeout(() => controller.abort('timeout'), limits.deadline + 4000)
    try {
      const analysis = await requestAnalysis(snapshot, controller.signal)
      controller.signal.throwIfAborted()
      setPlan({ revision: nextRevision.current++, snapshot, analysis, mode: 'gemini' })
    } catch (error) {
      if (operation.current === controller) setNotice(analysisNotice(error, controller.signal))
    } finally {
      window.clearTimeout(timer)
      if (operation.current === controller) {
        operation.current = null
        setBusy(false)
      }
    }
  }

  return { plan, aiEnabled, busy, consent, setConsent, reset, build, isBusy,
    cancel: () => operation.current?.abort('cancelled'),
  }
}
