import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { categories, detectMime, localize, orderedIds, potentialDanger } from '../../shared/incident'
import { validateAnalysis } from '../../shared/schema'
import { isBoundedImage } from '../../shared/image'
import { guidance } from '../../shared/guidance'
import { createWave, isBoundedWave, sampleRate } from '../../shared/wave'
import { resources } from '../../src/resources'
import { sampleAnalysis } from '../fixtures/analysis'

const sources = new Map([['T1', 'text'], ['E1', 'image'], ['E2', 'audio']])

describe('incident domain', () => {
  it.each(categories)('has practical guidance and official resource types for %s', category => {
    const details = guidance[category]
    expect(details.actions).toHaveLength(3)
    expect(details.questions).toHaveLength(3)
    expect(localize('en', details.actions[0])).toContain('112')
    expect(localize('hi', details.actions[0])).toMatch(/[\u0900-\u097f]/)
    expect(details.resources.every(type => resources.some(item => item.type === type))).toBe(true)
  })
  it('escalates danger terms in English and Hindi and keeps the first vetted action first', () => {
    expect(potentialDanger('Rising water near the school')).toBe(true)
    expect(potentialDanger('बच्चे फँसे हैं')).toBe(true)
    expect(potentialDanger('Police report requested')).toBe(false)
    expect(orderedIds([2, 0, 2])).toEqual([0, 2, 1])
  })
  it('validates distinct sources and conflicting reports in either supported language', () => {
    expect(validateAnalysis(sampleAnalysis(), sources, 'en').conflicts[0]?.sourceIds).toEqual(['T1', 'E2'])
    expect(validateAnalysis(sampleAnalysis('hi'), sources, 'hi').language).toBe('hi')
    expect(() => validateAnalysis(sampleAnalysis(), sources, 'hi')).toThrow()
  })
  it('rejects fabricated IDs, text relabeled as observations, and single-source conflicts', () => {
    const baseline = sampleAnalysis()
    expect(() => validateAnalysis({ ...baseline, reported: [{ text: 'Untrusted', sourceIds: ['E404'] }] }, sources, 'en')).toThrow()
    expect(() => validateAnalysis({ ...baseline, observations: [{ text: 'Untrusted', sourceIds: ['T1'] }] }, sources, 'en')).toThrow()
    expect(() => validateAnalysis({ ...baseline, conflicts: [{ text: 'Untrusted', sourceIds: ['T1'] }] }, sources, 'en')).toThrow()
  })
  it.each(['Call 999-555-1234', 'फ़ोन करें ९९९५५५०१२३', 'Call 999', 'डायल ९९९', '९९९ पर फ़ोन करें', 'https://example.org', 'contact@example.org', 'example.in'])('rejects generated contact %s', summary => {
    expect(() => validateAnalysis({ ...sampleAnalysis(), summary }, sources, 'en')).toThrow()
  })
  it('rejects model-authored instructions and invented resource categories', () => {
    expect(() => validateAnalysis({ ...sampleAnalysis(), priorityActions: ['Enter the floodwater'] }, sources, 'en')).toThrow()
    expect(() => validateAnalysis({ ...sampleAnalysis(), resourceCategories: ['invented'] }, sources, 'en')).toThrow()
  })
  it('checks byte signatures and enforces the recording cap independently', () => {
    const wave = new Uint8Array(createWave(new Float32Array(sampleRate * 2)))
    expect(detectMime(wave)).toBe('audio/wav')
    expect(isBoundedWave(wave)).toBe(true)
    expect(isBoundedWave(new Uint8Array(createWave(new Float32Array(sampleRate * 60 + 1))))).toBe(false)
    expect(isBoundedWave(wave.subarray(0, 128))).toBe(false)
    expect(detectMime(new TextEncoder().encode('<svg>'))).toBeUndefined()
  })
  it('rejects an oversized raster before allocating a browser preview', () => {
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/aaMJOkAAAAASUVORK5CYII=', 'base64')
    expect(isBoundedImage(png)).toBe(true)
    png.writeUInt32BE(20000, 16)
    expect(isBoundedImage(png)).toBe(false)
  })
  it.each([
    ['../../docs/screenshots/mobile.jpg', 'image/jpeg'],
    ['../../public/flood-example-mobile.webp', 'image/webp'],
  ])('checks dimensions and rejects a truncated image from %s', (path, mime) => {
    const bytes = readFileSync(new URL(path, import.meta.url))
    expect(detectMime(bytes)).toBe(mime)
    expect(isBoundedImage(bytes, 1600)).toBe(true)
    expect(isBoundedImage(bytes, 256)).toBe(false)
    expect(isBoundedImage(bytes.subarray(0, 29))).toBe(false)
  })
})
