import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// The same ink is used on both floors, in the garage and in portal views.
export const furnitureInk = { color: '#241724', opacity: 0.68 }

// Draw on the near side of a silhouette. Blend the second pixel in gradually
// as resolution increases, so the line doesn't halve in width on Retina.
export const contour = `
vec4 neighbors(sampler2D depthMap, vec2 uv, vec2 stepUV) {
  return vec4(
    texture2D(depthMap,uv + vec2(stepUV.x,0.)).x, texture2D(depthMap,uv + vec2(0.,stepUV.y)).x,
    texture2D(depthMap,uv - vec2(stepUV.x,0.)).x, texture2D(depthMap,uv - vec2(0.,stepUV.y)).x
  );
}
float largest(vec4 v) {
  return max(max(v.x,v.y),max(v.z,v.w));
}
vec3 inkEdge(vec3 color, sampler2D depthMap, vec2 uv) {
  vec2 size = vec2(textureSize(depthMap, 0));
  float d = texture2D(depthMap, uv).x;
  float inverseZ = max(.00001, 1.-d);
  vec4 delta = (neighbors(depthMap,uv,1./size)-d)/inverseZ;
  float outer = (largest(neighbors(depthMap,uv,2./size))-d)/inverseZ;
  float coverage = clamp(size.y/600.-1.,0.,1.);
  float edge = max(smoothstep(.011,.064,largest(delta)),coverage*smoothstep(.028,.11,outer));

  // Opposite slopes cancel on a flat surface. A shallow fold gets a fine
  // accent, with the background side of a silhouette left untouched.
  vec2 bend = delta.xy + delta.zw;
  vec2 valley = min(-delta.xy,-delta.zw);
  vec2 crease = max(bend,2.*valley);
  float detail = smoothstep(.003,.019,max(crease.x,crease.y));
  edge = max(edge,.63*detail*smoothstep(.003,.009,inverseZ));
  float fade = smoothstep(.0006,.0023,inverseZ);
  vec3 ink = color * vec3(.10,.065,.09) + vec3(.009,.004,.012);
  return mix(color,ink,edge * .93 * fade);
}
`

export class IllustratedView {
  private target = new T.WebGLRenderTarget(1, 1, {
    samples: 4,
    depthTexture: new T.DepthTexture(1, 1),
    colorSpace: T.SRGBColorSpace,
  })
  private size = new T.Vector2()
  private quad = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms: {
        paint: { value: this.target.texture },
        depthMap: { value: this.target.depthTexture },
      },
      depthWrite: false,
      depthTest: false,
      vertexShader: `
      varying vec2 coord;
      void main() {
        coord=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
      fragmentShader: `
      uniform sampler2D paint, depthMap;
      varying vec2 coord;
      ${contour}
      void main() {
        gl_FragColor=vec4(inkEdge(texture2D(paint,coord).rgb,depthMap,coord),1.);
        #include <colorspace_fragment>
      }`,
    }),
  )

  render(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
    renderer.getDrawingBufferSize(this.size)
    this.target.setSize(this.size.x, this.size.y)
    renderer.setRenderTarget(this.target)
    try {
      renderer.render(scene, camera)
    } finally {
      renderer.setRenderTarget(null)
    }
    this.quad.render(renderer)
  }
}
