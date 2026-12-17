import * as T from 'three'
import { contactShade, limitPointLights, paintBands, roomVolume } from './occlusion'

// Only descendants of a room use its light field. Animated parts
// receive the same shading but leave no silhouette in the stationary bake.
const rooms = new WeakMap<T.Object3D, Pick<ReturnType<typeof chamberPaint>, 'surface' | 'bake' | 'shade'>>()
export function paintFor(parent: T.Object3D) {
  for (let node: T.Object3D | null = parent; node; node = node.parent) {
    const paint = rooms.get(node)
    if (paint) return paint
  }
}

// Broad, finite light shapes in room coordinates. Long sources behave like a
// single strip rather than a chain of point lights with competing hot spots.
const light = `
uniform float liftLight;
float lamp(vec3 offset, float reach, vec3 n) {
  float d = dot(offset,offset);
  float falloff = 1.-smoothstep(.0,reach*reach,d);
  return falloff*falloff*(.22+.78*max(0.,dot(n,offset)*inversesqrt(d+.015)));
}
vec3 spill(vec3 p, vec3 n) {
  vec3 c = vec3(0.);
  float wall = min(min(p.x+3.,6.92-p.x),min(p.z+7.5,8.5-p.z));
  float band = 1.-smoothstep(.02,1.35,length(vec2(wall-.31,p.y-3.18)));
  c += vec3(.34,.078,.49)*band;
  c += vec3(.075,.24,.45)*(1.-smoothstep(.06,1.17,length(vec2(abs(p.x-2.)-3.55,p.y-3.86))));
  if (p.x > 3.25) {
    vec3 bench = vec3(6.26,2.69,clamp(p.z,-6.45,1.73))-p;
    float strip = lamp(bench,3.04,n)*(.85+.15*cos((p.z+2.35)*3.51));
    // Trace short, soft shadows toward the task lamp using the same volume
    // as the house. Offset the origin beyond the receiving surface.
    if (p.y < 2.64 && strip > .05) {
      vec3 start = (p+n*.046-corner)*invSize;
      vec3 ray = normalize(bench)*invSize;
      float shade = textureLod(roomVolume,start+ray*.086,1.1).r*.68
                  + textureLod(roomVolume,start+ray*.21,1.8).r*.43
                  + textureLod(roomVolume,start+ray*.43,2.7).r*.31;
      strip *= 1.-min(.82,shade);
    }
    c += vec3(1.11,1.03,.59)*strip;
    c += vec3(.97,.64,.19)*lamp(vec3(6.42,1.65,clamp(p.z,2.63,4.45))-p,2.29,n);
    c += vec3(.35,.051,.77)*lamp(vec3(5.96,.5,clamp(p.z,-4.95,.28))-p,1.12,n);
  }
  if (p.x < 1.) {
    vec3 task = vec3(-2.308,1.699,-4.89)-p;
    float cone = smoothstep(.72,.93,dot(normalize(task),vec3(.0,.981,-.194)));
    c += vec3(1.,.67,.17)*lamp(task,1.14,n)*(.68+2.4*cone);
    c += vec3(.22,.8,1.29)*lamp(vec3(-2.39,clamp(p.y,.62,2.51),clamp(p.z,-2.16,2.79))-p,2.79,n);
    c += vec3(1.68,.74,.12)*lamp(vec3(-2.2,1.45,-6.12)-p,2.53,n);
    c += vec3(.075,.65,.56)*lamp(vec3(-2.23,1.89,-3.69)-p,1.44,n);
  }
  if (p.z > 3.3) {
    c += vec3(1.,.58,.15)*lamp(vec3(-2.10,2.688,8.01)-p,1.65,n);
    c += vec3(.27,1.,.79)*lamp(vec3(p.x<1.15?-.2:2.5,1.53,7.44)-p,2.33,n);
    c += vec3(1.06,1.15,.84)*lamp(vec3(1.84,2.51,6.17)-p,2.88,n);
  }
  c += liftLight*vec3(.11,.64,.56)*lamp(vec3(2.,.84,clamp(p.z,-2.7,4.1))-p,2.2,n);
  return c;
}`

export function chamberPaint(root: T.Group) {
  const volume = roomVolume(new T.Vector3(-3.4, -0.4, -8), 216, 96, 340)
  const liftLight = { value: 1 }
  const bounds = new T.Box3()
  function slab(x: number, y: number, z: number, w: number, h: number, d: number) {
    bounds.min.set(x, y, z)
    bounds.max.set(x + w, y + h, z + d)
    volume.fill(bounds)
  }
  slab(-3, -0.25, -7.5, 10, 0.25, 16)
  slab(-3, 4, -7.5, 10, 0.25, 16)
  slab(-3.2, 0, -7.5, 0.2, 4, 16)
  slab(6.92, 0, -7.5, 0.2, 4, 12.7)
  slab(6.92, 0, 7, 0.2, 4, 1.5)
  slab(-3, 0, 8.5, 10, 4, 0.2)
  slab(-3, 0, -7.7, 3.5, 4, 0.2)
  slab(3.5, 0, -7.7, 3.5, 4, 0.2)

  const bake = bakeSolids(volume, bounds)
  function shade(map?: T.Texture) {
    const material = new T.MeshStandardMaterial({ vertexColors: !map, map: map ?? null, roughness: 0.88 })
    material.onBeforeCompile = shader => {
      limitPointLights(shader)
      volume.bind(shader)
      shader.uniforms.liftLight = liftLight
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${light}`)
        .replace('#include <opaque_fragment>', `
          ${paintBands}
          vec3 local = spill(roomPoint, normalize(roomNormal));
          paint *= vec3(.78,.87,1.);
          paint += local * (diffuseColor.rgb*.87 + vec3(.028));
          paint *= 1.-.56*line*(1.-smoothstep(4.,10.,length(vViewPosition)));
          outgoingLight = paint;
          ${contactShade}
          #include <opaque_fragment>
        `)
    }
    return material
  }
  const paint = { bake, shade, surface: shade(), liftLight }
  rooms.set(root, paint)
  return paint
}

function bakeSolids(volume: ReturnType<typeof roomVolume>, bounds: T.Box3) {
  function bake(geometry: T.BufferGeometry, matrix: T.Matrix4) {
    if (!['BoxGeometry', 'RoundedBoxGeometry', 'CylinderGeometry', 'SphereGeometry', 'CapsuleGeometry'].includes(geometry.type)) return
    geometry.computeBoundingBox()
    bounds.copy(geometry.boundingBox!).applyMatrix4(matrix)
    volume.fill(bounds, geometry.type === 'SphereGeometry')
  }
  return bake
}

// Blue light through the folded canopy, the pool over the chair and the
// red strips in the service bay. Keep these sources local to Control.
export function controlPaint(room: T.Group) {
  const volume = roomVolume(new T.Vector3(6.6, -0.3, 0.2), 176, 92, 176)
  volume.fill(new T.Box3(new T.Vector3(7, -0.2, 0.5), new T.Vector3(15, 0, 8.5)))
  function shade(map?: T.Texture) {
    const material = new T.MeshStandardMaterial({ vertexColors: !map, map: map ?? null, roughness: 0.86 })
    material.onBeforeCompile = shader => {
      volume.bind(shader)
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        ${paintBands}
        vec3 p = roomPoint, N = normalize(roomNormal);
        float sky = smoothstep(4.1,8.2,p.z) * (.44+.56*max(N.z,N.y));
        float spot = 1.-smoothstep(.59,1.49,length(p.xz-vec2(12.47,5.63)));
        float red = 1.-smoothstep(.16,2.4,length(p.xy-vec2(14.55,2.72)));
        red *= 1.-smoothstep(4.8,5.66,p.z);
        vec3 glow = vec3(.32,.68,1.45)*sky + vec3(.48,.87,1.29)*spot*(.5+.5*N.y);
        glow += vec3(.89,.07,.07)*red;
        float panel = 1.-smoothstep(.08,.81,abs(p.y-1.15));
        glow += vec3(.49,.08,.23)*panel*smoothstep(6.6,7.88,p.z);
        paint *= vec3(.82,.85,1.);
        paint += glow * (diffuseColor.rgb + vec3(.024));
        paint *= 1.-.56*line*(1.-smoothstep(3.,8.,length(vViewPosition)));
        outgoingLight = paint;
        ${contactShade}
        #include <opaque_fragment>
      `)
    }
    return material
  }
  rooms.set(room, { surface: shade(), bake: bakeSolids(volume, new T.Box3()), shade })
}

// The glass chamber and scan tube cast short, colored pools across the
// enamel. Only stationary parts contribute to the contact shadow volume.
export function liftPaint(root: T.Group) {
  const corner = root.position.clone().add(new T.Vector3(-1.85, -0.3, -0.9))
  const volume = roomVolume(corner, 72, 92, 40)
  volume.fill(new T.Box3(corner, corner.clone().add(new T.Vector3(3.6, 0.3, 2))))
  const center = { value: root.position }
  function shade(map?: T.Texture) {
    const material = new T.MeshStandardMaterial({ vertexColors: !map, map: map ?? null, roughness: 0.82 })
    material.onBeforeCompile = shader => {
      volume.bind(shader)
      shader.uniforms.station = center
      shader.fragmentShader = 'uniform vec3 station;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
        ${paintBands}
        vec3 p = roomPoint - station, N = normalize(roomNormal);
        float tube = (1.-smoothstep(.42,1.28,length(p.xz))) * smoothstep(.18,.93,p.y);
        float screen = 1.-smoothstep(.26,.64,length(p-vec3(-1.10,1.55,.18)));
        float bulbs = 1.-smoothstep(.12,.52,length(p-vec3(1.05,1.08,.04)));
        vec3 light = vec3(.11,.59,.36)*tube*(.64-.36*N.x*sign(p.x));
        light += vec3(.12,.64,.47)*screen + vec3(.59,.24,.05)*bulbs;
        paint += (diffuseColor.rgb+vec3(.029))*light;
        paint *= .87-.49*line;
        outgoingLight = paint;
        ${contactShade}
        #include <opaque_fragment>
      `)
    }
    return material
  }
  rooms.set(root, { surface: shade(), bake: bakeSolids(volume, new T.Box3()), shade })
}

// Keep the amber lift, blue gallery and turquoise bath on separate circuits.
// A diagonal stair stringer's bounding box would shadow the entire flight.
export function tankPaint(room: T.Group) {
  const volume = roomVolume(new T.Vector3(6.75, -0.3, -9.75), 172, 136, 212)
  const bounds = new T.Box3()
  volume.fill(bounds.set(new T.Vector3(7, -0.25, -9.5), new T.Vector3(15, 0, 0.5)))
  const bakeSolid = bakeSolids(volume, bounds)
  function bake(g: T.BufferGeometry, matrix: T.Matrix4) {
    if (g instanceof T.BoxGeometry || g.type === 'RoundedBoxGeometry') {
      g.computeBoundingBox()
      const size = g.boundingBox!.getSize(new T.Vector3())
      if (size.y > 2 && size.z > 3 && size.x < 0.15) return
    }
    if (g instanceof T.CylinderGeometry && g.parameters.radiusBottom > 0.3) {
      // The large vertical drums have open space between their shoulders.
      g.computeBoundingBox()
      bounds.copy(g.boundingBox!).applyMatrix4(matrix)
      const { x, z } = bounds.getCenter(new T.Vector3())
      const radius = g.parameters.radiusBottom
      volume.fill(bounds, false, p => (p.x - x) ** 2 + (p.z - z) ** 2 < radius ** 2)
    } else bakeSolid(g, matrix)
  }
  function shade(map?: T.Texture) {
    const material = new T.MeshStandardMaterial({ vertexColors: !map, map: map ?? null, roughness: 0.69 })
    material.onBeforeCompile = shader => {
      volume.bind(shader)
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        ${paintBands}
        vec3 p = roomPoint, N = normalize(roomNormal);
        vec3 axis = vec3(9.55,clamp(p.y,1.14,5.07),-4.45)-p;
        float tube = (1.-smoothstep(.74,3.55,length(axis))) *
                     (.32+.68*max(0.,dot(N,normalize(axis))));
        float bank = 1.-smoothstep(.48,4.6,length(vec3(p.x-clamp(p.x,10.5,12.7),p.y-4.59,p.z+9.1)));
        float lift = 1.-smoothstep(.1,1.78,length(vec3(p.x-9.78,p.y-clamp(p.y,.1,2.77),p.z+.95)));
        float cart = 1.-smoothstep(.48,2.21,length(p-vec3(12.54,1.36,-6.28)));
        vec3 spill = vec3(.07,.82,.72)*tube + vec3(.28,.83,.91)*bank
                   + vec3(1.37,.47,.064)*lift + vec3(.92,.56,.14)*cart;
        float glint = smoothstep(.44,.55,rim)*(1.-smoothstep(.56,.60,rim));
        paint *= vec3(.82,.93,1.02);
        paint += (diffuseColor.rgb+vec3(.033))*spill + glint*(.016+.054*spill);
        paint *= 1.-.56*line*(1.-smoothstep(3.,9.,length(vViewPosition)));
        outgoingLight = paint;
        ${contactShade}
        #include <opaque_fragment>
      `)
    }
    return material
  }
  rooms.set(room, { surface: shade(), bake, shade })
}
