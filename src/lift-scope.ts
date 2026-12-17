import * as T from 'three'
import { kit, mount, pipe, type Kit } from './lab-kit'
import { disc } from './lab-instruments'

const mint = '+#88ffd2', jade = '+#41c597', gold = '+#ffb866', cyan = '+#63edff'

// Trace a leaf along its curling midrib, with paired veins linking the
// center to each margin. The same paths define the fill and ink contours.
function leaf(k: Kit, points: number[][], width: number) {
  const rib = new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, y, 0)))
  const border: T.Vector2[] = []
  for (const s of [-1, 1]) {
    const line = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, p = rib.getPointAt(t), dir = rib.getTangentAt(t)
      const w = s * width * Math.sin(Math.PI * t) * (1 - 0.79 * t ** 2)
      const x = p.x + w * dir.y, y = p.y - w * dir.x
      line.push([x, y, 0.011])
      const edge = new T.Vector2(x, y)
      if (s < 0) border.push(edge)
      else border.unshift(edge)
      if (i % 5 === 0 && i) {
        const a = rib.getPointAt(t - 0.139)
        pipe(k, [[a.x, a.y, 0.011], [x, y, 0.011]], 0.0012, jade)
      }
    }
    pipe(k, line, 0.0024, mint)
  }
  k.part(new T.ShapeGeometry(new T.Shape(border)), '+#176654', 0, 0, 0.008)
  k.part(new T.TubeGeometry(rib, 30, 0.002, 6), mint, 0, 0, 0.012)
}

function botanicScan(parent: T.Group) {
  const plant = mount(parent, 'Root scan', -0.024, -0.019, 0)
  const k = kit(plant)
  for (let i = -5; i <= 5; i++) {
    const line = Array.from({ length: 10 }, (_, j) => {
      const t = j / 9
      return [i * (0.008 + t * 0.026) + 0.007 * Math.sin(j * 1.63 + i * 0.94),
        -0.073 - t * (0.162 - 0.015 * Math.abs(i)), 0.011]
    })
    pipe(k, line, i % 2 ? 0.0017 : 0.0024, mint)
  }
  for (const s of [-1, 1]) {
    leaf(k, [[s*0.012,0.07], [s*0.045,0.139], [s*0.109,0.183],
      [s*0.164,0.159], [s*0.166,0.122], [s*0.146,0.12], [s*0.149,0.134]], 0.034)
  }
  leaf(k, [[0,0.068], [-0.008,0.168], [0.008,0.24], [0.044,0.27], [0.055,0.255], [0.046,0.251]], 0.036)
  for (const [r, z, color] of [[0.096,0.013,mint],[0.091,0.014,'+#125744']] as const)
    k.part(new T.CircleGeometry(r, 48).scale(1, 0.89, 1), color, 0, -0.008, z)
  for (let i = -2; i <= 2; i++)
    pipe(k, [[0,0.075,0.017],[i*0.03,0.031,0.017],[i*0.038,-0.023,0.017],[i*0.011,-0.084,0.017]], 0.0013, jade)
  k.oval(0, -0.009, 0.018, 0.066, 0.048, 0.002, '+#072a2c')
  k.oval(0, -0.009, 0.02, 0.057, 0.04, 0.002, '+#ffdf64')
  k.finish()
  const iris = mount(plant, 'Scan pupil', 0, -0.009, 0.024)
  const p = kit(iris, true)
  p.oval(0, 0, 0, 0.014, 0.038, 0.002, '+#153334')
  disc(p, 0.009, 0.015, 0.003, 0.007, 0.002, '+#ffffdd')
  p.finish()
  return { plant, iris }
}

// Two independent diagrams behind one curved lens. The crosshair and
// capsule carriage are driven by the same eased travel as the real lift.
export function liftScope(parent: T.Group, x: number, y: number, z: number) {
  const scope = mount(parent, 'Lift scope', x, y, z)
  const k = kit(scope)
  k.box(0, 0, 0, 0.658, 0.658, 0.006, '+#06252a')
  for (let i = -7; i <= 7; i++) {
    k.box(i*0.04, 0, 0.004, 0.0015, 0.62, 0.001, '+#14504a')
    k.box(0, i*0.04, 0.004, 0.62, 0.0015, 0.001, '+#14504a')
    k.box(-0.253, i*0.033, 0.009, i % 2 ? 0.013 : 0.026, 0.003, 0.003, gold)
  }
  k.box(-0.26, 0, 0.009, 0.004, 0.485, 0.002, gold)
  for (let j = 0; j < 5; j++) {
    const h = 0.015 + 0.012 * j
    k.box(0.151 + j*0.021, 0.191 + h/2, 0.009, 0.012, h, 0.004, gold)
  }
  for (const s of [-1, 1]) {
    const h = s * 0.158
    for (let i = 0; i < 6; i++)
      k.box(0.094+i*0.014, h-s*Math.max(0, 3-i)*0.014, 0.018, 0.008, 0.004, 0.003, gold, 0, i < 3 ? s*0.78 : 0)
  }
  k.part(new T.TorusGeometry(0.028, 0.0024, 6, 24), gold, 0.219, -0.157, 0.013)
  for (const a of [0, Math.PI/2]) k.box(0.219, -0.157, 0.013, 0.078, 0.003, 0.002, gold, 0, a)
  k.finish()
  const { plant, iris } = botanicScan(scope)
  const transit = mount(scope, 'Transit scan', -0.032, 0, 0.014)
  const t = kit(transit)
  for (const s of [-1, 1]) {
    t.box(s*0.102, 0, 0, 0.006, 0.402, 0.004, cyan)
    t.box(0, s*0.212, 0, 0.247, 0.036, 0.004, gold)
    for (let i = -3; i <= 3; i++)
      t.box(i*0.033, s*0.212, 0.003, 0.013, 0.016, 0.003, '+#813f38')
  }
  t.finish()
  const car = mount(transit, 'Transit car', 0, 0, 0.009)
  const c = kit(car, true)
  for (const s of [-1, 1]) c.box(0, s*0.054, 0, 0.16, 0.011, 0.006, mint)
  c.oval(0, 0, 0, 0.041, 0.03, 0.003, '+#ffe364')
  c.oval(0, 0, 0.004, 0.011, 0.028, 0.001, '+#06252a')
  c.finish()
  const mark = mount(scope, 'Lift cursor', -0.22, 0, 0.025)
  const m = kit(mark, true)
  m.part(new T.ConeGeometry(0.012, 0.022, 3), mint, 0, 0, 0, 0, Math.PI/2)
  m.finish()

  const lens = new T.PlaneGeometry(0.615, 0.615, 24, 24)
  const p = lens.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i)/0.308, v = p.getY(i)/0.308
    p.setZ(i, 0.032 + 0.029*(1-u*u)*(1-v*v))
  }
  lens.computeVertexNormals()
  const sweep = { value: 0 }
  const glass = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { sweep },
    vertexShader: `
      varying vec2 st;
      varying vec3 eye;
      void main(){
        st = uv;
        eye = (cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      varying vec3 eye;
      uniform float sweep;
      void main(){
        float d = abs(st.y-sweep);
        float ray = .28*(1.-smoothstep(.0,.004,d))+.061*(1.-smoothstep(.0,.048,d));
        float a = st.x + (1.-st.y)*.65 + normalize(eye).x*.091;
        float shine = .24*(1.-smoothstep(.029,.032,abs(a-.216)))
                    + .16*(1.-smoothstep(.005,.007,abs(a-.282)));
        gl_FragColor = vec4(vec3(.32,.96,.78)*ray+vec3(.75,.95,1.)*shine,1.);
      }`,
  })
  scope.add(new T.Mesh(lens, glass))
  return (travel: number, time: number, reduced: boolean) => {
    plant.visible = travel < 0.003
    transit.visible = !plant.visible
    iris.position.x = reduced ? 0 : 0.015 * Math.sin(time*1.77)
    car.position.y = (travel - 0.5)*0.24
    mark.position.y = (travel - 0.5)*0.45
    sweep.value = reduced ? -1 : (time*0.39)%1
  }
}
