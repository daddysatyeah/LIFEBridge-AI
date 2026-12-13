import { detectMime } from './incident.ts'

export const imageBounds = { side: 8192, pixels: 24_000_000, exportSide: 1600 }

function dimensions(bytes: Uint8Array): [number, number] | undefined {
  if (bytes.length < 30) return
  const mime = detectMime(bytes)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const u16 = (index: number) => view.getUint16(index, true)
  const u24 = (index: number) => u16(index) + (bytes[index + 2] ?? 0) * 65_536

  if (mime === 'image/png' && view.getUint32(8) === 13 && view.getUint32(12) === 0x49484452) {
    return [view.getUint32(16), view.getUint32(20)]
  }
  if (mime === 'image/webp') {
    const format = view.getUint32(12)
    if (format === 0x56503858) return [1 + u24(24), 1 + u24(27)] // VP8X
    if (format === 0x5650384c && bytes[20] === 0x2f) { // VP8L
      const encoded = view.getUint32(21, true)
      return [1 + (encoded & 0x3fff), 1 + ((encoded >>> 14) & 0x3fff)]
    }
    if (format === 0x56503820 && bytes[23] === 0x9d && bytes[24] === 1 && bytes[25] === 0x2a) { // VP8
      return [u16(26) & 0x3fff, u16(28) & 0x3fff]
    }
  }
  if (mime === 'image/jpeg') {
    let index = 2
    while (index + 8 < bytes.length && bytes[index] === 0xff) {
      while (bytes[index] === 0xff) index += 1
      const marker = bytes[index++] ?? 0
      if (marker === 0xda || marker === 0xd9 || index + 7 >= bytes.length) return
      const length = view.getUint16(index)
      if (length < 2 || index + length > bytes.length) return
      const frame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
      if (frame && length >= 8) return [view.getUint16(index + 5), view.getUint16(index + 3)]
      index += length
    }
  }
}

export function isBoundedImage(bytes: Uint8Array, side = imageBounds.side): boolean {
  const result = dimensions(bytes)
  if (!result) return false
  const [width, height] = result
  return width > 0 && height > 0 && width <= side && height <= side && width * height <= imageBounds.pixels
}
