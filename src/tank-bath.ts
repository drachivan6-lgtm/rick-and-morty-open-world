import * as T from 'three'
import { kit, mount, taper } from './lab-kit'

// The two cultures drift around the rim, clear of the descending collector.
function plankton(base: T.Group, size: number, phase: number) {
  const jelly = mount(base, 'Bell plankton', 0, 0, 0)
  const k = kit(jelly, true)
  k.part(new T.SphereGeometry(0.117, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    '#16adac', 0, 0, 0)
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5
    k.oval(Math.sin(a) * 0.095, 0, Math.cos(a) * 0.095, 0.038, 0.024, 0.038, '+#6dffcc')
    if (i % 2) continue
    const x = Math.sin(a) * 0.069, z = Math.cos(a) * 0.069
    taper(k, [[x, 0, z], [x, -0.07, z], [x * 1.4 - 0.021, -0.119, z],
      [x - 0.033, -0.176 + 0.029 * Math.cos(i), z], [x - 0.017, -0.201 + 0.029 * Math.cos(i), z]],
    0.011, 0.003, '+#86ffdc')
    k.oval(x * 1.26, 0.076, z * 1.26, 0.015, 0.018, 0.015, '+#ffe16a')
  }
  k.oval(-0.02, 0.096, 0.049, 0.035, 0.013, 0.021, '+#caffee', 0.22)
  k.finish()
  return (time: number) => {
    const a = phase + 0.105 * time
    const pulse = Math.sin(time * 2.45 + phase)
    jelly.position.set(0.477 * Math.sin(a), 1.603 + Math.sin(time + phase * 4) * 0.132, 0.477 * Math.cos(a))
    jelly.rotation.set(0.13 * pulse, a, 0.18 + 0.13 * Math.cos(a * 6))
    jelly.scale.set(size * (1 - 0.088 * pulse), size * (1 + 0.11 * pulse), size * (1 - 0.088 * pulse))
  }
}

export function bath(base: T.Group) {
  const first = plankton(base, 0.91, 0.34), second = plankton(base, 0.63, 2.67)
  const water = new T.Mesh(new T.CylinderGeometry(0.722, 0.722, 1.072, 64),
    new T.MeshBasicMaterial({ color: '#05dfce', transparent: true, opacity: 0.21, depthWrite: false }))
  water.name = 'Sample bath'
  water.position.y = 1.492
  base.add(water)

  // Break the reflected light into long and short strokes as the viewer
  // circles the tank. World up keeps the highlights vertical from the stairs.
  const clock = { value: 0 }
  const glass = new T.Mesh(new T.CylinderGeometry(0.739, 0.739, 4.402, 96, 1, true),
    new T.ShaderMaterial({
      uniforms: { seconds: clock }, transparent: true, depthWrite: false,
      vertexShader: `
        varying vec3 eye, radial;
        varying float height;
        void main() {
          vec4 p = modelMatrix * vec4(position,1.);
          radial = mat3(modelMatrix) * normal;
          eye = cameraPosition - p.xyz;
          height = p.y;
          gl_Position = projectionMatrix * viewMatrix * p;
        }`,
      fragmentShader: `
        varying vec3 eye, radial;
        varying float height;
        uniform float seconds;
        float stroke(float x, float w) {
          float blur = max(fwidth(x)*.68,.001);
          return 1.-smoothstep(w-blur,w+blur,abs(x));
        }
        void main() {
          vec2 n = normalize(radial.xz), v = normalize(eye.xz);
          float u = n.x*v.y - n.y*v.x;
          float y = height;
          float edge = 1.-max(0.,dot(n,v));
          float ends = 1.-smoothstep(0.,.48,min(y-.955,5.27-y));
          float beam = y-.71*u;
          float stripe = stroke(u-.863,.021) * (.36+.46*smoothstep(1.59,2.52,y))
                       + stroke(u+.934,.012)*.69 + stroke(u+.87,.036)*.26;
          stripe += (.19*stroke(beam-3.15,.122)+.13*stroke(beam-3.38,.032)
                  + .22*stroke(beam-1.42,.081))*(.36+.64*abs(u));
          stripe += stroke(u+.67,.091)*stroke(beam-5.48,.076)*.68;
          float wave = y-2.028-.012*sin(n.x*14.+seconds*1.52)-.007*cos(n.y*24.-seconds);
          float shine = stripe + .69*stroke(wave,.008) + .27*stroke(wave-.018,.004);
          vec3 tone = mix(vec3(.006,.21,.23),vec3(.014,.83,.69),edge+ends*.53);
          float alpha = .32+.48*edge+.23*ends;
          gl_FragColor = vec4(mix(tone,vec3(.61,1.,.92),min(shine,1.)), min(1.,alpha+shine*.62));
          #include <colorspace_fragment>
        }`,
    }))
  glass.name = 'Chamber glass'
  glass.position.y = 3.129
  glass.renderOrder = 3
  base.add(glass)
  const back = new T.Mesh(glass.geometry, new T.MeshBasicMaterial({
    side: T.BackSide, color: '#096766', transparent: true, depthWrite: false, opacity: 0.52,
  }))
  back.position.copy(glass.position)
  back.renderOrder = -1
  base.add(back)
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8),
    new T.MeshBasicMaterial({ color: '#aeffef', transparent: true, opacity: 0.77, depthWrite: false }), 41)
  bubbles.name = 'Aerator'
  bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage)
  bubbles.renderOrder = 1
  base.add(bubbles)
  const matrix = new T.Matrix4()
  return (time: number) => {
    clock.value = time
    first(time)
    second(time)
    for (let i = 0; i < bubbles.count; i++) {
      const t = (i * 0.618 + time * (0.32 + (i % 7) * 0.042)) % 1
      const a = 2.4 * (i % 3) + 0.217 * Math.sin(t * 7 + i)
      const r = 0.34 + 0.054 * (i % 6)
      const size = (0.009 + (i % 5) * 0.005) * Math.sin(Math.PI * t)
      bubbles.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(r * Math.cos(a), 0.979 + t, r * Math.sin(a)))
    }
    bubbles.instanceMatrix.needsUpdate = true
  }
}
