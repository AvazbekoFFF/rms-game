import * as T from 'three'
import { createRng } from '../../../sim/math'

// Nested, faceted ridges. The low viewing angle leaves only a sliver above horizontal.
export function panorama() {
  const rng = createRng(193)
  const vertices: number[] = [],
    colors: number[] = []
  const tri = (a: T.Vector3, b: T.Vector3, c: T.Vector3, hex: string) => {
    const color = new T.Color(hex).multiplyScalar(rng.range(0.86, 1.08))
    for (const p of [a, b, c]) {
      vertices.push(p.x, p.y, p.z)
      colors.push(color.r, color.g, color.b)
    }
  }
  for (let layer = 0; layer < 3; layer++) {
    const radius = 570 - layer * 96
    const n = 224
    const rows = Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n
      const crest = Math.sin(a * 13 + layer * 4) * 0.032 + Math.sin(a * 29 + layer) * 0.014 + rng.range(-0.015, 0.015)
      const h = crest - 0.018 - layer * 0.053
      return [h, h - rng.range(0.024, 0.063), h - 0.093, -0.46].map((y, j) => {
        const r = radius * (1 - j * 0.042 + rng.range(-0.018, 0.018))
        return new T.Vector3(Math.cos(a) * r, y * radius, Math.sin(a) * r)
      })
    })
    for (let i = 0; i < n; i++) {
      const a = rows[i],
        b = rows[(i + 1) % n]
      for (let j = 0; j < 3; j++) {
        const snow = j === 0 && layer < 2
        tri(a[j], a[j + 1], b[j], snow ? '#fffaff' : ['#bcd7f1', '#94bde1', '#79abc6'][layer])
        tri(a[j + 1], b[j + 1], b[j], snow ? '#d7edff' : ['#94bce1', '#739ac6', '#6e9eb4'][layer])
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const group = new T.Group()
  group.add(new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })))
  const clouds = new T.InstancedMesh(new T.DodecahedronGeometry(), new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), 120)
  for (let i = 0; i < 120; i++) {
    const a = (Math.floor(i / 5) * Math.PI) / 12 + 0.14
    const size = rng.range(4, 10)
    clouds.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(size * 1.8, size, size * 1.5)
        .setPosition(Math.cos(a) * 330 + rng.range(-16, 16), rng.range(9, 16), Math.sin(a) * 330 + rng.range(-16, 16)),
    )
  }
  group.add(clouds)
  return group
}
