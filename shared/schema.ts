import { z } from 'zod'
import { categories, urgencies, resourceTypes, languages, claimGroups, mediaTypes, limits } from './incident.ts'
import type { Language } from './incident.ts'

export const sourceId = z.string().regex(/^(?:T1|L1|E[1-9][0-9]{0,4})$/)
const description = z.string().trim().min(1).max(460)
const claim = z.object({ text: description, sourceIds: z.array(sourceId).min(1).max(6) }).strict()
const claims = z.array(claim).max(6)
export const analysisSchema = z.object({
  category: z.enum(categories),
  urgency: z.enum(urgencies),
  language: z.enum(languages),
  summary: description,
  observations: claims,
  reported: claims,
  inferences: claims,
  conflicts: claims,
  unknowns: claims,
  priorityActions: z.array(z.number().int().min(0).max(2)).max(3),
  followUpQuestions: z.array(z.number().int().min(0).max(2)).max(3),
  resourceCategories: z.array(z.enum(resourceTypes)).max(5),
}).strict()
export type Analysis = z.infer<typeof analysisSchema>

const mediaSource = z.object({ id: sourceId, kind: z.enum(['image', 'screenshot', 'audio']), mime: z.enum(mediaTypes), data: z.string().min(4).max(Math.ceil(limits.file / 3) * 4) }).strict()
export const requestSchema = z.object({
  language: z.enum(languages),
  categoryHint: z.enum(categories),
  syntheticAdultConsent: z.literal(true),
  text: z.string().trim().max(limits.text),
  location: z.string().trim().max(limits.location),
  media: z.array(mediaSource).max(limits.files)
}).strict()
export type AnalysisRequest = z.infer<typeof requestSchema>

const generatedContact = /(?:https?\s*[:：]|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b[a-z][a-z0-9-]*\.(?:com|org|in|net|gov|edu)\b|\p{Nd}(?:[\p{Nd}\s().+-]{2,}\p{Nd})|\b(?:tel|mailto):|\b(?:call|dial|helpline|hotline|whatsapp)\s+(?:at|on|is|number)\b|(?:हेल्पलाइन|फ़ोन)\s+नंबर)/iu
// Short service numbers can also be invented. Keep real incident counts usable.
const shortContact = /(?:\b(?:call|dial|hotline|helpline|phone|number)\b|फ़ोन|फोन|डायल|हेल्पलाइन|नंबर)[\s:：-]*\p{Nd}{2,3}(?!\p{Nd})|\p{Nd}{2,3}\s*(?:पर\s*(?:फ़ोन|फोन|कॉल)|डायल)/iu
const containsContact = (text: string) => {
  const normalized = text.normalize('NFKC').replace(/\p{Cf}/gu, '')
  return generatedContact.test(normalized) || shortContact.test(normalized)
}

export function validateAnalysis(raw: unknown, known: ReadonlyMap<string, string>, language: Language): Analysis {
  const result = analysisSchema.parse(raw)
  if (result.language !== language || containsContact(result.summary)) throw new Error('Invalid generated text')
  for (const group of claimGroups) {
    for (const item of result[group]) {
      if (containsContact(item.text) || new Set(item.sourceIds).size !== item.sourceIds.length ||
        item.sourceIds.some(id => !known.has(id)) ||
        (group === 'observations' && item.sourceIds.some(id => !['image', 'screenshot'].includes(known.get(id) ?? ''))) ||
        (group === 'conflicts' && item.sourceIds.length < 2)) throw new Error('Invalid claim sources or text')
    }
  }
  return result
}
