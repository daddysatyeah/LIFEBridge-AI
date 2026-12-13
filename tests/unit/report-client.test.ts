import { afterEach, expect, it, vi } from 'vitest'
import { prepareAttachment } from '../../src/evidence'
import type { Plan, Snapshot } from '../../src/evidence'
import { analysisNotice, geminiAvailable, requestAnalysis } from '../../src/requestAnalysis'
import { createRescueBrief } from '../../src/rescueBrief'
import { sampleAnalysis } from '../fixtures/analysis'

const draft: Snapshot = {
  language: 'en', category: 'flood', text: 'Fictional flood report.', location: '', example: false, files: [],
}
const testPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/aaMJOkAAAAASUVORK5CYII='

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('revokes a preview whose image cannot be decoded', async () => {
  const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:bad-preview')
  const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
  vi.stubGlobal('Image', class { decode() { return Promise.reject(new Error('decode failed')) } })
  const file = new File([Uint8Array.from(Buffer.from(testPng, 'base64'))], 'evidence.png', { type: 'image/png' })
  await expect(prepareAttachment(file, 'screenshot')).rejects.toThrow('format')
  expect(create).toHaveBeenCalledOnce()
  expect(revoke).toHaveBeenCalledExactlyOnceWith('blob:bad-preview')
})

it('rejects unsupported bytes before creating a preview', async () => {
  const create = vi.spyOn(URL, 'createObjectURL')
  await expect(prepareAttachment(new File(['fake'], 'evidence.png', { type: 'image/png' }), 'screenshot')).rejects.toThrow('format')
  expect(create).not.toHaveBeenCalled()
})

it('never sends an already cancelled analysis', async () => {
  const transport = vi.fn()
  vi.stubGlobal('fetch', transport)
  vi.stubGlobal('navigator', { onLine: true })
  const signal = AbortSignal.abort('cancelled')
  await expect(requestAnalysis(draft, signal)).rejects.toBe('cancelled')
  expect(transport).not.toHaveBeenCalled()
  expect(analysisNotice('cancelled', signal)).toBe('cancelled')
})

it('classifies disabled and malformed gateway responses and allows a later retry', async () => {
  const analysis = {
    ...sampleAnalysis(), observations: [], reported: [{ text: 'A fictional flood report.', sourceIds: ['T1'] }],
    inferences: [], conflicts: [],
  }
  const transport = vi.fn()
    .mockResolvedValueOnce(new Response('missing route', { status: 404 }))
    .mockResolvedValueOnce(new Response('{', { headers: { 'Content-Type': 'application/json' } }))
    .mockResolvedValueOnce(Response.json({ analysis }))
  vi.stubGlobal('fetch', transport)
  vi.stubGlobal('navigator', { onLine: true })
  const signal = new AbortController().signal
  await expect(requestAnalysis(draft, signal)).rejects.toThrow('disabled')
  await expect(requestAnalysis(draft, signal)).rejects.toThrow('invalid-response')
  await expect(requestAnalysis(draft, signal)).resolves.toEqual(analysis)
})

it('treats invalid availability payloads as disabled without exposing errors', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(null)))
  await expect(geminiAvailable(new AbortController().signal)).resolves.toBe(false)
})

it('omits location-linked claims and masks location text until exact location is included', () => {
  const location = 'Gate (North) ２'
  const plan: Plan = {
    mode: 'gemini', revision: 1, snapshot: { ...draft, location },
    analysis: {
      ...sampleAnalysis(),
      summary: 'Near ' + location,
      reported: [
        { text: 'Supplied location is ' + location, sourceIds: ['L1'] },
        { text: 'Water near gate (north)  2.', sourceIds: ['T1'] },
      ],
    },
  }
  const brief = createRescueBrief(plan, [], { sourceDetails: true, location: false }, 'Rescue brief', 'Unverified')
  expect(brief).not.toContain('L1')
  expect(brief).not.toContain(location)
  expect(brief).toContain('Water near [location omitted].')
  const approved = createRescueBrief(plan, [], { sourceDetails: true, location: true }, 'Rescue brief', 'Unverified')
  expect(approved).toContain('L1')
  expect(approved).toContain('Reported location — ' + location)
})
