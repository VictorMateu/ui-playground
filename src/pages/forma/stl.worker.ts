import type { createMesh } from './mesh'

type Snapshot = ReturnType<ReturnType<typeof createMesh>['snapshot']>

// Bake the view rotation into a Z-up model. STL has no unit metadata;
// use millimetres and place the lowest vertex on the build plate.
function encode({ vertices, matrix: m, rings, sides, stride }: Snapshot) {
  const count = rings * sides
  const p = new Float32Array(count * 3)
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < count; i++) {
    const x = vertices[i * stride],
      y = vertices[i * stride + 1],
      z = vertices[i * stride + 2]
    p[i * 3] = m[0] * x + m[3] * y + m[6] * z
    p[i * 3 + 1] = -(m[2] * x + m[5] * y + m[8] * z)
    p[i * 3 + 2] = m[1] * x + m[4] * y + m[7] * z
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], p[i * 3 + k])
      max[k] = Math.max(max[k], p[i * 3 + k])
    }
  }
  const scale = 100 / Math.max(...max.map((v, k) => v - min[k]))
  for (let i = 0; i < p.length; i++) p[i] = (p[i] - min[i % 3]) * scale
  const buffer = new ArrayBuffer(84 + count * 2 * 50)
  const view = new DataView(buffer)
  view.setUint32(80, count * 2, true)
  let offset = 84
  function write(value: number) {
    view.setFloat32(offset, value, true)
    offset += 4
  }
  function triangle(a: number, b: number, c: number) {
    const ux = p[b] - p[a],
      uy = p[b + 1] - p[a + 1],
      uz = p[b + 2] - p[a + 2]
    const vx = p[c] - p[a],
      vy = p[c + 1] - p[a + 1],
      vz = p[c + 2] - p[a + 2]
    const x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx
    const length = Math.hypot(x, y, z)
    if (!length) throw Error('Degenerate triangle')
    write(x / length)
    write(y / length)
    write(z / length)
    for (const v of [a, b, c]) {
      write(p[v])
      write(p[v + 1])
      write(p[v + 2])
    }
    offset += 2
  }
  for (let i = 0; i < rings; i++) {
    const row = i * sides,
      next = ((i + 1) % rings) * sides
    for (let j = 0; j < sides; j++) {
      const k = (j + 1) % sides
      triangle(3 * (row + j), 3 * (row + k), 3 * (next + j))
      triangle(3 * (next + j), 3 * (row + k), 3 * (next + k))
    }
  }
  return buffer
}

self.onmessage = ({ data }: MessageEvent<Snapshot>) => {
  const result = encode(data)
  self.postMessage(result, { transfer: [result] })
}
