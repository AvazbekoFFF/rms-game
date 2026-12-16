import type { BakedCourse } from '../../../sim/track'
import { CityEnvironment } from './CityEnvironment'
import { panorama } from './panorama'

const style = { id: 'bishkek' } as const
export function Bishkek({ course }: { course: BakedCourse }) {
  return <CityEnvironment course={course} style={style} panorama={panorama} />
}
