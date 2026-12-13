import { detectMime, limits } from '../shared/incident'
import type { Category, Language, MediaType } from '../shared/incident'
import type { Analysis } from '../shared/schema'
import { isBoundedImage } from '../shared/image'

export type EvidenceKind = 'image' | 'screenshot' | 'audio'
export type EvidenceFile = { id: string; kind: EvidenceKind; file: File; url: string; mime: MediaType; peaks?: number[] }
export type Snapshot = { language: Language; category: Category; text: string; location: string; files: EvidenceFile[]; example: boolean }

export const knownSources = (snapshot: Snapshot) => new Map<string, string>([
  ...snapshot.files.map(file => [file.id, file.kind] as const),
  ...(snapshot.text ? [['T1', 'text'] as const] : []),
  ...(snapshot.location ? [['L1', 'location'] as const] : []),
])

export type Plan = {
  revision: number
  snapshot: Snapshot
  analysis: Analysis
  mode: 'local' | 'example' | 'gemini'
}

export const exampleText = {
  en: 'Rising water on a street near a school. A caller says children are trapped inside. The main road is blocked, and the number of children is unknown.',
  hi: 'स्कूल के पास सड़क पर पानी बढ़ रहा है। एक कॉल करने वाले का कहना है कि बच्चे अंदर फँसे हैं। मुख्य सड़क बंद है और बच्चों की संख्या पता नहीं है।',
}

export function localAnalysis(snapshot: Snapshot): Analysis {
  const { language, category, text, example } = snapshot
  const illustrated = example ? snapshot.files.find(file => file.kind === 'screenshot') : undefined
  return {
    language,
    category,
    urgency: example ? 'immediate' : 'unclear',
    summary: example
      ? language === 'en' ? 'A caller reports children may be trapped near a school amid rising water.' : 'एक कॉल करने वाले के अनुसार बढ़ते पानी के बीच बच्चे स्कूल के पास फँसे हो सकते हैं।'
      : language === 'en' ? 'Review the material you added and complete the missing details before sharing.' : 'साझा करने से पहले जोड़ी गई सामग्री की समीक्षा करें और छूटी जानकारी पूरी करें।',
    reported: text ? [{ text, sourceIds: ['T1'] }] : [],
    observations: illustrated ? [{
      text: language === 'en' ? 'The illustration shows water in front of a school building.' : 'चित्र में स्कूल की इमारत के सामने पानी दिखता है।',
      sourceIds: [illustrated.id],
    }] : [],
    inferences: example ? [{
      text: language === 'en' ? 'Rising water may limit access for responders.' : 'बढ़ते पानी से बचावकर्मियों की पहुँच सीमित हो सकती है।',
      sourceIds: ['T1'],
    }] : [],
    conflicts: [],
    unknowns: example ? [{
      text: language === 'en' ? 'The school’s location and the number of people affected.' : 'स्कूल का स्थान और प्रभावित लोगों की संख्या।',
      sourceIds: ['T1'],
    }] : [],
    priorityActions: [0, 1, 2],
    followUpQuestions: [0, 1, 2],
    resourceCategories: [],
  }
}

export async function validateFile(file: File, kind: EvidenceKind): Promise<MediaType> {
  if (!file.size) throw new Error('format')
  if (file.size > limits.file) throw new Error('size')
  const prefix = new Uint8Array(await file.slice(0, kind === 'audio' ? 32 : 524_288).arrayBuffer())
  const mime = detectMime(prefix)
  const declared = file.type.split(';')[0]?.replace(/^audio\/(mp3|x-wav|mp4|x-m4a)$/, (_, value: string) =>
    'audio/' + ({ mp3: 'mpeg', 'x-wav': 'wav', mp4: 'm4a', 'x-m4a': 'm4a' })[value])
  if (!mime || mime.startsWith('audio/') !== (kind === 'audio') ||
    (declared && declared !== mime && declared !== 'application/octet-stream')) throw new Error('format')
  if (kind !== 'audio' && !isBoundedImage(prefix)) throw new Error('dimensions')
  return mime
}

export async function prepareAttachment(file: File, kind: EvidenceKind, peaks?: number[]) {
  const mime = await validateFile(file, kind)
  const url = URL.createObjectURL(file)
  try {
    if (kind === 'audio') {
      if (!peaks && await audioDuration(url) > limits.seconds) throw new Error('duration')
    } else {
      const image = new Image()
      image.src = url
      await image.decode().catch(() => { throw new Error('format') })
    }
    return { kind, file, mime, url, peaks }
  } catch (error) {
    URL.revokeObjectURL(url)
    throw error
  }
}

export async function audioDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = document.createElement('audio')
    const timer = window.setTimeout(() => finish(NaN), 5500)
    function finish(duration: number) {
      window.clearTimeout(timer)
      audio.onloadedmetadata = null
      audio.onerror = null
      audio.removeAttribute('src')
      audio.load()
      if (Number.isFinite(duration) && duration > 0) resolve(duration)
      else reject(new Error('duration'))
    }
    audio.preload = 'metadata'
    audio.onloadedmetadata = () => finish(audio.duration)
    audio.onerror = () => finish(NaN)
    audio.src = url
  })
}
