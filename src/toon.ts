import * as T from 'three'

const values = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 8, 35, 90, 120, 125, 133, 155, 210, 250])
export const ramp = new T.DataTexture(values, values.length, 1, T.RedFormat)
ramp.magFilter = ramp.minFilter = T.LinearFilter
ramp.needsUpdate = true
export const ink = new T.MeshBasicMaterial({ color: '#1e1620', side: T.BackSide })
ink.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader.replace(
    '#include <project_vertex>',
    `
    #include <project_vertex>
    vec3 n = normalize(normalMatrix * normal);
    gl_Position.xy += n.xy * vec2(projectionMatrix[0][0], projectionMatrix[1][1])
      * min(0.003, gl_Position.w * 0.0026);
  `,
  )
}
