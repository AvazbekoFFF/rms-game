import type { BakedCourse } from '../../../sim/track'
import { canal } from './bridge'
import { CityEnvironment } from './CityEnvironment'
import type { Kit } from './district'

const stone = '#594e5f',
  slate = '#38415c',
  trim = '#ab9184',
  light = '#ffd57b',
  tile = '#c34932'
function build(kit: Kit) {
  const { box, put, rng, flag } = kit
  function landmark(n: number) {
    if (n === 0) {
      // The Dom's west front, rose window and twin spires.
      box(stone, 0, 1.45, 0, 4.27, 3, 3.05)
      put('pyramid', slate, 0, 3.47, 0, 3.55, 1.82, 3.19)
      put('sphere', light, 0, 2.24, 1.56, 0.92, 0.92, 0.1)
      for (let j = 0; j < 4; j++) box(stone, 0, 2.24, 1.63, 0.061, 0.97, 0.05, (j * Math.PI) / 4)
      for (const x of [-1.52, 1.52]) {
        box(stone, x, 2.07, 0.6, 1.24, 4.32, 2.13)
        for (const y of [1.7, 3.54, 4.25]) box(trim, x, y, 0.6, 1.47, 0.14, 2.34)
        for (const s of [-1, 1]) {
          box(trim, x + s * 0.54, 2.31, 1.69, 0.13, 4.64, 0.2)
          put('cone', slate, x + s * 0.54, 4.96, 1.69, 0.26, 0.95, 0.26)
          for (const y of [1, 2.62, 3.95]) put('glow', light, x + s * 0.24, y, 1.69, 0.15, y > 3 ? 0.38 : 0.97, 0.06)
        }
        put('cone', slate, x, 5.57, 0.61, 1.8, 2.82, 2)
        box(light, x, 7, 0.61, 0.07, 0.49, 0.07)
        box(light, x, 7.07, 0.61, 0.34, 0.06, 0.07)
      }
      for (const x of [-0.55, 0, 0.55]) box('#302a40', x, 0.62, 1.58, 0.41, 1.27, 0.15)
    } else if (n === 1) canal(kit, true)
    else if (n === 2) {
      box('#efd09c', 0, 1.66, 0, 3.5, 3.4, 3.1)
      put('pyramid', slate, 0, 4.47, 0, 3.44, 2.5, 3.41)
      for (const x of [-1.56, 1.56])
        for (const z of [-1.31, 1.31]) {
          put('round', '#f0b884', x, 1.87, z, 0.88, 3.84, 0.88)
          put('cone', slate, x, 4.39, z, 1.12, 1.33, 1.12)
        }
    } else {
      box('#ddddea', -1.4, 2.08, 0, 1.9, 4.23, 2.7)
      box('#eae9e8', 0, 4.2, 0, 4.74, 1.6, 2.8)
      for (const y of [3.9, 4.52]) box('#426783', 0, y, 0, 4.78, 0.41, 2.83)
      box(slate, 1.7, 1.77, 0, 0.23, 3.59, 1.9)
    }
  }
  function block(h: number, far: boolean) {
    const wall = rng.pick(['#f0bc73', '#b14b43', '#e68f79', '#82bfa9', '#fff0c1', '#c87657'])
    if (far) {
      box(wall, 0, h / 2 - 6, 0, 8, h + 12, 7)
      put('pyramid', slate, 0, h + 1.5, 0, 8.5, 3.1, 7.5)
      return
    }
    for (const x of [-2.6, 2.6]) {
      const height = h + rng.range(-1, 1)
      box(x < 0 ? wall : rng.pick(['#9d473f', '#ecceaa', '#92aeb8']), x, height / 2 - 6, 0, 5.1, height + 12, 6.45)
      put('pyramid', tile, x, height + 1.26, 0, 5.57, 2.88, 6.93)
      box('#904331', x + 1.26, height + 1.32, 0.42, 0.63, 2.01, 0.77)
      for (let y = 2; y < height - 0.2; y += 2.2) {
        put('glow', light, x, y, 0, 3.6, 0.98, 6.52)
      }
      for (const offset of [-0.69, 0.69]) box('#724740', x + offset, height / 2, 0, 0.45, height, 6.56)
      box('#ffe6bb', x, height, 0, 5.21, 0.29, 6.7)
      if (rng.next() < 0.1) flag(3.38, x + 1.26, height + 2.33, 0.42)
    }
  }
  function park(n: number) {
    if (n % 4 === 0) canal(kit, true)
    else if (n % 4 === 1) {
      box('#487faa', 0, 0.03, 0, 6, 0.13, 3.72)
      box(slate, 0, 0.42, 0, 4.62, 0.55, 1.48)
      box('#fff6da', 0, 0.94, 0, 3.57, 0.62, 1.35)
      box('#477489', 0, 1, 0, 3.64, 0.3, 1.4)
      box(tile, -1, 1.55, 0, 0.41, 0.61, 0.47)
    } else {
      box(stone, 0, 1.03, 0, 0.09, 2.2, 0.09)
      put('roof', n % 2 ? tile : '#fff0c1', 0, 2.3, 0, 3.29, 0.85, 3.29)
      put('round', '#efb073', 0, 0.81, 0, 1.49, 0.14, 1.49)
      for (const x of [-1.09, 1.09]) {
        box(trim, x, 0.32, 0, 0.55, 0.68, 0.57)
        box(tile, x, 1, 0, 0.56, 0.79, 0.16)
      }
    }
  }
  return { landmark, block, park }
}
const style = { id: 'cologne', build } as const
export default function Cologne({ course }: { course: BakedCourse }) {
  return <CityEnvironment course={course} style={style} />
}
