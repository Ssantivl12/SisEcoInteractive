import * as T from 'three'
import {blocks, pitch, cityRadius} from './blocks.js'
import {traffic} from './traffic.js'
import {typeShader} from './lettering.js'

// El horizonte y las estrellas se componen con la misma tipografía que la ciudad.
function nightSky(letters) {
  const material = new T.ShaderMaterial({
    uniforms: {letters: {value: letters}},
    side: T.BackSide,
    vertexShader: `
      varying vec2 sky;
      void main(){
        sky = vec2(1. - uv.x, uv.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      ${typeShader}
      varying vec2 sky;
      void main(){
        vec2 cells = sky * vec2(1024., 336.);
        vec2 p = floor(cells);
        float light = noiseAt(p);
        float a = sky.x * 6.283185;
        float h = abs(sky.y - .5);
        float arc = .035 + .025 * sin(4. * a) + .016 * cos(7. * a);
        float mist = exp(-28. * h);
        float clouds = exp(-38. * abs(h - arc)) * (.55 + .45 * sin(13. * a + h * 50.));
        vec3 glow = mix(vec3(.22,.29,.65),vec3(1.,.39,.32),mist);
        vec3 color = glow * (.08 + 1.22 * mist + .59 * clouds) * (.15 + .85 * light);
        color += vec3(.9,.81,.64) * smoothstep(.966,1.,light);
        gl_FragColor = vec4(vec3(.008,.005,.018) + color * ink(cells),1.);
      }`
  })
  return new T.Mesh(new T.SphereGeometry(82, 64, 40), material)
}

function skyline(letters) {
  const {buildings, beacons} = blocks()
  for (const [x, y, z] of beacons) {
    buildings.push([x, y + .48, z, .095, .96, .095, 0xff9875])
  }
  const shape = new T.BoxGeometry()
  // Solo se ven las cubiertas y fachadas desde la zona de vuelo.
  const normal = shape.attributes.normal
  shape.setIndex(Array.from(shape.index.array).filter(i => normal.getY(i) > -.5))
  shape.clearGroups()
  const material = new T.ShaderMaterial({
    uniforms: {letters: {value: letters}},
    vertexShader: `
      varying vec2 face;
      varying vec3 tone;
      varying vec2 edge;
      varying float depth;
      void main(){
        vec3 size = vec3(instanceMatrix[0].x, instanceMatrix[1].y, instanceMatrix[2].z);
        bool roof = normal.y > .5;
        vec2 span = roof ? size.xz : abs(normal.x) > .5 ? size.zy : size.xy;
        face = uv * span;
        if (size.x < .1) face.x += .06;
        edge = uv;
        float light = roof ? .96 : .63 + .34 * normal.z - .25 * normal.x;
        tone = instanceColor * light;
        vec4 eye = modelViewMatrix * instanceMatrix * vec4(position,1.);
        depth = -eye.z;
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: `
      ${typeShader}
      varying vec2 face;
      varying vec3 tone;
      varying vec2 edge;
      varying float depth;
      void main(){
        vec2 cells = face * vec2(8., 5.33);
        float glow = noiseAt(floor(cells));
        float windows = noiseAt(floor(cells * vec2(.32, .66)));
        vec2 border = min(edge, 1.-edge);
        float trim = 1. - smoothstep(.022, .107, min(border.x, border.y));
        vec3 color = tone * (.29 + .32 * glow + 1.12 * trim);
        color += vec3(.95,.59,.32) * smoothstep(.91, .985, windows) * (.14 + .81 * glow);
        float haze = smoothstep(90.,410.,depth);
        color = mix(color, vec3(.13,.11,.24) * (.18 + glow), haze * .90);
        gl_FragColor = vec4(vec3(.009,.007,.019) + color * ink(cells),1.);
      }`
  })
  const city = new T.InstancedMesh(shape, material, buildings.length)
  const pose = new T.Object3D(), color = new T.Color()
  buildings.forEach(([x, y, z, w, h, d, tint], i) => {
    pose.position.set(x, y, z)
    pose.scale.set(w, h, d)
    pose.updateMatrix()
    city.setMatrixAt(i, pose.matrix)
    city.setColorAt(i, color.setHex(tint, T.LinearSRGBColorSpace))
  })
  return city
}

function streets(letters) {
  const material = new T.ShaderMaterial({
    uniforms: {letters: {value: letters}, pitch: {value: pitch}},
    vertexShader: `
      varying vec2 ground;
      void main(){
        ground = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      ${typeShader}
      uniform float pitch;
      varying vec2 ground;
      void main(){
        vec2 block = abs(mod(ground + .5 * pitch, pitch) - .5 * pitch);
        float distanceToAxis = min(block.x, block.y);
        float road = 1. - smoothstep(.29,.34,distanceToAxis);
        float curb = 1. - smoothstep(.04,.14,abs(distanceToAxis - .34));
        vec2 cells = ground * vec2(7.,4.66);
        float glint = noiseAt(floor(cells));
        vec3 color = mix(vec3(.24,.19,.36), vec3(.32,.53,.87), road);
        color += vec3(.88,.35,.26) * curb;
        color *= (.56 + .65 * glint) * (1. - smoothstep(10.,58.,length(ground)));
        gl_FragColor = vec4(vec3(.009,.007,.018) + color * ink(cells),1.);
      }`
  })
  const ground = new T.Mesh(new T.CircleGeometry(cityRadius,80), material)
  ground.rotation.x = -Math.PI/2
  ground.position.y = -.84
  return ground
}

export function surroundings(letters) {
  const world = new T.Group()
  world.add(nightSky(letters), skyline(letters), streets(letters))
  return {world, animate: traffic(world, letters)}
}
