import { limits, detectMime } from '../shared/incident.ts'
import { requestSchema, validateAnalysis } from '../shared/schema.ts'
import type { AnalysisRequest } from '../shared/schema'
import { createGenerator } from './gemini.ts'
import type { Generate } from './gemini'
import { isBoundedWave } from '../shared/wave.ts'
import { imageBounds, isBoundedImage } from '../shared/image.ts'

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
const json = (value: unknown, status = 200) => Response.json(value, { headers, status })

class RequestError extends Error {
  readonly code: number
  constructor(code: number, label: string) {
    super(label)
    this.code = code
  }
}

function verifySources(input: AnalysisRequest) {
  const known = new Map<string, string>()
  if (input.text) known.set('T1', 'text')
  if (input.location) known.set('L1', 'location')
  let bytesTotal = 0
  for (const item of input.media) {
    if (!/^E/.test(item.id) || known.has(item.id) || !/^[a-z0-9+/]+={0,2}$/i.test(item.data) ||
      item.data.length % 4 !== 0) throw new RequestError(400, 'invalid')
    const bytes = Buffer.from(item.data, 'base64')
    bytesTotal += bytes.length
    if (bytes.length > limits.file || bytesTotal > limits.total) throw new RequestError(413, 'too-large')
    if (item.mime !== detectMime(bytes) || item.mime.startsWith('audio/') !== (item.kind === 'audio') ||
      (item.kind === 'audio' ? !isBoundedWave(bytes) : !isBoundedImage(bytes, imageBounds.exportSide))) {
      throw new RequestError(400, 'invalid-media')
    }
    known.set(item.id, item.kind)
  }
  if (!input.text && !input.media.length) throw new RequestError(400, 'empty')
  return known
}

async function readRequest(request: Request, signal: AbortSignal): Promise<unknown> {
  if (Number(request.headers.get('content-length')) > limits.request) throw new RequestError(413, 'too-large')
  const reader = request.body?.getReader()
  if (!reader) throw new RequestError(400, 'invalid')
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let count = 0
  let body = ''
  const cancel = () => { void reader.cancel().catch(() => undefined) }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    signal.throwIfAborted()
    for (;;) {
      const result = await reader.read()
      if (result.done) break
      count += result.value.length
      if (count > limits.request) {
        await reader.cancel()
        throw new RequestError(413, 'too-large')
      }
      try { body += decoder.decode(result.value, { stream: true }) }
      catch { throw new RequestError(400, 'invalid') }
    }
    signal.throwIfAborted()
    try { return JSON.parse(body + decoder.decode()) }
    catch { throw new RequestError(400, 'invalid') }
  } finally {
    signal.removeEventListener('abort', cancel)
    reader.releaseLock()
  }
}

export function makeHandler(env: NodeJS.ProcessEnv, generate?: Generate) {
  const enabled = env.ENABLE_GEMINI_DEMO === 'true' && Boolean(env.GEMINI_API_KEY?.trim())
  const run = enabled ? generate ?? createGenerator(env.GEMINI_API_KEY!, env.GEMINI_MODEL || 'gemini-3.8-flash') : undefined
  const buckets = new Map<string, number>()
  let windowEnd = 0
  let windowTotal = 0
  let inFlight = 0
  return async (request: Request, client = 'local') => {
    if (request.method === 'GET') return json({ enabled })
    if (request.method !== 'POST') return json({ error: 'method' }, 405)
    if (!run) return json({ error: 'disabled' }, 503)
    if (request.headers.get('origin') !== new URL(request.url).origin ||
      !/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) return json({ error: 'invalid' }, 400)
    if (Date.now() >= windowEnd) {
      buckets.clear()
      windowTotal = 0
      windowEnd = Date.now() + 60_000
    }
    const count = buckets.get(client) ?? 0
    if (inFlight >= 3 || windowTotal >= 16 || count >= 4) return json({ error: 'quota' }, 429)
    buckets.set(client, count + 1)
    windowTotal += 1
    inFlight += 1
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(limits.deadline)])
    try {
      const checked = requestSchema.safeParse(await readRequest(request, signal))
      if (!checked.success) return json({ error: 'invalid' }, 400)
      const known = verifySources(checked.data)
      const result = await run(checked.data, known, signal)
      signal.throwIfAborted()
      try { return json({ analysis: validateAnalysis(result, known, checked.data.language) }) }
      catch { throw new RequestError(422, 'invalid-response') }
    } catch (error) {
      if (error instanceof RequestError) return json({ error: error.message }, error.code)
      if (signal.aborted || (error instanceof Error && error.name === 'TimeoutError')) return json({ error: 'timeout' }, 504)
      if (error instanceof SyntaxError) return json({ error: 'invalid-response' }, 422)
      const status = typeof error === 'object' && error && 'status' in error ? error.status : undefined
      if (status === 429) return json({ error: 'quota' }, 429)
      return json({ error: 'analysis-failed' }, 502)
    } finally {
      inFlight -= 1
    }
  }
}
