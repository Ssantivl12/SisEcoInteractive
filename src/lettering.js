import * as T from 'three'

// Cada fila se repite en las caras del modelo, en coordenadas de la ciudad.
export function lettering() {
  const canvas = document.createElement('canvas')
  const rows = [
    'valor presente  capital  tiempo', 'cuota  saldo  interés  depósito',
    'finanzas  inversión  flujo  año', 'tasa  periodo  pago  gradiente',
    'futuro  ingreso  anual  ahorro', 'capital  cuota  interés  plazo',
    'crédito  fondo  valor  retorno', 'flujo  tiempo  tasa  inversión',
    'pago  anual  periodo  préstamo', 'renta  capital  ahorro  interés',
    'saldo  valor  ingreso  tiempo', 'efectivo  anual  pago  aumento',
    'periodo  tasa  futuro  cuotas', 'interés  descuento  inversión',
    'plazo  crédito  renta  ingreso', 'dinero  interés  cuota  ahorro'
  ]
  canvas.width = 32 * 32
  canvas.height = rows.length * 48
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.font = 'bold 46px monospace'
  ctx.textAlign = 'center'
  // Rojo para los trazos nítidos, verde para el resplandor de esos mismos trazos.
  for (const [color, filter] of [['red', 'none'], ['lime', 'blur(7px)']]) {
    ctx.fillStyle = color
    ctx.filter = filter
    ctx.globalCompositeOperation = 'lighter'
    rows.forEach((line, row) => {
      // Desfasar el comienzo evita una columna vacía en la unión del mosaico.
      for (let i = 0; i < line.length; i++) {
        const column = (i + row * 7) % 32
        ctx.fillText(line[i], 16 + column * 32, 37 + row * 48)
      }
    })
  }
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

// Una letra ocupa una celda. En la distancia se muestran menos palabras
// para que el filtrado de la textura no las convierta en un relleno plano.
export const typeShader = `
  uniform sampler2D letters;
  const vec2 page = vec2(32., 16.);
  vec2 glyph(vec2 cells) {
    vec2 dx = dFdx(cells), dy = dFdy(cells);
    float footprint = sqrt(abs(dx.x * dy.y - dx.y * dy.x));
    float level = log2(clamp(5.45 * footprint, 1., 16.));
    vec2 scale = exp2(-floor(level)) / page;
    vec2 fine = textureGrad(letters, cells * scale, dx * scale, dy * scale).rg;
    scale *= .5;
    vec2 coarse = textureGrad(letters, cells * scale, dx * scale, dy * scale).rg;
    return mix(fine, coarse, smoothstep(.38, .85, fract(level)));
  }
  float ink(vec2 cells) {
    vec2 mark = glyph(cells);
    return mark.r + .32 * mark.g;
  }
  float noiseAt(vec2 cell) {
    vec3 p = fract(cell.xyx * vec3(.1031, .1030, .0973));
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
`

// Conserva la iluminación y las sombras de Three.js. La tinta es la única
// parte visible de cada superficie. El espacio entre letras ocluye el fondo.
export function typeset(material, letters) {
  material.onBeforeCompile = shader => {
    shader.uniforms.letters = {value: letters}
    shader.vertexShader = 'varying vec2 cells;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
       vec3 point = (instanceMatrix * vec4(position, 1.)).xyz;
       vec3 facing = normalize(normal);
       vec2 face = abs(facing.y) > .8 ? vec2(point.x, -point.z) :
         vec2(abs(facing.x) > abs(facing.z) ? -point.z * sign(facing.x) : point.x * sign(facing.z), point.y);
       cells = face * vec2(12., 8.);`
    )
    shader.fragmentShader = typeShader + '\nvarying vec2 cells;\n' + shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `float mark = ink(cells);
       gl_FragColor.rgb = vec3(.009, .007, .017) + gl_FragColor.rgb * mark * 1.52;`
    )
  }
  return material
}
