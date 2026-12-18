export const scenes = [
  {
    name: 'Afterglow',
    x: 50,
    y: 60.2,
    sky: ['#101127', '#393458', '#99516b', '#ff8959', '#ffcc7b'],
    glow: '#ff7240',
    sun: '#fff9ce',
    hills: ['#bd6061', '#93455a', '#64324c', '#392039', '#20172d', '#100f20'],
    water: '#120e20',
  },
  {
    name: 'Moonrise',
    x: 57,
    y: 56.4,
    sky: ['#03071b', '#101d46', '#294586', '#5885c2', '#bad9ef'],
    glow: '#779cff',
    sun: '#f4ffff',
    hills: ['#6488b1', '#446697', '#283d72', '#162852', '#0b1835', '#050d22'],
    water: '#04081b',
  },
  {
    name: 'First Light',
    x: 45,
    y: 62.5,
    sky: ['#071d2a', '#214755', '#458987', '#e7b784', '#ffdc99'],
    glow: '#ffac4f',
    sun: '#fffcdc',
    hills: ['#978a74', '#6a7571', '#435e62', '#203f48', '#122933', '#071820'],
    water: '#061119',
  },
]

// Seeded detail keeps the ridgelines stable across redraws.
function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}

export function paint(
  canvas: HTMLCanvasElement,
  skyCanvas: HTMLCanvasElement,
  scene: number,
) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return
  const w = canvas.width,
    h = canvas.height
  const horizon = Math.round(h * 0.735)
  const rand = randomSource(546 + scene * 188)
  const palette = scenes[scene]
  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  palette.sky.forEach((color, i) =>
    sky.addColorStop([0, 0.36, 0.61, 0.8, 1][i], color),
  )
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < (w * h) / 3800; i++) {
    ctx.fillStyle = 'rgba(255,255,255,' + rand() * 0.7 + ')'
    ctx.beginPath()
    ctx.arc(rand() * w, rand() * h * 0.49, rand() * 0.0012 * h, 0, Math.PI * 2)
    ctx.fill()
  }
  // Keep the sky separate so the moving light passes behind the ridges.
  const background = skyCanvas.getContext('2d')!
  background.drawImage(canvas, 0, 0)
  grain(background, w, horizon, randomSource(91))
  ctx.clearRect(0, 0, w, h)
  palette.hills.forEach((color, layer) => {
    const heights = new Float32Array(w)
    // Add successively smaller features to the silhouette.
    for (let n = 5; n < w; n *= 2) {
      let a = rand(),
        b = rand()
      for (let i = 0; i < w; i++) {
        const f = (i * n) / w
        if (Math.floor(f) > Math.floor(((i - 1) * n) / w)) {
          a = b
          b = rand()
        }
        heights[i] +=
          Math.min(1, w / h) *
          (a + (b - a) * (f % 1) - 0.5) *
          0.1 *
          Math.pow(5 / n, 0.81)
      }
    }
    const ridge = ctx.createLinearGradient(0, h * 0.54, 0, horizon)
    ridge.addColorStop(0, color)
    ridge.addColorStop(
      1,
      layer === 0
        ? ['#eb8564', '#86a6cc', '#d0a47b'][scene]
        : layer < 4
          ? color + '99'
          : color,
    )
    ctx.fillStyle = ridge
    ctx.beginPath()
    ctx.moveTo(0, horizon)
    for (let i = 0; i < w; i++) {
      const u = i / w
      const slope = Math.abs(u - 0.5) * 2
      const lift = (layer % 2 ? u : 1 - u) * slope * (0.2 + layer * 0.015)
      const edge =
        0.639 +
        layer * 0.026 -
        lift +
        heights[i] +
        0.024 * Math.sin(10 * u + layer * 2 + scene)
      const trees =
        layer > 2
          ? Math.pow(rand(), 3) * 0.0025 * layer * Math.min(1, w / h)
          : 0
      ctx.lineTo(i, Math.min(horizon, (edge - trees) * h))
    }
    ctx.lineTo(w, horizon)
    ctx.fill()
  })

  // Read from a separate surface so each ripple doesn't copy the entire canvas.
  const coast = document.createElement('canvas')
  coast.width = w
  coast.height = horizon
  const mirror = coast.getContext('2d')!
  mirror.drawImage(skyCanvas, 0, 0)
  mirror.drawImage(canvas, 0, 0)
  for (let i = 0; i < h - horizon; i++) {
    const t = i / (h - horizon)
    const offset = Math.round((rand() - 0.5) * (3 + t * 65))
    const sample = Math.round(
      horizon - 2 - i * 0.94 + Math.min(i, 8 + t * 28) * (rand() - 0.5),
    )
    ctx.drawImage(coast, 0, sample, w, 1, offset, horizon + i, w, 1)
    if (offset)
      ctx.drawImage(
        coast,
        offset > 0 ? 0 : w - 1,
        sample,
        1,
        1,
        offset > 0 ? 0 : w + offset,
        horizon + i,
        Math.abs(offset),
        1,
      )
    ctx.fillStyle = palette.water
    ctx.globalAlpha = 0.16 + rand() * 0.22
    ctx.fillRect(0, horizon + i, w, 1)
    ctx.globalAlpha = 1
  }
  const shade = ctx.createLinearGradient(0, horizon, 0, h)
  shade.addColorStop(0, palette.water + '11')
  shade.addColorStop(1, palette.water + 'fe')
  ctx.fillStyle = shade
  ctx.fillRect(0, horizon, w, h)
  grain(ctx, w, h, rand)
}

function grain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rand: () => number,
) {
  const pixels = ctx.getImageData(0, 0, w, h)
  for (let i = 0; i < pixels.data.length; i += 4) {
    if (!pixels.data[i + 3]) continue
    const noise = (rand() + rand() - 1) * 17
    for (let k = 0; k < 3; k++) pixels.data[i + k] += noise
  }
  ctx.putImageData(pixels, 0, 0)
}

export function paintReflection(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const rand = randomSource(75)
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#fff'
  for (let i = 0; i < height; i++) {
    const t = i / height
    for (let j = 0; j < 5; j++) {
      ctx.globalAlpha = rand() * (1 - t) ** 2 * 0.83
      ctx.fillRect(
        width * (0.48 + (rand() + rand() - 1) * (0.095 + t * 0.4)),
        i,
        1 + rand() * width * 0.066,
        1,
      )
    }
  }
}
