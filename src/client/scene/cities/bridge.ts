import type { Kit } from './district'

// A side canal stays behind the towpath. Arches and hangers run along both sides.
export function canal({ box, flag }: Kit, rhine: boolean) {
  const steel = rhine ? '#388574' : '#fff1d4'
  box(rhine ? '#416d97' : '#50b4cc', 0, 0.03, 0, 5.9, 0.12, 3.85)
  box('#63657a', 0, 0.49, 0, 6.6, 0.29, 1.66)
  for (const end of [-1, 1]) box('#b19985', end * 2.87, 0.28, 0, 0.59, 0.56, 2)
  for (const z of [-0.8, 0.8]) {
    const spans = rhine ? 2 : 1
    const radius = 3 / spans
    for (let s = 0; s < spans; s++) {
      const x0 = -3 + radius * (1 + 2 * s)
      for (let j = -4; j <= 4; j++) {
        const t = j * 0.21
        const y = (rhine ? 1.24 : 2.25) * Math.sqrt(1 - t * t)
        box(steel, x0 + t * radius, 0.64 + y, z, radius * 0.26, 0.16, 0.16, -Math.asin(t))
        box(steel, x0 + t * radius, 0.63 + y / 2, z, 0.064, y, 0.067)
      }
    }
  }
  flag(3.65, -2.9, 0.62, 0.74)
}
