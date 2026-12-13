import type { Snapshot } from './evidence'
import { knownSources } from './evidence'
import { isReportNotice } from './reportNotices'
import type { ReportNotice } from './reportNotices'

const endpoint = '/api/analyze'
const isJson = (response: Response) => response.headers.get('content-type')?.includes('application/json')

export async function geminiAvailable(signal: AbortSignal): Promise<boolean> {
  const response = await fetch(endpoint, { signal, cache: 'no-store' })
  if (!response.ok || !isJson(response)) return false
  const result = await response.json()
  return result?.enabled === true
}

export async function requestAnalysis(snapshot: Snapshot, signal: AbortSignal) {
  if (!navigator.onLine) throw new Error('network')
  const [{ encode }, { validateAnalysis }] = await Promise.all([import('./prepareMedia'), import('../shared/schema')])
  signal.throwIfAborted()
  const payload = await encode(snapshot, signal)
  signal.throwIfAborted()

  const response = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal,
  })
  if (!isJson(response)) throw new Error('disabled')
  const result = await response.json().catch(() => { throw new Error('invalid-response') })
  if (!response.ok) throw new Error(isReportNotice(result?.error) ? result.error : 'analysis-failed')
  try {
    return validateAnalysis(result?.analysis, knownSources(snapshot), snapshot.language)
  } catch {
    throw new Error('invalid-response')
  }
}

export function analysisNotice(error: unknown, signal: AbortSignal): ReportNotice {
  if (signal.aborted) return signal.reason === 'timeout' ? 'timeout' : 'cancelled'
  if (error instanceof TypeError) return 'network'
  if (error instanceof Error && isReportNotice(error.message)) return error.message
  return 'analysis-failed'
}
