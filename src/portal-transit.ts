import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import type { Room } from './layout'
import type { Pair, Passage } from './portals'

// Scale the approach distance and both animation clocks together.
const transitSpeed = 2

// Keep control of the player throughout. Only the visible approach drives
// the pull, so backing away unwinds it without starting an exit animation.
export class PortalTransit {
  private direction = new T.Vector3()
  private arrival?: Room
  private crossedAt = -Infinity
  private uniforms = {
    clock: { value: 0 },
    aspect: { value: 1 },
    pull: { value: 0 },
    releaseTime: { value: 0 },
  }
  private quad = new FullScreenQuad(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: this.uniforms,
      vertexShader: `
      varying vec2 uv0;
      void main() {
        uv0 = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
      fragmentShader: tunnel,
    }),
  )

  cross(path: Passage, time: number) {
    this.arrival = path.from.room !== path.to.room ? path.to.room : undefined
    this.crossedAt = time
  }

  update(camera: T.PerspectiveCamera, room: Room, pair: Pair | undefined, time: number, reduced: boolean) {
    const u = this.uniforms
    u.clock.value = time * transitSpeed
    u.aspect.value = camera.aspect
    u.releaseTime.value = 0
    u.pull.value = 0
    if (reduced) {
      this.arrival = undefined
      return 0
    }
    const age = (time - this.crossedAt) * transitSpeed
    if (room === this.arrival && age >= 0 && age < 0.62) {
      u.releaseTime.value = age
      u.pull.value = 1 - T.MathUtils.smoothstep(age, 0.06, 0.62)
    } else if (pair && !pair.local) {
      const gate = pair.inRoom(room)[0]?.from
      const eye = camera.position
      if (!gate) return 0
      const depth = gate.depth(eye) * transitSpeed
      if (depth < 0 || depth >= 1.32) return 0
      const height = eye.y - gate.origin.y
      if (height < 0.75 || height >= 2.75) return 0
      const facing = -camera.getWorldDirection(this.direction).dot(gate.normal)
      u.pull.value =
        (1 - T.MathUtils.smoothstep(depth, 0.13, 1.32)) *
        (1 - T.MathUtils.smoothstep(Math.abs(gate.lateral(eye)), 0.43, 0.78)) *
        T.MathUtils.smoothstep(facing, 0.36, 0.94)
    }
    return u.pull.value
  }

  render(renderer: T.WebGLRenderer, warmup = false) {
    if (!warmup && !this.uniforms.pull.value) return
    const autoClear = renderer.autoClear
    renderer.autoClear = false
    try {
      this.quad.render(renderer)
    } finally {
      renderer.autoClear = autoClear
    }
  }
}

// Perspective along a twisting tube. The logarithmic depth coordinate spaces
// the ridges closer together in the distance. Their phase continues across
// the room swap, then the live destination opens out from the vanishing point.
const tunnel = `
uniform float clock, aspect, pull, releaseTime;
varying vec2 uv0;
const float tau = 6.2831853;

float hash(float n) { return fract(sin(n * 73.17 + 3.8) * 4375.87); }

void main() {
  vec2 p = (uv0 - .5) * vec2(aspect, 1.) * 2.;
  float t = clock;
  p -= vec2(.068 * sin(t*4.), .042 * cos(5.*t)) * pull;
  float r = max(.001, length(p));
  float a = atan(p.y, p.x + 0.00001);
  float z = -log(r);
  float twist = a + .66*z - 1.83*t;
  float ripple = sin(3.*twist + .87*sin(z*3. + t*2.)) +
      .44*sin(5.*twist + z - t) + .21*cos(9.*twist + 2.5*t);
  float radius = r * (1. + .061*ripple);
  float phase = (z + .076*ripple + 3.12*t + .31*pull) * 1.43;
  float ring = fract(phase);
  float ridge = abs(ring - .46);
  float width = clamp(fwidth(phase), .008, .22);
  float crest = 1. - smoothstep(.015, .034 + width, ridge);
  float sheet = smoothstep(.04,.44,ring) * (1.-smoothstep(.47,.67,ring));
  float veins = .5+.5*cos(7.*twist + 2.*sin(4.*twist+z) + 2.7*z);
  vec3 dark = vec3(.002,.047,.052);
  vec3 green = mix(vec3(.006,.34,.105),vec3(.29,1.,.022),veins);
  vec3 col = mix(dark,green,.12+.66*sheet+.18*veins);
  col += vec3(.18,.57,.03)*exp(-ridge*11.);
  col = mix(col,vec3(.81,1.,.39),crest*(.55+.45*veins));
  col *= .34+.66*smoothstep(.03,.81,radius);

  // Sparks accelerate outwards on independent tracks along the wall.
  float streaks = 0.;
  for(int i=0; i<3; i++){
    float count = 38.+float(i)*17.;
    float lane = (a/tau+.5)*count + .35*z + float(i)*9.1;
    float id = mod(floor(lane),count) + float(i)*115.;
    float seed = hash(id);
    float side = abs(fract(lane)-.5);
    float pixel = clamp(fwidth(lane),.003,.2);
    float travel = fract(.32*z + t*(.87+.28*seed) + hash(id+34.));
    float tail = smoothstep(.44,.46,travel)*(1.-smoothstep(.46,.51+.09*seed,travel));
    streaks += tail * (1.-smoothstep(.006,.018+.032*seed+pixel*.6,side)) * smoothstep(.12,.6,r);
  }
  col += vec3(.77,1.,.57)*streaks;

  float hole = .064 + (length(vec2(aspect,1.))+.38)*pow(smoothstep(.015,.53,releaseTime),1.75);
  float edge = radius-hole;
  float halo = exp(-abs(edge)*13.);
  col = mix(vec3(.003,.051,.041),col,smoothstep(.01,.17,radius));
  col += vec3(.29,1.,.10)*halo + vec3(.70,1.,.65)*(1.-smoothstep(.01,.045,abs(edge)));
  float opening = mix(1.,smoothstep(-.075,.012,edge),smoothstep(.0,.075,releaseTime));
  float cover = smoothstep(.0,.74,pull)*(1.-smoothstep(.16+pull*2.53,.55+pull*2.53,radius));
  float alpha = cover * opening;
  // A few last trails clear the edges after the room is already visible.
  alpha = max(alpha,min(1.,streaks)*pull*smoothstep(0.,.16,releaseTime));
  gl_FragColor = vec4(col,alpha);
  #include <colorspace_fragment>
}
`
