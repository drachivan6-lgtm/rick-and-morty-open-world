import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { texture } from './workshop'

// Each 512 × 192 panel has one continuous silhouette. Clip the lavender
// shadow to the same outline so the lobes don't read as separate spheres.
function cloudAtlas() {
  const map = texture(1024, 1536, (c) => {
    c.scale(2, 2)
    function cloud(outline: string, shadow: string, light: string) {
      c.save()
      const shape = new Path2D(outline)
      const cream = c.createLinearGradient(0, 30, 0, 160)
      cream.addColorStop(0, '#fff3e3')
      cream.addColorStop(1, '#f5f4fc')
      c.fillStyle = cream
      c.fill(shape)
      c.clip(shape)
      c.fillStyle = '#d9e4fa'
      c.fill(new Path2D(shadow))
      c.fillStyle = '#fffdf1'
      c.fill(new Path2D(light))
      c.restore()
      c.translate(0, 192)
    }

    // A tall, wind-swept crest with two trailing tufts.
    cloud(
      `M19 150 Q32 145 46 145 Q53 126 78 132 C84 110 112 102 139 112
       C137 92 159 67 191 76 C215 19 283 6 318 37 C339 56 322 82 296 91
       Q319 83 331 99 C372 73 415 107 382 127 Q404 119 416 136 L449 141
       Q417 145 390 143 Q370 154 339 146 Q302 155 262 152
       Q284 157 307 157 Q234 169 169 156 Q129 163 97 152 Z
       M431 121 Q435 108 453 112 Q465 116 462 123 Z M461 142 Q477 132 493 142 Z`,
      `M0 148 L82 144 Q105 133 131 140 Q146 118 188 130
       C194 109 229 94 259 108 Q248 108 237 116 C255 110 281 117 287 133
       Q308 125 326 138 Q352 126 369 140 L512 142 V192 H0Z`,
      `M191 76 C229 3 294 5 321 41 C288 16 226 31 200 86 Q176 72 149 96 Q151 72 191 76`,
    )
    // A long bank with a lower, broken edge.
    cloud(
      `M15 139 L62 133 Q60 121 79 120 Q83 102 113 105 C115 76 150 54 184 69
       C196 24 265 13 282 62 Q308 55 320 79 C346 62 386 80 385 109
       Q401 98 418 112 Q440 109 444 127 L493 134 L434 137 Q409 149 377 141
       Q331 155 288 148 L327 155 Q239 166 171 151 Q126 156 97 143 Z
       M30 116 Q43 101 58 116 Z M358 158 Q388 151 413 156 Q387 161 358 158`,
      `M0 140 L96 133 Q109 113 142 122 Q154 103 184 108
       Q182 95 166 94 C181 88 208 92 217 113 Q238 106 255 121
       C275 95 322 91 339 121 Q368 115 379 131 Q409 123 423 134 L512 136 V192 H0Z`,
      `M115 103 Q134 44 181 62 C193 20 261 7 282 62 C257 28 204 35 191 78
       Q148 56 115 103 M322 80 Q365 53 383 99 Q358 72 322 80`,
    )
    // A small group with a detached puff and a pointed tail.
    cloud(
      `M26 148 Q45 141 56 142 C55 122 95 117 101 140 L129 145 Z
       M109 137 L147 128 Q152 106 183 111 C184 86 211 68 244 81
       C249 44 309 25 337 56 Q352 70 347 91 C381 73 417 98 400 119
       Q433 112 443 133 L491 140 Q458 144 422 141 Q388 156 337 147
       Q291 163 224 151 L247 157 Q198 158 170 142 Z M122 112 Q128 100 144 108 Z`,
      `M0 144 L172 133 Q203 113 229 130 C233 109 271 96 296 111
       Q308 104 326 111 Q313 110 309 117 Q327 118 337 133
       Q361 118 386 135 L512 141 V192 H0Z`,
      `M185 103 Q196 63 240 75 C259 33 314 18 347 70
       Q300 18 250 88 Q210 72 185 103`,
    )
    // High filaments, and a few thin streaks above the distant trees.
    cloud(
      `M18 127 Q76 117 131 116 Q143 102 166 106 Q182 79 232 89
       Q263 56 327 63 Q300 66 284 78 Q340 67 362 92 Q401 83 413 103
       L495 109 L354 118 Q313 131 226 125 L277 134 Q192 132 162 122 Z
       M52 146 Q96 135 137 140 Z M389 132 Q426 122 454 129 Z`,
      'M0 127 Q190 109 244 112 Q298 92 335 108 L512 109 V192 H0Z',
      'M154 108 Q210 52 327 63 Q261 73 230 96 Q190 85 154 108',
    )
  })
  map.anisotropy = 1
  return map
}

// Bearings run clockwise from -Z. Wrap the paintings around the sky in
// short strips so even wide banks follow the horizon during a camera pan.
function cloudGeometry() {
  const patches: T.PlaneGeometry[] = []
  function bank(bearing: number, elevation: number, width: number, height: number, panel: number) {
    const patch = new T.PlaneGeometry(1, 1, 12, 2)
    const { position, uv } = patch.attributes
    // One speed per bank, or different latitudes shear apart over time.
    const speed = new Float32Array(position.count).fill(elevation < 11 ? 0.45 : 1)
    patch.setAttribute('speed', new T.BufferAttribute(speed, 1))
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i), v = uv.getY(i)
      const a = T.MathUtils.degToRad(bearing + (u - 0.5) * Math.abs(width))
      const h = T.MathUtils.degToRad(elevation + (v - 0.5) * height)
      position.setXYZ(i, Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h))
      uv.setXY(i, width < 0 ? 1 - u : u, (3 - panel + v) / 4)
    }
    patches.push(patch)
  }

  // Low haze, then the sunlit banks above the house and both street ends.
  for (let i = 0; i < 13; i++) {
    bank(i * 28 + 9, 8 + 1.6 * Math.sin(i * 4), 24 + 9 * Math.cos(i * 2), 5, i % 2 ? 3 : 1)
  }
  bank(-19, 20, -42, 13, 0)
  bank(-6, 25, 16, 5, 3)
  bank(11, 15, 23, 8, 2)
  bank(37, 26, 35, 12, 1)
  bank(56, 13, 26, 7, 3)
  bank(78, 17, -34, 11, 1)
  bank(100, 26, -38, 15, 2)
  bank(122, 14, 30, 9, 0)
  bank(150, 23, -31, 11, 1)
  bank(174, 18, 22, 8, 2)
  bank(205, 23, 31, 12, 0)
  bank(230, 15, -29, 9, 2)
  bank(244, 30, 25, 8, 3)
  bank(264, 24, 38, 16, 0)
  bank(282, 14, -32, 11, 1)
  bank(309, 22, -31, 11, 2)
  bank(329, 14, 23, 7, 3)

  // Keep the zenith mostly clear.
  bank(9, 46, 58, 12, 3)
  bank(64, 59, -64, 16, 2)
  bank(128, 42, -46, 9, 3)
  bank(175, 68, 87, 13, 3)
  bank(241, 49, 62, 18, 1)
  bank(309, 38, 46, 9, 3)
  return mergeGeometries(patches)
}

// Only the active camera's orientation matters, including in portal views.
// Keep the sky at far depth without writing into the outline pass.
const projection = `
  gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * direction, 1.)).xyww;
`

export function daylightSky(scene: T.Scene, sunlight: T.Vector3) {
  const dome = new T.Mesh(new T.BoxGeometry(2, 2, 2), new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { sun: { value: sunlight.clone().normalize() } },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        ${projection}
      }`,
    fragmentShader: `
      varying vec3 direction;
      uniform vec3 sun;
      void main() {
        vec3 ray = normalize(direction);
        float h = clamp(ray.y,0.,1.);
        vec3 blue = mix(vec3(.46,.79,.99), vec3(.07,.38,.96), 1.-pow(1.-h, 3.8));
        blue = mix(blue, vec3(.042,.18,.65), smoothstep(.44,1.,h));
        float d = length(ray - sun);
        vec3 gold = vec3(1.,.945,.75);
        blue = mix(blue, gold, .22*exp(-5.*d) + .48*exp(-17.*d));
        blue = mix(blue, vec3(1.,.99,.86), 1.-smoothstep(.043,.046,d));
        gl_FragColor = vec4(blue,1.);
        #include <colorspace_fragment>
      }`,
  }))
  dome.frustumCulled = false
  dome.renderOrder = 1
  scene.add(dome)

  const drift = { value: 0 }
  const clouds = new T.Mesh(cloudGeometry(), new T.ShaderMaterial({
    uniforms: { atlas: { value: cloudAtlas() }, drift },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float drift;
      attribute float speed;
      varying vec2 coord;
      varying float opacity;
      void main() {
        coord = uv;
        float nearBank = smoothstep(.15,.32,position.y);
        opacity = (.48 + .52*nearBank) * (1.-.33*smoothstep(.55,.84,position.y));
        float angle = drift * speed;
        vec3 direction = position;
        direction.xz = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*position.xz;
        ${projection}
      }`,
    fragmentShader: `
      uniform sampler2D atlas;
      varying vec2 coord;
      varying float opacity;
      void main() {
        gl_FragColor = texture2D(atlas, coord);
        gl_FragColor.a *= opacity;
        #include <colorspace_fragment>
      }`,
  }))
  clouds.frustumCulled = false
  clouds.renderOrder = -2 // Behind the transparent road horizons.
  scene.add(clouds)
  scene.userData.skyMeshes = [dome, clouds]
  return (time: number) => {
    drift.value = time * 0.0012
  }
}
