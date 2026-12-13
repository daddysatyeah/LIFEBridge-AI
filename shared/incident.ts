export const categories = ['road', 'flood', 'medical', 'missing', 'food', 'safety', 'unknown'] as const
export const urgencies = ['immediate', 'prompt', 'unclear'] as const
export const resourceTypes = ['emergency', 'child', 'relief', 'shelter', 'food', 'police', 'ambulance', 'highway'] as const
export const languages = ['en', 'hi'] as const
export const claimGroups = ['observations', 'reported', 'inferences', 'conflicts', 'unknowns'] as const
export const mediaTypes = ['image/jpeg', 'image/png', 'image/webp', 'audio/wav', 'audio/mpeg', 'audio/webm', 'audio/ogg', 'audio/m4a'] as const
export const limits = { text: 3000, location: 160, files: 4, file: 2_000_000, total: 2_800_000, request: 4_000_000, seconds: 60, deadline: 26_000 }

export type Category = typeof categories[number]
export type Language = typeof languages[number]
export type MediaType = typeof mediaTypes[number]
export type ClaimGroup = typeof claimGroups[number]
export type Urgency = typeof urgencies[number]
export type ResourceType = typeof resourceTypes[number]
export type Localized = readonly [string, string]
export const localize = (language: Language, pair: Localized): string => pair[language === 'en' ? 0 : 1]

export function detectMime(bytes: Uint8Array): MediaType | undefined {
  const at = (offset: number, signature: number[]) => signature.every((value, index) => bytes[index + offset] === value)
  const ascii = (offset: number, value: string) => at(offset, Array.from(value, char => char.charCodeAt(0)))
  if (at(0, [137, 80, 78, 71, 13, 10, 26, 10])) return 'image/png'
  if (at(0, [255, 216, 255])) return 'image/jpeg'
  if (ascii(0, 'RIFF') && ascii(8, 'WEBP')) return 'image/webp'
  if (ascii(0, 'RIFF') && ascii(8, 'WAVE')) return 'audio/wav'
  if (at(0, [26, 69, 223, 163])) return 'audio/webm'
  if (ascii(0, 'OggS')) return 'audio/ogg'
  if (ascii(4, 'ftyp') && (ascii(8, 'M4A ') || ascii(8, 'mp42') || ascii(8, 'isom'))) return 'audio/m4a'
  if (ascii(0, 'ID3') || (bytes[0] === 255 && ((bytes[1] ?? 0) & 224) === 224)) return 'audio/mpeg'
  return undefined
}

export function potentialDanger(text: string): boolean {
  return /\b(?:trapped|unconscious|not breathing|severe bleeding|active fire|immediate danger|can.t breathe|rising water|weapon|drowning)\b|फँस|फंस|बेहोश|सांस नहीं|साँस नहीं|तेज़ बहाव|डूब|पानी बढ़|गोलीबारी|आग लगी/u.test(text.toLowerCase())
}

export function orderedIds(preferred: number[]): number[] {
  return [...new Set([0, ...preferred, 1, 2])]
}
