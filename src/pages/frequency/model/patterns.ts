import type { Pattern } from './types'
export const voices = ['Kick', 'Snare', 'Hi-hat', 'Bass', 'Synth']
export const presets: Pattern[] = [
  {
    name: 'Neon Transit',
    bpm: 118,
    root: 55,
    rows: [
      '1000100010001010',
      '0000100000001000',
      '0010001010100011',
      '1001001010010010',
      '0010010000100101',
    ],
  },
  {
    name: 'Night Drive',
    bpm: 126,
    root: 49,
    rows: [
      '1000100010001000',
      '0000100000001010',
      '1010101010101011',
      '0010001000100010',
      '1001001010010010',
    ],
  },
  {
    name: 'Low Orbit',
    bpm: 88,
    root: 65.41,
    rows: [
      '1000001001010000',
      '0000100000001000',
      '1010011010100110',
      '1000001100100010',
      '0001000001001001',
    ],
  },
  {
    name: 'Break Point',
    bpm: 148,
    root: 46.25,
    rows: [
      '1000001000100001',
      '0000100100001000',
      '1011101010111010',
      '1001010000101000',
      '1010000100100100',
    ],
  },
]
export function generate() {
  return [0.2, 0.09, 0.46, 0.31, 0.23].map((p, r) =>
    Array.from({ length: 16 }, (_, i) => {
      const anchor =
        (r === 0 && i % 8 === 0) ||
        (r === 1 && i % 8 === 4) ||
        (r === 2 && i % 4 === 2) ||
        (r === 3 && i === 0)
      return anchor || Math.random() < p ? '1' : '0'
    }).join(''),
  )
}
