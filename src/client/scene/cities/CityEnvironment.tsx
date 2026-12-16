import { useFrame, useLoader } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import type { BakedCourse } from '../../../sim/track'
import { flags } from '../../state/city'
import { useFogCull } from '../fogCull'
import { district, type Style } from './district'

function valley(c: BakedCourse) {
  const x0 = Math.min(...c.x) - 185,
    z0 = Math.min(...c.z) - 185
  const nx = Math.ceil((Math.max(...c.x) + 185 - x0) / 4),
    nz = Math.ceil((Math.max(...c.z) + 185 - z0) / 4)
  const ground = new T.PlaneGeometry(nx * 4, nz * 4, nx, nz).rotateX(-Math.PI / 2).translate(x0 + nx * 2, 0, z0 + nz * 2)
  const p = ground.attributes.position
  const distances = new Float32Array(p.count).fill(Infinity)
  for (let i = 0; i < c.count; i += 8) {
    const a = Math.round((c.x[i] - x0) / 4),
      b = Math.round((c.z[i] - z0) / 4)
    for (let row = Math.max(0, b - 48); row <= Math.min(nz, b + 48); row++)
      for (let col = Math.max(0, a - 48); col <= Math.min(nx, a + 48); col++) {
        const k = row * (nx + 1) + col
        const d = (p.getX(k) - c.x[i]) ** 2 + (p.getZ(k) - c.z[i]) ** 2
        if (d >= distances[k]) continue
        distances[k] = d
        // A grassy slope joins the raised promenade to the lower city.
        const fromShelf = Math.sqrt(d) - c.hw[i] - c.shelf[i]
        p.setY(k, c.y[i] - Math.min(8.5, 2.6 + Math.max(0, fromShelf) * 0.8))
      }
  }
  ground.computeVertexNormals()
  return new T.Mesh(ground, new T.MeshLambertMaterial({ color: '#8dc577' }))
}
export function CityEnvironment({ course, style, panorama }: { course: BakedCourse; style: Style; panorama?: () => T.Group }) {
  const map = useLoader(T.TextureLoader, flags[style.id])
  const clock = useMemo(() => ({ value: 0 }), [])
  const reduced = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)'), [])
  const root = useRef<T.Group>(null)
  useFogCull(root)
  const city = useMemo(() => district(course, style, map, clock), [course, style, map, clock])
  const sky = useMemo(() => panorama?.() ?? new T.Group(), [panorama])
  const floor = useMemo(() => valley(course), [course])
  useEffect(() => () => dispose(sky), [sky])
  useFrame(({ camera, clock: time }) => {
    sky.position.copy(camera.position)
    clock.value = reduced.matches ? 0 : time.elapsedTime
  })
  useEffect(
    () => () => {
      dispose(city)
      dispose(floor)
    },
    [city, floor],
  )
  return (
    <>
      <primitive object={sky} />
      <primitive object={floor} />
      <primitive ref={root} object={city} />
    </>
  )
}

function dispose(root: T.Object3D) {
  const shared = new Set<T.BufferGeometry | T.Material>()
  root.traverse((o) => {
    if (o instanceof T.InstancedMesh) o.dispose()
    if (o instanceof T.Mesh) {
      shared.add(o.geometry)
      shared.add(o.material)
    }
  })
  for (const resource of shared) resource.dispose()
}
