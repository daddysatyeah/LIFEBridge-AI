export async function exampleImage() {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 350
  const ctx = canvas.getContext('2d')
  if (!ctx) return undefined
  ctx.fillStyle = '#e5e6e8'
  ctx.fillRect(0, 0, 640, 350)
  ctx.fillStyle = '#53545b'
  ctx.fillRect(248, 92, 306, 123)
  ctx.fillStyle = '#35363d'
  ctx.beginPath()
  ctx.moveTo(223, 93)
  ctx.lineTo(397, 34)
  ctx.lineTo(578, 93)
  ctx.fill()
  ctx.fillStyle = '#dedee4'
  ctx.fillRect(270, 113, 256, 35)
  ctx.fillStyle = '#24242a'
  ctx.font = 'bold 23px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('SCHOOL', 397, 139)
  ctx.fillRect(363, 167, 65, 70)
  ctx.fillStyle = '#a8abb5'
  ctx.fillRect(0, 201, 640, 149)
  for (let index = 0; index < 64; index += 1) {
    const x = (index * 163) % 620
    const y = 204 + (index * 41) % 120
    ctx.fillStyle = index % 3 ? '#c9cbd2' : '#8f909e'
    ctx.fillRect(x, y, 15 + index % 22, 2)
  }
  ctx.fillStyle = '#28282b'
  ctx.fillRect(0, 318, 640, 32)
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'left'
  ctx.font = '14px monospace'
  ctx.fillText('FICTIONAL SCENARIO  /  FLOODED STREET', 24, 339)
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (blob) return new File([blob], 'synthetic-flood.png', { type: 'image/png' })
}
