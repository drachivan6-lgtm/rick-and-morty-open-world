import * as T from 'three'
import { texture } from './workshop'
import { horizonX } from './block'

// Three streetscape strips and a distant ridgeline. Paint both sides of
// each strip, leaving a gap down the middle for the road and sidewalks.
function skyline() {
  const map = texture(1024, 1024, (c) => {
    function oval(x: number, y: number, w: number, h: number, paint: string) {
      c.fillStyle = paint
      c.beginPath()
      c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
      c.fill()
    }
    for (let row = 0; row < 3; row++) {
      for (const side of [-1, 1]) {
        c.save()
        c.translate(512, row * 256 + 244)
        c.scale(side, -0.9)
        c.beginPath()
        c.rect(0, -8, 512, 256)
        c.clip()
        const i = row * 2 + (side + 1) / 2
        for (let j = 0; j < 9; j++) {
          const x = 230 + j * 40
          oval(x, 0, 59, 114 + 36 * Math.sin(j + 3 * i), '#619477')
        }
        // The narrow end of a house is what faces the viewer down the street.
        const x = (i % 3 === 1 ? 164 : 218) + 13 * Math.cos(i * 2),
          h = i % 3 === 1 ? 139 : 83
        c.fillStyle = ['#ffd08f', '#fab199', '#acd2c1', '#a5d4de', '#eddbae', '#e2958d'][i]
        c.fillRect(x, 0, 190, h)
        c.beginPath()
        c.moveTo(x, h)
        c.lineTo(x + 95, h + 46)
        c.lineTo(x + 190, h)
        c.fill()
        c.fillStyle = '#aa6659'
        c.fillRect(x + 131, h + 17, 21, 35)
        c.strokeStyle = ['#88404e', '#494a65', '#93493c'][row]
        c.lineWidth = 11
        c.beginPath()
        c.moveTo(x - 9, h - 4)
        c.lineTo(x + 95, h + 46)
        c.lineTo(x + 199, h - 4)
        c.stroke()
        for (const u of [x + 22, x + 116]) {
          for (let y = 18; y < h - 36; y += 62) {
            c.fillStyle = '#ffefcf'
            c.fillRect(u, y, 49, 41)
            c.fillStyle = '#55839b'
            for (const offset of [4, 26]) c.fillRect(u + offset, y + 4, 19, 33)
          }
        }
        const u = 185 + 30 * Math.sin(i * 4),
          v = 103 + 15 * Math.cos(i * 2)
        if (i % 3 === 1) {
          // A narrow evergreen breaks up the repeated crowns and exposes a gable.
          oval(137, 72, 22, 74, '#407769')
          oval(133, 100, 17, 58, '#78a95f')
        } else {
          c.fillStyle = '#754a4f'
          c.fillRect(u - 6, 0, 12, v)
          for (let j = 0; j < 6; j++) {
            oval(u + Math.cos(j * 2.4) * 28, v + j * 10, 44, 40, j < 3 ? '#367567' : '#64a457')
          }
          oval(u + 7, v + 60, 35, 27, '#a8c94f')
        }
        for (let j = 0; j < 6; j++) oval(136 + j * 27, 6, 26, 17 + 10 * Math.sin(i + j), '#5f9850')
        c.restore()
      }
    }
    // Leave transparent gutters between atlas rows for the smaller mip levels.
    c.save()
    c.beginPath()
    c.rect(0, 783, 1024, 241)
    c.clip()
    for (let i = 0; i < 17; i++) {
      const x = i * 64
      oval(x, 1024, 128, 64 + Math.abs(i - 8) * 9 + 21 * Math.sin(2.42 * i), '#83b4c6')
    }
    for (let i = 0; i < 34; i++)
      oval(i * 31, 1024, 59, 39 + Math.abs(i - 16) * 4 + 12 * Math.sin(i * 1.52), '#5f9a80')
    c.restore()
    // Feather the outside of the ridgeline into the sky dome.
    const fade = c.createLinearGradient(0, 0, 1024, 0)
    fade.addColorStop(0, 'transparent')
    fade.addColorStop(0.21, 'white')
    fade.addColorStop(0.79, 'white')
    fade.addColorStop(1, 'transparent')
    c.globalCompositeOperation = 'destination-in'
    c.fillStyle = fade
    c.fillRect(0, 0, 1024, 1024)
    c.globalCompositeOperation = 'source-over'
    // Solid swatch for the strips of pavement.
    c.fillStyle = 'white'
    c.fillRect(0, 0, 10, 10)
  })
  map.anisotropy = 1
  return map
}

// Project the continuation onto a plane beyond the last accessible lots.
// Its layers share one draw per end, in back-to-front order. Projecting
// from the active camera keeps the vanishing point correct from either
// sidewalk, while jumping, and in the view through a portal.
export function roadHorizons(scene: T.Scene) {
  const material = new T.MeshBasicMaterial({
    map: skyline(),
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  material.forceSinglePass = true
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <begin_vertex>',
        `
      vec3 eye = cameraPosition - modelMatrix[3].xyz;
      float distanceToEnd = max(0.01, abs(eye.x));
      float scale = distanceToEnd / (distanceToEnd + position.x);
      vec3 transformed = vec3(0., mix(eye.yz, position.yz, scale));
    `,
      )
      .replace(
        '#include <fog_vertex>',
        `
      #include <fog_vertex>
      #ifdef USE_FOG
        vFogDepth += 24. * (1.-scale);
      #endif
    `,
      )
  }
  for (const [index, x] of horizonX.entries()) {
    const positions: number[] = [],
      colors: number[] = [],
      uvs: number[] = []
    function quad(points: number[][], color: string, row = -1) {
      const paint = new T.Color(color)
      for (const i of [0, 1, 2, 2, 3, 0]) {
        positions.push(...points[i])
        colors.push(paint.r, paint.g, paint.b)
        if (row < 0) uvs.push(4 / 1024, 1 - 4 / 1024)
        else uvs.push(i === 0 || i === 3 ? 0 : 1, 1 - (row + (i < 2 ? 0.953125 : 0.0625)) / 4)
      }
    }
    // Local x measures virtual distance past the join. Keep the sidewalks
    // and curb highlights parallel until they converge at the horizon.
    function ground(a: number, b: number, color: string) {
      quad(
        [
          [0, 0, a],
          [0, 0, b],
          [1600, 0, b],
          [1600, 0, a],
        ],
        color,
      )
    }
    layer(58, 157, 3)
    ground(-32, 32, '#8bc65d')
    ground(-4.02, 4.05, '#e7caba')
    ground(-2.87, 2.86, '#ffefcc')
    ground(-2.72, 2.69, '#736e78')
    ground(-2.46, 2.45, '#676575')
    function layer(depth: number, width: number, row: number) {
      const w = width / 2
      quad(
        [
          [depth, 0, -w],
          [depth, 0, w],
          [depth, width / 4, w],
          [depth, width / 4, -w],
        ],
        '#ffffff',
        row,
      )
    }
    for (let i = 16; i >= 0; i--) {
      const d = 8 + i * 12.69
      layer(d, 40, (i + index) % 3)
      if (i % 2 === 1) {
        quad(
          [
            [d, 0, -4.49],
            [d, 0, -4.31],
            [d, 7, -4.31],
            [d, 7, -4.49],
          ],
          '#784652',
        )
        quad(
          [
            [d, 6.32, -5.4],
            [d, 6.32, -3.4],
            [d, 6.48, -3.4],
            [d, 6.48, -5.4],
          ],
          '#784652',
        )
        // Draw the sagging wire back to the preceding crossbar.
        const prev = i === 1 ? 0 : d - 2 * 12.69
        for (let j = 0; j < 6; j++) {
          const point = (k: number, h: number) => [
            prev + ((d - prev) * k) / 6,
            6.42 - 1.05 * Math.sin((Math.PI * k) / 6) + h,
            -4.4,
          ]
          quad([point(j, 0), point(j + 1, 0), point(j + 1, 0.047), point(j, 0.047)], '#594959')
        }
      }
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    const end = new T.Mesh(geometry, material)
    end.position.set(x, 0, 13.7)
    end.name = index === 1 ? 'East street horizon' : 'West street horizon'
    // The projected geometry lies on the join plane, not at its virtual depth.
    geometry.boundingSphere = new T.Sphere(new T.Vector3(), 38)
    end.renderOrder = -1
    scene.add(end)
  }
}
