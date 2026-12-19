import { planets } from './planets'
import clouds from './assets/2k_earth_clouds.jpg'
import night from './assets/2k_earth_nightmap.jpg'
import shader from './shaders/planet.glsl?raw'

const vertex = `#version 300 es
void main(){
 vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 gl_Position=vec4(p,0.,1.);
}`

export function diameter(index: number, width: number, height: number) {
  return Math.min(width * (index === 5 ? 0.376 : 0.422), height * 0.634)
}

export type View = {
  index: number
  longitude: number
  tilt: number
  roll: number
  scale: number
}
export function createRenderer(el: HTMLCanvasElement) {
  const gl = el.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
  })
  if (!gl) return
  const program = gl.createProgram()!
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, shader],
  ] as const) {
    const stage = gl.createShader(type)!
    gl.shaderSource(stage, src)
    gl.compileShader(stage)
    gl.attachShader(program, stage)
    gl.deleteShader(stage)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(
    gl.SRC_ALPHA,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
  )
  const location = (name: string) => gl.getUniformLocation(program, name)
  const size = location('resolution'),
    rotation = location('rotation'),
    zoom = location('zoom'),
    flight = location('flight'),
    planet = location('planet')
  gl.uniform1i(location('cloudMap'), 1)
  gl.uniform1i(location('nightMap'), 2)
  const cache = new Map<number, WebGLTexture[]>()
  let disposed = false
  return {
    resize() {
      const ratio = Math.min(
        Math.max(1.25, devicePixelRatio),
        2400 / el.clientWidth,
        1600 / el.clientHeight,
      )
      el.width = Math.round(el.clientWidth * ratio)
      el.height = Math.round(el.clientHeight * ratio)
      gl.viewport(0, 0, el.width, el.height)
      gl.uniform2f(size, el.width, el.height)
    },
    async load(index: number, signal: AbortSignal) {
      if (cache.has(index)) return
      const sources =
        index === 2 ? [planets[index].map, clouds, night] : [planets[index].map]
      const images = await Promise.all(
        sources.map(async (src) => {
          const image = new Image()
          image.src = src
          await image.decode()
          return image
        }),
      )
      if (disposed || signal.aborted) return
      cache.set(
        index,
        images.map((image) => {
          const texture = gl.createTexture()!
          gl.bindTexture(gl.TEXTURE_2D, texture)
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGB,
            gl.RGB,
            gl.UNSIGNED_BYTE,
            image,
          )
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MIN_FILTER,
            gl.LINEAR_MIPMAP_LINEAR,
          )
          gl.generateMipmap(gl.TEXTURE_2D)
          return texture
        }),
      )
    },
    retain(index: number, previous?: number) {
      for (const [id, maps] of cache)
        if (id !== index && id !== previous) {
          maps.forEach((map) => gl.deleteTexture(map))
          cache.delete(id)
        }
    },
    clear() {
      gl.clear(gl.COLOR_BUFFER_BIT)
    },
    draw(view: View, offset = 0, opacity = 1, scale = 1) {
      const { index, longitude, tilt, roll } = view
      const maps = cache.get(index)
      if (!maps || opacity <= 0) return
      for (let i = 0; i < 3; i++) {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, maps[i] ?? maps[0])
      }
      const radius =
        diameter(index, el.width, el.height) * 0.5 * scale * view.scale
      const x = el.width * offset
      gl.uniform1i(planet, index)
      gl.uniform3f(rotation, longitude, tilt, roll)
      gl.uniform2f(flight, x, opacity)
      gl.uniform1f(zoom, (2 * radius) / Math.min(el.width, el.height))
      const extent = Math.ceil(radius * (index === 5 ? 2.36 : 1.28))
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(
        Math.floor(el.width / 2 + x) - extent,
        Math.floor(el.height / 2) - extent,
        extent * 2,
        extent * 2,
      )
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.disable(gl.SCISSOR_TEST)
    },
    dispose() {
      disposed = true
      cache.forEach((maps) => maps.forEach((map) => gl.deleteTexture(map)))
      gl.deleteProgram(program)
    },
  }
}
