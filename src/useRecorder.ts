import { useCallback, useEffect, useRef, useState } from 'react'
import { limits } from '../shared/incident'
import type { ReportNotice } from './reportNotices'

const choices = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4']
type Take = { file: File; peaks: number[] }
type Session = { recorder: MediaRecorder; stream: MediaStream; audio: AudioContext; frame: number; clock: number }

function release(session: Session) {
  window.clearInterval(session.clock)
  cancelAnimationFrame(session.frame)
  session.stream.getTracks().forEach(track => track.stop())
  void session.audio.close().catch(() => undefined)
}

export function useRecorder(onTake: (take: Take) => void, onError: (reason: Extract<ReportNotice, 'unsupported' | 'permission' | 'recording' | 'size'>) => void) {
  const [elapsed, setElapsed] = useState(0)
  const [bars, setBars] = useState<number[]>([])
  const [recording, setRecording] = useState(false)
  const [pending, setPending] = useState(false)
  const sessionRef = useRef<Session | null>(null)
  const generation = useRef(0)
  const acquiring = useRef(false)

  useEffect(() => () => {
    generation.current += 1
    const session = sessionRef.current
    if (session) {
      session.recorder.onstop = null
      session.recorder.onerror = null
      if (session.recorder.state === 'recording') session.recorder.stop()
      release(session)
      sessionRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    if (acquiring.current) {
      generation.current += 1
      acquiring.current = false
      setPending(false)
    }
    const active = sessionRef.current?.recorder
    if (active?.state === 'recording') active.stop()
  }, [])

  async function start() {
    if (sessionRef.current || acquiring.current) return
    const mimeType = typeof MediaRecorder !== 'undefined' && choices.find(type => MediaRecorder.isTypeSupported(type))
    if (!mimeType || !navigator.mediaDevices?.getUserMedia || typeof AudioContext === 'undefined') {
      onError('unsupported')
      return
    }
    const attempt = ++generation.current
    acquiring.current = true
    setPending(true)
    let stream: MediaStream | undefined
    let context: AudioContext | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (attempt !== generation.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      context = new AudioContext()
      void context.resume().catch(() => undefined)
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 64_000 })
      const analyzer = context.createAnalyser()
      analyzer.fftSize = 512
      context.createMediaStreamSource(stream).connect(analyzer)
      const samples = new Float32Array(analyzer.fftSize)
      const chunks: Blob[] = []
      const peaks: number[] = []
      let size = 0
      let overflow = false
      let failed = false
      let last = 0
      const startTime = performance.now()
      const session: Session = { recorder, stream, audio: context, frame: 0, clock: 0 }
      recorder.ondataavailable = ({ data }) => {
        if (data.size === 0) return
        size += data.size
        if (size > limits.file) {
          overflow = true
          stop()
        } else chunks.push(data)
      }
      recorder.onerror = () => {
        failed = true
        onError('recording')
        if (recorder.state === 'recording') stop()
      }
      recorder.onstop = () => {
        release(session)
        sessionRef.current = null
        setRecording(false)
        if (failed) return
        if (overflow || !size) {
          onError(overflow ? 'size' : 'recording')
          return
        }
        const type = mimeType.split(';')[0] ?? 'audio/webm'
        const extension = type.split('/')[1] ?? 'webm'
        onTake({ file: new File(chunks, 'voice-recording.' + extension, { type }), peaks: Array.from({ length: 38 },
          (_, index) => peaks[Math.floor(index / 38 * peaks.length)] ?? 0) })
      }
      function sample(now: number) {
        if (now - last > 90) {
          analyzer.getFloatTimeDomainData(samples)
          let peak = 0
          for (const value of samples) peak = Math.max(peak, Math.abs(value))
          peaks.push(peak)
          setBars(peaks.slice(-32))
          last = now
        }
        session.frame = requestAnimationFrame(sample)
      }
      recorder.start(250)
      sessionRef.current = session
      setElapsed(0)
      setBars([])
      setRecording(true)
      session.frame = requestAnimationFrame(sample)
      session.clock = window.setInterval(() => {
        const seconds = Math.floor((performance.now() - startTime) / 1000)
        setElapsed(Math.min(limits.seconds, seconds))
        if (seconds >= limits.seconds) stop()
      }, 250)
    } catch {
      stream?.getTracks().forEach(track => track.stop())
      void context?.close().catch(() => undefined)
      if (attempt === generation.current) onError('permission')
    } finally {
      if (attempt === generation.current) {
        acquiring.current = false
        setPending(false)
      }
    }
  }
  return { start, stop, elapsed, bars, recording, pending, isActive: () => Boolean(sessionRef.current || acquiring.current) }
}
