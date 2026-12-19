import catalog from './moons.json'
import mercury from './assets/2k_mercury.jpg'
import venus from './assets/2k_venus_atmosphere.jpg'
import earth from './assets/2k_earth_daymap.jpg'
import mars from './assets/2k_mars.jpg'
import jupiter from './assets/2k_jupiter.jpg'
import saturn from './assets/2k_saturn.jpg'
import uranus from './assets/2k_uranus.jpg'
import neptune from './assets/2k_neptune.jpg'

// Equatorial diameter (km), mean orbital distance (million km) and orbital period (Earth days).
// https://nssdc.gsfc.nasa.gov/planetary/factsheet/
const worlds = [
  {
    name: 'Mercury',
    map: mercury,
    kind: 'Rocky planet',
    color: '#b8b1aa',
    size: 19,
    diameter: 4879,
    distance: 57.9,
    year: 88,
    description:
      'The smallest planet races around the Sun in just 88 days. Its cratered surface holds a record of billions of years of impacts.',
  },
  {
    name: 'Venus',
    map: venus,
    kind: 'Rocky planet',
    color: '#e4ae6f',
    size: 27,
    diameter: 12104,
    distance: 108.2,
    year: 224.7,
    description:
      'Beneath a veil of golden clouds lies the hottest surface in the solar system. Venus spins slowly in the opposite direction to Earth.',
  },
  {
    name: 'Earth',
    map: earth,
    kind: 'Rocky planet',
    color: '#7ebaff',
    size: 30,
    diameter: 12756,
    distance: 149.6,
    year: 365.2,
    description:
      'Oceans cover most of our home planet. A thin blue atmosphere shelters the only life we know of in the universe.',
  },
  {
    name: 'Mars',
    map: mars,
    kind: 'Rocky planet',
    color: '#da835e',
    size: 23,
    diameter: 6792,
    distance: 228,
    year: 687,
    description:
      'Iron-rich dust gives Mars its rusty glow. Ancient river valleys trace a time when liquid water flowed across its surface.',
  },
  {
    name: 'Jupiter',
    map: jupiter,
    kind: 'Gas giant',
    color: '#ebbc94',
    size: 46,
    diameter: 142984,
    distance: 778.5,
    year: 4331,
    description:
      'The largest planet in our solar system is wrapped in bands of turbulent clouds. Its Great Red Spot is a storm wider than Earth.',
  },
  {
    name: 'Saturn',
    map: saturn,
    kind: 'Gas giant',
    color: '#e8c999',
    size: 37,
    diameter: 120536,
    distance: 1432,
    year: 10747,
    description:
      'The second-largest planet in our solar system, surrounded by a vast system of rings made of ice, rock and dust.',
  },
  {
    name: 'Uranus',
    map: uranus,
    kind: 'Ice giant',
    color: '#90dbde',
    size: 31,
    diameter: 51118,
    distance: 2867,
    year: 30589,
    description:
      'Uranus rolls around the Sun on its side. Its extreme tilt gives each pole decades of continuous daylight followed by darkness.',
  },
  {
    name: 'Neptune',
    map: neptune,
    kind: 'Ice giant',
    color: '#779fff',
    size: 29,
    diameter: 49528,
    distance: 4515,
    year: 59800,
    description:
      'The most distant planet takes nearly 165 Earth years to circle the Sun. Powerful winds race through its cold blue atmosphere.',
  },
] as const

export type Moon = { name: string; year: number | null; code?: string }
export const planets = worlds.map((world) => ({
  ...world,
  moons: catalog[world.name] as Moon[],
}))
export const moonSource = 'https://ssd.jpl.nasa.gov/sats/discovery.html'
export function moonCount(count: number) {
  return count === 1 ? '1 moon' : count + ' moons'
}
