import * as T from 'three'
import type { Rng } from '../../../sim/math'
import { createRng } from '../../../sim/math'
import { type BakedCourse, EDGE_CODE } from '../../../sim/track'
import type { Destination } from '../../state/city'
import { SHELF_H } from '../trackGeometry'
import { fabric } from './flags'

const shapes = () => ({
  flag: new T.PlaneGeometry(1, 1, 10, 2).translate(0.5, -0.5, 0),
  cone: new T.ConeGeometry(0.5, 1, 8),
  pyramid: new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  sphere: new T.SphereGeometry(0.5, 16, 10),
  glow: new T.BoxGeometry(),
  box: new T.BoxGeometry(),
  leaf: new T.DodecahedronGeometry(0.5),
  round: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  roof: new T.CylinderGeometry(0.14, 0.5, 1, 12),
})
type Shape = keyof ReturnType<typeof shapes>
type Instance = { m: T.Matrix4; color: T.Color }
const cream = '#fff3d7',
  gold = '#ffbd27',
  red = '#ed1b35',
  wood = '#995432',
  ink = '#354761'

type Block = (color: string, x: number, y: number, z: number, w: number, h: number, d: number, roll?: number) => void
export interface Kit {
  box: Block
  put: (shape: Shape, ...args: Parameters<Block>) => void
  flag: (h: number, x?: number, y?: number, z?: number) => void
  rng: Rng
}
export interface Style {
  id: Destination
  build?: (kit: Kit) => {
    landmark: (n: number) => void
    block: (height: number, far: boolean) => void
    park: (n: number) => void
  }
}
export function district(c: BakedCourse, style: Style, map: T.Texture, clock: { value: number }) {
  const rhine = style.id === 'cologne'
  const steppe = style.id === 'astana'
  const rng = createRng(117)
  const batches = new Map<string, { shape: Shape; items: Instance[] }>()
  const base = new T.Object3D(),
    part = new T.Object3D()
  function site(x: number, y: number, z: number, yaw = 0) {
    base.scale.setScalar(1)
    base.position.set(x, y, z)
    base.rotation.y = yaw
    base.updateMatrix()
  }
  function put(shape: Shape, color: string, x: number, y: number, z: number, w: number, h: number, d: number, roll = 0) {
    part.position.set(x, y, z)
    part.scale.set(w, h, d)
    part.rotation.set(0, shape === 'flag' ? 1.11 : 0, roll)
    part.updateMatrix()
    const key = [Math.floor(base.position.x / 64), Math.floor(base.position.z / 64), shape].join('/')
    let batch = batches.get(key)
    if (!batch) {
      batch = { shape, items: [] }
      batches.set(key, batch)
    }
    batch.items.push({ m: new T.Matrix4().multiplyMatrices(base.matrix, part.matrix), color: new T.Color(color) })
  }
  function box(color: string, x: number, y: number, z: number, w: number, h: number, d: number, roll = 0) {
    put('box', color, x, y, z, w, h, d, roll)
  }
  function flag(h: number, x = 0, y = 0, z = 0) {
    box('#eee5ce', x, y + h / 2, z, 0.085, h + 0.16, 0.085)
    put('leaf', gold, x, y + h + 0.08, z, 0.2, 0.2, 0.2)
    const w = Math.min(h * 0.62, 3.5)
    put('flag', '#ffffff', x, y + h - 0.08, z, w, w * (steppe ? 0.5 : 0.6), 1)
  }
  const models = style.build?.({ box, put, flag, rng })
  function tree() {
    const tall = rng.next() < (models ? 0.16 : 0.46)
    const h = tall ? rng.range(3.4, 5.2) : rng.range(2.4, 3.4)
    box(wood, 0, 0.64, 0, 0.24, 1.6, 0.24)
    put('leaf', rng.pick(['#389454', '#49b651', '#67c442']), 0, h * 0.56, 0, tall ? 1.25 : 2, h * 0.83, tall ? 1.25 : 2)
    put('leaf', '#91d93e', 0.18, h * 0.78, 0.1, tall ? 0.94 : 1.62, h * 0.5, tall ? 0.95 : 1.6)
  }
  function bench() {
    for (const x of [-0.65, 0.65]) box(ink, x, 0.31, 0, 0.12, 0.7, 0.49)
    for (const y of [0.51, 0.81, 1.03]) box('#df8641', 0, y, y > 0.6 ? -0.22 : 0, 1.8, 0.16, y > 0.6 ? 0.11 : 0.56)
  }
  function lamp() {
    box(ink, 0, 1.36, 0, 0.1, 2.96, 0.1)
    box(ink, 0, 0.24, 0, 0.26, 0.6, 0.26)
    if (steppe) {
      box(ink, 0.29, 2.92, 0, 0.8, 0.12, 0.13, 0.32)
      put('glow', '#fff9bd', 0.6, 3, 0, 0.54, 0.14, 0.24)
      return
    }
    if (rhine) {
      put('glow', '#ffdf80', 0, 2.99, 0, 0.38, 0.58, 0.38)
      box(ink, 0, 2.69, 0, 0.51, 0.1, 0.51)
    } else put('leaf', '#fff6bc', 0, 2.98, 0, 0.54, 0.6, 0.54)
    put('roof', ink, 0, 3.31, 0, 0.66, 0.21, 0.66)
  }
  function yurt() {
    put('round', cream, 0, 0.79, 0, 3.6, 1.8, 3.6)
    for (const y of [0.21, 1.38]) put('round', red, 0, y, 0, 3.66, 0.16, 3.66)
    put('roof', '#fff9e6', 0, 2.16, 0, 3.96, 1.05, 3.96)
    put('round', wood, 0, 2.73, 0, 1.12, 0.16, 1.12)
    box(wood, 0, 0.75, 1.8, 0.95, 1.5, 0.14)
    box(gold, 0, 0.72, 1.88, 0.63, 1.18, 0.04)
  }
  function bridge() {
    // A footbridge over a narrow ornamental channel in the riverside park.
    box('#45bcdb', 0, 0.04, 0, 2.8, 0.12, 4)
    for (let i = -3; i <= 3; i++) {
      const y = 0.53 - i * i * 0.048
      box(wood, i * 0.6, y, 0, 0.62, 0.18, 1.7)
      for (const side of [-0.8, 0.8]) {
        box(cream, i * 0.6, y + 0.39, side, 0.09, 0.86, 0.09)
        box(red, i * 0.6, y + 0.82, side, 0.69, 0.11, 0.11, -i * 0.15)
      }
    }
  }
  const path: number[] = []
  for (const side of [-1, 1]) {
    const edge = side > 0 ? c.right : c.left
    // Match the metre stations used by the bank mesh, including turns and drops.
    for (let i = 2; i < c.count - 2; i += 2) {
      if (edge[i] === EDGE_CODE.open || edge[i + 2] === EDGE_CODE.open) continue
      for (const corner of [0, 1, 2, 2, 1, 3]) {
        const j = i + (corner & 2),
          d = side * (c.hw[j] + (corner % 2 ? 1.94 : 0.72))
        path.push(c.x[j] - c.hz[j] * d, c.y[j] + SHELF_H + 0.027, c.z[j] + c.hx[j] * d)
      }
    }
    for (let i = 6; i < c.count - 6; i += 4) {
      if (edge[i] === EDGE_CODE.open || edge[i - 3] === EDGE_CODE.open || edge[i + 3] === EDGE_CODE.open) continue
      const yaw = Math.atan2(-c.hz[i], c.hx[i]) + (side > 0 ? Math.PI : 0)
      const place = (out: number) => site(c.x[i] - side * c.hz[i] * (c.hw[i] + out), c.y[i] + SHELF_H, c.z[i] + side * c.hx[i] * (c.hw[i] + out), yaw)
      const shelf = c.shelf[i]
      if (shelf < 2.4 || Math.abs(c.y[i + 3] - c.y[i - 3]) > 0.23) continue

      place(Math.min(shelf - 0.7, 2.52))
      const slot = (i - 6) / 4 + (side > 0 ? 0 : 5)
      put('leaf', '#7fba54', 0, 0.012, 0, 1.42, 0.046, 0.86)
      const gate = i * 0.5 === c.finishS + 1 || i * 0.5 === c.startS + 1 || i === 38
      const hero = models && i >= 42 && i <= 66
      if (hero) put('leaf', '#79b340', 0, 0.18, 0, 0.89, 0.67, 0.65)
      else if (gate || (slot % 17 === 0 && Math.abs(i * 0.5 - c.startS) > 5 && Math.abs(i * 0.5 - c.finishS) > 5)) flag(gate ? 5.1 : 4.6)
      else if (slot % 6 === 0) lamp()
      else if (slot % 7 === 0) bench()
      else if (slot % 3 === 0 && shelf > 3.7) tree()
      else put('leaf', rng.pick(['#6bbd3c', '#95d843', '#a3a6a4']), 0, 0.18, 0, 1.12, 0.82, 0.82)
      if (models) {
        if (shelf >= 6.5 && Math.abs(c.y[i + 5] - c.y[i - 5]) < 0.04) {
          const index = (i - 6) / 4
          place(shelf - 2.25)
          const main = index === 13 || i * 0.5 === c.finishS - 17
          if (main || index === 56) {
            if (main) place(Math.min(shelf - 2.25, 5.56))
            if (side < 0 || !rhine) flag(4.1, side < 0 ? -4.8 : 3.8)
            if (main && side < 0) {
              if (rhine) {
                base.scale.y = 0.69
                base.rotation.y -= 1.07
              } else base.scale.setScalar(0.78)
              base.updateMatrix()
            }
            models.landmark((main ? 0 : 2) + (side > 0 ? 1 : 0))
          } else if (index % 24 === 5 && index !== 53) {
            models.park(Math.floor(index / 24) + (side > 0 ? 1 : 0))
          } else if (!hero && index % 5 === 0 && Math.abs(index - 56) > 2 && Math.abs(index - 13) > 2) tree()
        }
        continue
      }
      if (i === 34 && side < 0 && shelf > 6) {
        // Ala-Too: stepped plinth, gold monument and a tall ceremonial flag.
        place(shelf - 1.6)
        box(cream, 0, 0.2, 0, 2.7, 0.46, 2.4)
        box('#a45537', 0, 1.14, 0, 1.24, 1.6, 1.2)
        box(cream, 0, 2, 0, 1.5, 0.18, 1.4)
        put('leaf', gold, 0, 2.72, 0, 1.52, 0.9, 0.7)
        put('leaf', gold, 0.66, 3.15, 0, 0.57, 0.92, 0.53, -0.48)
        put('leaf', gold, -0.2, 3.41, 0, 0.57, 1.1, 0.56)
        put('leaf', gold, -0.2, 4.02, 0, 0.46, 0.46, 0.46)
        box(gold, -0.76, 3.86, 0, 0.08, 2.4, 0.08, 0.24)
        for (const x of [-0.53, 0.41]) box(gold, x, 2.39, 0, 0.22, 0.8, 0.32)
      }
      if (i === 54 && side > 0 && shelf >= 6) {
        place(shelf - 1.4)
        flag(8)
      }
      if (shelf >= 6.5 && slot % 32 === 5 && Math.abs(c.y[i + 5] - c.y[i - 5]) < 0.04) {
        place(shelf - 2.2)
        if (side > 0) yurt()
        else bridge()
      } else if (shelf > 6 && slot % 4 === 2 && slot % 32 !== 6) {
        place(shelf - 1.48)
        tree()
      }
    }
  }

  // City blocks sit on terraces below the grassy shelf. Test the whole course,
  // including remote bends, before reserving a building plot.
  function nearest(x: number, z: number) {
    let best = Infinity,
      index = 0
    for (let i = 0; i < c.count; i += 4) {
      const d = (x - c.x[i]) ** 2 + (z - c.z[i]) ** 2
      if (d < best) {
        best = d
        index = i
      }
    }
    return { index, dist: Math.sqrt(best) - c.hw[index] }
  }
  const step = 14
  const visited = new Set<string>()
  for (let i = 0; i < c.count; i += 16) {
    for (let a = -8; a <= 8; a++)
      for (let b = -8; b <= 8; b++) {
        const x = (Math.round(c.x[i] / step) + a) * step,
          z = (Math.round(c.z[i] / step) + b) * step
        const key = x + '/' + z
        if (visited.has(key)) continue
        visited.add(key)
        const { index, dist } = nearest(x, z)
        if (dist > 101) continue
        const y = c.y[index] - 8.5
        if (dist < 15 || dist < c.shelf[index] + 8) continue
        const yaw = (Math.round(Math.atan2(c.x[index] - x, c.z[index] - z) / (Math.PI / 2)) * Math.PI) / 2
        site(x, y, z, yaw)
        if (models) {
          models.block(rng.range(7, dist > 58 ? 13 : steppe ? 16 : 12), dist > 58)
          continue
        }
        if (dist > 58) {
          const h = rng.range(2, 6)
          box(rng.pick(['#aec5d3', '#c1cfd8', '#a5bccc']), 0, h / 2 - 5, 0, rng.range(6, 12), h + 10, 8)
          continue
        }
        const palace = x === 42 && z === -28
        const w = palace ? 12 : rng.range(6, 10)
        const h = palace ? 12 : rng.range(5, dist < 32 ? 12 : 8)
        const modern = rng.next() < 0.32 && !palace
        const wall = palace ? '#fffbee' : rng.pick(['#f3bd8b', '#fff0cf', '#eb9982', '#a5d5dc', '#f6d490'])
        box(wall, 0, h / 2 - 6, 0, w, h + 12, 7)
        box(cream, 0, h, 0, w + 0.42, 0.45, 7.4)
        box('#71839a', 0, h + 0.36, 0, w * 0.54, 0.46, 4)
        for (let floor = 1; floor < h - 0.6; floor += 1.52) {
          box(modern ? '#67acc6' : '#4e829b', 0, floor, 0, w + 0.05, modern ? 1.24 : 0.84, 7.06)
          if (!modern && !palace && floor > 2) box(cream, -w * 0.21, floor - 0.51, 3.6, w * 0.37, 0.24, 0.66)
        }
        for (let j = -2; j <= 2; j++) box(palace ? cream : wall, (j * w) / 5, h / 2, 0, palace ? 0.87 : modern ? 0.18 : 0.44, h, 7.32)
        if (palace) {
          box(cream, 0, 1.75, 4, 9, 0.44, 2)
          for (let j = -3; j <= 3; j++) box(cream, j * 1.28, -0.4, 4.66, 0.43, 4, 0.43)
          put('leaf', gold, 0, h - 0.82, 3.76, 1.1, 1.1, 0.32)
          site(x + 5, y, z + 6)
          flag(17)
        }
      }
  }
  const group = new T.Group()
  const walkway = new T.BufferGeometry()
  walkway.setAttribute('position', new T.Float32BufferAttribute(path, 3))
  group.add(new T.Mesh(walkway, new T.MeshBasicMaterial({ color: rhine ? '#ebd1b0' : steppe ? '#fff1c8' : '#f4d799', side: T.DoubleSide })))
  const geo = shapes(),
    mat = new T.MeshLambertMaterial()
  const cloth = fabric(map, clock),
    glow = new T.MeshBasicMaterial()
  for (const { shape, items } of batches.values()) {
    const mesh = new T.InstancedMesh(geo[shape], shape === 'flag' ? cloth : shape === 'glow' ? glow : mat, items.length)
    items.forEach(({ m, color }, i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, color)
    })
    mesh.computeBoundingSphere()
    group.add(mesh)
  }
  return group
}
