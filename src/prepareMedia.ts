import { limits } from '../shared/incident'
import { createWave, sampleRate } from '../shared/wave'
import { imageBounds } from '../shared/image'
import type { EvidenceFile, Snapshot } from './evidence'
import type { AnalysisRequest } from '../shared/schema'

async function normalizeAudio(file: File) {
  if (typeof OfflineAudioContext === 'undefined') throw new Error('unsupported')
  const source = new OfflineAudioContext(1, 1, sampleRate)
  let decoded: AudioBuffer
  try { decoded = await source.decodeAudioData(await file.arrayBuffer()) } catch { throw new Error('audio') }
  if (decoded.duration <= 0 || decoded.duration > limits.seconds + .15) throw new Error('duration')
  const context = new OfflineAudioContext(1, Math.min(decoded.length, limits.seconds * sampleRate), sampleRate)
  const audio = context.createBufferSource()
  audio.buffer = decoded
  audio.connect(context.destination)
  audio.start()
  const normalized = await context.startRendering()
  return new Blob([createWave(normalized.getChannelData(0))], { type: 'audio/wav' })
}

async function normalizeImage(item: EvidenceFile) {
  const image = new Image()
  image.src = item.url
  try { await image.decode() } catch { throw new Error('invalid-media') }
  const ratio = Math.min(1, imageBounds.exportSide / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio))
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('invalid-media')
  context.fillStyle = '#FFFFFF'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const convert = (type: string) => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, .84))
  let output = await convert(item.kind === 'screenshot' ? 'image/png' : 'image/jpeg')
  if (output && output.size > limits.file) output = await convert('image/jpeg')
  if (!output || output.size > limits.file) throw new Error('too-large')
  return output
}

async function encodeSource(item: EvidenceFile): Promise<AnalysisRequest['media'][number]> {
  const blob = item.kind === 'audio' ? await normalizeAudio(item.file) : await normalizeImage(item)
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('invalid-media'))
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.readAsDataURL(blob)
  })
  return { id: item.id, kind: item.kind, mime: blob.type as AnalysisRequest['media'][number]['mime'], data }
}

export async function encode(snapshot: Snapshot, signal: AbortSignal): Promise<AnalysisRequest> {
  const media: AnalysisRequest['media'] = []
  let bytes = 0
  for (const file of snapshot.files) {
    signal.throwIfAborted()
    const encoded = await encodeSource(file)
    signal.throwIfAborted()
    bytes += Math.floor(encoded.data.length * 3 / 4) - (encoded.data.endsWith('==') ? 2 : encoded.data.endsWith('=') ? 1 : 0)
    if (bytes > limits.total) throw new Error('too-large')
    media.push(encoded)
  }
  return {
    language: snapshot.language,
    text: snapshot.text,
    location: snapshot.location,
    categoryHint: snapshot.category,
    syntheticAdultConsent: true,
    media,
  }
}
