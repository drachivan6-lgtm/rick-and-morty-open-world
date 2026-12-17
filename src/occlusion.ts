import { frontRotation, windowLight } from './daylight'
import * as T from 'three'

// All house point lamps have finite ranges. Skip attenuation and the full
// BRDF for lamps that cannot reach the fragment, retaining Three's lighting
// equations and shadow handling for every contributing lamp.
const localLights = T.ShaderChunk.lights_fragment_begin.replace(
  /getPointLightInfo\([\s\S]*?RE_Direct\([^;]+;/,
  `{
    vec3 delta = pointLight.position - geometryPosition;
    if (dot(delta, geometryNormal) > 0.0 &&
        (pointLight.distance <= 0.0 || dot(delta, delta) < pointLight.distance * pointLight.distance)) {
      $&
    }
  }`,
)

export function limitPointLights(shader: T.WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', localLights)
}

// World-space occupancy is stable during camera turns and portal renders.
// Each space supplies its own bounds and light sources.
export function roomVolume(origin: T.Vector3, nx: number, ny: number, nz: number) {
  const cells = new Uint8Array(nx * ny * nz)
  const scale = 20 // 5 cm voxels
  function fill(bounds: T.Box3, curved = false, inside?: (point: T.Vector3) => boolean) {
    const a = bounds.min,
      b = bounds.max
    const x0 = Math.max(0, Math.round((a.x - origin.x) * scale)),
      x1 = Math.min(nx, Math.round((b.x - origin.x) * scale))
    if (x1 <= x0) return
    const y0 = Math.max(0, Math.round((a.y - origin.y) * scale)),
      y1 = Math.min(ny, Math.round((b.y - origin.y) * scale))
    const z0 = Math.max(0, Math.round((a.z - origin.z) * scale)),
      z1 = Math.min(nz, Math.round((b.z - origin.z) * scale))
    const point = inside && new T.Vector3()
    for (let z = z0; z < z1; z++)
      for (let y = y0; y < y1; y++) {
        const row = (z * ny + y) * nx
        if (inside && point) {
          for (let x = x0; x < x1; x++) {
            point.set(x + 0.5, y + 0.5, z + 0.5).divideScalar(scale).add(origin)
            if (inside(point)) cells[row + x] = 255
          }
        } else if (curved) {
          // A rectangular volume leaves a square shadow under round seats
          // and darkens the empty corners around the pillows.
          const v = (2 * y + 1 - y0 - y1) / (y1 - y0)
          const w = (2 * z + 1 - z0 - z1) / (z1 - z0)
          const r2 = 1 - v * v - w * w
          if (r2 <= 0) continue
          const inset = Math.round(((x1 - x0) * (1 - Math.sqrt(r2))) / 2)
          cells.fill(255, row + x0 + inset, row + x1 - inset)
        } else cells.fill(255, row + x0, row + x1)
      }
  }
  const map = new T.Data3DTexture(cells, nx, ny, nz)
  map.format = T.RedFormat
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  function bind(shader: T.WebGLProgramParametersWithUniforms) {
    shader.uniforms.roomVolume = { value: map }
    shader.uniforms.corner = { value: origin }
    shader.uniforms.invSize = { value: new T.Vector3(scale / nx, scale / ny, scale / nz) }
    const varyings = 'varying vec3 roomPoint, roomNormal;\n'
    shader.vertexShader =
      varyings +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      roomPoint = (modelMatrix * vec4(transformed,1.)).xyz;
      roomNormal = normalize(mat3(modelMatrix) * normal);
    `,
      )
    shader.fragmentShader =
      varyings +
      `
        uniform highp sampler3D roomVolume;
        uniform vec3 corner, invSize;
      ` + shader.fragmentShader
  }
  return { fill, bind }
}

export const paintBands = `
          float key = dot(outgoingLight, vec3(.24,.64,.12)) /
                      max(.012, dot(diffuseColor.rgb, vec3(.24,.64,.12)));
          float wash = .61 + .26*smoothstep(.43,.64,key)
                           + .22*smoothstep(.72,1.04,key)
                           + .17*smoothstep(1.09,1.65,key);
          vec3 bounce = diffuseColor.rgb * vec3(1.,.98,1.08);
          vec3 paint = mix(outgoingLight / max(1.,key*.87), bounce * wash, .64);
          // Ink the grazing edge of curved silhouettes, fading at distance.
          float rim = abs(dot(normal,geometryViewDir));
          float line = 1.-smoothstep(.07,.29,rim);
`

export const contactShade = `
        vec3 uvw = (roomPoint-corner)*invSize;
        if(all(greaterThan(uvw,vec3(0.))) && all(lessThan(uvw,vec3(1.)))) {
          vec3 n = normalize(roomNormal)*invSize;
          float contact = textureLod(roomVolume,uvw+n*.084,1.35).r;
          float cavity = textureLod(roomVolume,uvw+n*.177,2.55).r;
          float shelter = textureLod(roomVolume,uvw+n*.365,3.55).r;
          float ao = clamp(.62*contact+.49*cavity+.37*shelter,0.,.66);
          outgoingLight *= 1.-vec3(.92,.97,.85)*ao;
        }
`

// Bake the workshop solids once. Their averaged occupancy at three scales
// approximates how much indirect light reaches a point. World coordinates
// keep contact shading fixed during camera turns and live portal renders.
export function workshopOcclusion(scene: T.Scene, upstairs = false) {
  const rotation = frontRotation(scene)
  const nx = upstairs ? 224 : 608,
    ny = 80,
    nz = 416
  const origin = upstairs ? new T.Vector3(15.25, 2.7, -16) : new T.Vector3(-3.85, -0.35, -16)
  const { fill, bind } = roomVolume(origin, nx, ny, nz)
  fill(new T.Box3(new T.Vector3(-3.4, -0.23, -5.7), new T.Vector3(3.4, 0, 4)))
  fill(new T.Box3(new T.Vector3(3.4, -0.23, -15.6), new T.Vector3(19.1, 0, -1.6)))
  fill(new T.Box3(new T.Vector3(18.94, -0.23, -15.6), new T.Vector3(26.1, 0, 1)))
  function shade(material: T.MeshStandardMaterial) {
    material.onBeforeCompile = (shader) => {
      limitPointLights(shader)
      shader.uniforms.frontRotation = rotation
      bind(shader)
      shader.fragmentShader = windowLight +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        // Compress the hot spots from ceiling lamps into broad, soft bands.
        // Preserve the paint hue even when individual RGB channels would clip.
        // The two-storey wing projects beyond the foyer. Fade only inside
        // wall thicknesses, independently of the two AO volume bounds.
        float east = smoothstep(18.94,19.1,roomPoint.x);
        float front = mix(-1.6,1.,east);
        float interior = smoothstep(3.4,3.48,roomPoint.x) *
                         (1.-smoothstep(25.94,26.1,roomPoint.x)) *
                         smoothstep(-15.6,-15.44,roomPoint.z) *
                         (1.-smoothstep(front-.16,front,roomPoint.z));
        if (interior > 0.) {
          ${paintBands}
          float sun = sunshine(roomPoint) * smoothstep(-.18,.18,roomNormal.y+.12);
          paint += sun * (diffuseColor.rgb * vec3(.64,.39,.09) + vec3(.13,.072,.016));
          paint *= 1.-.56*line*(1.-smoothstep(4.,10.,length(vViewPosition)));
          outgoingLight = mix(outgoingLight, paint, interior);
        } else if (abs(roomPoint.x)>3.42 || roomPoint.z>4.05 || roomPoint.z< -5.76) {
          float key=dot(outgoingLight,vec3(.24,.64,.12))/max(.015,dot(diffuseColor.rgb,vec3(.24,.64,.12)));
          vec3 shade=mix(vec3(.54,.55,.81), vec3(1.13,1.01,.92), smoothstep(.49,.81,key));
          outgoingLight=mix(outgoingLight,shade*diffuseColor.rgb,.64);
          // Warm reflected light from the lawn on the north-facing stucco.
          if (roomPoint.z < -15.595 && roomPoint.z > -19.0 && roomPoint.x > 3.3 &&
              roomPoint.x < 26.1 && roomPoint.y > .05) {
            float lift = smoothstep(.05,1.52,roomPoint.y);
            outgoingLight *= mix(vec3(1.),vec3(1.66,1.41,1.1),lift);
          }
          // The street-facing walls sit in full shade with the sun behind them.
          // Warm bounce above the grass keeps their paint legible under the eaves.
          if(roomPoint.z > 17.75){
            float lift = smoothstep(.12,1.65,roomPoint.y);
            outgoingLight *= mix(vec3(.79,.81,.9),vec3(1.54,1.38,1.18),lift);
          }
        }
        ${contactShade}
        #include <opaque_fragment>
      `,
        )
    }
    return material
  }
  return { fill, shade }
}
