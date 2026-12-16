import type { BakedCourse } from '../../../sim/track'
import { canal } from './bridge'
import { CityEnvironment } from './CityEnvironment'
import type { Kit } from './district'

const white = '#fff6dc',
  gold = '#ffbc19',
  blue = '#189ada'
function build(kit: Kit) {
  const { put, box, flag, rng } = kit
  function landmark(n: number) {
    put('round', white, 0, 0.12, 0, 4, 0.33, 4)
    if (n === 0) {
      // Baiterek: branching lattice, open crown and gilded observation sphere.
      put('roof', white, 0, 1.65, 0, 1.28, 3, 0.99)
      for (const z of [-0.43, 0.43])
        for (const sign of [-1, 1]) {
          box(white, sign * 0.42, 1.67, z, 0.12, 3.11, 0.12, sign * 0.22)
          for (let j = 0; j < 3; j++) box(white, sign * (0.24 + j * 0.22), 4.19, z, 0.104, 3.52, 0.12, -sign * (0.22 + j * 0.12))
        }
      for (const y of [2.25, 2.63, 3.19, 3.73, 4.25]) put('round', white, 0, y, 0, 0.94 + Math.abs(2.55 - y) * 0.72, 0.09, 0.98)
      put('sphere', gold, 0, 5.48, 0, 2.35, 2.35, 2.35)
      put('sphere', '#fff199', -0.42, 6.02, 0.88, 0.49, 0.4, 0.32)
    } else if (n === 1) {
      // Khan Shatyr
      for (let j = 0; j < 7; j++) {
        const width = 4.35 * Math.exp(-j * 0.32)
        put('roof', j % 2 ? '#b6e0f5' : white, j * 0.115, 0.62 + j * 0.53, 0, width, 1.11, width)
      }
      box(gold, 0.8, 3.89, 0, 0.1, 2, 0.1, -0.16)
    } else if (n === 2) {
      box(white, 0, 1.2, 0, 5, 2.3, 3)
      box('#5e95b8', 0, 1.21, 0, 4.9, 1.58, 3.1)
      for (let i = -4; i <= 4; i++) box(white, i * 0.52, 1.11, 0, 0.2, 2, 3.28)
      put('round', gold, 0, 2.36, 0, 2.68, 0.3, 2.68)
      put('sphere', blue, 0, 2.56, 0, 2.5, 2.46, 2.5)
      put('cone', gold, 0, 4.21, 0, 0.28, 1.63, 0.28)
    } else {
      for (let j = 0; j < 5; j++)
        put('pyramid', j === 4 ? gold : j % 2 ? '#72bfcf' : '#3985ab', 0, 2.25 + j * 0.49, 0, 3.94 - j * 0.77, 4.25 - j * 0.86, 3.94 - j * 0.79)
    }
  }
  function block(h: number, far: boolean) {
    const glass = rng.pick(['#409bc0', '#38709a', '#73bcc4', '#7085b5', '#c88c65'])
    const w = rng.range(5.1, 9)
    if (far) {
      box(glass, 0, h / 2 - 6, 0, w, h + 12, 7)
      return
    }
    const round = rng.next() < 0.34
    const shape = round ? 'round' : 'box'
    put(shape, glass, 0, h / 2 - 6, 0, w, h + 12, 7)
    for (let y = 1; y <= h; y += 1.63) put(shape, white, 0, y, 0, w + 0.24, 0.16, 7.24)
    put(shape, white, 0, h, 0, w + 0.45, 0.48, 7.44)
    if (round) put('cone', gold, 0, h + 1, 0, w, 2, 7)
    else {
      for (const side of [-1, 1]) box(white, side * w * 0.43, h / 2, 0, 0.32, h + 1, 7.4)
      box('#69c0d2', 0, h + 0.74, 0, w * 0.64, 1.14, 4)
      if (rng.next() < 0.21) flag(4, 0, h + 1.31)
    }
  }
  function park(n: number) {
    if (n % 3 === 0) canal(kit, false)
    else {
      put('round', white, 0, 0.21, 0, 3.6, 0.46, 3.6)
      put('round', blue, 0, 0.46, 0, 3.24, 0.1, 3.24)
      for (const s of [-1, 1]) box(gold, s * 0.5, 1.53, 0, 0.21, 2.45, 0.29, s * 0.45)
      put('sphere', gold, 0, 2.78, 0, 0.77, 0.77, 0.77)
    }
  }
  return { landmark, block, park }
}
const style = { id: 'astana', build } as const
export default function Astana({ course }: { course: BakedCourse }) {
  return <CityEnvironment course={course} style={style} />
}
