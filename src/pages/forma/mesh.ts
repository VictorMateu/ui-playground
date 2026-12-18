import type { Model } from './model'
import vertex from './shaders/vertex.glsl?raw'
import surface from './shaders/surface.glsl?raw'
import fragment from './shaders/fragment.glsl?raw'

export const rings = 1152,
  sides = 80,
  stride = 7
const count = rings * sides

function program(gl: WebGL2RenderingContext, source: string, bake = false) {
  const result = gl.createProgram()!
  for (const [kind, code] of [
    [gl.VERTEX_SHADER, source],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(result, shader)
    gl.deleteShader(shader)
  }
  if (bake)
    gl.transformFeedbackVaryings(
      result,
      ['point', 'normal', 'groove'],
      gl.INTERLEAVED_ATTRIBS,
    )
  gl.linkProgram(result)
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(result)
    gl.deleteProgram(result)
    throw Error(message ?? 'Shader link failed')
  }
  return result
}

export function createMesh(gl: WebGL2RenderingContext) {
  const bake = program(gl, surface, true)
  const draw = program(gl, vertex)
  const shape = gl.getUniformLocation(bake, 'shape')
  const thickness = gl.getUniformLocation(bake, 'thickness')
  const relief = gl.getUniformLocation(bake, 'relief')
  const rotation = gl.getUniformLocation(draw, 'rotation')
  const pigment = gl.getUniformLocation(draw, 'pigment')
  const scale = gl.getUniformLocation(draw, 'scale')
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const data = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, data)
  gl.bufferData(gl.ARRAY_BUFFER, count * stride * 4, gl.DYNAMIC_COPY)
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(
      i,
      i === 2 ? 1 : 3,
      gl.FLOAT,
      false,
      stride * 4,
      i * 12,
    )
  }
  // Wrap both seams with shared vertices. The restart index separates strips.
  const indices = new Uint32Array(rings * (2 * (sides + 1) + 1))
  let k = 0
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j <= sides; j++) {
      indices[k++] = ((i + 1) % rings) * sides + (j % sides)
      indices[k++] = i * sides + (j % sides)
    }
    indices[k++] = 0xffffffff
  }
  const elements = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  gl.bindBuffer(gl.ARRAY_BUFFER, null)
  gl.enable(gl.DEPTH_TEST)
  const matrix = new Float32Array(9)
  const a = Math.cos(0.49),
    b = Math.sin(0.49)
  let cached: Model | undefined
  return {
    render(m: Model, pitch: number, yaw: number, rgb: number[]) {
      if (
        !cached ||
        m.shape !== cached.shape ||
        m.thickness !== cached.thickness ||
        m.relief !== cached.relief
      ) {
        // Transform feedback runs the expensive surface shader only on edits.
        gl.bindVertexArray(null)
        gl.useProgram(bake)
        gl.uniform1i(shape, m.shape)
        gl.uniform1f(thickness, m.thickness / 100)
        gl.uniform1f(relief, m.relief / 100)
        gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, data)
        gl.enable(gl.RASTERIZER_DISCARD)
        gl.beginTransformFeedback(gl.POINTS)
        gl.drawArrays(gl.POINTS, 0, count)
        gl.endTransformFeedback()
        gl.disable(gl.RASTERIZER_DISCARD)
        gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null)
        cached = m
      }
      const c = Math.cos(pitch),
        d = Math.sin(pitch),
        e = Math.cos(yaw),
        f = Math.sin(yaw)
      matrix[0] = e * a - f * d * b
      matrix[1] = c * b
      matrix[2] = f * a + e * d * b
      matrix[3] = -e * b - f * d * a
      matrix[4] = c * a
      matrix[5] = -f * b + e * d * a
      matrix[6] = -f * c
      matrix[7] = -d
      matrix[8] = e * c
      gl.useProgram(draw)
      gl.bindVertexArray(vao)
      gl.uniformMatrix3fv(rotation, false, matrix)
      gl.uniform3fv(pigment, rgb)
      const t = Math.max(0, (m.thickness - 55) / 45)
      gl.uniform1f(scale, 0.969 - 0.05 * t * t * (3 - 2 * t))
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.drawElements(gl.TRIANGLE_STRIP, indices.length, gl.UNSIGNED_INT, 0)
    },
    snapshot() {
      const vertices = new Float32Array(count * stride)
      gl.bindBuffer(gl.COPY_READ_BUFFER, data)
      gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, vertices)
      gl.bindBuffer(gl.COPY_READ_BUFFER, null)
      return { vertices, matrix: matrix.slice(), rings, sides, stride }
    },
    dispose() {
      gl.deleteVertexArray(vao)
      gl.deleteBuffer(data)
      gl.deleteBuffer(elements)
      gl.deleteProgram(draw)
      gl.deleteProgram(bake)
    },
  }
}
