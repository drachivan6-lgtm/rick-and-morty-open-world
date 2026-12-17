import * as T from 'three'
import { tank } from './underground-plan'

// Continue the shared concrete deck with the broad expansion joints and
// pools of light between the lift, sample chamber and upper windows.
export function tankFloor(c: CanvasRenderingContext2D,
  pool: (x: number, z: number, w: number, d: number, color: string) => void) {
  c.save()
  c.beginPath()
  c.rect(7.08, -9.42, 7.92, 9.84)
  c.clip()
  c.fillStyle = '#141e27'
  c.fillRect(7, -9.5, 8, 10)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    c.fillStyle = (i + j) % 2 ? '#364650' : '#32434d'
    c.fillRect(7.09 + i * 2.64, -9.41 + j * 2.46, 2.622, 2.442)
  }
  // Thin leading edges on the slabs and a few irregular scratches catch
  // the light. Leave the route between the two doors unmarked.
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    const x = 7.09 + i * 2.64, z = -9.41 + j * 2.46
    c.fillStyle = '#66818a'
    c.fillRect(x, z, 2.62, 0.013)
    c.fillRect(x, z, 0.013, 2.44)
    for (const u of [0.072, 2.53]) for (const v of [0.072, 2.35]) {
      c.fillStyle = '#172535'
      c.fillRect(x + u, z + v, 0.037, 0.036)
    }
    for (let n = 0; n < 6; n++) {
      const t = 341 * i + 71 * j + n * 2.7
      c.fillStyle = n % 2 ? '#0d192440' : '#82989940'
      c.fillRect(x + 1.18 + Math.sin(t), z + 1.17 + Math.cos(t * 3), 0.13 + 0.11 * Math.sin(t * 5), 0.012)
    }
  }
  pool(11, -7.7, 5, 4, '#73daf154')
  pool(tank.x, tank.z, 3.6, 3.7, '#63e8df63')
  pool(10.2, -0.92, 1.53, 1.43, '#ff962e4f')
  for (const [x, z, w, d] of [[7.31, -4.5, 1.9, 8], [14.61, -6.99, 2.39, 5.85],
    [9.18, -0.93, 1.56, 1.49], [9.42, -8.19, 2.05, 2.23], [12.87, -6.35, 0.92, 1.6],
    [tank.x, tank.z, 1.96, 1.98]]) pool(x, z, w, d, '#07101cef')
  pool(10.27, -0.93, 1.15, 0.92, '#ff9c36a6')
  pool(10.25, -4.46, 2.88, 2.98, '#14f5d274')
  pool(11.57, -8.67, 1.28, 2.4, '#aaffed68')
  for (const [x, z, w, d] of [[9.55, -4.45, 1.52, 1.46], [12.76, -6.31, 0.83, 0.64],
    [9.42, -8.15, 1.61, 1.42], [14.12, -5.73, 1.04, 2.67]]) {
    c.fillStyle = '#02152599'
    c.beginPath()
    c.ellipse(x + 0.076, z + 0.082, w, d, x === 12.76 ? -0.85 : 0, 0, Math.PI * 2)
    c.fill()
  }
  for (const s of [-1, 1]) {
    pool(10.13, -0.94 + s * 0.847, 0.91, 0.146, '#ffac408f')
    pool(tank.x, tank.z + s * 1.43, 0.24, 0.67, '#ffab46ab')
  }
  c.restore()
}

// A soft mirror image of the bath and lift on the sealed floor. Project
// the eye ray onto the lamp planes below the deck, including in portals.
export function reflectBath(material: T.MeshBasicMaterial) {
  material.onBeforeCompile = shader => {
    shader.uniforms.bathCenter = { value: new T.Vector2(tank.x, tank.z) }
    shader.vertexShader = 'varying vec3 deckPoint;\n' + shader.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      deckPoint = (modelMatrix * vec4(transformed, 1.)).xyz;`)
    shader.fragmentShader = 'varying vec3 deckPoint; uniform vec2 bathCenter;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec2 p = deckPoint.xz;
        if (p.x > 7.08 && p.x < 15. && p.y > -9.42 && p.y < .42) {
          vec2 ray = (p-cameraPosition.xz)/max(.3,cameraPosition.y);
          vec2 delta = p - bathCenter;
          float d = length(delta);
          float lamp = 1.-smoothstep(.26,1.52,length(delta+ray*.95));
          float scatter = 1.-smoothstep(.56,2.,length(delta+ray*.61));
          float r = clamp(length(p-vec2(10.16,-.94)),0.,2.);
          float lift = 1.-smoothstep(.12,1.14,length(p+ray*.61-vec2(10.16,-.94)));
          float coat = smoothstep(.01,.06,diffuseColor.g);
          outgoingLight += coat*vec3(.006,.19,.16)*(lamp+.41*scatter)*(1.-smoothstep(1.7,3.8,d));
          outgoingLight += coat*vec3(.16,.055,.006)*lift*(1.-smoothstep(1.1,2.,r));
        }
        #include <opaque_fragment>
      `)
  }
}
