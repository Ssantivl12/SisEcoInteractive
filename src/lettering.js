import * as T from 'three'

// Una sola trama de 16 × 8 caracteres. Los mipmaps mantienen el tono de
// las palabras cuando la cámara se aleja más allá de la escala de lectura.
export function lettering() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.font = 'bold 44px monospace'
  ctx.textAlign = 'center'
  ctx.fillStyle = 'white'
  const rows = [
    'flujo · ingreso ', 'capital + tasa  ', 'valor · presente',
    'tiempo · pago · ', 'futuro · ahorro ', 'interés · plazo ',
    'cuota · periodo ', 'valor · flujo · '
  ]
  rows.forEach((line, row) => {
    for (let i = 0; i < line.length; i++) ctx.fillText(line[i], 16 + i * 32, 37 + row * 48)
  })
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}
