import * as T from 'three'
import { contactShade, paintBands, roomVolume } from './occlusion'
import { pitcherBed } from './underground-plan'

// Sample the actual folded leaves, stems and basket rims. A box around an
// entire specimen would put the open space between its branches in shadow.
export function botanyLight(room: T.Group) {
  const volume = roomVolume(new T.Vector3(6.8, -0.5, -19.8), 172, 96, 212)
  const bounds = new T.Box3()
  const surface = new T.MeshLambertMaterial({ vertexColors: true })
  const lamp = { value: 0 }
  const center = { value: new T.Vector2(pitcherBed.x, pitcherBed.z) }
  room.updateWorldMatrix(true, true)
  room.traverse(obj => {
    if (!(obj instanceof T.Mesh && obj.material instanceof T.MeshLambertMaterial)) return
    obj.material = surface
    // Moving parts receive the room light but leave no permanent shadow.
    for (let p = obj.parent; p; p = p.parent)
      if (p.name === 'Trumpet crown' || p.name === 'Grow lamp lever') return
    const points = obj.geometry.attributes.position
    for (let i = 0; i < points.count; i += 3) {
      bounds.min.fromBufferAttribute(points, i).applyMatrix4(obj.matrixWorld)
      bounds.max.copy(bounds.min)
      volume.fill(bounds.expandByScalar(0.03))
    }
  })
  surface.onBeforeCompile = shader => {
    volume.bind(shader)
    shader.uniforms.growLight = lamp
    shader.uniforms.growCenter = center
    shader.fragmentShader = 'uniform float growLight; uniform vec2 growCenter;\n' + shader.fragmentShader
      .replace('#include <opaque_fragment>', `
        ${paintBands}
        vec3 nrm = normalize(roomNormal);
        float sky = smoothstep(-.06,.17,nrm.y);
        float well = 1.-smoothstep(.59,.89,length(roomPoint.xz-growCenter));
        float crown = well * growLight * smoothstep(.19,1.96,roomPoint.y);
        float rack = min(min(roomPoint.x-7.,15.-roomPoint.x),roomPoint.z+19.5);
        float tubes = (1.-smoothstep(.77,1.49,rack)) *
            (1.-smoothstep(.04,1.08,min(abs(roomPoint.y-1.87),abs(roomPoint.y-3.19))));
        vec3 glow = vec3(.38,.47,.42)*tubes + vec3(.69,.86,.54)*crown;
        // Warm light from the short hood over the potting shelf.
        vec3 hood = vec3(7.4,2.44,clamp(roomPoint.z,-17.97,-16.95))-roomPoint;
        float spill = 1.-smoothstep(.03,3.8,dot(hood,hood));
        glow += vec3(1.69,.89,.24)*spill*(.51+.49*smoothstep(-.1,.26,nrm.x));
        float locker = smoothstep(-10.22,-9.6,roomPoint.z) * smoothstep(.5,2.85,roomPoint.y);
        glow += vec3(.28,.37,.45)*locker;
        paint += (.33+.67*sky)*glow*(diffuseColor.rgb+vec3(.041));
        paint *= 1.-.52*line*(1.-smoothstep(3.,8.,length(vViewPosition)));
        outgoingLight = paint;
        ${contactShade}
        #include <opaque_fragment>
      `)
  }
  return lamp
}
