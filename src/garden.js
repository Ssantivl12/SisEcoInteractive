import * as T from 'three'

const tau = Math.PI * 2

// El ancho, la nervadura y el borde vuelto comparten la misma superficie.
// Las azoteas usan una malla más ligera que los lirios del jardín.
function botanicalMesh(part) {
  const small = part === 'crown'
  const positions = [], indices = [], coords = [], tones = []
  function surface(cols, rows, point, type) {
    const start = positions.length / 3
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const u = i / cols, v = j / rows
        positions.push(...point(u, v))
        coords.push(u, v)
        tones.push(type)
        if (!i || !j) continue
        const k = start + j * (cols + 1) + i
        indices.push(k - cols - 2, k - 1, k, k, k - cols - 1, k - cols - 2)
      }
    }
  }
  if (part === 'leaf') {
    surface(4, 6, (u, v) => {
      const t = 2 * u - 1, span = Math.sin(v * Math.PI)
      return [2 * v - 1, span * (.32 + .1 * Math.abs(t)), .38 * t * span ** .76]
    }, 4)
    return finish()
  }
  for (let k = 0; k < 6; k++) {
    const a = tau * k / 6, inner = k % 2
    const rotate = (r, y, side) => [
      r * Math.cos(a) - side * Math.sin(a), y, r * Math.sin(a) + side * Math.cos(a)
    ]
    surface(small ? 4 : 8, small ? 7 : 10, (u, v) => {
      const t = 2 * u - 1
      const span = Math.sin(Math.PI * v) ** .72
      const side = (.35 - .055 * inner) * span * t
      const radius = (1.05 - .08 * inner) * v + .045 * Math.sin(v * tau)
      const ridge = .095 * t * t + .025 * Math.cos(8 * t)
      const lift = .37 * Math.sin(2.25 * v) + .19 * v * inner - .19 * v ** 5
      return rotate(radius, lift + span * (ridge + .035 * Math.sin(13 * v + a) * t), side)
    }, inner)
    // Filamento y antera.
    surface(3, 2, (u, v) => rotate(.24 * v * v + .012 * Math.cos(tau * u),
      .51 * v, .012 * Math.sin(tau * u)), 2)
    surface(small ? 3 : 5, small ? 2 : 3, (u, v) => {
      const r = .032 * Math.sin(v * Math.PI)
      return rotate(.24 + r * Math.cos(tau * u), .51 + r * Math.sin(tau * u), (v - .5) * .12)
    }, 3)
  }
  return finish()

  function finish() {
    const geometry = new T.BufferGeometry()
    geometry.setIndex(indices)
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
    geometry.setAttribute('part', new T.Float32BufferAttribute(tones, 1))
    geometry.computeVertexNormals()
    return geometry
  }
}

function petals(letters) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {letters: {value: letters}, time: {value: 0}},
    vertexShader: `
      attribute float part;
      varying float kind;
      varying vec2 st;
      varying vec3 tint;
      varying float light;
      void main() {
        kind = part;
        st = uv;
        tint = instanceColor;
        vec3 n = normalize(mat3(instanceMatrix) * normal);
        light = .69 + .31 * abs(dot(n, normalize(vec3(-.6, .85, .45))));
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D letters;
      uniform float time;
      varying vec2 st;
      varying vec3 tint;
      varying float light;
      varying float kind;
      void main() {
        float t = abs(st.x * 2. - 1.);
        float vein = exp(-45. * t);
        float rim = smoothstep(.66, 1., t) + smoothstep(.55, 1., st.y);
        vec3 color = mix(tint, vec3(1., .87, .83), clamp(.86 * rim + .24 * vein, 0., 1.));
        color *= (.46 + .54 * smoothstep(.02, .46, st.y)) * light;
        vec2 grid = vec2(st.x * 1.85, st.y * 3.3);
        float ink = texture2D(letters, grid).r;
        float flecks = pow(max(0., sin(62. * st.x + 9. * st.y) * cos(st.y * 45.)), 9.);
        color *= (.51 + 1.78 * ink) * (1. - flecks * (1. - st.y));
        if (kind > 3.5) {
          float fold = .56 + .33 * t + .22 * vein + .22 * sin(st.y * 28. - 4. * t);
          color = tint * light * fold * (.49 + 1.32 * ink);
        } else if (kind > 1.5) color = kind < 2.5 ? vec3(1., .82, .48) : vec3(1., .53, .16);
        if (kind < 1.5) {
          vec2 cell = grid * vec2(16., 8.);
          float seed = dot(floor(cell), vec2(12.9898, 78.233));
          float phase = fract(sin(seed) * 43758.54);
          float shine = pow(max(0., cos(phase * 173. + time * 2.)), 8.);
          float point = 1. - smoothstep(.06, .39, length(fract(cell) - .5));
          color += vec3(1., .94, .85) * step(.954, phase) * point * shine * 1.5;
        }
        gl_FragColor = vec4(color, 1.);
      }`
  })
}

export function garden(root, letters) {
  const material = petals(letters)
  const crownGeometry = botanicalMesh('crown')
  const pose = new T.Object3D()
  const blooms = [
    // x, y, z, radio, inclinación hacia la cámara, giro, color
    [-8.9, 1.3, 2.2, 2.1, .49, .6, 0xd64475],
    [-9.8, 2.1, -.9, 1.28, .64, 1.1, 0xffb295],
    [-8.6, 1.0, -3.1, 1.56, .46, 1.7, 0xb33165],
    [-7.1, 2.8, -6.4, 2.42, .68, .4, 0xff638c],
    [-4.5, 1.45, -7.3, 1.46, .7, 1.5, 0xf5bb9e],
    [2.8, 1.7, -7.9, 1.76, .86, 1.1, 0xcc3262],
    [5.5, 2.4, -6.8, 2.44, .8, .6, 0xff8994],
    [8.55, 1.35, -4.3, 1.65, .6, .1, 0xe4497d],
    [10.2, 1.3, 5.8, 1.55, .58, 2.3, 0xffb579],
    [11.4, .85, 3.4, 1.7, .4, .2, 0xcf3466],
    [-6, 1.7, 11, 1.75, -.56, .8, 0xde4861],
    [4, 1.4, 13, 2.1, -.47, .5, 0xff9c9a]
  ]
  const flowers = new T.InstancedMesh(botanicalMesh('flower'), material, blooms.length)
  const stems = new T.InstancedMesh(new T.CylinderGeometry(.045, .066, 1, 6),
    new T.MeshBasicMaterial({color: 0x547459}), blooms.length)
  const leaves = new T.InstancedMesh(botanicalMesh('leaf'), material, blooms.length * 6)
  const tone = new T.Color()
  blooms.forEach(([x, y, z, size, tilt, turn, color], i) => {
    pose.position.set(x, y, z)
    pose.rotation.set(tilt, turn, .25 * Math.sin(i * 4))
    pose.scale.setScalar(size)
    pose.updateMatrix()
    flowers.setMatrixAt(i, pose.matrix)
    flowers.setColorAt(i, tone.setHex(color, T.LinearSRGBColorSpace))
    pose.position.y = (y - .84) / 2
    pose.rotation.set(0, 0, 0)
    pose.scale.set(1, y + .84, 1)
    pose.updateMatrix()
    stems.setMatrixAt(i, pose.matrix)
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4 + turn, length = size * (.58 + .21 * Math.cos(j))
      const rise = .23 + .07 * j
      pose.position.set(x + length * Math.cos(a) * Math.cos(rise), y * .35 + length * Math.sin(rise),
        z - length * Math.sin(a) * Math.cos(rise))
      pose.rotation.set(.45 * Math.sin(a), a, rise, 'YZX')
      pose.scale.setScalar(length)
      pose.updateMatrix()
      leaves.setMatrixAt(i * 6 + j, pose.matrix)
      leaves.setColorAt(i * 6 + j, tone.setHex([0x407854, 0x648356, 0x487c6a][j % 3], T.LinearSRGBColorSpace))
    }
  })
  root.add(flowers, stems, leaves)

  let crowns
  function plant(parts) {
    if (crowns) {
      crowns.removeFromParent()
      crowns.dispose()
    }
    crowns = new T.InstancedMesh(crownGeometry, material, parts.length)
    crowns.frustumCulled = false
    crowns.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parts.forEach(({kind}, i) => {
      const color = kind === 1 ? 0xff246a : kind === 2 ? 0xff952b : [0xf86594, 0xffb498, 0xff4273][i % 3]
      crowns.setColorAt(i, tone.setHex(color, T.LinearSRGBColorSpace))
    })
    root.add(crowns)
    return () => {
      parts.forEach(({cap, portX, z, w, kind, b}, i) => {
        pose.position.set(portX, cap.position.y + .2, z)
        const open = 1 + .18 * (b.userData.light || 0)
        const size = Math.min(w * (kind ? .5 : .4), .72)
        pose.scale.set(size * open, size, size * open)
        pose.rotation.set(.12, i * 2.4, 0, 'XYZ')
        pose.updateMatrix()
        crowns.setMatrixAt(i, pose.matrix)
      })
      crowns.instanceMatrix.needsUpdate = true
    }
  }
  return {plant, tick(t) { material.uniforms.time.value = t }}
}
