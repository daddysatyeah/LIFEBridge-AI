import { limits } from './incident.ts'

export const sampleRate = 16_000
const headerSize = 44

export function createWave(samples: Float32Array): ArrayBuffer {
  const buffer = new ArrayBuffer(headerSize + samples.length * 2)
  const bytes = new DataView(buffer)
  const write = (offset: number, value: string) => {
    Array.from(value).forEach((letter, index) => bytes.setUint8(offset + index, letter.charCodeAt(0)))
  }
  write(0, 'RIFF')
  bytes.setUint32(4, buffer.byteLength - 8, true)
  write(8, 'WAVE')
  write(12, 'fmt ')
  bytes.setUint32(16, 16, true)
  bytes.setUint16(20, 1, true)
  bytes.setUint16(22, 1, true)
  bytes.setUint32(24, sampleRate, true)
  bytes.setUint32(28, sampleRate * 2, true)
  bytes.setUint16(32, 2, true)
  bytes.setUint16(34, 16, true)
  write(36, 'data')
  bytes.setUint32(40, samples.length * 2, true)
  samples.forEach((sample, index) => {
    bytes.setInt16(headerSize + index * 2, Math.round(Math.max(-1, Math.min(1, sample)) * 32767), true)
  })
  return buffer
}

export function isBoundedWave(bytes: Uint8Array) {
  if (bytes.length <= headerSize || (bytes.length - headerSize) % 2 !== 0 ||
    bytes.length > headerSize + limits.seconds * sampleRate * 2) return false
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  return view.getUint32(0) === 0x52494646 &&
    view.getUint32(4, true) === bytes.length - 8 &&
    view.getUint32(8) === 0x57415645 &&
    view.getUint32(12) === 0x666d7420 &&
    view.getUint32(16, true) === 16 &&
    view.getUint16(20, true) === 1 &&
    view.getUint16(22, true) === 1 &&
    view.getUint32(24, true) === sampleRate &&
    view.getUint32(28, true) === sampleRate * 2 &&
    view.getUint16(32, true) === 2 &&
    view.getUint16(34, true) === 16 &&
    view.getUint32(36) === 0x64617461 &&
    view.getUint32(40, true) === bytes.length - headerSize
}
