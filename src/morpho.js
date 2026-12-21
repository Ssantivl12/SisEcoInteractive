import * as T from 'three'

// Cada mitad tiene dos alas con una bisagra común en el cuerpo.
function wingTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  const outline = new Path2D(
    'M 8 266 C 88 174 405 4 483 47 Q 521 98 447 219 Q 423 262 339 274 ' +
    'C 419 301 383 378 327 407 Q 271 466 222 441 Q 112 452 8 288 Z')
  ctx.clip(outline)
  const blue = ctx.createRadialGradient(197, 254, 4, 197, 254, 282)
  blue.addColorStop(0, '#86f8fa')
  blue.addColorStop(.48, '#27abfc')
  blue.addColorStop(.82, '#245bd0')
  blue.addColorStop(1, '#172a57')
  ctx.fillStyle = blue
  ctx.fillRect(0, 0, 512, 512)
  ctx.strokeStyle = '#091630'
  ctx.lineWidth = 38
  ctx.stroke(outline)
  ctx.lineWidth = 5
  for (const [x, y] of [[467,67],[490,122],[466,181],[430,227],[340,274],[378,324],[351,370],[288,428],[209,443],[126,417]]) {
    ctx.beginPath()
    ctx.moveTo(10, 275)
    ctx.quadraticCurveTo(x * .54, 275 + (y - 275) * .33, x, y)
    ctx.stroke()
    ctx.fillStyle = '#c5f6ff'
    ctx.beginPath()
    ctx.ellipse(x - 18, y + (275 - y) * .13, 7, 12, .6, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = '#01133335'
  ctx.fillRect(0, 0, 512, 512)
  ctx.fillStyle = '#8feaff'
  ctx.font = 'bold 15px monospace'
  for (let y = 0; y < 512; y += 16) ctx.fillText('vuelo · tiempo · '.repeat(4), 0, y)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function morpho(root) {
  const butterfly = new T.Group()
  const wings = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({
    map: wingTexture(), side: T.DoubleSide, alphaTest: .34
  }), 2)
  wings.frustumCulled = false
  const body = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshBasicMaterial({color:0x74cbec}))
  body.scale.set(.031, .234, .034)
  butterfly.add(body, wings)
  root.add(butterfly)

  const tail = new Float32Array(128 * 3)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(tail, 3).setUsage(T.DynamicDrawUsage))
  const dust = new T.Points(geometry, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      varying float fade;
      void main(){
        fade = 1. - float(gl_VertexID) / 128.;
        vec4 eye = modelViewMatrix * vec4(position, 1.);
        gl_PointSize = clamp(420. * fade / -eye.z, 1., 6.);
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: `
      varying float fade;
      void main(){
        float r = length(gl_PointCoord - .5);
        gl_FragColor = vec4(.55, .85, 1., fade * (1. - smoothstep(.1, .5, r)));
      }`
  }))
  dust.frustumCulled = false
  root.add(dust)
  const pose = new T.Object3D(), p = new T.Vector3()
  const offset = Array.from({length: tail.length / 3}, (_, i) =>
    new T.Vector3(.16 * Math.cos(i * 32), .34 * Math.sin(i * 2.5), .35 * Math.cos(i * 17)))
  function flight(t, position) {
    position.set(4.5 * Math.sin(.37 * t) - 1.68, 4.32 + .23 * Math.sin(1.7 * t) + .15 * Math.cos(.8 * t),
      -5.2 + Math.sin(.74 * t))
  }
  return t => {
    flight(t, butterfly.position)
    butterfly.rotation.set(-.48 + .2 * Math.cos(t), .38, -.38 * Math.cos(.37 * t) - .12)
    const flap = .62 - .54 * Math.cos(t * 11)
    for (let i = 0; i < 2; i++) {
      const dir = i ? 1 : -1
      pose.rotation.y = -dir * flap
      pose.scale.set(dir * .82, .84, 1)
      pose.position.set(.41 * dir * Math.cos(flap), .038, .41 * Math.sin(flap))
      pose.updateMatrix()
      wings.setMatrixAt(i, pose.matrix)
    }
    wings.instanceMatrix.needsUpdate = true
    for (let i = 0; i < offset.length; i++) {
      const age = i / offset.length
      flight(t - age * 1.76, p)
      p.addScaledVector(offset[i], age)
      p.y -= age * age
      p.toArray(tail, i * 3)
    }
    geometry.attributes.position.needsUpdate = true
  }
}
