import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { limits } from '../shared/incident'
import type { Language } from '../shared/incident'
import { exampleText, prepareAttachment } from './evidence'
import type { EvidenceFile, EvidenceKind, Snapshot } from './evidence'
import { isReportNotice } from './reportNotices'
import type { ReportNotice } from './reportNotices'

const initial: Snapshot = { text: '', language: 'en', category: 'unknown', location: '', files: [], example: false }
const imageTypes = 'image/jpeg,image/png,image/webp'
const mediaAccept: Record<EvidenceKind, string> = {
  image: imageTypes,
  screenshot: imageTypes,
  audio: '.wav,.mp3,.webm,.ogg,.m4a,audio/wav,audio/mpeg,audio/webm,audio/ogg,audio/mp4',
}

export function useIncidentDraft(
  onChange: () => void,
  setNotice: (notice: ReportNotice | null) => void,
  analysisInProgress: () => boolean,
) {
  const [snapshot, setSnapshot] = useState(initial)
  const [pending, setPending] = useState(false)
  const [position, setPosition] = useState('')
  const [locating, setLocating] = useState(false)
  const current = useRef(snapshot)
  const nextSource = useRef(1)
  const mediaInput = useRef<HTMLInputElement>(null)
  const selection = useRef<{ kind: EvidenceKind; replace?: EvidenceFile }>({ kind: 'image' })
  const mediaPending = useRef(false)
  const locationRequest = useRef(0)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      locationRequest.current += 1
      for (const file of current.current.files) URL.revokeObjectURL(file.url)
    }
  }, [])

  function commit(next: Snapshot) {
    current.current = next
    setSnapshot(next)
    onChange()
  }

  function edit(patch: Partial<Snapshot>) {
    if (!analysisInProgress()) commit({ ...current.current, example: false, ...patch })
  }

  async function withMedia<T>(task: () => Promise<T>): Promise<T | undefined> {
    if (analysisInProgress() || mediaPending.current) return
    mediaPending.current = true
    setPending(true)
    try {
      return await task()
    } catch (error) {
      if (mounted.current) setNotice(error instanceof Error && isReportNotice(error.message) ? error.message : 'format')
    } finally {
      mediaPending.current = false
      if (mounted.current) setPending(false)
    }
  }

  async function attach(file: File, kind: EvidenceKind, replace?: EvidenceFile, peaks?: number[]) {
    await withMedia(async () => {
      const files = current.current.files
      if (replace && !files.includes(replace)) return
      if (!replace && files.length >= limits.files) throw new Error('count')
      const total = files.reduce((sum, item) => sum + (item === replace ? 0 : item.file.size), file.size)
      if (total > limits.total) throw new Error('total')

      const attachment = await prepareAttachment(file, kind, peaks)
      if (!mounted.current) {
        URL.revokeObjectURL(attachment.url)
        return
      }
      const item = { ...attachment, id: replace?.id ?? 'E' + nextSource.current++ }
      edit({ files: replace ? files.map(value => value === replace ? item : value) : [...files, item] })
      if (replace) URL.revokeObjectURL(replace.url)
    })
  }

  function pick(kind: EvidenceKind, replace?: EvidenceFile) {
    if (analysisInProgress() || mediaPending.current || !mediaInput.current) return
    const input = mediaInput.current
    selection.current = { kind, replace }
    input.accept = mediaAccept[kind]
    input.value = ''
    input.click()
  }

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    const { kind, replace } = selection.current
    if (file) void attach(file, kind, replace)
    event.currentTarget.value = ''
  }

  function remove(id: string) {
    if (analysisInProgress() || mediaPending.current) return
    const files = current.current.files
    const item = files.find(file => file.id === id)
    if (!item) return
    edit({ files: files.filter(file => file !== item) })
    URL.revokeObjectURL(item.url)
  }

  function clearPosition() {
    locationRequest.current += 1
    setLocating(false)
    setPosition('')
  }

  function loadExample() {
    return withMedia(async () => {
      const before = current.current
      const { exampleImage } = await import('./example')
      const file = await exampleImage()
      if (!mounted.current || current.current !== before) return false
      const files: EvidenceFile[] = file ? [{
        id: 'E' + nextSource.current++, kind: 'screenshot', mime: 'image/png', file, url: URL.createObjectURL(file),
      }] : []
      clearPosition()
      commit({ ...initial, language: before.language, category: 'flood', text: exampleText[before.language], files, example: true })
      for (const item of before.files) URL.revokeObjectURL(item.url)
      return true
    })
  }

  function locate() {
    if (!navigator.geolocation) { setNotice('location'); return }
    const request = ++locationRequest.current
    setLocating(true)
    setNotice(null)
    navigator.geolocation.getCurrentPosition(result => {
      if (request !== locationRequest.current) return
      setLocating(false)
      setPosition(result.coords.latitude.toFixed(5) + ', ' + result.coords.longitude.toFixed(5))
    }, () => {
      if (request !== locationRequest.current) return
      setLocating(false)
      setNotice('location')
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 0 })
  }

  function confirmLocation() {
    if (!position || analysisInProgress()) return
    edit({ location: position })
    clearPosition()
  }

  function switchLanguage(language: Language) {
    if (analysisInProgress()) return
    const before = current.current
    commit({ ...before, language, text: before.example ? exampleText[language] : before.text })
  }

  return {
    snapshot, pending, position, locating, mediaInput, pick, selectFile, attach, remove,
    loadExample, locate, confirmLocation, dismissLocation: clearPosition, switchLanguage,
    read: () => current.current,
    isPending: () => mediaPending.current,
    setText: (text: string) => edit({ text }),
    setLocation: (location: string) => edit({ location }),
    setCategory: (category: Snapshot['category']) => edit({ category }),
    selectCategory: (category: Snapshot['category']) => {
      if (category !== current.current.category) edit({ category })
    },
  }
}
