export type Settings = {
  filter: number
  reverb: number
  volume: number
}
export type Song = Pattern & Settings & { muted: boolean[] }

export type Pattern = {
  name: string
  bpm: number
  root: number
  rows: string[]
}
